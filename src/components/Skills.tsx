import { useState } from 'react';
import { ChevronDown, Wrench } from 'lucide-react';
import { ALL_TOOLS_LIST, COMPETENCIES, SKILL_TILES, SkillTile } from '../data/resumeData';

const SKILL_GROUPS: { title: string; category: SkillTile['category'] }[] = [
  { title: 'Analytics & BI', category: 'analytics' },
  { title: 'Product & Agile', category: 'product' },
  { title: 'AI & Modern Workflows', category: 'ai-tools' },
];

export default function Skills() {
  const [showAllTools, setShowAllTools] = useState(false);
  const [showCompetencies, setShowCompetencies] = useState(false);

  return (
    <section
      id="skills"
      className="w-full bg-[#EFECE6] text-[#1F1D18] py-20 sm:py-24 border-b border-black/[0.08]"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="cozy-kicker mb-2">Toolkit &amp; Craft</p>
          <h2 className="cozy-heading mb-4">Skills &amp; daily tools</h2>
          <p className="text-sm sm:text-base text-[#5C5850]">
            The analytical stack, product rituals, and AI tools I use every week.
          </p>
        </div>

        {/* 3 Warm Grouped Skill Grids */}
        <div className="space-y-12 max-w-4xl mx-auto">
          {SKILL_GROUPS.map((group) => {
            const items = SKILL_TILES.filter((tile) => tile.category === group.category);
            return (
              <div key={group.category}>
                <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[#3D5A4C] mb-5 text-center sm:text-left">
                  {group.title}
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
                  {items.map((tile) => (
                    <div
                      key={tile.name}
                      className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white border border-black/[0.08] p-5 shadow-[0_2px_12px_rgba(31,29,24,0.03)] hover:border-[#3D5A4C]/40 transition-colors"
                    >
                      <div
                        className="w-11 h-11 rounded-xl bg-[#E8EFEA] text-[#3D5A4C] font-mono font-semibold text-xs flex items-center justify-center tracking-wider"
                        title={tile.name}
                      >
                        {tile.shortCode}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-[#1F1D18] text-center">
                        {tile.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Secondary Expandable Panels */}
        <div className="max-w-4xl mx-auto mt-14 space-y-4">
          <div className="rounded-2xl bg-white border border-black/[0.08] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1F1D18]">
                  How I Work ({COMPETENCIES.length} Core Competencies)
                </h3>
                <p className="text-xs sm:text-sm text-[#5C5850] mt-0.5">
                  Product strategy, discovery, analytics, agile delivery, and practical AI systems.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompetencies((prev) => !prev)}
                aria-expanded={showCompetencies}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F5F0] hover:bg-[#E8EFEA] border border-black/12 hover:border-[#3D5A4C]/40 text-[#1F1D18] hover:text-[#3D5A4C] px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
              >
                <span>{showCompetencies ? 'Hide Competencies' : 'View Competencies'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showCompetencies ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {showCompetencies && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-5 border-t border-black/[0.08]">
                {COMPETENCIES.map((comp) => (
                  <div
                    key={comp.title}
                    className="rounded-xl bg-[#F7F5F0] border border-black/[0.08] p-4"
                  >
                    <h4 className="text-sm font-bold text-[#1F1D18] mb-1.5">{comp.title}</h4>
                    <p className="text-xs text-[#5C5850] leading-relaxed mb-2.5">
                      {comp.description}
                    </p>
                    <p className="text-[11px] font-mono text-[#3D5A4C] leading-relaxed pt-2 border-t border-black/[0.08]">
                      {comp.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-black/[0.08] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Wrench className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-bold text-[#1F1D18]">
                  Full Toolkit ({ALL_TOOLS_LIST.length} Tools)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAllTools((prev) => !prev)}
                aria-expanded={showAllTools}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F5F0] hover:bg-[#E8EFEA] border border-black/12 hover:border-[#3D5A4C]/40 text-[#1F1D18] hover:text-[#3D5A4C] px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
              >
                <span>{showAllTools ? 'Hide List' : `View All ${ALL_TOOLS_LIST.length}`}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showAllTools ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {showAllTools && (
              <p className="mt-4 pt-4 border-t border-black/[0.08] text-xs sm:text-sm text-[#5C5850] leading-7">
                {ALL_TOOLS_LIST.map((tool, idx) => (
                  <span key={tool}>
                    <span className="font-medium text-[#1F1D18]">{tool}</span>
                    {idx < ALL_TOOLS_LIST.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-[#9B958B]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
