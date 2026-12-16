import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  Eye,
  Globe,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  Search,
  ShieldAlert,
  Smartphone,
  Tablet,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import { OWNER_EMAIL } from '../firebase';

export interface PortfolioVisitRecord {
  id: string;
  ownerEmail: string;
  sessionId: string;
  visitorType: 'anonymous' | 'referral' | 'contact';
  visitorName: string;
  visitorEmail: string;
  companyOrTag: string;
  locationLabel: string;
  timezone: string;
  deviceType: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown';
  browser: string;
  os: string;
  referrer: string;
  landingPath: string;
  language: string;
  createdAt?: Timestamp | null;
}

interface PortfolioViewsModalProps {
  open: boolean;
  onClose: () => void;
  authReady: boolean;
  isOwner: boolean;
  signedInEmail: string | null;
  authError: string;
  authLoading: boolean;
  visits: PortfolioVisitRecord[];
  visitsLoading: boolean;
  visitsError: string;
  onSignInOwner: () => Promise<void>;
  onSignOutOwner: () => Promise<void>;
  onRefreshVisits: () => Promise<void>;
  onDeleteVisit: (visitId: string) => Promise<void>;
}

function formatVisitTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  try {
    return `${new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(ts.toDate())} IST`;
  } catch {
    return ts.toDate().toLocaleString();
  }
}

function DeviceIcon({ type }: { type: PortfolioVisitRecord['deviceType'] }) {
  if (type === 'Mobile') return <Smartphone className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />;
  if (type === 'Tablet') return <Tablet className="w-4 h-4 text-[#c084fc]" aria-hidden="true" />;
  return <Monitor className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />;
}

