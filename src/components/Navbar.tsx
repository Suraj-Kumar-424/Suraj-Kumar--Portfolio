import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Eye } from 'lucide-react';
import { PROFILE } from '../data/resumeData';

interface NavbarProps {
  onOpenResume?: () => void;
  isOwner?: boolean;
  viewCount?: number;
  onOpenViews?: () => void;
}

const NAV_ITEMS = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Experience', id: 'experience' },
  { label: 'Projects', id: 'projects' },
  { label: 'Case Studies', id: 'case-studies' },
  { label: 'Contact', id: 'contact' },
];

export default function Navbar({ isOwner = false, viewCount = 0, onOpenViews }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const sectionIds = [
        'home',
        'about',
        'skills',
        'experience',
        'projects',
        'product-showcase',
        'case-studies',
        'certifications',
        'contact',
      ];
      const scrollPos = window.scrollY + 180;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sectionIds[i] === 'product-showcase' ? 'projects' : sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.header
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0d0d0d]/90 backdrop-blur-md border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.45)]'
          : 'bg-transparent'
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('home');
          }}
          className="text-2xl sm:text-3xl md:text-[2.35rem] font-extrabold leading-[1.1] tracking-tight bg-gradient-to-r from-[#00d4ff] via-[#5d87ff] to-[#9d4edd] bg-clip-text text-transparent whitespace-nowrap shrink-0"
        >
          {PROFILE.name}
        </a>

        {/* Zone 2: Desktop 3D Nav Buttons + Owner-Only Views Icon */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-3">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`btn-3d text-xs sm:text-sm ${
                  isActive ? 'btn-3d-glass-active' : 'btn-3d-glass'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          {isOwner && onOpenViews && (
            <button
              type="button"
              onClick={onOpenViews}
              title="Only visible to you: Who viewed your portfolio"
              aria-label={`View portfolio visitors (${viewCount})`}
              className="btn-3d btn-3d-outline text-xs sm:text-sm !py-2 !px-3.5"
            >
              <Eye className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
              <span className="font-mono">{viewCount}</span>
            </button>
          )}
        </nav>
      </div>
    </motion.header>
  );
}
