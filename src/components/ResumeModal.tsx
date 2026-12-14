import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Download, FileText, Printer, X } from 'lucide-react';
import {
  ALL_TOOLS_LIST,
  CERTIFICATIONS,
  COMPETENCIES,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  RESUME_PDF_PATH,
} from '../data/resumeData';
import { downloadResumePdf } from '../utils/portfolioActions';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  const [viewMode, setViewMode] = useState<'formatted' | 'pdf'>('formatted');
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleDownload = async () => {
    await downloadResumePdf();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Suraj Kumar Resume Viewer"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[960px] h-[88vh] rounded-[24px] bg-[#12141c] border border-white/15 shadow-[0_28px_70px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden"
          >
            {/* Header Toolbar */}
            <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0e1017]">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-[#00d4ff] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-white truncate">
                    {PROFILE.name} — Resume
                  </h3>
                  <p className="text-xs text-[#b3b3b3] truncate">{PROFILE.role}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('formatted')}
                  className={`btn-3d !py-1.5 !px-3 text-xs ${
                    viewMode === 'formatted' ? 'btn-3d-glass-active' : 'btn-3d-glass'
                  }`}
                >
                  Interactive View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('pdf')}
                  className={`btn-3d !py-1.5 !px-3 text-xs ${
                    viewMode === 'pdf' ? 'btn-3d-glass-active' : 'btn-3d-glass'
                  }`}
                >
                  Original PDF
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="hidden sm:inline-flex btn-3d btn-3d-glass !py-1.5 !px-3 text-xs"
                >
                  <Printer className="w-3.5 h-3.5 text-[#00d4ff]" aria-hidden="true" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-3d btn-3d-primary !py-1.5 !px-3.5 text-xs"
                >
                  {downloaded ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Downloaded!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="btn-3d btn-3d-glass !p-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto bg-[#171a24] p-4 sm:p-8">
              {viewMode === 'formatted' ? (
                <article className="max-w-[820px] mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-10 space-y-6">
                  {/* Resume Header */}
                  <header className="text-center border-b-2 border-[#1e3a5f] pb-4">
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#1e3a5f]">
                      {PROFILE.name.toUpperCase()}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                      <span className="font-mono">{PROFILE.phone}</span> · {PROFILE.location} ·{' '}
                      <a href={`mailto:${PROFILE.email}`} className="text-[#1e3a5f] underline">
                        {PROFILE.email}
                      </a>{' '}
                      ·{' '}
                      <a
                        href={PROFILE.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1e3a5f] underline"
                      >
                        LinkedIn
                      </a>
                    </p>
                  </header>

                  {/* Summary */}
                  <section>
                    <h3 className="text-xs font-extrabold tracking-[0.18em] text-[#1e3a5f] border-b border-[#1e3a5f]/40 pb-1 mb-2">
                      PROFESSIONAL SUMMARY
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {PROFILE.summary}
                    </p>
                  </section>

                  {/* Experience */}
                  <section>
                    <h3 className="text-xs font-extrabold tracking-[0.18em] text-[#1e3a5f] border-b border-[#1e3a5f]/40 pb-1 mb-3">
                      PROFESSIONAL EXPERIENCE
                    </h3>
                    <div className="space-y-4">
                      {EXPERIENCES.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-sm font-bold text-slate-900">{exp.role}</h4>
                            <span className="text-xs font-mono text-slate-600">{exp.period}</span>
                          </div>
                          <p className="text-xs font-medium text-slate-600 mb-1.5">
                            {exp.company} | {exp.location}
                          </p>
                          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                            {exp.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Key Skills */}
                  <section>
                    <h3 className="text-xs font-extrabold tracking-[0.18em] text-[#1e3a5f] border-b border-[#1e3a5f]/40 pb-1 mb-2.5">
                      KEY SKILLS
                    </h3>
                    <div className="space-y-1.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {COMPETENCIES.map((c) => (
                        <p key={c.title}>
                          <strong className="text-slate-900">{c.title}:</strong> {c.items.join(', ')}
                        </p>
                      ))}
                      <p>
                        <strong className="text-slate-900">Tools:</strong> {ALL_TOOLS_LIST.join(', ')}
                      </p>
                    </div>
                  </section>

                  {/* Education */}
                  <section>
                    <h3 className="text-xs font-extrabold tracking-[0.18em] text-[#1e3a5f] border-b border-[#1e3a5f]/40 pb-1 mb-2.5">
                      EDUCATION
                    </h3>
                    <div className="space-y-2">
                      {EDUCATION.map((edu) => (
                        <div
                          key={edu.degree}
                          className="flex flex-wrap items-baseline justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900">{edu.degree}</p>
                            <p className="text-xs text-slate-600">{edu.institution}</p>
                          </div>
                          <span className="text-xs font-mono text-slate-600">{edu.period}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Certifications */}
                  <section>
                    <h3 className="text-xs font-extrabold tracking-[0.18em] text-[#1e3a5f] border-b border-[#1e3a5f]/40 pb-1 mb-2.5">
                      CERTIFICATIONS
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 list-disc pl-5 text-xs sm:text-[13px] text-slate-700">
                      {CERTIFICATIONS.map((c) => (
                        <li key={c.title}>{c.title}</li>
                      ))}
                    </ul>
                  </section>
                </article>
              ) : (
                <div className="w-full h-full min-h-[500px] rounded-2xl overflow-hidden border border-white/10 bg-[#10121a] flex flex-col">
                  <object
                    data={RESUME_PDF_PATH}
                    type="application/pdf"
                    className="w-full flex-1"
                  >
                    <div className="p-8 text-center flex flex-col items-center justify-center h-full gap-4">
                      <p className="text-sm text-[#c4c8d1] max-w-md">
                        Inline PDF preview is restricted in this browser frame. Switch to{' '}
                        <strong className="text-white">Interactive View</strong> or download the PDF
                        directly below.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setViewMode('formatted')}
                          className="btn-3d btn-3d-outline text-xs"
                        >
                          Switch to Interactive View
                        </button>
                        <button
                          type="button"
                          onClick={handleDownload}
                          className="btn-3d btn-3d-primary text-xs"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>
                  </object>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
