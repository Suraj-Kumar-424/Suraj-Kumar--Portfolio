import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/resumeData';

export default function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 w-full bg-[#0c0e16]/75 backdrop-blur-md border-t border-white/10 py-8">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <p className="text-sm text-[#d1d5db]">
            © {year} {PROFILE.name}. All rights reserved.
          </p>
          <p className="text-xs text-[#9ca3af] mt-1">
            {PROFILE.role} · {PROFILE.location}
          </p>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          className="btn-3d btn-3d-glass text-xs sm:text-sm !py-2 !px-4"
        >
          <ArrowUp className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
          <span>Back to Top</span>
        </button>
      </div>
    </footer>
  );
}
