import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { EXPERIENCES } from '../data/resumeData';

export default function Experience() {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    [EXPERIENCES[0].id]: true,
  });

  const toggleRole = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="experience"
      className="w-full bg-[#FFFFFF] text-[#1F1D18] py-20 sm:py-24 border-y border-black/[0.08]"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="cozy-kicker mb-2">Experience</p>
          <h2 className="cozy-heading mb-4">Where I&apos;ve worked</h2>
          <p className="text-sm sm:text-base text-[#5C5850] leading-relaxed">
            9+ years turning complex operational and product data into clear workflows, reliable
            dashboards, and steady engineering delivery.
          </p>
        </div>

        <div className="space-y-4">
          {EXPERIENCES.map((exp, idx) => {
            const isExpanded = Boolean(expandedIds[exp.id]);
            return (
              <article
                key={exp.id}
                className="rounded-2xl bg-[#F7F5F0]/70 border border-black/[0.08] p-6 sm:p-7 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono tabular-nums text-[#3D5A4C] mb-1.5">
                      0{idx + 1} · {exp.period} · {exp.location}
                    </p>
                    <h3 className="text-lg sm:text-xl font-bold text-[#1F1D18] leading-snug">
                      {exp.role}
                    </h3>
                    <p className="text-sm sm:text-base font-medium text-[#5C5850] mt-1">
                      {exp.company} · {exp.type}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRole(exp.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/15 hover:border-[#3D5A4C] hover:text-[#3D5A4C] text-[#1F1D18] px-4 py-2 text-xs font-semibold shrink-0 self-start cursor-pointer transition-colors"
                  >
                    <span>{isExpanded ? 'Hide Details' : 'Read Details'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <p className="font-mono tabular-nums text-xs sm:text-sm font-medium text-[#1F1D18] mt-4">
                  {exp.metrics.join('   ·   ')}
                </p>

                <p className="text-xs text-[#706B62] mt-1.5">{exp.stack}</p>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden mt-5 pt-5 border-t border-black/[0.08] space-y-2.5"
                    >
                      {exp.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="relative pl-5 text-sm text-[#4A463F] leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-0 font-semibold text-[#3D5A4C]"
                          >
                            —
                          </span>
                          {bullet}
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
