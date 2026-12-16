import { useEffect, useState } from 'react';
import { Eye, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/resumeData';

interface NavbarProps {
  onOpenResume?: () => void;
  isOwner?: boolean;
  viewCount?: number;
  onOpenViews?: () => void;
}

const NAV_ITEMS = [
  { label: 'About', id: 'about' },
  { label: 'Work', id: 'product-showcase' },
  { label: 'Case Studies', id: 'case-studies' },
  { label: 'Skills', id: 'skills' },
];

export default function Navbar({ isOwner = false, viewCount = 0, onOpenViews }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const sectionIds = [
        'home',
        'about',
        'experience',
        'skills',
        'certifications',
        'product-showcase',
        'projects',
        'case-studies',
        'contact',
      ];
      const scrollPos = window.scrollY + 180;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          const id = sectionIds[i];
          if (id === 'experience') setActiveSection('about');
          else if (id === 'certifications') setActiveSection('skills');
          else if (id === 'projects') setActiveSection('product-showcase');
          else setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#F7F5F0]/95 backdrop-blur-md border-b border-black/[0.08] shadow-[0_2px_16px_rgba(31,29,24,0.05)]'
          : 'bg-[#F7F5F0]/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('home');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#1F1D18] hover:opacity-85 transition-opacity"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#3D5A4C] text-white font-mono text-xs font-semibold tracking-wider">
            {PROFILE.initials}
          </span>
          <span className="font-display font-semibold tracking-tight text-lg sm:text-xl">
            {PROFILE.name}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`relative text-sm font-medium whitespace-nowrap cursor-pointer transition-colors py-1 ${
                  isActive
                    ? 'text-[#3D5A4C] font-semibold'
                    : 'text-[#5C5850] hover:text-[#1F1D18]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#3D5A4C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Owner Views Badge + Single Primary CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {isOwner && onOpenViews && (
            <button
              type="button"
              onClick={onOpenViews}
              title="Only visible to you: Who viewed your portfolio"
              aria-label={`View portfolio visitors (${viewCount})`}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#3D5A4C] bg-[#E8EFEA] hover:bg-[#dce8e0] border border-[#3D5A4C]/25 px-3 py-2 rounded-xl cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{viewCount}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="cozy-btn-primary !py-2 !px-4 !text-sm"
          >
            Contact Me
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2.5">
          {isOwner && onOpenViews && (
            <button
              type="button"
              onClick={onOpenViews}
              aria-label={`View portfolio visitors (${viewCount})`}
              className="inline-flex items-center gap-1 text-xs font-mono px-2.5 py-1.5 rounded-lg bg-[#E8EFEA] text-[#3D5A4C] border border-[#3D5A4C]/25"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{viewCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="p-2 rounded-lg text-[#1F1D18] hover:bg-black/5 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F7F5F0] text-[#1F1D18] border-t border-black/10 px-6 py-5 flex flex-col gap-3 shadow-lg">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="text-left text-sm font-medium text-[#1F1D18] hover:text-[#3D5A4C] py-1.5"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="mt-2 cozy-btn-primary text-center justify-center"
          >
            Contact Me
          </button>
        </div>
      )}
    </header>
  );
}