export default function PortfolioViewsModal({
  open,
  onClose,
  authReady,
  isOwner,
  signedInEmail,
  authError,
  authLoading,
  visits,
  visitsLoading,
  visitsError,
  onSignInOwner,
  onSignOutOwner,
  onRefreshVisits,
  onDeleteVisit,
}: PortfolioViewsModalProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'identified' | 'anonymous'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refLabel, setRefLabel] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const stats = useMemo(() => {
    const uniqueSessions = new Set(visits.map((v) => v.sessionId).filter(Boolean));
    const identifiedCount = visits.filter((v) => v.visitorType !== 'anonymous').length;
    const locations = new Set(
      visits.map((v) => v.locationLabel).filter((loc) => loc && loc !== 'Unknown')
    );
    return {
      totalViews: visits.length,
      uniqueVisitors: uniqueSessions.size,
      identifiedCount,
      uniqueLocations: locations.size,
    };
  }, [visits]);

  const filteredVisits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visits.filter((visit) => {
      if (filterMode === 'identified' && visit.visitorType === 'anonymous') return false;
      if (filterMode === 'anonymous' && visit.visitorType !== 'anonymous') return false;
      if (!q) return true;
      return [
        visit.visitorName,
        visit.visitorEmail,
        visit.companyOrTag,
        visit.locationLabel,
        visit.deviceType,
        visit.browser,
        visit.os,
        visit.referrer,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [visits, filterMode, searchQuery]);

  const trackedShareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
    const cleaned = refLabel.trim();
    if (!cleaned) return base;
    return `${base}?ref=${encodeURIComponent(cleaned)}`;
  }, [refLabel]);

  const handleCopyTrackedLink = async () => {
    if (!trackedShareUrl) return;
    try {
      await navigator.clipboard.writeText(trackedShareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // Clipboard blocked in restricted iframe fallback
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Private Portfolio Views"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1040px] max-h-[92dvh] rounded-[22px] bg-[#0e121e] border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0b0f1a] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#00d4ff]/15 border border-[#00d4ff]/40 flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5 text-[#00d4ff]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#00d4ff]">
                    Private Owner Insights · {OWNER_EMAIL}
                  </p>
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">
                    Who Viewed Your Portfolio
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={() => void onRefreshVisits()}
                      disabled={visitsLoading}
                      className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-[#00d4ff] ${
                          visitsLoading ? 'animate-spin' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span className="hidden sm:inline">Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void onSignOutOwner()}
                      className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
                      <span className="hidden sm:inline">Sign Out</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close portfolio views"
                  className="btn-3d btn-3d-glass !p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-6">
              {!authReady ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#b3b3b3]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#00d4ff]" />
                  <span>Checking owner session...</span>
                </div>
              ) : !isOwner ? (
                <div className="max-w-md mx-auto py-10 text-center space-y-5">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#00d4ff]/12 border border-[#00d4ff]/35 flex items-center justify-center">
                    <Lock className="w-7 h-7 text-[#00d4ff]" aria-hidden="true" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white">Owner-Only Visitor Log</h3>
                    <p className="text-sm text-[#b3b3b3] leading-relaxed">
                      Only <span className="text-white font-medium">{OWNER_EMAIL}</span> can view
                      portfolio visitors, locations, devices, and referral identities. Other
                      visitors cannot access this view.
                    </p>
                  </div>

                  {signedInEmail && signedInEmail.toLowerCase() !== OWNER_EMAIL && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-left text-xs text-rose-200">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                      <span>
                        Signed in as <strong>{signedInEmail}</strong>. Access is restricted strictly
                        to <strong>{OWNER_EMAIL}</strong>.
                      </span>
                    </div>
                  )}

                  {authError && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-left text-xs text-rose-200">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => void onSignInOwner()}
                    disabled={authLoading}
                    className="btn-3d btn-3d-primary w-full text-sm !py-3 disabled:opacity-70"
                  >
                    {authLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying with Google...</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Sign in with Google ({OWNER_EMAIL})</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <>
                  {/* KPI Summary Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Total Views</span>
                        <Eye className="w-4 h-4 text-[#00d4ff]" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {stats.totalViews}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Unique Sessions</span>
                        <Users className="w-4 h-4 text-[#c084fc]" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {stats.uniqueVisitors}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Identified People</span>
                        <UserCheck className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {stats.identifiedCount}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Distinct Locations</span>
                        <Globe className="w-4 h-4 text-amber-300" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {stats.uniqueLocations}
                      </p>
                    </div>
                  </div>

                  {/* Shareable Personalized Link Builder */}
                  <div className="rounded-2xl bg-[#131827]/90 border border-[#00d4ff]/25 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#00d4ff]">
                        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Shareable Who-Viewed Link</span>
                      </div>
                      <p className="text-xs text-[#9ca3af]">
                        Tag links sent to recruiters (e.g. <span className="text-white">Flipkart-HR</span>) so their name appears automatically when they open your portfolio.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <input
                        type="text"
                        value={refLabel}
                        onChange={(e) => setRefLabel(e.target.value)}
                        placeholder="Recipient or company tag..."
                        className="rounded-xl bg-[#090c13] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-[#6b7280] focus:outline-none focus:border-[#00d4ff] w-48 sm:w-56"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCopyTrackedLink()}
                        className="btn-3d btn-3d-outline text-xs !py-2 !px-3.5"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Copied Link!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {(
                        [
                          { id: 'all', label: `All (${visits.length})` },
                          {
                            id: 'identified',
                            label: `Identified (${stats.identifiedCount})`,
                          },
                          {
                            id: 'anonymous',
                            label: `Anonymous (${visits.length - stats.identifiedCount})`,
                          },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setFilterMode(tab.id)}
                          className={`btn-3d text-xs !py-1.5 !px-3 ${
                            filterMode === tab.id ? 'btn-3d-glass-active' : 'btn-3d-glass'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search
                        className="w-3.5 h-3.5 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search name, city, device..."
                        className="w-full rounded-xl bg-[#090c13] border border-white/15 pl-8 pr-3 py-2 text-xs text-white placeholder:text-[#6b7280] focus:outline-none focus:border-[#00d4ff]"
                      />
                    </div>
                  </div>

                  {visitsError && (
                    <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
                      {visitsError}
                    </div>
                  )}

                  {/* Visitor Log List */}
                  {visitsLoading && visits.length === 0 ? (
                    <div className="py-12 flex items-center justify-center gap-2.5 text-sm text-[#b3b3b3]">
                      <Loader2 className="w-5 h-5 animate-spin text-[#00d4ff]" />
                      <span>Loading portfolio visits...</span>
                    </div>
                  ) : filteredVisits.length === 0 ? (
                    <div className="rounded-2xl bg-[#131827]/70 border border-white/10 py-12 px-6 text-center space-y-2">
                      <Eye className="w-8 h-8 text-[#00d4ff]/60 mx-auto" />
                      <p className="text-sm font-semibold text-white">No matching visits yet</p>
                      <p className="text-xs text-[#9ca3af]">
                        New visits from other browsers, shared links, and contact submissions will
                        appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredVisits.map((visit) => {
                        const isIdentified = visit.visitorType !== 'anonymous';
                        return (
                          <div
                            key={visit.id}
                            className={`rounded-2xl border p-4 transition-colors ${
                              isIdentified
                                ? 'bg-[#121a2d] border-[#00d4ff]/30'
                                : 'bg-[#131827]/80 border-white/10'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                                  <DeviceIcon type={visit.deviceType} />
                                </div>

                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold text-white truncate">
                                      {visit.visitorName}
                                    </p>
                                    {visit.visitorType === 'contact' && (
                                      <span className="text-[11px] font-semibold text-emerald-300">
                                        · Submitted Contact Form
                                      </span>
                                    )}
                                    {visit.visitorType === 'referral' && (
                                      <span className="text-[11px] font-semibold text-[#00d4ff]">
                                        · Tracked Link
                                      </span>
                                    )}
                                  </div>

                                  {visit.visitorEmail && (
                                    <p className="text-xs text-[#00d4ff] flex items-center gap-1.5">
                                      <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                                      <span>{visit.visitorEmail}</span>
                                    </p>
                                  )}

                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#b3b3b3]">
                                    <span>{visit.locationLabel || visit.timezone}</span>
                                    <span aria-hidden="true" className="text-white/25">
                                      ·
                                    </span>
                                    <span>
                                      {visit.deviceType} ({visit.os} · {visit.browser})
                                    </span>
                                    <span aria-hidden="true" className="text-white/25">
                                      ·
                                    </span>
                                    <span>Source: {visit.referrer || 'Direct'}</span>
                                    {visit.companyOrTag && (
                                      <>
                                        <span aria-hidden="true" className="text-white/25">
                                          ·
                                        </span>
                                        <span className="text-amber-300">{visit.companyOrTag}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] font-mono text-[#9ca3af]">
                                  {formatVisitTime(visit.createdAt)}
                                </span>
                                <button
                                  type="button"
                                  disabled={deletingId === visit.id}
                                  onClick={async () => {
                                    setDeletingId(visit.id);
                                    try {
                                      await onDeleteVisit(visit.id);
                                    } finally {
                                      setDeletingId(null);
                                    }
                                  }}
                                  aria-label={`Delete visit from ${visit.visitorName}`}
                                  className="p-1.5 rounded-lg text-[#9ca3af] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  {deletingId === visit.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
