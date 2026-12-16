import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  CASE_STUDIES,
  CASE_STUDY_OUTCOMES,
  NEXT_GEN_DPMS_FORMULA,
  NEXT_GEN_DPMS_PILLARS,
} from '../data/resumeData';
import { trackProjectEngagement } from '../utils/visitorTracker';

type CaseStudyTrack = 'operational' | 'next-gen';

export default function CaseStudies() {
  const [activeTrack, setActiveTrack] = useState<CaseStudyTrack>('operational');
  const [selectedId, setSelectedId] = useState<string>(CASE_STUDIES[0].id);
  const [selectedNextGenId, setSelectedNextGenId] = useState<string>(NEXT_GEN_DPMS_PILLARS[0].id);

  const selectedStudy = CASE_STUDIES.find((item) => item.id === selectedId) ?? CASE_STUDIES[0];
  const selectedNextGen =
    NEXT_GEN_DPMS_PILLARS.find((item) => item.id === selectedNextGenId) ??
    NEXT_GEN_DPMS_PILLARS[0];

  const handleSelectStudy = (study: (typeof CASE_STUDIES)[number]) => {
    setSelectedId(study.id);
    void trackProjectEngagement(study.id, study.title, 'Case Study', 'view').catch(() => {});
  };

  const handleSelectNextGen = (pillar: (typeof NEXT_GEN_DPMS_PILLARS)[number]) => {
    setSelectedNextGenId(pillar.id);
    void trackProjectEngagement(pillar.id, pillar.shortTitle, 'Case Study', 'view').catch(
      () => {}
    );
  };

  const handleSelectTrack = (track: CaseStudyTrack) => {
    setActiveTrack(track);
    if (track === 'next-gen') {
      const firstPillar =
        NEXT_GEN_DPMS_PILLARS.find((p) => p.id === selectedNextGenId) ?? NEXT_GEN_DPMS_PILLARS[0];
      void trackProjectEngagement(
        firstPillar.id,
        firstPillar.shortTitle,
        'Case Study',
        'view'
      ).catch(() => {});
    }
  };

  return (
    <section
      id="case-studies"
      aria-label="DPMS Product Case Studies"
      className="w-full bg-[#EFECE6] text-[#1F1D18] py-20 sm:py-24"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-3xl mx-auto mb-9">
          <p className="cozy-kicker mb-2">Case Studies</p>
          <h2 className="cozy-heading mb-4">Real problems &amp; shipped solutions</h2>
          <p className="text-sm sm:text-base text-[#5C5850] leading-relaxed">
            {activeTrack === 'operational'
              ? 'Five operational bottlenecks discovered in DPMS field data — and the practical product rules, freeze locks, and map workflows we shipped to fix them.'
              : 'Blueprint for Next-Gen DPMS execution: uniting live system-driven data, connected pillars, BOQ-wise WBS baselines, and proactive AI alerts.'}
          </p>
        </div>

        {/* Cozy Track Switcher */}
        <div
          className="flex flex-wrap items-center justify-center gap-2.5 mb-8"
          role="tablist"
          aria-label="Case study collections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'operational'}
            onClick={() => handleSelectTrack('operational')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
              activeTrack === 'operational'
                ? 'bg-[#3D5A4C] text-white border-[#3D5A4C]'
                : 'bg-white text-[#5C5850] border-black/12 hover:text-[#1F1D18] hover:border-black/25'
            }`}
          >
            DPMS Operational Impact (05)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'next-gen'}
            onClick={() => handleSelectTrack('next-gen')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
              activeTrack === 'next-gen'
                ? 'bg-[#3D5A4C] text-white border-[#3D5A4C]'
                : 'bg-white text-[#5C5850] border-black/12 hover:text-[#1F1D18] hover:border-black/25'
            }`}
          >
            Next-Gen DPMS Execution (04)
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTrack === 'operational' ? (
            <motion.div
              key="track-operational"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {/* Numbered Study Selector */}
              <div
                className="flex flex-wrap items-center justify-center gap-2 mb-7"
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
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#1F1D18] text-white border-[#1F1D18]'
                          : 'bg-white text-[#5C5850] border-black/12 hover:text-[#1F1D18]'
                      }`}
                    >
                      <span className="font-mono mr-1.5 opacity-70">{study.number}</span>
                      <span>{study.title}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Case Study Detail */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-6 sm:p-8 mb-6 shadow-[0_4px_20px_rgba(31,29,24,0.04)]">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-black/[0.08]">
                  <div>
                    <p className="text-xs font-mono text-[#3D5A4C]">
                      Case Study {selectedStudy.number} of 0{CASE_STUDIES.length}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#1F1D18] mt-1">
                      {selectedStudy.title}
                    </h3>
                    <p className="text-sm text-[#5C5850] mt-1">{selectedStudy.goal}</p>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl text-xs sm:text-sm font-semibold text-[#3D5A4C] bg-[#E8EFEA] px-3.5 py-2 border border-[#3D5A4C]/20">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{selectedStudy.outcome}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-2">
                      01 · What Data Showed
                    </p>
                    <p className="text-sm text-[#4A463F] leading-relaxed">
                      {selectedStudy.dataSignal}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-2">
                      02 · What It Meant
                    </p>
                    <p className="text-sm text-[#4A463F] leading-relaxed">
                      {selectedStudy.managementInsight}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-2">
                      03 · What We Shipped
                    </p>
                    <p className="text-sm font-medium text-[#1F1D18] leading-relaxed">
                      {selectedStudy.actionImplemented}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean 5-Row Summary Table */}
              <div className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden shadow-[0_4px_20px_rgba(31,29,24,0.03)]">
                <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 bg-[#3D5A4C] text-white text-xs font-semibold uppercase tracking-[0.08em]">
                  <div className="col-span-3">Case Study</div>
                  <div className="col-span-3">Data Signal</div>
                  <div className="col-span-3">Insight</div>
                  <div className="col-span-3">Action Shipped</div>
                </div>

                <div className="divide-y divide-black/[0.08]">
                  {CASE_STUDIES.map((study) => {
                    const isSelected = study.id === selectedStudy.id;
                    return (
                      <button
                        key={study.id}
                        type="button"
                        onClick={() => handleSelectStudy(study)}
                        className={`w-full text-left px-5 sm:px-6 py-4 transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start ${
                          isSelected ? 'bg-[#E8EFEA]/65' : 'hover:bg-[#F7F5F0]/70'
                        }`}
                      >
                        <div className="md:col-span-3">
                          <p className="text-sm font-bold text-[#1F1D18] leading-snug">
                            <span className="font-mono text-xs text-[#3D5A4C] mr-1.5">
                              {study.number}
                            </span>
                            {study.title}
                          </p>
                          <p className="text-xs text-[#5C5850] mt-0.5">{study.goal}</p>
                        </div>
                        <div className="md:col-span-3 text-xs text-[#4A463F] leading-relaxed">
                          <span className="md:hidden font-semibold text-[#1F1D18] block mb-0.5">
                            Data Signal:
                          </span>
                          {study.dataSignal}
                        </div>
                        <div className="md:col-span-3 text-xs text-[#4A463F] leading-relaxed">
                          <span className="md:hidden font-semibold text-[#1F1D18] block mb-0.5">
                            Insight:
                          </span>
                          {study.managementInsight}
                        </div>
                        <div className="md:col-span-3 text-xs font-medium text-[#1F1D18] leading-relaxed">
                          <span className="md:hidden font-semibold text-[#1F1D18] block mb-0.5">
                            Action Shipped:
                          </span>
                          {study.actionImplemented}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="px-5 sm:px-6 py-4 bg-[#F7F5F0] border-t border-black/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <p className="text-xs text-[#5C5850]">
                    <span className="font-semibold text-[#1F1D18] mr-2">Outcomes Delivered:</span>
                    {CASE_STUDY_OUTCOMES.join('  ·  ')}
                  </p>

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
                    className="cozy-btn-outline !text-xs !py-2 !px-4 shrink-0 self-start lg:self-auto"
                  >
                    <span>Discuss Case Studies</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#3D5A4C]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="track-next-gen"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {/* Next-Gen Pillar Selector */}
              <div
                className="flex flex-wrap items-center justify-center gap-2 mb-7"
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
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#1F1D18] text-white border-[#1F1D18]'
                          : 'bg-white text-[#5C5850] border-black/12 hover:text-[#1F1D18]'
                      }`}
                    >
                      <span className="font-mono mr-1.5 opacity-70">{pillar.number}</span>
                      <span>{pillar.shortTitle}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Pillar Detail */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-6 sm:p-8 mb-6 shadow-[0_4px_20px_rgba(31,29,24,0.04)]">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-black/[0.08]">
                  <div>
                    <p className="text-xs font-mono text-[#3D5A4C]">
                      Next-Gen DPMS · Pillar {selectedNextGen.number} of 0
                      {NEXT_GEN_DPMS_PILLARS.length}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#1F1D18] mt-1">
                      {selectedNextGen.solutionTitle}
                    </h3>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl text-xs sm:text-sm font-semibold text-[#3D5A4C] bg-[#E8EFEA] px-3.5 py-2 border border-[#3D5A4C]/20">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{selectedNextGen.impactTitle}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-2">
                      01 · The Problem Today
                    </p>
                    <p className="text-sm font-semibold text-[#1F1D18] mb-1">
                      {selectedNextGen.problemTitle}
                    </p>
                    <p className="text-sm text-[#4A463F] leading-relaxed">
                      {selectedNextGen.problemDetail}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-2">
                      02 · Next-Gen Solution
                    </p>
                    <p className="text-sm font-semibold text-[#1F1D18] mb-1">
                      {selectedNextGen.solutionTitle}
                    </p>
                    <p className="text-sm text-[#4A463F] leading-relaxed">
                      {selectedNextGen.solutionDetail}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-2">
                      03 · The Impact
                    </p>
                    <p className="text-sm font-semibold text-[#1F1D18] mb-1">
                      {selectedNextGen.impactTitle}
                    </p>
                    <p className="text-sm text-[#4A463F] leading-relaxed">
                      {selectedNextGen.impactDetail}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean 4-Row Matrix */}
              <div className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden shadow-[0_4px_20px_rgba(31,29,24,0.03)]">
                <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 bg-[#3D5A4C] text-white text-xs font-semibold uppercase tracking-[0.08em]">
                  <div className="col-span-2">Pillar</div>
                  <div className="col-span-3">The Problem Today</div>
                  <div className="col-span-4">Next-Gen DPMS Solution</div>
                  <div className="col-span-3">The Impact</div>
                </div>

                <div className="divide-y divide-black/[0.08]">
                  {NEXT_GEN_DPMS_PILLARS.map((pillar) => {
                    const isSelected = pillar.id === selectedNextGen.id;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => handleSelectNextGen(pillar)}
                        className={`w-full text-left px-5 sm:px-6 py-4 transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start ${
                          isSelected ? 'bg-[#E8EFEA]/65' : 'hover:bg-[#F7F5F0]/70'
                        }`}
                      >
                        <div className="md:col-span-2">
                          <p className="text-xs font-mono text-[#3D5A4C]">{pillar.number}</p>
                          <p className="text-sm font-bold text-[#1F1D18] leading-snug">
                            {pillar.shortTitle}
                          </p>
                        </div>

                        <div className="md:col-span-3 text-xs text-[#4A463F] leading-relaxed space-y-1">
                          <p className="font-semibold text-[#1F1D18]">{pillar.problemTitle}</p>
                          <p>{pillar.problemDetail}</p>
                        </div>

                        <div className="md:col-span-4 text-xs text-[#4A463F] leading-relaxed space-y-1">
                          <p className="font-semibold text-[#1F1D18]">{pillar.solutionTitle}</p>
                          <p>{pillar.solutionDetail}</p>
                        </div>

                        <div className="md:col-span-3 text-xs text-[#4A463F] leading-relaxed space-y-1">
                          <p className="font-semibold text-[#1F1D18]">{pillar.impactTitle}</p>
                          <p>{pillar.impactDetail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="px-5 sm:px-6 py-4 bg-[#F7F5F0] border-t border-black/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <p className="text-xs text-[#5C5850]">
                    <span className="font-semibold text-[#1F1D18] mr-2">Formula:</span>
                    {NEXT_GEN_DPMS_FORMULA.join(' + ')} ={' '}
                    <span className="font-semibold text-[#1F1D18]">Faster Project Execution</span>
                  </p>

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
                    className="cozy-btn-outline !text-xs !py-2 !px-4 shrink-0 self-start lg:self-auto"
                  >
                    <span>Discuss Next-Gen DPMS</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#3D5A4C]" aria-hidden="true" />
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
