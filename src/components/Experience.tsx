import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Briefcase, Building2, ChevronDown, ChevronUp, LineChart } from 'lucide-react';
import { EXPERIENCES } from '../data/resumeData';
import Card3D from './Card3D';

const ROLE_ICONS = [LineChart, Building2, Briefcase];

export default function Experience() {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleRole = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="experience"
      className="relative z-10 w-full py-24 bg-[#0d1018]/58 backdrop-blur-[2px] border-t border-white/[0.08]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="section-title mb-4"
        >
          Experience
        </motion.h2>
        <p className="text-center text-sm sm:text-base text-[#b3b3b3] max-w-2xl mx-auto mb-12">
          9+ years building analytics systems, leading agile product delivery, and supporting large-scale field operations.
        </p>

        <div className="flex flex-col gap-7">
          {EXPERIENCES.map((exp, idx) => {
            const Icon = ROLE_ICONS[idx % ROLE_ICONS.length];
            const isExpanded = Boolean(expandedIds[exp.id]);

            return (
              <Card3D
                key={exp.id}
                delay={idx * 0.1}
                maxTilt={5}
                glowColor={exp.glow}
                className="relative rounded-[24px] bg-[#10131d]/78 backdrop-blur-md border border-white/12 p-6 sm:p-8 overflow-hidden"
              >
                {/* Subtle Ambient Corner Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-15"
                  style={{ background: exp.glow }}
                />

                <article className="relative z-10 flex flex-col sm:flex-row gap-6">
                  {/* Left Timeline Icon + Line */}
                  <div className="flex sm:flex-col items-center gap-3 shrink-0">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center text-white border border-white/25 shadow-lg"
                      style={{
                        background: `linear-gradient(135deg, ${exp.glow}, rgba(157, 78, 221, 0.4))`,
                      }}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="hidden sm:block w-[2px] flex-1 bg-gradient-to-b from-white/25 to-transparent min-h-[40px]" />
                  </div>

                  {/* Right Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                          {exp.role}
                        </h3>
                        <p className="text-sm sm:text-base font-semibold text-[#00d4ff] mt-1">
                          {exp.company}
                        </p>
                        <p className="text-xs sm:text-sm text-[#b3b3b3] mt-1 font-mono tabular-nums">
                          {exp.period} <span aria-hidden="true" className="mx-1.5 text-white/30">·</span>{' '}
                          <span className="font-sans">{exp.location}</span>{' '}
                          <span aria-hidden="true" className="mx-1.5 text-white/30">·</span>{' '}
                          <span className="font-sans">{exp.type}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleRole(exp.id)}
                        aria-expanded={isExpanded}
                        className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3.5"
                      >
                        <span>{isExpanded ? 'Hide Details' : 'Show Details'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-[#00d4ff]" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[#00d4ff]" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {/* Clean Unboxed Impact Metrics Line */}
                    <p className="text-xs sm:text-sm font-medium text-[#e2e8f0] mt-3 font-mono tabular-nums">
                      {exp.metrics.join('  /  ')}
                    </p>

                    <p
                      className={`text-xs text-[#9ca3af] mt-2 ${
                        isExpanded ? 'pb-4 border-b border-white/[0.08]' : ''
                      }`}
                    >
                      {exp.stack}
                    </p>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden mt-4 space-y-2.5"
                        >
                          {exp.bullets.map((bullet, bIdx) => (
                            <li
                              key={bIdx}
                              className="relative pl-5 text-sm text-[#c4c8d1] leading-relaxed"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-0 text-[#00d4ff] font-bold"
                              >
                                ✓
                              </span>
                              {bullet}
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </div>
                </article>
              </Card3D>
            );
          })}
        </div>
      </div>
    </section>
  );
}
