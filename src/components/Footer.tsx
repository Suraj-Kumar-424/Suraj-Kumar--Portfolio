import { ChevronsUp, Eye, Linkedin, Mail, Phone } from 'lucide-react';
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
    <footer className="w-full bg-[#1F1D18] text-[#F7F5F0] py-12 border-t border-white/10">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col items-center text-center gap-6">
        {/* Back to Top */}
        <button
          type="button"
          onClick={scrollToTop}
          className="flex flex-col items-center gap-1 text-xs font-medium uppercase tracking-[0.16em] text-[#EFECE6]/75 hover:text-white cursor-pointer transition-colors"
        >
          <ChevronsUp className="w-4 h-4" aria-hidden="true" />
          <span>Back to Top</span>
        </button>

        {/* Warm Rounded Social Links */}
        <div className="flex items-center justify-center gap-3.5">
          <a
            href={`mailto:${PROFILE.email}`}
            aria-label="Email Suraj Kumar"
            className="w-10 h-10 rounded-xl border border-white/15 hover:border-[#3D5A4C] hover:bg-[#3D5A4C] text-[#F7F5F0] flex items-center justify-center transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="Suraj Kumar on LinkedIn"
            className="w-10 h-10 rounded-xl border border-white/15 hover:border-[#3D5A4C] hover:bg-[#3D5A4C] text-[#F7F5F0] flex items-center justify-center transition-colors"
          >
            <Linkedin className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
            aria-label="Call Suraj Kumar"
            className="w-10 h-10 rounded-xl border border-white/15 hover:border-[#3D5A4C] hover:bg-[#3D5A4C] text-[#F7F5F0] flex items-center justify-center transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Copyright + Owner-Only Views Action */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <p className="text-xs sm:text-sm text-[#EFECE6]/85">
              <span className="font-semibold">&copy; {year} {PROFILE.name}</span> · Made with care in{' '}
              {PROFILE.location}
            </p>
            {onOpenViews && !isOwner && (
              <button
                type="button"
                onClick={onOpenViews}
                aria-label="Owner portfolio views"
                title="Owner Views"
                className="p-1 text-white/35 hover:text-white transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="text-xs text-[#EFECE6]/55">{PROFILE.role}</p>

          {onOpenViews && isOwner && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenViews}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 hover:border-white px-3.5 py-1.5 text-xs font-mono text-white cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Portfolio Views ({viewCount})</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
