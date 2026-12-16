import { ArrowUp, Eye } from 'lucide-react';
import { PROFILE } from '../data/resumeData';

interface FooterProps {
  isOwner?: boolean;
  viewCount?: number;
  onOpenViews?: () => void;
}

export default function Footer({ isOwner = false, viewCount = 0, onOpenViews }: FooterProps) {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 w-full bg-[#0c0e16]/75 backdrop-blur-md border-t border-white/10 py-8">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <p className="text-sm text-[#d1d5db]">
              © {year} {PROFILE.name}. All rights reserved.
            </p>
            {onOpenViews && !isOwner && (
              <button
                type="button"
                onClick={onOpenViews}
                aria-label="Owner portfolio views"
                title="Owner Views"
                className="p-1 rounded-md text-[#9ca3af]/45 hover:text-[#00d4ff] transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs text-[#9ca3af] mt-1">
            {PROFILE.role} · {PROFILE.location}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onOpenViews && isOwner && (
            <button
              type="button"
              onClick={onOpenViews}
              className="btn-3d btn-3d-outline text-xs sm:text-sm !py-2 !px-4"
            >
              <Eye className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
              <span>Portfolio Views ({viewCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={scrollToTop}
            className="btn-3d btn-3d-glass text-xs sm:text-sm !py-2 !px-4"
          >
            <ArrowUp className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
