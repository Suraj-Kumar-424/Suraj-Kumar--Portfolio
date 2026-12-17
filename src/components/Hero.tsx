import { MouseEvent, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import {
  ArrowRight,
  Check,
  Download,
  Eye,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  RotateCw,
} from 'lucide-react';
import { PROFILE } from '../data/resumeData';
import { downloadResumePdf, scrollToSection } from '../utils/portfolioActions';
import { trackVisitorEvent } from '../utils/visitorTracker';

interface HeroProps {
  onOpenResume: () => void;
}

export default function Hero({ onOpenResume }: HeroProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 40 });

  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const rotateX = useSpring(tiltXRaw, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(tiltYRaw, { stiffness: 220, damping: 22 });

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setGlowPos({ x: Math.round(px * 100), y: Math.round(py * 100) });
    tiltYRaw.set((px - 0.5) * 10);
    tiltXRaw.set((0.5 - py) * 10);
  };

  const handleCardMouseLeave = () => {
    setIsHovered(false);
    tiltXRaw.set(0);
    tiltYRaw.set(0);
    setGlowPos({ x: 50, y: 40 });
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
    void trackVisitorEvent('click', 'hero_portrait_flip', 'Hero: Interactive Portrait Flip').catch(
      () => {}
    );
  };

  const handleDownloadResume = async () => {
    await downloadResumePdf();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <div id="home" className="w-full">
      {/* Warm Cozy Personal Hero */}
      <section className="relative w-full bg-[#F7F5F0] text-[#1F1D18] pt-24 pb-12 sm:pt-28 sm:pb-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Personal Story Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="cozy-kicker mb-3">
              {PROFILE.location} · Associate Product Manager
            </p>

            <h1 className="font-display text-[clamp(2.4rem,4.8vw,3.9rem)] font-semibold tracking-tight leading-[1.08] text-[#1F1D18] mb-4">
              Hello, I&apos;m {PROFILE.name}.
            </h1>

            <p className="text-base sm:text-lg font-medium text-[#3D5A4C] mb-4">
              {PROFILE.role}
            </p>

            <p className="text-base sm:text-[17px] text-[#5C5850] leading-relaxed max-w-xl mb-8">
              {PROFILE.tagline}
            </p>

            {/* Clear Primary Actions */}
            <div className="flex flex-wrap items-center gap-3.5 mb-8">
              <button
                type="button"
                onClick={handleDownloadResume}
                className="cozy-btn-primary"
              >
                {downloaded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Resume Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Resume</span>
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
                className="cozy-btn-outline"
              >
                <Eye className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <span>Preview Resume</span>
              </button>
            </div>

            {/* Warm Minimal Direct Contact Links */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-5 border-t border-black/[0.08] text-sm text-[#5C5850]">
              <a
                href={`mailto:${PROFILE.email}`}
                onClick={() => {
                  void trackVisitorEvent('click', 'hero_email', 'Hero: Email Icon').catch(
                    () => {}
                  );
                }}
                className="inline-flex items-center gap-2 hover:text-[#3D5A4C] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <span>{PROFILE.email}</span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  void trackVisitorEvent('click', 'hero_linkedin', 'Hero: LinkedIn Icon').catch(
                    () => {}
                  );
                }}
                className="inline-flex items-center gap-2 hover:text-[#3D5A4C] transition-colors"
              >
                <Linkedin className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>

              <a
                href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                onClick={() => {
                  void trackVisitorEvent('click', 'hero_phone', 'Hero: Phone Icon').catch(
                    () => {}
                  );
                }}
                className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm hover:text-[#3D5A4C] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#3D5A4C]" aria-hidden="true" />
                <span>{PROFILE.phone}</span>
              </a>
            </div>
          </div>

          {/* Right Interactive Cozy Editorial Portrait Card */}
          <div className="lg:col-span-5 flex flex-col [perspective:1100px]">
            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              onClick={handleToggleFlip}
              className="group relative h-full bg-[#EFECE6] rounded-3xl border border-black/[0.08] p-5 sm:p-6 flex flex-col justify-between shadow-[0_12px_36px_rgba(31,29,24,0.06)] hover:shadow-[0_20px_48px_rgba(61,90,76,0.16)] cursor-pointer transition-shadow duration-300 select-none"
            >
              {/* Interactive Ambient Cursor Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
                style={{
                  opacity: isHovered ? 1 : 0.45,
                  background: `radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, rgba(61, 90, 76, 0.14), transparent 65%)`,
                }}
              />

              {/* Flip Stage */}
              <div className="relative z-10 flex-1 [perspective:1000px]">
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative w-full h-full min-h-[340px] sm:min-h-[390px]"
                >
                  {/* Front Side: Portrait with Interactive Emerald/Sage Backdrop */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#065F35] via-[#0B5130] to-[#1D3E2E] ring-1 ring-black/10"
                  >
                    {/* Animated Concentric Framing Rings Behind Portrait */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-4 rounded-full border border-white/25 transition-transform duration-500 ${
                        isHovered ? 'scale-105 rotate-6' : 'scale-100 rotate-0'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -left-8 -top-8 w-56 h-56 rounded-full border-2 border-white/20 transition-transform duration-700 ${
                        isHovered ? 'scale-110' : 'scale-100'
                      }`}
                    />

                    {/* Cursor Spotlight Over Backdrop */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: isHovered ? 0.9 : 0.35,
                        background: `radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, rgba(255, 255, 255, 0.2), transparent 55%)`,
                      }}
                    />

                    <img
                      src="/assets/aistudio/image_b87fe4e0.png"
                      alt="Suraj Kumar portrait"
                      referrerPolicy="no-referrer"
                      className={`relative z-10 w-full aspect-[4/5] max-h-[440px] object-cover object-top transition-transform duration-500 ${
                        isHovered ? 'scale-[1.03]' : 'scale-100'
                      }`}
                    />
                  </div>

                  {/* Back Side: Quick Interactive Snapshot */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 rounded-2xl bg-[#1F1D18] text-[#F7F5F0] p-6 sm:p-7 flex flex-col justify-between border border-white/10"
                  >
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9DC1AD] mb-2">
                        Quick Snapshot
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-white mb-3">
                        {PROFILE.name}
                      </h3>
                      <p className="text-sm text-[#DED8CE] leading-relaxed mb-5">
                        9+ years blending analytics, field operations, and agile product delivery —
                        turning Power BI, SQL, Python, and AI workflows into clear team decisions.
                      </p>

                      <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs sm:text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[#AFA89D]">Current Role</span>
                          <span className="font-medium text-white">APM · Analytics</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#AFA89D]">Primary Products</span>
                          <span className="font-medium text-white">DPMS &amp; Aquaview</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#AFA89D]">Reach</span>
                          <span className="font-mono text-[#9DC1AD]">500+ Active Users</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <a
                        href="#product-showcase"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          scrollToSection('product-showcase');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D5A4C] hover:bg-[#4B6E5D] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                      >
                        <span>View Work</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFlip();
                        }}
                        aria-label="Flip back to portrait photo"
                        className="inline-flex items-center gap-1 text-[11px] text-[#AFA89D] hover:text-white cursor-pointer transition-colors"
                      >
                        <RotateCw className="w-3 h-3" aria-hidden="true" />
                        <span>Flip back</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Card Bottom Caption Bar */}
              <div className="relative z-10 pt-4 mt-4 border-t border-black/[0.08] flex items-center justify-between gap-3 text-xs text-[#5C5850]">
                <span className="font-medium text-[#1F1D18]">
                  Desire Energy Solutions
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#3D5A4C]" aria-hidden="true" />
                  Jaipur, India
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quiet 4-Column Proof Strip */}
      <section aria-label="Career impact summary" className="w-full bg-[#FFFFFF] border-y border-black/[0.08]">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-black/[0.08]">
          {PROFILE.highlights.map((stat) => (
            <div key={stat.label} className="px-6 py-6 text-center">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#1F1D18]">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-[#5C5850] mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Warm Sage Editorial Highlight Band */}
      <section className="w-full bg-[#3D5A4C] text-[#F7F5F0] py-12 sm:py-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
            <div className="max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#CFE0D6] mb-2">
                Featured Focus · DPMS &amp; Aquaview
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-2.5 leading-snug">
                Turning field complexity into everyday product clarity
              </h2>
              <p className="text-sm sm:text-base text-[#E6ECE8] leading-relaxed">
                At Desire Energy Solutions, I partner across Engineering, Operations, and Finance to
                shape self-serve Power BI analytics for 500+ users, live GIS visibility in Aquaview,
                and product workflows teams genuinely enjoy using.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => {
                  void trackVisitorEvent('click', 'hero_view_work', 'Highlight: Case Studies').catch(
                    () => {}
                  );
                  scrollToSection('case-studies');
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-[#1F1D18] hover:bg-[#EFECE6] px-5 py-3 text-sm font-semibold cursor-pointer transition-colors"
              >
                <span>Read Case Studies</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('product-showcase')}
                className="text-sm font-medium text-white/90 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Explore Product Showcase
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
