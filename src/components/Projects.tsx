import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Activity, ArrowRight, BarChart3, ChevronDown, FlaskConical, Workflow } from 'lucide-react';
import { PROJECTS } from '../data/resumeData';
import { trackProjectEngagement, trackVisitorEvent } from '../utils/visitorTracker';
import Card3D from './Card3D';

const PROJECT_ICONS = [Activity, BarChart3, FlaskConical, Workflow];

export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(PROJECTS[0].id);

  const handleToggleProject = (project: (typeof PROJECTS)[number], isCurrentlyOpen: boolean) => {
    setOpenId(isCurrentlyOpen ? null : project.id);
    if (!isCurrentlyOpen) {
      void trackProjectEngagement(project.id, project.title, 'Project', 'view').catch(() => {});
    }
  };

  return (
    <section
      id="projects"
      className="relative z-10 w-full py-24 bg-[#090c13]/52 border-t border-white/[0.08]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="section-title mb-4"
        >
          Key Product Initiatives &amp; Projects
        </motion.h2>
        <p className="text-center text-sm sm:text-base text-[#b3b3b3] max-w-2xl mx-auto mb-12">
          Selected analytics suites, experimentation programs, and operational products I have helped shape and deliver.
        </p>

        {/* 3D Animated Accordion Stack */}
        <div className="flex flex-col gap-5">
          {PROJECTS.map((project, idx) => {
            const Icon = PROJECT_ICONS[idx % PROJECT_ICONS.length];
            const isOpen = openId === project.id;

            return (
              <Card3D
                key={project.id}
                delay={idx * 0.08}
                maxTilt={4}
                glowColor={idx % 2 === 0 ? '#00d4ff' : '#9d4edd'}
                className={`rounded-[20px] bg-[#10131d]/78 backdrop-blur-md border transition-colors overflow-hidden ${
                  isOpen ? 'border-[#00d4ff]/60' : 'border-white/12'
                }`}
              >
                {/* Accordion Header */}
                <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                  <div
                    onClick={() => handleToggleProject(project, isOpen)}
                    className="flex items-start sm:items-center gap-4 cursor-pointer flex-1 min-w-0"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00d4ff]/20 to-[#9d4edd]/20 border border-white/15 flex items-center justify-center text-[#00d4ff] shrink-0">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#b3b3b3] mt-0.5">
                        {project.subtitle} <span aria-hidden="true" className="mx-1 text-white/30">·</span>{' '}
                        <span className="text-[#00d4ff]">{project.organization}</span>
                      </p>
                    </div>
                  </div>

                  {/* Tactile 3D Accordion Toggle Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleProject(project, isOpen)}
                    aria-expanded={isOpen}
                    aria-label={isOpen ? `Collapse ${project.title}` : `Expand ${project.title}`}
                    className={`btn-3d !py-2 !px-3.5 text-xs ${
                      isOpen ? 'btn-3d-glass-active' : 'btn-3d-glass'
                    }`}
                  >
                    <span className="hidden sm:inline">{isOpen ? 'Hide' : 'Explore'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Collapsible Content */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-white/[0.08]">
                        <p className="text-xs sm:text-sm font-mono tabular-nums text-[#00d4ff] mt-4 mb-3">
                          Impact: {project.impactHeadline}
                        </p>

                        <p className="text-sm text-[#c4c8d1] leading-relaxed mb-5">
                          {project.overview}
                        </p>

                        <h4 className="text-sm font-bold text-[#00d4ff] mb-2.5">
                          Key Outcomes &amp; Deliverables
                        </h4>
                        <ul className="space-y-2 mb-5">
                          {project.features.map((feat) => (
                            <li
                              key={feat}
                              className="relative pl-5 text-sm text-[#b3b3b3] leading-relaxed"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-0 text-[#00d4ff] font-bold"
                              >
                                ✓
                              </span>
                              {feat}
                            </li>
                          ))}
                        </ul>

                        <h4 className="text-sm font-bold text-[#c084fc] mb-2">
                          Methods &amp; Stack
                        </h4>
                        <p className="text-xs sm:text-sm text-[#d1d5db] font-mono">
                          {project.tech.map((t, tIdx) => (
                            <span key={t.name}>
                              <span style={{ color: t.color }}>{t.name}</span>
                              {tIdx < project.tech.length - 1 && (
                                <span aria-hidden="true" className="mx-2 text-white/30">
                                  ·
                                </span>
                              )}
                            </span>
                          ))}
                        </p>

                        <div className="pt-5">
                          <button
                            type="button"
                            onClick={() => {
                              void trackVisitorEvent(
                                'click',
                                `ask_project_${project.id}`,
                                `Ask About: ${project.title}`
                              ).catch(() => {});
                              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="btn-3d btn-3d-primary text-xs !py-2 !px-4"
                          >
                            <span>Ask Me About This Project</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card3D>
            );
          })}
        </div>
      </div>
    </section>
  );
}
