import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Linkedin,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/resumeData';
import { copyToClipboard, downloadResumePdf } from '../utils/portfolioActions';
import { saveContactLead, trackVisitorEvent } from '../utils/visitorTracker';
import Card3D from './Card3D';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface ContactApiResponse {
  success?: boolean | string;
  savedToSheet?: boolean;
  emailSent?: boolean;
  needsActivation?: boolean;
  queuedForRetry?: boolean;
  messageId?: string;
  resendId?: string;
  message?: string;
}

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'needs-activation' | 'error';

const RECIPIENT_EMAIL = 'surajkumarskc@gmail.com';
const RAW_APPS_SCRIPT_URL = String(
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_APPS_SCRIPT_URL ?? ''
).trim();
const APPS_SCRIPT_URL = /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(
  RAW_APPS_SCRIPT_URL
)
  ? RAW_APPS_SCRIPT_URL
  : '';

function formatSubmissionTimestamp(date: Date): string {
  try {
    return `${new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(date)} IST`;
  } catch {
    return date.toLocaleString();
  }
}

async function fetchJsonWithRetry(
  url: string,
  init: RequestInit,
  options: { maxAttempts?: number; timeoutMs?: number; externalSignal?: AbortSignal } = {}
): Promise<{ ok: boolean; data: ContactApiResponse }> {
  const maxAttempts = options.maxAttempts ?? 1;
  const timeoutMs = options.timeoutMs ?? 8000;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (options.externalSignal) {
      if (options.externalSignal.aborted) {
        throw new Error('Request cancelled');
      }
      options.externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    const timerId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        redirect: 'follow',
        signal: controller.signal,
      });
      window.clearTimeout(timerId);

      let data: ContactApiResponse = {};
      try {
        data = (await response.json()) as ContactApiResponse;
      } catch {
        data = {};
      }
      if (response.ok || (response.status >= 400 && response.status < 500)) {
        return { ok: response.ok, data };
      }
      lastError = new Error(data.message || `HTTP ${response.status}`);
    } catch (err) {
      window.clearTimeout(timerId);
      if (timedOut) {
        const timeoutErr = new Error('TIMEOUT');
        throw timeoutErr;
      }
      if (options.externalSignal?.aborted) {
        throw new Error('CANCELLED');
      }
      lastError = err;
    } finally {
      if (options.externalSignal) {
        options.externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }

    if (attempt < maxAttempts) {
      await new Promise((resolve) => window.setTimeout(resolve, 500));
    }
  }

  throw lastError ?? new Error('Network request failed');
}

