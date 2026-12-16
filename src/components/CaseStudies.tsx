import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  GitBranch,
  Layers,
  Lightbulb,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  CASE_STUDIES,
  CASE_STUDY_OUTCOMES,
  NEXT_GEN_DPMS_FORMULA,
  NEXT_GEN_DPMS_PILLARS,
} from '../data/resumeData';
import { trackProjectEngagement } from '../utils/visitorTracker';
import Card3D from './Card3D';

type CaseStudyTrack = 'operational' | 'next-gen';

const STUDY_ICONS = [
  ShieldCheck,
  ClipboardCheck,
  Users,
  Navigation,
  MapPin,
];

const NEXT_GEN_ICONS = [
  Activity,
  Layers,
  GitBranch,
  BrainCircuit,
];

export default function CaseStudies() {
  const [activeTrack, setActiveTrack] = useState<CaseStudyTrack>('operational');
  const [selectedId, setSelectedId] = useState<string>(CASE_STUDIES[0].id);
  const [selectedNextGenId, setSelectedNextGenId] = useState<string>(NEXT_GEN_DPMS_PILLARS[0].id);

  const selectedStudy =
    CASE_STUDIES.find((item) => item.id === selectedId) ?? CASE_STUDIES[0];
  const selectedNextGen =
    NEXT_GEN_DPMS_PILLARS.find((item) => item.id === selectedNextGenId) ??
    NEXT_GEN_DPMS_PILLARS[0];

  const handleSelectStudy = (study: (typeof CASE_STUDIES)[number]) => {
    setSelectedId(study.id);
    void trackProjectEngagement(study.id, study.title, 'Case Study', 'view').catch(() => {});
  };

  const handleSelectNextGen = (pillar: (typeof NEXT_GEN_DPMS_PILLARS)[number]) => {
    setSelectedNextGenId(pillar.id);
    void trackProjectEngagement(pillar.id, pillar.shortTitle, 'Case Study', 'view').catch(() => {});
  };

  const handleSelectTrack = (track: CaseStudyTrack) => {
    setActiveTrack(track);
    if (track === 'next-gen') {
      const firstPillar = NEXT_GEN_DPMS_PILLARS.find((p) => p.id === selectedNextGenId) ?? NEXT_GEN_DPMS_PILLARS[0];
      void trackProjectEngagement(firstPillar.id, firstPillar.shortTitle, 'Case Study', 'view').catch(
        () => {}
      );
    }
  };

  return (
    <section
      id="case-studies"
      aria-label="DPMS Product Case Studies"
      className="relative z-10 w-full py-24 bg-[#090c13]/58 border-t border-white/[0.08]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Section Header + Clean 2-Deck Switcher */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-[#00d4ff] mb-2">
              {activeTrack === 'operational'
                ? 'DPMS · Real Data, Real Insights, Real Impact'
                : 'Next-Gen DPMS · Problem → Solution → Impact'}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]">
              Product <span className="gradient-text">Case Studies</span>
            </h2>
            <p className="text-sm sm:text-base text-[#b3b3b3] leading-relaxed mt-3">
              {activeTrack === 'operational'
                ? 'Five real operational problems surfaced through Desire Project Management System (DPMS) field data — and the exact product guardrails, workflows, and GIS visibility we shipped to solve them.'
                : 'Product strategy blueprint showing how Next-Gen DPMS enables faster project execution by uniting live system-driven dashboards, five connected operational pillars, a BOQ-wise WBS baseline, and proactive AI intelligence.'}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5 shrink-0"
            role="tablist"
            aria-label="Case study collections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'operational'}
              onClick={() => handleSelectTrack('operational')}
              className={`btn-3d text-xs sm:text-sm !py-2.5 !px-4 ${
                activeTrack === 'operational' ? 'btn-3d-primary' : 'btn-3d-glass'
              }`}
            >
              <span>DPMS Operational Impact</span>
              <span className="font-mono text-[11px] opacity-80">(05)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'next-gen'}
              onClick={() => handleSelectTrack('next-gen')}
              className={`btn-3d text-xs sm:text-sm !py-2.5 !px-4 ${
                activeTrack === 'next-gen' ? 'btn-3d-primary' : 'btn-3d-glass'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Next-Gen DPMS Execution</span>
              <span className="font-mono text-[11px] opacity-80">(04)</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTrack === 'operational' ? (
            <motion.div
              key="track-operational"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              {/* Interactive Case Study Selector Tabs */}
              <div
                className="flex flex-wrap items-center gap-2.5 mb-8"
                role="tablist"
                aria-label="Select a DPMS operational case study"
              >
                {CASE_STUDIES.map((study) => {
                  const isActive = study.id === selectedStudy.id;
                  return (
                    <button
                      key={study.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectStudy(study)}
                      className={`btn-3d text-xs sm:text-sm !py-2 !px-3.5 ${
                        isActive ? 'btn-3d-glass-active' : 'btn-3d-glass'
                      }`}
                    >
                      <span className="font-mono text-[#00d4ff]">{study.number}</span>
                      <span>{study.title}</span>
                    </button>
                  );
                })}
              </div>

              {/* Featured Active Case Study Breakdown (Data Signal -> Insight -> Action) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedStudy.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-8"
                >
                  <Card3D
                    maxTilt={3}
                    glowColor={selectedStudy.accent}
                    className="rounded-[24px] bg-[#10131d]/85 backdrop-blur-xl border border-white/15 p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-white/10">
                      <div>
                        <p className="text-xs font-mono text-[#00d4ff]">
                          Case Study {selectedStudy.number} of 0{CASE_STUDIES.length}
                        </p>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                          {selectedStudy.title}
                        </h3>
                        <p className="text-sm text-[#b3b3b3] mt-1">{selectedStudy.goal}</p>
                      </div>

                      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-300">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Outcome: {selectedStudy.outcome}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#00d4ff]">
                          <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>01. Data Signal (What DPMS Showed)</span>
                        </div>
                        <p className="text-sm text-[#d4d8e0] leading-relaxed">
                          {selectedStudy.dataSignal}
                        </p>
                      </div>

                      <div className="space-y-2 md:border-l md:border-white/10 md:pl-6">
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                          <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>02. Management Insight (What It Meant)</span>
                        </div>
                        <p className="text-sm text-[#d4d8e0] leading-relaxed">
                          {selectedStudy.managementInsight}
                        </p>
                      </div>

                      <div className="space-y-2 md:border-l md:border-white/10 md:pl-6">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#c084fc]">
                          <Cog className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>03. Action (What We Shipped)</span>
                        </div>
                        <p className="text-sm text-white font-medium leading-relaxed">
                          {selectedStudy.actionImplemented}
                        </p>
                      </div>
                    </div>
                  </Card3D>
                </motion.div>
              </AnimatePresence>

              {/* Complete 5-Row Overview Matrix */}
              <div className="w-full rounded-[22px] bg-[#10131d]/75 backdrop-blur-md border border-white/12 overflow-hidden flex flex-col">
                <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 bg-[#0c1019] border-b border-white/10 text-xs font-semibold text-[#9ca3af]">
                  <div className="col-span-3">Case Study</div>
                  <div className="col-span-3 text-[#00d4ff]">Data Signal</div>
                  <div className="col-span-3 text-amber-300">Management Insight</div>
                  <div className="col-span-3 text-[#c084fc]">Action Implemented</div>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {CASE_STUDIES.map((study, idx) => {
                    const Icon = STUDY_ICONS[idx % STUDY_ICONS.length];
                    const isSelected = study.id === selectedStudy.id;
                    return (
                      <button
                        key={study.id}
                        type="button"
                        onClick={() => handleSelectStudy(study)}
                        className={`w-full text-left px-5 sm:px-6 py-4 transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start ${
                          isSelected ? 'bg-[#00d4ff]/[0.08]' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="md:col-span-3 flex items-start gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                            style={{
                              color: study.accent,
                              backgroundColor: `${study.accent}18`,
                              borderColor: `${study.accent}45`,
                            }}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white leading-snug">
                              <span className="font-mono text-xs text-[#00d4ff] mr-1.5">
                                {study.number}
                              </span>
                              {study.title}
                            </p>
                            <p className="text-xs text-[#9ca3af] mt-0.5 leading-snug">
                              {study.goal}
                            </p>
                          </div>
                        </div>

                        <div className="md:col-span-3 text-xs text-[#c4c8d1] leading-relaxed">
                          <span className="md:hidden font-semibold text-[#00d4ff] block mb-0.5">
                            Data Signal:
                          </span>
                          {study.dataSignal}
                        </div>

                        <div className="md:col-span-3 text-xs text-[#c4c8d1] leading-relaxed">
                          <span className="md:hidden font-semibold text-amber-300 block mb-0.5">
                            Management Insight:
                          </span>
                          {study.managementInsight}
                        </div>

                        <div className="md:col-span-3 text-xs text-white font-medium leading-relaxed">
                          <span className="md:hidden font-semibold text-[#c084fc] block mb-0.5">
                            Action:
                          </span>
                          {study.actionImplemented}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="px-5 sm:px-6 py-4 bg-[#0c1019]/90 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#d4d8e0]">
                    <span className="font-semibold text-[#00d4ff] mr-1">
                      Key Outcomes Delivered:
                    </span>
                    {CASE_STUDY_OUTCOMES.map((outcome, index) => (
                      <span key={outcome}>
                        <span>{outcome}</span>
                        {index < CASE_STUDY_OUTCOMES.length - 1 && (
                          <span aria-hidden="true" className="mx-2 text-white/30">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      void trackProjectEngagement(
                        selectedStudy.id,
                        selectedStudy.title,
                        'Case Study',
                        'click'
                      ).catch(() => {});
                      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="btn-3d btn-3d-primary text-xs !py-2 !px-4 shrink-0 self-start lg:self-auto"
                  >
                    <span>Discuss These Case Studies</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="track-next-gen"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              {/* Next-Gen DPMS Pillar Selector Tabs */}
              <div
                className="flex flex-wrap items-center gap-2.5 mb-8"
                role="tablist"
                aria-label="Select a Next-Gen DPMS execution pillar"
              >
                {NEXT_GEN_DPMS_PILLARS.map((pillar) => {
                  const isActive = pillar.id === selectedNextGen.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectNextGen(pillar)}
                      className={`btn-3d text-xs sm:text-sm !py-2 !px-3.5 ${
                        isActive ? 'btn-3d-glass-active' : 'btn-3d-glass'
                      }`}
                    >
                      <span className="font-mono text-[#00d4ff]">{pillar.number}</span>
                      <span>{pillar.shortTitle}</span>
                    </button>
                  );
                })}
              </div>

              {/* Featured Active Pillar Breakdown (Problem Today -> Next-Gen Solution -> Impact) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedNextGen.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-8"
                >
                  <Card3D
                    maxTilt={3}
                    glowColor={selectedNextGen.accent}
                    className="rounded-[24px] bg-[#10131d]/85 backdrop-blur-xl border border-white/15 p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-white/10">
                      <div>
                        <p className="text-xs font-mono text-[#00d4ff]">
                          How DPMS Enables Faster Project Execution · Pillar{' '}
                          {selectedNextGen.number} of 0{NEXT_GEN_DPMS_PILLARS.length}
                        </p>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                          {selectedNextGen.solutionTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-300">
                        <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{selectedNextGen.impactTitle}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>01. The Problem Today</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {selectedNextGen.problemTitle}
                        </p>
                        <p className="text-sm text-[#d4d8e0] leading-relaxed">
                          {selectedNextGen.problemDetail}
                        </p>
                      </div>

                      <div className="space-y-2 md:border-l md:border-white/10 md:pl-6">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#00d4ff]">
                          <Cog className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>02. The Next-Gen DPMS Solution</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {selectedNextGen.solutionTitle}
                        </p>
                        <p className="text-sm text-[#d4d8e0] leading-relaxed">
                          {selectedNextGen.solutionDetail}
                        </p>
                      </div>

                      <div className="space-y-2 md:border-l md:border-white/10 md:pl-6">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>03. The Impact</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {selectedNextGen.impactTitle}
                        </p>
                        <p className="text-sm text-white/90 leading-relaxed">
                          {selectedNextGen.impactDetail}
                        </p>
                      </div>
                    </div>
                  </Card3D>
                </motion.div>
              </AnimatePresence>

              {/* Complete 4-Row Next-Gen Execution Matrix */}
              <div className="w-full rounded-[22px] bg-[#10131d]/75 backdrop-blur-md border border-white/12 overflow-hidden flex flex-col">
                <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 bg-[#0c1019] border-b border-white/10 text-xs font-semibold text-[#9ca3af]">
                  <div className="col-span-2">Pillar</div>
                  <div className="col-span-3 text-rose-300">The Problem Today</div>
                  <div className="col-span-4 text-[#00d4ff]">The Next-Gen DPMS Solution</div>
                  <div className="col-span-3 text-emerald-300">The Impact</div>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {NEXT_GEN_DPMS_PILLARS.map((pillar, idx) => {
                    const Icon = NEXT_GEN_ICONS[idx % NEXT_GEN_ICONS.length];
                    const isSelected = pillar.id === selectedNextGen.id;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => handleSelectNextGen(pillar)}
                        className={`w-full text-left px-5 sm:px-6 py-4 transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start ${
                          isSelected ? 'bg-[#00d4ff]/[0.08]' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="md:col-span-2 flex items-start gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                            style={{
                              color: pillar.accent,
                              backgroundColor: `${pillar.accent}18`,
                              borderColor: `${pillar.accent}45`,
                            }}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-mono text-[#00d4ff]">{pillar.number}</p>
                            <p className="text-sm font-bold text-white leading-snug">
                              {pillar.shortTitle}
                            </p>
                          </div>
                        </div>

                        <div className="md:col-span-3 text-xs text-[#c4c8d1] leading-relaxed space-y-1">
                          <span className="md:hidden font-semibold text-rose-300 block">
                            The Problem Today:
                          </span>
                          <p className="font-semibold text-white">{pillar.problemTitle}</p>
                          <p>{pillar.problemDetail}</p>
                        </div>

                        <div className="md:col-span-4 text-xs text-[#c4c8d1] leading-relaxed space-y-1">
                          <span className="md:hidden font-semibold text-[#00d4ff] block">
                            Next-Gen DPMS Solution:
                          </span>
                          <p className="font-semibold text-white">{pillar.solutionTitle}</p>
                          <p>{pillar.solutionDetail}</p>
                        </div>

                        <div className="md:col-span-3 text-xs text-[#d4d8e0] leading-relaxed space-y-1">
                          <span className="md:hidden font-semibold text-emerald-300 block">
                            The Impact:
                          </span>
                          <p className="font-semibold text-emerald-300">{pillar.impactTitle}</p>
                          <p>{pillar.impactDetail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="px-5 sm:px-6 py-4 bg-[#0c1019]/90 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#d4d8e0]">
                    <span className="font-semibold text-[#00d4ff] mr-1">
                      Next-Gen DPMS Formula:
                    </span>
                    {NEXT_GEN_DPMS_FORMULA.map((item, index) => (
                      <span key={item}>
                        <span>{item}</span>
                        {index < NEXT_GEN_DPMS_FORMULA.length - 1 && (
                          <span aria-hidden="true" className="mx-2 text-[#00d4ff]/60">
                            +
                          </span>
                        )}
                      </span>
                    ))}
                    <span aria-hidden="true" className="mx-2 text-emerald-400 font-bold">
                      =
                    </span>
                    <span className="font-semibold text-emerald-300">
                      Faster Project Execution
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      void trackProjectEngagement(
                        selectedNextGen.id,
                        selectedNextGen.shortTitle,
                        'Case Study',
                        'click'
                      ).catch(() => {});
                      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="btn-3d btn-3d-primary text-xs !py-2 !px-4 shrink-0 self-start lg:self-auto"
                  >
                    <span>Discuss Next-Gen DPMS</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
