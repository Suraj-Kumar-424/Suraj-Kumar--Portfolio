import { useState } from 'react';
import {
  BarChart3,
  BrainCircuit,
  Check,
  Download,
  GraduationCap,
  Kanban,
} from 'lucide-react';
import { EDUCATION, PROFILE } from '../data/resumeData';
import { downloadResumePdf, scrollToSection } from '../utils/portfolioActions';

const PILLAR_ICONS = [BarChart3, Kanban, BrainCircuit];

export default function About() {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async () => {
    await downloadResumePdf();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <section id="about" className="w-full bg-[#F7F5F0] text-[#1F1D18] py-20 sm:py-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Conversational Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="cozy-kicker mb-2">About Me</p>
          <h2 className="cozy-heading mb-5">My story &amp; how I work</h2>
        </div>

        {/* Warm Narrative Paragraphs */}
        <div className="max-w-3xl mx-auto text-center space-y-5 text-base sm:text-[17px] text-[#5C5850] leading-[1.8]">
          {PROFILE.aboutStory.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Gentle Centered Actions */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-9">
          <button
            type="button"
            onClick={() => scrollToSection('experience')}
            className="cozy-btn-outline"
          >
            See My Experience
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#3D5A4C] hover:text-[#2E463B] underline underline-offset-4 cursor-pointer transition-colors px-2 py-2"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Resume Downloaded</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Full Resume</span>
              </>
            )}
          </button>
        </div>

        {/* 3 Cozy Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14">
          {PROFILE.pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-2xl border border-black/[0.08] p-6 sm:p-7 shadow-[0_4px_20px_rgba(31,29,24,0.03)]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E8EFEA] text-[#3D5A4C] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#1F1D18] mb-2">{pillar.title}</h3>
                <p className="text-sm text-[#5C5850] leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Simple Education Block */}
        <div className="mt-14 pt-12 border-t border-black/[0.08]">
          <p className="cozy-kicker text-center block mb-6">Education</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {EDUCATION.map((edu) => (
              <div
                key={edu.degree}
                className="bg-white rounded-2xl border border-black/[0.08] p-5 sm:p-6 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EFECE6] text-[#3D5A4C] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm sm:text-base font-bold text-[#1F1D18] leading-snug">
                    {edu.degree}
                  </h4>
                  <p className="text-sm text-[#5C5850] mt-1">{edu.institution}</p>
                  <p className="text-xs font-mono tabular-nums text-[#3D5A4C] font-medium mt-1.5">
                    {edu.period}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
