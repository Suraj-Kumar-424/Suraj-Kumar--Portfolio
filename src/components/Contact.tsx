import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Linkedin,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/resumeData';
import { copyToClipboard, downloadResumePdf } from '../utils/portfolioActions';
import Card3D from './Card3D';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'needs-activation' | 'error';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [fallbackMailto, setFallbackMailto] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');
  const [downloaded, setDownloaded] = useState(false);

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

  const buildMailtoHref = (senderName: string, senderEmail: string, bodyText: string) => {
    const subject = encodeURIComponent(`Portfolio Message from ${senderName}`);
    const body = encodeURIComponent(
      `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${bodyText}`
    );
    return `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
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
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    setErrors({});
    setSubmitStatus('sending');
    setStatusMessage('');
    setFallbackMailto(buildMailtoHref(trimmedName, trimmedEmail, trimmedMessage));

    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(PROFILE.email)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
            _subject: `New Portfolio Message from ${trimmedName}`,
            _replyto: trimmedEmail,
            _template: 'table',
            _captcha: 'false',
          }),
        }
      );

      let data: { success?: boolean | string; message?: string } = {};
      try {
        data = (await response.json()) as { success?: boolean | string; message?: string };
      } catch {
        data = {};
      }

      const apiMessage = String(data.message ?? '');
      const isSuccess =
        response.ok && (data.success === true || String(data.success).toLowerCase() === 'true');
      const needsActivation = /activat/i.test(apiMessage);

      if (needsActivation) {
        setSubmitStatus('needs-activation');
        setStatusMessage(
          `One-time activation email sent to ${PROFILE.email}. Open your Gmail inbox, click "Activate Form", and all messages will deliver directly to your mail.`
        );
        return;
      }

      if (isSuccess) {
        setSubmitStatus('sent');
        setStatusMessage(
          `Message delivered to ${PROFILE.email}! Thank you for reaching out to ${PROFILE.name}.`
        );
        setName('');
        setEmail('');
        setMessage('');
        setFallbackMailto('');
        return;
      }

      setSubmitStatus('error');
      setStatusMessage(
        apiMessage || `Could not deliver automatically right now. You can send directly to ${PROFILE.email} below.`
      );
    } catch {
      setSubmitStatus('error');
      setStatusMessage(
        `Network issue while sending. Click below to send your message directly to ${PROFILE.email}.`
      );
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
      href: `mailto:${PROFILE.email}`,
      copyValue: PROFILE.email,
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
          {/* Left Column (Cloned from reference contact-card left) */}
          <div className="flex flex-col justify-center gap-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold gradient-text">
              Let&apos;s Connect
            </h2>
            <p className="text-lg font-medium text-[#e2e8f0]">
              Looking for someone who bridges product thinking, analytics, and real-world operations?
            </p>
            <p className="text-sm sm:text-base text-[#b3b3b3] leading-relaxed">
              I&apos;m always glad to talk about Associate Product Manager, Product Analytics, Power
              BI strategy, or practical AI product roles. Send a quick note using the form — it goes
              straight to my inbox, and I reply personally.
            </p>

            <div className="text-xs sm:text-sm text-[#b3b3b3] space-y-1.5 pt-1 font-mono tabular-nums">
              <p>
                Phone: <span className="text-white">{PROFILE.phone}</span>
              </p>
              <p>
                Location: <span className="font-sans text-white">{PROFILE.location}</span>
              </p>
              <p>
                Email: <span className="font-sans text-[#00d4ff]">{PROFILE.email}</span>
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

          {/* Right Column: Floating-Label Contact Form (Cloned from reference contact-card right) */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="relative">
              <input
                id="contact-name"
                type="text"
                placeholder=" "
                value={name}
                onChange={(e) => {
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
                type="email"
                placeholder=" "
                value={email}
                onChange={(e) => {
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

            <div className="relative">
              <textarea
                id="contact-message"
                rows={4}
                maxLength={500}
                placeholder=" "
                value={message}
                onChange={(e) => {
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
                  className="flex items-start gap-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-300"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </motion.div>
              )}

              {submitStatus === 'needs-activation' && (
                <motion.div
                  key="needs-activation"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex flex-col gap-2 rounded-xl bg-amber-500/15 border border-amber-400/40 px-4 py-3 text-xs sm:text-sm text-amber-200"
                >
                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </div>
                  {fallbackMailto && (
                    <a
                      href={fallbackMailto}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00d4ff] hover:underline self-start ml-6"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Or open directly in your email app</span>
                    </a>
                  )}
                </motion.div>
              )}

              {submitStatus === 'error' && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex flex-col gap-2 rounded-xl bg-rose-500/15 border border-rose-400/40 px-4 py-3 text-xs sm:text-sm text-rose-200"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </div>
                  {fallbackMailto && (
                    <a
                      href={fallbackMailto}
                      className="btn-3d btn-3d-outline !py-1.5 !px-3 text-xs self-start ml-6"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Send via Email App to {PROFILE.email}</span>
                    </a>
                  )}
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
                  <span>Sending to {PROFILE.email}...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{submitStatus === 'sent' ? 'Message Sent' : 'Send Message'}</span>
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
