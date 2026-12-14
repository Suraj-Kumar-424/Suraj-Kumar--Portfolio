import { useState } from 'react';
import {
  BarChart2,
  Bot,
  ChevronDown,
  Compass,
  Database,
  Layers,
  Repeat,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import { ALL_TOOLS_LIST, COMPETENCIES, SKILL_TILES } from '../data/resumeData';
import Card3D from './Card3D';

type FilterType = 'all' | 'analytics' | 'product' | 'ai-tools';

const COMPETENCY_ICONS = [
  Compass,
  BarChart2,
  TrendingUp,
  Repeat,
  Layers,
  Users,
  Database,
  Bot,
];

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All Stack' },
  { id: 'analytics', label: 'Analytics & Data' },
  { id: 'product', label: 'Product & Agile' },
  { id: 'ai-tools', label: 'AI & LLM Tools' },
];

export default function Skills() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showAllTools, setShowAllTools] = useState(false);

  const filteredTiles =
    activeFilter === 'all'
      ? SKILL_TILES
      : SKILL_TILES.filter((tile) => tile.category === activeFilter);

  return (
    <section
      id="skills"
      className="relative z-10 w-full py-24 bg-[#090c13]/52 border-t border-white/[0.08]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Core Technologies & Tools */}
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold gradient-text mb-6">
              Tools &amp; Technologies
            </h2>

            {/* 3D Interactive Category Filter Buttons */}
            <div className="flex flex-wrap gap-2.5 mb-7" role="tablist" aria-label="Filter technologies">
              {FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`btn-3d text-xs sm:text-sm !py-2 !px-3.5 ${
                    activeFilter === filter.id ? 'btn-3d-glass-active' : 'btn-3d-glass'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {/* 3D Tech Tiles Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3.5">
              {filteredTiles.map((tile, idx) => (
                <Card3D
                  key={tile.name}
                  delay={Math.min(idx * 0.03, 0.25)}
                  maxTilt={10}
                  glowColor={tile.color}
                  className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-4 h-full"
                >
                  <div className="flex flex-col items-center justify-center gap-2.5 text-center h-full">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-mono font-bold text-sm border shadow-md"
                      style={{
                        color: tile.color,
                        backgroundColor: `${tile.color}1e`,
                        borderColor: `${tile.color}55`,
                      }}
                    >
                      {tile.shortCode}
                    </div>
                    <span className="text-xs font-medium text-[#e2e8f0] leading-tight">
                      {tile.name}
                    </span>
                  </div>
                </Card3D>
              ))}
            </div>

            {/* Expandable Full Tool List */}
            <div className="mt-7">
              <Card3D
                maxTilt={4}
                glowColor="#00d4ff"
                className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Wrench className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-white">
                      Full Toolkit ({ALL_TOOLS_LIST.length} Tools)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllTools((prev) => !prev)}
                    aria-expanded={showAllTools}
                    className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3.5"
                  >
                    <span>{showAllTools ? 'Hide List' : `View All ${ALL_TOOLS_LIST.length}`}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#00d4ff] transition-transform duration-200 ${
                        showAllTools ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {showAllTools && (
                  <p className="mt-4 text-xs sm:text-sm text-[#b3b3b3] leading-7">
                    {ALL_TOOLS_LIST.map((tool, index) => (
                      <span key={tool}>
                        <span className="text-[#e2e8f0] font-medium">{tool}</span>
                        {index < ALL_TOOLS_LIST.length - 1 && (
                          <span aria-hidden="true" className="mx-2 text-[#00d4ff]/50">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </p>
                )}
              </Card3D>
            </div>
          </div>

          {/* Right Column: Core Competencies */}
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold gradient-text mb-6">
              How I Work
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COMPETENCIES.map((comp, idx) => {
                const Icon = COMPETENCY_ICONS[idx % COMPETENCY_ICONS.length];
                return (
                  <Card3D
                    key={comp.title}
                    delay={Math.min(idx * 0.05, 0.3)}
                    maxTilt={7}
                    glowColor={comp.accent}
                    className="rounded-[20px] bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-5 h-full"
                  >
                    <div className="flex flex-col gap-2.5 h-full">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            color: comp.accent,
                            backgroundColor: `${comp.accent}1f`,
                            border: `1px solid ${comp.accent}50`,
                          }}
                        >
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-base font-bold text-white leading-snug">
                          {comp.title}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-[13px] text-[#c4c8d1] leading-relaxed">
                        {comp.description}
                      </p>

                      <p className="text-xs text-[#9ca3af] leading-relaxed pt-2.5 mt-auto border-t border-white/[0.08]">
                        {comp.items.join(' · ')}
                      </p>
                    </div>
                  </Card3D>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
