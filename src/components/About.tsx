import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Check,
  Download,
  GraduationCap,
  Kanban,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { EDUCATION, PROFILE } from '../data/resumeData';
import { downloadResumePdf, scrollToSection } from '../utils/portfolioActions';
import Card3D from './Card3D';

const PILLAR_ICONS = [BarChart3, Kanban, BrainCircuit];

const PILLAR_ACTIONS = [
  { label: 'Explore Analytics', target: 'skills' },
  { label: 'View Experience', target: 'experience' },
  { label: 'See AI Capabilities', target: 'skills' },
];

export default function About() {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async () => {
    await downloadResumePdf();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  const scrollTo = (id: string) => {
    scrollToSection(id);
  };

  return (
    <section id="about" className="relative z-10 w-full py-24 bg-[#0d1018]/58 backdrop-blur-[2px] border-t border-white/[0.08]">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="section-title mb-14"
        >
          About Me
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: 3D Gradient-Framed Profile Card */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full max-w-[380px]">
              <Card3D
                maxTilt={9}
                float
                glowColor="#00d4ff"
                className="w-full rounded-[24px] p-[2px] bg-gradient-to-br from-[#00d4ff] via-[#6b7bff] to-[#9d4edd]"
              >
                <div className="rounded-[22px] bg-[#111319]/95 p-7 flex flex-col items-center text-center">
                  <div className="w-36 h-36 rounded-full p-[2.5px] bg-gradient-to-br from-[#00d4ff] to-[#9d4edd] mb-5 shadow-[0_10px_28px_rgba(0,212,255,0.22)]">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#12141c]">
                      <img
                        src="/assets/aistudio/image_9c7168e5.png"
                        alt="Suraj Kumar"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center scale-[1.12]"
                      />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white">{PROFILE.name}</h3>
                  <p className="text-xs text-[#00d4ff] font-medium mt-1">
                    Associate Product Manager
                  </p>
                  <p className="text-xs text-[#b3b3b3] mt-0.5">
                    Analytics &amp; Product Insights
                  </p>

                  <div className="w-full border-t border-white/10 my-5 pt-4 space-y-2.5 text-left text-xs text-[#b3b3b3]">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-[#00d4ff] shrink-0" aria-hidden="true" />
                      <span>{PROFILE.location}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-[#00d4ff] shrink-0" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{PROFILE.phone}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-[#9d4edd] shrink-0" aria-hidden="true" />
                      <span className="truncate">{PROFILE.email}</span>
                    </div>
                  </div>

                  <div className="w-full flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="btn-3d btn-3d-primary w-full text-xs sm:text-sm !py-2.5"
                    >
                      {downloaded ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Resume Downloaded!</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>Download Full Resume</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollTo('contact')}
                      className="btn-3d btn-3d-outline w-full text-xs sm:text-sm !py-2"
                    >
                      <span>Let&apos;s Connect</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Card3D>
            </div>
          </div>

          {/* Right Column: Who I Am, 3 Pillars, Education */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <Card3D
              maxTilt={3}
              glowColor="#00d4ff"
              className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-6"
            >
              <h3 className="text-2xl font-bold text-[#00d4ff] mb-3">Who I Am</h3>
              <p className="text-[#c4c8d1] leading-[1.75] text-sm sm:text-base">
                {PROFILE.summary}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => scrollTo('experience')}
                  className="btn-3d btn-3d-outline text-xs sm:text-sm !py-2 !px-4"
                >
                  <span>Career Timeline</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('projects')}
                  className="btn-3d btn-3d-glass text-xs sm:text-sm !py-2 !px-4"
                >
                  <span>Key Initiatives</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#00d4ff]" aria-hidden="true" />
                </button>
              </div>
            </Card3D>

            {/* 3 Highlight 3D Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PROFILE.pillars.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                const action = PILLAR_ACTIONS[idx % PILLAR_ACTIONS.length];
                return (
                  <Card3D
                    key={pillar.title}
                    delay={idx * 0.08}
                    maxTilt={10}
                    glowColor={idx === 1 ? '#9d4edd' : '#00d4ff'}
                    className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-5 text-center h-full"
                  >
                    <div className="flex flex-col items-center h-full">
                      <div className="w-12 h-12 rounded-xl bg-[#00d4ff]/12 border border-[#00d4ff]/30 flex items-center justify-center text-[#00d4ff] mb-3.5 shadow-[0_6px_16px_rgba(0,212,255,0.2)]">
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h4 className="text-base font-semibold text-white mb-2">{pillar.title}</h4>
                      <p className="text-xs sm:text-sm text-[#b3b3b3] leading-relaxed mb-4">
                        {pillar.desc}
                      </p>
                      <button
                        type="button"
                        onClick={() => scrollTo(action.target)}
                        className="btn-3d btn-3d-glass mt-auto text-xs !py-1.5 !px-3.5"
                      >
                        <span>{action.label}</span>
                        <ArrowRight className="w-3 h-3 text-[#00d4ff]" aria-hidden="true" />
                      </button>
                    </div>
                  </Card3D>
                );
              })}
            </div>

            {/* Education 3D Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {EDUCATION.map((edu, idx) => (
                <Card3D
                  key={edu.degree}
                  delay={idx * 0.1}
                  maxTilt={8}
                  glowColor="#9d4edd"
                  className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 p-5 h-full"
                >
                  <div className="flex flex-col h-full justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-xl bg-[#9d4edd]/15 border border-[#9d4edd]/35 flex items-center justify-center text-[#c084fc] shrink-0">
                        <GraduationCap className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-sm sm:text-base leading-snug">
                          {edu.degree}
                        </p>
                        <p className="text-xs sm:text-sm text-[#b3b3b3] mt-1">{edu.institution}</p>
                        <p className="text-xs font-mono tabular-nums text-[#00d4ff] mt-1.5">
                          {edu.period}
                        </p>
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => scrollTo('certifications')}
                        className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3.5"
                      >
                        <span>View Certifications</span>
                        <ArrowRight className="w-3 h-3 text-[#c084fc]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </Card3D>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
