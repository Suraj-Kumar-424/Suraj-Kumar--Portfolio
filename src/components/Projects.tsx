import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { PROJECTS } from '../data/resumeData';
import { trackProjectEngagement } from '../utils/visitorTracker';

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
      className="w-full bg-[#FFFFFF] text-[#1F1D18] py-20 sm:py-24 border-y border-black/[0.08]"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="cozy-kicker mb-2">Key Initiatives</p>
          <h2 className="cozy-heading mb-4">Selected projects</h2>
          <p className="text-sm sm:text-base text-[#5C5850]">
            Analytics suites, experimentation programs, and operational systems I&apos;ve helped
            build and ship.
          </p>
        </div>

        <div className="space-y-4">
          {PROJECTS.map((project, idx) => {
            const isOpen = openId === project.id;

            return (
              <div
                key={project.id}
                className="rounded-2xl bg-[#F7F5F0]/75 border border-black/[0.08] overflow-hidden"
              >
                <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => handleToggleProject(project, isOpen)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className="text-xs font-mono text-[#3D5A4C] mb-1">
                      0{idx + 1} · {project.organization}
                    </p>
                    <h3 className="text-base sm:text-xl font-bold text-[#1F1D18] leading-snug">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5C5850] mt-1">{project.subtitle}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleProject(project, isOpen)}
                    aria-expanded={isOpen}
                    aria-label={isOpen ? `Collapse ${project.title}` : `Expand ${project.title}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/15 hover:border-[#3D5A4C] hover:text-[#3D5A4C] text-[#1F1D18] px-3.5 py-2 text-xs font-semibold shrink-0 cursor-pointer transition-colors"
                  >
                    <span className="hidden sm:inline">{isOpen ? 'Hide' : 'Read More'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-6 pt-5 border-t border-black/[0.08] bg-white">
                        <p className="font-mono tabular-nums text-xs sm:text-sm font-medium text-[#3D5A4C] mb-3">
                          Impact: {project.impactHeadline}
                        </p>

                        <p className="text-sm text-[#4A463F] leading-relaxed mb-5">
                          {project.overview}
                        </p>

                        <h4 className="text-xs font-mono uppercase tracking-[0.12em] text-[#5C5850] mb-2.5">
                          Key Outcomes &amp; Deliverables
                        </h4>
                        <ul className="space-y-2 mb-5">
                          {project.features.map((feat) => (
                            <li
                              key={feat}
                              className="relative pl-5 text-sm text-[#4A463F] leading-relaxed"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-0 font-semibold text-[#3D5A4C]"
                              >
                                —
                              </span>
                              {feat}
                            </li>
                          ))}
                        </ul>

                        <p className="text-xs font-mono text-[#706B62] pt-3 border-t border-black/[0.08]">
                          <span className="font-semibold text-[#1F1D18] mr-2">
                            Methods &amp; Stack:
                          </span>
                          {project.tech.map((t) => t.name).join(' · ')}
                        </p>

                        <div className="pt-5">
                          <button
                            type="button"
                            onClick={() => {
                              void trackProjectEngagement(
                                project.id,
                                project.title,
                                'Project',
                                'click'
                              ).catch(() => {});
                              document
                                .getElementById('contact')
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="cozy-btn-outline !text-xs !py-2.5 !px-4"
                          >
                            <span>Ask Me About This Project</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#3D5A4C]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