export default function Contact() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [fallbackMailto, setFallbackMailto] = useState('');
  const [fallbackGmailUrl, setFallbackGmailUrl] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [isSlowSend, setIsSlowSend] = useState(false);
  const activeRequestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort();
    };
  }, []);

  const clearSentNotice = () => {
    if (submitStatus === 'sent') {
      setSubmitStatus('idle');
      setStatusMessage('');
    }
  };

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    window.setTimeout(() => setActionFeedback(''), 3000);
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Name is required';
    if (!email.trim()) {
      next.email = 'Email is required';
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (!message.trim()) next.message = 'Message is required';
    return next;
  };

  const buildStructuredEmailBody = (
    senderName: string,
    senderEmail: string,
    mailTopic: string,
    bodyText: string,
    submittedAt: string
  ) =>
    [
      'New Portfolio Contact Message',
      '----------------------------------------',
      `Sender Name  : ${senderName}`,
      `Sender Email : ${senderEmail}`,
      `Subject      : ${mailTopic}`,
      `Submitted On : ${submittedAt}`,
      '----------------------------------------',
      '',
      'Message:',
      bodyText,
      '',
      '----------------------------------------',
      `Sent via ${PROFILE.name} Portfolio`,
    ].join('\n');

  const buildMailtoHref = (mailSubject: string, formattedBody: string) =>
    `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(
      formattedBody
    )}`;

  const buildGmailComposeHref = (mailSubject: string, formattedBody: string) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      RECIPIENT_EMAIL
    )}&su=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(formattedBody)}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitStatus === 'sending') return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const trimmedName = name.trim();
    const trimmedCompany = company.trim();
    const trimmedEmail = email.trim();
    const trimmedTopic = subject.trim() || 'Portfolio Inquiry';
    const trimmedMessage = message.trim();
    const submittedAt = formatSubmissionTimestamp(new Date());
    const fullEmailSubject = `[Portfolio] ${trimmedTopic} — from ${trimmedName}${
      trimmedCompany ? ` (${trimmedCompany})` : ''
    }`;
    const formattedBody = buildStructuredEmailBody(
      trimmedCompany ? `${trimmedName} (${trimmedCompany})` : trimmedName,
      trimmedEmail,
      trimmedTopic,
      trimmedMessage,
      submittedAt
    );

    const pageUrl =
      typeof window !== 'undefined' && window.location.href.startsWith('http')
        ? window.location.href
        : 'https://suraj-kumar-portfolio.web.app';
    const sourceLabel =
      typeof window !== 'undefined' && window.location.origin
        ? `Suraj Kumar Portfolio (${window.location.origin})`
        : 'Suraj Kumar Portfolio';

    setErrors({});
    setSubmitStatus('sending');
    setIsSlowSend(false);
    setStatusMessage('');
    setFallbackMailto(buildMailtoHref(fullEmailSubject, formattedBody));
    setFallbackGmailUrl(buildGmailComposeHref(fullEmailSubject, formattedBody));

    activeRequestRef.current?.abort();
    const requestController = new AbortController();
    activeRequestRef.current = requestController;
    const slowTimer = window.setTimeout(() => setIsSlowSend(true), 2500);

    try {
      let result: { ok: boolean; data: ContactApiResponse };

      if (APPS_SCRIPT_URL) {
        result = await fetchJsonWithRetry(
          APPS_SCRIPT_URL,
          {
            method: 'POST',
            // text/plain avoids CORS preflight latency with Google Apps Script Web Apps
            headers: {
              'Content-Type': 'text/plain;charset=utf-8',
            },
            body: JSON.stringify({
              name: trimmedName,
              company: trimmedCompany,
              email: trimmedEmail,
              subject: trimmedTopic,
              message: trimmedMessage,
              submittedAt,
              sourceUrl: pageUrl,
              sourceLabel,
              _honey: '',
            }),
          },
          { maxAttempts: 2, timeoutMs: 10000, externalSignal: requestController.signal }
        );
      } else {
        // FormData avoids the CORS OPTIONS preflight round-trip for faster delivery
        const formData = new FormData();
        formData.append('_subject', fullEmailSubject);
        formData.append('_replyto', trimmedEmail);
        formData.append('_template', 'table');
        formData.append('_captcha', 'false');
        formData.append('_url', pageUrl);
        formData.append('_honey', '');
        formData.append('Sender Name', trimmedName);
        if (trimmedCompany) {
          formData.append('Company', trimmedCompany);
        }
        formData.append('Sender Email', trimmedEmail);
        formData.append('Subject', trimmedTopic);
        formData.append('Message', trimmedMessage);
        formData.append('Submitted On', submittedAt);
        formData.append('Source', sourceLabel);

        result = await fetchJsonWithRetry(
          `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`,
          {
            method: 'POST',
            referrerPolicy: 'origin',
            headers: {
              Accept: 'application/json',
            },
            body: formData,
          },
          { maxAttempts: 1, timeoutMs: 8000, externalSignal: requestController.signal }
        );
      }

      const { ok, data } = result;
      const apiMessage = String(data.message ?? '');
      const isSuccess =
        ok && (data.success === true || String(data.success).toLowerCase() === 'true');
      const needsActivation =
        data.needsActivation === true || /activat|confirm/i.test(apiMessage);

      if (needsActivation) {
        setSubmitStatus('needs-activation');
        setStatusMessage(
          apiMessage ||
            `One-time verification sent to ${RECIPIENT_EMAIL}. Open your Gmail (Inbox or Spam) and click "Activate Form" once — every message after that delivers straight into your inbox.`
        );
        return;
      }

      if (isSuccess) {
        setSubmitStatus('sent');
        setStatusMessage('The form was submitted successfully.');
        void saveContactLead({
          name: trimmedName,
          company: trimmedCompany,
          email: trimmedEmail,
          purpose: trimmedTopic,
          message: trimmedMessage,
        }).catch(() => {});
        void trackVisitorEvent(
          'click',
          'contact_form_submit',
          `Contact Lead: ${trimmedTopic}`
        ).catch(() => {});
        setName('');
        setCompany('');
        setEmail('');
        setSubject('');
        setMessage('');
        setFallbackMailto('');
        setFallbackGmailUrl('');
        return;
      }

      setSubmitStatus('error');
      setStatusMessage(
        apiMessage ||
          `Automatic delivery could not complete right now. Send this pre-formatted email directly to ${RECIPIENT_EMAIL} below.`
      );
    } catch (err) {
      const errCode = err instanceof Error ? err.message : '';
      if (errCode === 'CANCELLED') {
        setSubmitStatus('idle');
        return;
      }
      setSubmitStatus('error');
      setStatusMessage(
        errCode === 'TIMEOUT'
          ? `The mail server took longer than expected to respond. You can try again or send your pre-formatted email instantly via Gmail to ${RECIPIENT_EMAIL} below.`
          : `Network issue while sending automatically. Use Gmail or your email app below to send the formatted message straight to ${RECIPIENT_EMAIL}.`
      );
    } finally {
      window.clearTimeout(slowTimer);
      setIsSlowSend(false);
      if (activeRequestRef.current === requestController) {
        activeRequestRef.current = null;
      }
    }
  };

  const handleDownloadResume = async () => {
    await downloadResumePdf();
    setDownloaded(true);
    showFeedback('Downloaded Suraj_Kumar_Resume.pdf');
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  const handleCopyContact = async (label: string, value: string) => {
    await copyToClipboard(value);
    showFeedback(`${label} copied: ${value}`);
  };

  const socials = [
    {
      label: 'Email',
      href: `mailto:${RECIPIENT_EMAIL}`,
      copyValue: RECIPIENT_EMAIL,
      color: '#EA4335',
      icon: Mail,
    },
    {
      label: 'LinkedIn',
      href: PROFILE.linkedin,
      copyValue: '',
      color: '#0077B5',
      icon: Linkedin,
    },
    {
      label: 'Call',
      href: `tel:${PROFILE.phone.replace(/\s+/g, '')}`,
      copyValue: PROFILE.phone,
      color: '#00d4ff',
      icon: Phone,
    },
  ];

  return (
    <section
      id="contact"
      className="relative z-10 w-full py-24 border-t border-white/[0.08]"
      style={{
        background: 'radial-gradient(ellipse at top, rgba(10,12,18,0.48), rgba(14,16,24,0.68))',
      }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <Card3D
          maxTilt={3.5}
          glowColor="#00d4ff"
          className="rounded-[24px] bg-[#10131d]/78 border border-white/15 backdrop-blur-xl p-7 sm:p-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {/* Left Column */}
            <div className="flex flex-col justify-center gap-4">
              <h2 className="text-3xl sm:text-4xl font-extrabold gradient-text">
                Let&apos;s Connect
              </h2>
              <p className="text-lg font-medium text-[#e2e8f0]">
                Looking for someone who bridges product thinking, analytics, and real-world
                operations?
              </p>
              <p className="text-sm sm:text-base text-[#b3b3b3] leading-relaxed">
                I&apos;m always glad to talk about Associate Product Manager, Product Analytics,
                Power BI strategy, or practical AI product roles. Send a quick note using the form —
                it delivers directly to{' '}
                <span className="text-white font-medium">{RECIPIENT_EMAIL}</span> in a structured
                email format, and I reply personally.
              </p>

              <div className="text-xs sm:text-sm text-[#b3b3b3] space-y-1.5 pt-1 font-mono tabular-nums">
                <p>
                  Phone: <span className="text-white">{PROFILE.phone}</span>
                </p>
                <p>
                  Location: <span className="font-sans text-white">{PROFILE.location}</span>
                </p>
                <p>
                  Email: <span className="font-sans text-[#00d4ff]">{RECIPIENT_EMAIL}</span>
                </p>
              </div>

              {/* 3D Glowing Social Buttons */}
              <div className="flex flex-wrap gap-3 pt-3">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.href}
                      target={s.href.startsWith('http') ? '_blank' : undefined}
                      rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                      onClick={() => {
                        if (s.copyValue) {
                          void handleCopyContact(s.label, s.copyValue);
                        }
                      }}
                      className="btn-3d btn-3d-social text-sm"
                      style={{ ['--glow' as string]: s.color }}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{s.label}</span>
                    </a>
                  );
                })}

                <button
                  type="button"
                  onClick={handleDownloadResume}
                  className="btn-3d btn-3d-social text-sm"
                  style={{ ['--glow' as string]: '#9d4edd' }}
                >
                  {downloaded ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span>Downloaded!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Resume PDF</span>
                    </>
                  )}
                </button>
              </div>

              {actionFeedback && (
                <p className="text-xs font-medium text-[#00d4ff] pt-1">{actionFeedback}</p>
              )}
            </div>

            {/* Right Column: Floating-Label Contact Form */}
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <div className="relative">
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder=" "
                  value={name}
                  onChange={(e) => {
                    clearSentNotice();
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className="floating-input"
                />
                <label htmlFor="contact-name" className="floating-label">
                  Name *
                </label>
                {errors.name && <p className="text-xs text-[#ff6b6b] mt-1.5">{errors.name}</p>}
              </div>

              <div className="relative">
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder=" "
                  value={email}
                  onChange={(e) => {
                    clearSentNotice();
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className="floating-input"
                />
                <label htmlFor="contact-email" className="floating-label">
                  Email *
                </label>
                {errors.email && <p className="text-xs text-[#ff6b6b] mt-1.5">{errors.email}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    maxLength={120}
                    placeholder=" "
                    value={company}
                    onChange={(e) => {
                      clearSentNotice();
                      setCompany(e.target.value);
                    }}
                    className="floating-input"
                  />
                  <label htmlFor="contact-company" className="floating-label">
                    Company (Optional)
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    maxLength={120}
                    placeholder=" "
                    value={subject}
                    onChange={(e) => {
                      clearSentNotice();
                      setSubject(e.target.value);
                    }}
                    className="floating-input"
                  />
                  <label htmlFor="contact-subject" className="floating-label">
                    Purpose / Subject (Optional)
                  </label>
                </div>
              </div>

              <div className="relative">
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  maxLength={500}
                  placeholder=" "
                  value={message}
                  onChange={(e) => {
                    clearSentNotice();
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  className="floating-input"
                />
                <label htmlFor="contact-message" className="floating-label">
                  Message * (Max 500)
                </label>
                <div className="text-right text-xs font-mono tabular-nums text-[#b3b3b3] mt-1">
                  {message.length}/500
                </div>
                {errors.message && <p className="text-xs text-[#ff6b6b] mt-1">{errors.message}</p>}
              </div>

              <AnimatePresence mode="wait">
                {submitStatus === 'sent' && (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-center gap-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/35 px-4 py-3.5 text-sm font-semibold text-emerald-300"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </motion.div>
                )}

                {submitStatus === 'needs-activation' && (
                  <motion.div
                    key="needs-activation"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex flex-col gap-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-3.5 text-xs sm:text-sm text-amber-200"
                  >
                    <div className="flex items-start gap-2.5">
                      <Mail className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
                      <span>{statusMessage}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 ml-6">
                      {fallbackGmailUrl && (
                        <a
                          href={fallbackGmailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-3d btn-3d-outline !py-1.5 !px-3 text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send Now via Gmail</span>
                        </a>
                      )}
                      {fallbackMailto && (
                        <a
                          href={fallbackMailto}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00d4ff] hover:underline"
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open Email App</span>
                        </a>
                      )}
                    </div>
                  </motion.div>
                )}

                {submitStatus === 'error' && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex flex-col gap-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-3.5 text-xs sm:text-sm text-rose-200"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle
                        className="w-4 h-4 shrink-0 mt-0.5 text-rose-300"
                        aria-hidden="true"
                      />
                      <span>{statusMessage}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 ml-6">
                      {fallbackGmailUrl && (
                        <a
                          href={fallbackGmailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-3d btn-3d-outline !py-1.5 !px-3 text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send via Gmail to {RECIPIENT_EMAIL}</span>
                        </a>
                      )}
                      {fallbackMailto && (
                        <a
                          href={fallbackMailto}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00d4ff] hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open Default Email App</span>
                        </a>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={submitStatus === 'sending'}
                className="btn-3d btn-3d-primary w-full text-sm sm:text-base disabled:opacity-70 disabled:cursor-wait"
              >
                {submitStatus === 'sending' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>
                      {isSlowSend ? 'Still connecting — almost there...' : `Sending to ${RECIPIENT_EMAIL}...`}
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{submitStatus === 'sent' ? 'Send Another Message' : 'Send Message'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </Card3D>
      </div>
    </section>
  );
}
