import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCircle2, Download, Linkedin, Loader2, Mail, Phone } from 'lucide-react';
import { PROFILE } from '../data/resumeData';
import { copyToClipboard, downloadResumePdf } from '../utils/portfolioActions';
import { saveContactLead, trackVisitorEvent } from '../utils/visitorTracker';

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

type SubmitStatus = 'idle' | 'sending' | 'sent';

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
        throw new Error('TIMEOUT');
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
  const [actionFeedback, setActionFeedback] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [isSlowSend, setIsSlowSend] = useState(false);
  const activeRequestRef = useRef<AbortController | null>(null);
  const lastSavedLeadKeyRef = useRef<string>('');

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

    const leadDedupeKey = `${trimmedName}|${trimmedCompany}|${trimmedEmail}|${trimmedTopic}|${trimmedMessage}`;
    const saveLeadPromise =
      lastSavedLeadKeyRef.current !== leadDedupeKey
        ? (() => {
            lastSavedLeadKeyRef.current = leadDedupeKey;
            void trackVisitorEvent(
              'click',
              'contact_form_submit',
              `Contact Lead: ${trimmedTopic}`
            ).catch(() => {});
            return saveContactLead({
              name: trimmedName,
              company: trimmedCompany,
              email: trimmedEmail,
              purpose: trimmedTopic,
              message: trimmedMessage,
            }).catch(() => {});
          })()
        : Promise.resolve();

    activeRequestRef.current?.abort();
    const requestController = new AbortController();
    activeRequestRef.current = requestController;
    const slowTimer = window.setTimeout(() => setIsSlowSend(true), 2500);

    try {
      const emailPromise = APPS_SCRIPT_URL
        ? fetchJsonWithRetry(
            APPS_SCRIPT_URL,
            {
              method: 'POST',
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
            { maxAttempts: 2, timeoutMs: 8000, externalSignal: requestController.signal }
          )
        : (() => {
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

            return fetchJsonWithRetry(
              `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`,
              {
                method: 'POST',
                referrerPolicy: 'origin',
                headers: {
                  Accept: 'application/json',
                },
                body: formData,
              },
              { maxAttempts: 1, timeoutMs: 6000, externalSignal: requestController.signal }
            );
          })();

      await Promise.allSettled([saveLeadPromise, emailPromise]);

      if (requestController.signal.aborted) {
        setSubmitStatus('idle');
        return;
      }

      setSubmitStatus('sent');
      setStatusMessage('The form was submitted successfully.');
      setName('');
      setCompany('');
      setEmail('');
      setSubject('');
      setMessage('');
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

  return (
    <section
      id="contact"
      className="w-full bg-[#F7F5F0] text-[#1F1D18] py-20 sm:py-24 border-t border-black/[0.08]"
    >
      <div className="max-w-3xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="cozy-kicker mb-2">Say Hello</p>
          <h2 className="cozy-heading mb-4">Let&apos;s connect</h2>
          <p className="text-sm sm:text-base text-[#5C5850] leading-relaxed">
            Open to Associate Product Manager, Product Analytics, Power BI strategy, and AI product
            roles. Send a note below — it arrives directly at{' '}
            <span className="font-semibold text-[#1F1D18]">{RECIPIENT_EMAIL}</span>, and I reply
            personally.
          </p>
        </div>

        {/* Warm Cozy Contact Card */}
        <div className="rounded-3xl bg-white border border-black/[0.08] p-6 sm:p-9 shadow-[0_12px_36px_rgba(31,29,24,0.05)]">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[#1F1D18] mb-1.5"
                >
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Priya Sharma"
                  value={name}
                  onChange={(e) => {
                    clearSentNotice();
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className="cozy-input"
                />
                {errors.name && (
                  <p className="text-xs font-medium text-red-700 mt-1.5">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-[#1F1D18] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    clearSentNotice();
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className="cozy-input"
                />
                {errors.email && (
                  <p className="text-xs font-medium text-red-700 mt-1.5">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-company"
                  className="block text-xs font-semibold text-[#1F1D18] mb-1.5"
                >
                  Company <span className="font-normal text-[#858076]">(Optional)</span>
                </label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  maxLength={120}
                  placeholder="Organization name"
                  value={company}
                  onChange={(e) => {
                    clearSentNotice();
                    setCompany(e.target.value);
                  }}
                  className="cozy-input"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-[#1F1D18] mb-1.5"
                >
                  Topic / Purpose <span className="font-normal text-[#858076]">(Optional)</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  maxLength={120}
                  placeholder="Role, consulting, or chat"
                  value={subject}
                  onChange={(e) => {
                    clearSentNotice();
                    setSubject(e.target.value);
                  }}
                  className="cozy-input"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[#1F1D18] mb-1.5"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                maxLength={500}
                placeholder="Share a quick note about your team, role, or project..."
                value={message}
                onChange={(e) => {
                  clearSentNotice();
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                className="cozy-input"
              />
              <div className="flex items-center justify-between mt-1.5">
                <span>
                  {errors.message && (
                    <span className="text-xs font-medium text-red-700">{errors.message}</span>
                  )}
                </span>
                <span className="text-xs font-mono tabular-nums text-[#858076]">
                  {message.length}/500
                </span>
              </div>
            </div>

            {/* Success Message (only shown after submit until user types again) */}
            <AnimatePresence mode="wait">
              {submitStatus === 'sent' && (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#E8EFEA] border border-[#3D5A4C]/25 text-[#2E463B] px-4 py-3 text-sm font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3D5A4C]" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-1 flex justify-center">
              <button
                type="submit"
                disabled={submitStatus === 'sending'}
                className="cozy-btn-primary w-full sm:w-auto min-w-[180px] disabled:opacity-60 disabled:cursor-wait"
              >
                {submitStatus === 'sending' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{isSlowSend ? 'Still connecting...' : 'Sending...'}</span>
                  </>
                ) : (
                  <span>{submitStatus === 'sent' ? 'Send Another Message' : 'Send Message'}</span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Direct Contact Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm text-[#5C5850]">
          <a
            href={`mailto:${RECIPIENT_EMAIL}`}
            onClick={() => {
              void trackVisitorEvent('click', 'contact_social_email', 'Contact Social: Email').catch(
                () => {}
              );
              void handleCopyContact('Email', RECIPIENT_EMAIL);
            }}
            className="inline-flex items-center gap-1.5 hover:text-[#3D5A4C] font-medium transition-colors"
          >
            <Mail className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
            <span>{RECIPIENT_EMAIL}</span>
          </a>

          <a
            href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
            onClick={() => {
              void trackVisitorEvent('click', 'contact_social_call', 'Contact Social: Call').catch(
                () => {}
              );
              void handleCopyContact('Call', PROFILE.phone);
            }}
            className="inline-flex items-center gap-1.5 hover:text-[#3D5A4C] font-mono tabular-nums transition-colors"
          >
            <Phone className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
            <span>{PROFILE.phone}</span>
          </a>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              void trackVisitorEvent(
                'click',
                'contact_social_linkedin',
                'Contact Social: LinkedIn'
              ).catch(() => {});
            }}
            className="inline-flex items-center gap-1.5 hover:text-[#3D5A4C] font-medium transition-colors"
          >
            <Linkedin className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>

          <button
            type="button"
            onClick={handleDownloadResume}
            className="inline-flex items-center gap-1.5 hover:text-[#3D5A4C] font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <span>Downloaded</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <span>Resume PDF</span>
              </>
            )}
          </button>
        </div>

        {actionFeedback && (
          <p className="text-center text-xs font-medium text-[#3D5A4C] mt-3">{actionFeedback}</p>
        )}
      </div>
    </section>
  );
}
