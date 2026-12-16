import { useEffect, useState } from 'react';
import { ArrowDown, Check, Download, Eye, Layers } from 'lucide-react';
import { PROFILE } from '../data/resumeData';
import { downloadResumePdf, scrollToSection } from '../utils/portfolioActions';
import { trackVisitorEvent } from '../utils/visitorTracker';
import Card3D from './Card3D';

interface HeroProps {
  onOpenResume: () => void;
}

export default function Hero({ onOpenResume }: HeroProps) {
  const [scrollY, setScrollY] = useState(0);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleDownloadResume = async () => {
    await downloadResumePdf();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  const opacity = Math.max(0.15, 1 - scrollY / 850);

  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex flex-col items-center justify-center pt-22 pb-12 px-4 sm:px-6 lg:px-10 xl:px-14 overflow-hidden"
    >
      {/* Subtle Atmospheric Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          transform: `translate3d(0, ${Math.min(scrollY * 0.18, 140)}px, 0)`,
          opacity,
          background:
            'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0, 212, 255, 0.06), rgba(8, 10, 16, 0.45) 100%)',
        }}
      />

      {/* Full-Display Glassmorphic 3D Hero Card with Photo on the Right Side */}
      <div className="relative z-10 w-full">
        <Card3D
          maxTilt={3.5}
          glowColor="#00d4ff"
          className="w-full rounded-[24px] bg-[#0e111a]/72 backdrop-blur-xl border border-white/15 px-6 py-9 sm:px-12 sm:py-12 lg:px-16 lg:py-14"
        >
          <div className="flex flex-col-reverse md:flex-row items-center justify-between gap-8 md:gap-12 lg:gap-16">
            {/* Left Content: Name, Role, Tagline & 3D Buttons */}
            <div className="flex-1 text-center md:text-left">
              <p className="text-xs sm:text-sm font-medium text-[#b3b3b3] mb-3 tracking-wide">
                {PROFILE.location} <span aria-hidden="true" className="mx-1.5 text-white/30">·</span>{' '}
                <span className="font-mono tabular-nums text-[#00d4ff]">{PROFILE.phone}</span>
              </p>

              <h1 className="text-[clamp(2.25rem,4.8vw,4.1rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance] mb-3.5">
                Hi, I&apos;m <span className="gradient-text">{PROFILE.name}</span>
              </h1>

              <p className="text-base sm:text-xl lg:text-2xl font-semibold text-[#e2e8f0] mb-3.5">
                {PROFILE.role}
              </p>

              <p className="text-sm sm:text-base lg:text-lg text-[#b3b3b3] leading-relaxed max-w-2xl mx-auto md:mx-0 mb-8">
                {PROFILE.tagline}
              </p>

              {/* Tactile 3D Hero Action Buttons */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    void trackVisitorEvent('click', 'hero_view_work', 'Hero: View My Work').catch(
                      () => {}
                    );
                    scrollToSection('projects');
                  }}
                  className="btn-3d btn-3d-primary text-sm sm:text-base"
                >
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  <span>View My Work</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadResume}
                  className="btn-3d btn-3d-outline text-sm sm:text-base"
                >
                  {downloaded ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>CV Downloaded!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download CV</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void trackVisitorEvent(
                      'click',
                      'hero_preview_resume',
                      'Hero: Preview Resume'
                    ).catch(() => {});
                    onOpenResume();
                  }}
                  className="btn-3d btn-3d-glass !py-3 !px-5 text-sm sm:text-base"
                >
                  <Eye className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
                  <span>Preview Resume</span>
                </button>
              </div>
            </div>

            {/* Right Side: Suraj Kumar Portrait Photo */}
            <div className="shrink-0 flex items-center justify-center">
              <div className="rotate-on-hover relative w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 lg:w-76 lg:h-76 rounded-full p-[3px] bg-gradient-to-br from-[#00d4ff] via-[#6b7bff] to-[#9d4edd] shadow-[0_18px_45px_rgba(0,212,255,0.28),0_0_32px_rgba(157,78,221,0.25)]">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#12141c] relative">
                  <img
                    src="/assets/aistudio/image_9c7168e5.png"
                    alt="Suraj Kumar"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center scale-[1.12]"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card3D>
      </div>

      {/* Full-Width 3D Impact Metrics Row Below Hero Card */}
      <div className="relative z-10 w-full grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 mt-7">
        {PROFILE.highlights.map((stat, idx) => (
          <Card3D
            key={stat.label}
            delay={idx * 0.08}
            maxTilt={10}
            float
            glowColor={idx % 2 === 0 ? '#00d4ff' : '#9d4edd'}
            className="rounded-2xl bg-[#10131d]/75 backdrop-blur-md border border-white/12 px-5 py-4 text-center h-full"
          >
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold gradient-text">
              {stat.value}
            </div>
            <div className="text-xs sm:text-sm text-[#c4c8d1] mt-1">{stat.label}</div>
          </Card3D>
        ))}
      </div>

      {/* Scroll Wheel Indicator */}
      <button
        type="button"
        onClick={() => scrollToSection('about')}
        aria-label="Scroll to About section"
        className="btn-3d btn-3d-glass !p-2 !rounded-full mt-10 relative z-10 group"
      >
        <div className="w-6 h-10 rounded-full border-2 border-[#b3b3b3] group-hover:border-[#00d4ff] flex justify-center pt-1.5 transition-colors">
          <span className="w-1 h-2 rounded-full bg-[#00d4ff] mouse-wheel" />
        </div>
        <ArrowDown className="w-3.5 h-3.5 text-[#00d4ff] sr-only" />
      </button>
    </section>
  );
}
