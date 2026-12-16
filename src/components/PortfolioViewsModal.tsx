import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Building2,
  Check,
  Copy,
  Download,
  Eye,
  FolderKanban,
  Globe,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Search,
  Share2,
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

export interface VisitorSessionRecord {
  id: string;
  ownerEmail: string;
  sessionId: string;
  firstVisit?: Timestamp | null;
  lastVisit?: Timestamp | null;
  visitCount: number;
  country: string;
  city: string;
  timezone: string;
  deviceType: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown';
  browser: string;
  os: string;
  sourceCategory: 'LinkedIn' | 'Google' | 'Direct' | 'Referral';
  referrer: string;
  visitorLabel: string;
  landingPath: string;
}

export interface VisitorEventRecord {
  id: string;
  ownerEmail: string;
  sessionId: string;
  eventType: 'page_view' | 'click' | 'resume_download' | 'project_view';
  targetId: string;
  targetLabel: string;
  sourceCategory: 'LinkedIn' | 'Google' | 'Direct' | 'Referral';
  country: string;
  createdAt?: Timestamp | null;
}

export interface ContactLeadRecord {
  id: string;
  ownerEmail: string;
  sessionId: string;
  name: string;
  company: string;
  email: string;
  purpose: string;
  message: string;
  country: string;
  createdAt?: Timestamp | null;
}

export interface PortfolioProjectMetricRecord {
  id: string;
  ownerEmail: string;
  projectId: string;
  title: string;
  category: 'Project' | 'Showcase' | 'Case Study';
  views: number;
  clicks: number;
  lastEngagedAt?: Timestamp | null;
}

export interface VisitorSourceMetricRecord {
  id: string;
  ownerEmail: string;
  sourceId: 'linkedin' | 'google' | 'direct' | 'referral';
  sourceName: 'LinkedIn' | 'Google' | 'Direct' | 'Referral';
  visits: number;
  lastVisitAt?: Timestamp | null;
}

type AnalyticsTab = 'sessions' | 'sources' | 'projects' | 'events' | 'leads';
type EventFilter = 'all' | 'page_view' | 'project_view' | 'resume_download' | 'click';

interface PortfolioViewsModalProps {
  open: boolean;
  onClose: () => void;
  authReady: boolean;
  isOwner: boolean;
  signedInEmail: string | null;
  authError: string;
  authLoading: boolean;
  sessionTotalCount: number;
  sessions: VisitorSessionRecord[];
  events: VisitorEventRecord[];
  leads: ContactLeadRecord[];
  projects: PortfolioProjectMetricRecord[];
  sources: VisitorSourceMetricRecord[];
  analyticsLoading: boolean;
  analyticsError: string;
  onSignInOwner: () => Promise<void>;
  onSignOutOwner: () => Promise<void>;
  onRefreshAnalytics: () => Promise<void>;
  onDeleteSession: (sessionId: string) => Promise<void>;
  onDeleteLead: (leadId: string) => Promise<void>;
}

const SOURCE_ORDER: Array<{
  sourceId: VisitorSourceMetricRecord['sourceId'];
  sourceName: VisitorSourceMetricRecord['sourceName'];
  color: string;
  description: string;
}> = [
  {
    sourceId: 'linkedin',
    sourceName: 'LinkedIn',
    color: '#0077B5',
    description: 'Profile links, posts, and ?ref=linkedin shares',
  },
  {
    sourceId: 'google',
    sourceName: 'Google',
    color: '#34A853',
    description: 'Google Search & Google referrals',
  },
  {
    sourceId: 'direct',
    sourceName: 'Direct',
    color: '#00d4ff',
    description: 'Direct URL / bookmarks / untagged opens',
  },
  {
    sourceId: 'referral',
    sourceName: 'Referral',
    color: '#c084fc',
    description: 'Tagged recruiter links (?ref=...) & external sites',
  },
];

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

function shortId(id: string): string {
  if (!id) return 'unknown';
  return id.length > 14 ? `${id.slice(0, 12)}…` : id;
}

function DeviceIcon({ type }: { type: VisitorSessionRecord['deviceType'] }) {
  if (type === 'Mobile') return <Smartphone className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />;
  if (type === 'Tablet') return <Tablet className="w-4 h-4 text-[#c084fc]" aria-hidden="true" />;
  return <Monitor className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />;
}

function EventTypeIcon({ type }: { type: VisitorEventRecord['eventType'] }) {
  if (type === 'resume_download') {
    return <Download className="w-4 h-4 text-emerald-400" aria-hidden="true" />;
  }
  if (type === 'project_view') {
    return <FolderKanban className="w-4 h-4 text-[#c084fc]" aria-hidden="true" />;
  }
  if (type === 'click') {
    return <MousePointerClick className="w-4 h-4 text-amber-300" aria-hidden="true" />;
  }
  return <Eye className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />;
}

function formatEventTypeLabel(type: VisitorEventRecord['eventType']): string {
  if (type === 'resume_download') return 'Resume Download';
  if (type === 'project_view') return 'Project View';
  if (type === 'click') return 'Click';
  return 'Page View';
}

export default function PortfolioViewsModal({
  open,
  onClose,
  authReady,
  isOwner,
  signedInEmail,
  authError,
  authLoading,
  sessionTotalCount,
  sessions,
  events,
  leads,
  projects,
  sources,
  analyticsLoading,
  analyticsError,
  onSignInOwner,
  onSignOutOwner,
  onRefreshAnalytics,
  onDeleteSession,
  onDeleteLead,
}: PortfolioViewsModalProps) {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('sessions');
  const [sessionFilter, setSessionFilter] = useState<'all' | 'tagged' | 'anonymous'>('all');
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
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

  const mergedSources = useMemo(() => {
    const byId = new Map(sources.map((s) => [s.sourceId, s]));
    const rows = SOURCE_ORDER.map((meta) => {
      const existing = byId.get(meta.sourceId);
      return {
        ...meta,
        visits: existing?.visits ?? 0,
        lastVisitAt: existing?.lastVisitAt ?? null,
      };
    });
    const totalVisits = rows.reduce((sum, r) => sum + r.visits, 0);
    const sorted = [...rows].sort((a, b) => b.visits - a.visits);
    return { rows: sorted, totalVisits };
  }, [sources]);

  const topSource = useMemo(() => {
    const first = mergedSources.rows[0];
    if (!first || first.visits === 0) return { name: 'None yet', visits: 0 };
    return { name: first.sourceName, visits: first.visits };
  }, [mergedSources]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      const isTagged = Boolean(s.visitorLabel && s.visitorLabel !== 'Anonymous Visitor');
      if (sessionFilter === 'tagged' && !isTagged) return false;
      if (sessionFilter === 'anonymous' && isTagged) return false;
      if (!q) return true;
      return [
        s.visitorLabel,
        s.sessionId,
        s.country,
        s.city,
        s.deviceType,
        s.browser,
        s.os,
        s.sourceCategory,
        s.referrer,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sessions, sessionFilter, searchQuery]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (eventFilter !== 'all' && ev.eventType !== eventFilter) return false;
      if (!q) return true;
      return [ev.targetLabel, ev.targetId, ev.eventType, ev.sourceCategory, ev.country, ev.sessionId]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [events, eventFilter, searchQuery]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((lead) =>
      [lead.name, lead.company, lead.email, lead.purpose, lead.message, lead.country]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [leads, searchQuery]);

  const sortedProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...projects]
      .filter((p) => {
        if (!q) return true;
        return [p.title, p.category, p.projectId].join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => b.views + b.clicks - (a.views + a.clicks));
  }, [projects, searchQuery]);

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
      // Clipboard blocked in restricted iframe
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
          aria-label="Private Portfolio Analytics"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1080px] max-h-[92dvh] rounded-[22px] bg-[#0e121e] border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0b0f1a] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#00d4ff]/15 border border-[#00d4ff]/40 flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5 text-[#00d4ff]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#00d4ff]">
                    Private Owner Analytics · {OWNER_EMAIL}
                  </p>
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">
                    Portfolio Visitors, Events &amp; Leads
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={() => void onRefreshAnalytics()}
                      disabled={analyticsLoading}
                      className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-[#00d4ff] ${
                          analyticsLoading ? 'animate-spin' : ''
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
                  aria-label="Close portfolio analytics"
                  className="btn-3d btn-3d-glass !p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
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
                    <h3 className="text-xl font-bold text-white">Owner-Only Analytics</h3>
                    <p className="text-sm text-[#b3b3b3] leading-relaxed">
                      Only <span className="text-white font-medium">{OWNER_EMAIL}</span> can inspect
                      visitor sessions, traffic sources, project engagement, event logs, and
                      contact leads.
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
                        <span>Visitor Sessions</span>
                        <Users className="w-4 h-4 text-[#00d4ff]" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {Math.max(sessionTotalCount, sessions.length)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Recent Events</span>
                        <Activity className="w-4 h-4 text-[#c084fc]" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {events.length}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Contact Leads</span>
                        <Mail className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="text-2xl font-extrabold text-white mt-1.5 font-mono">
                        {leads.length}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#131827] border border-white/10 p-4">
                      <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                        <span>Top Traffic Source</span>
                        <Share2 className="w-4 h-4 text-amber-300" />
                      </div>
                      <p className="text-lg sm:text-xl font-extrabold text-white mt-1.5 truncate">
                        {topSource.name}
                        {topSource.visits > 0 && (
                          <span className="text-xs font-mono text-[#00d4ff] ml-2">
                            ({topSource.visits})
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Shareable Personalized Link Builder */}
                  <div className="rounded-2xl bg-[#131827]/90 border border-[#00d4ff]/25 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#00d4ff]">
                        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Shareable Tagged Portfolio Link</span>
                      </div>
                      <p className="text-xs text-[#9ca3af]">
                        Add a tag (e.g. <span className="text-white">linkedin</span> or{' '}
                        <span className="text-white">Flipkart-HR</span>) to track sources &amp;
                        identify recipients automatically.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <input
                        type="text"
                        value={refLabel}
                        onChange={(e) => setRefLabel(e.target.value)}
                        placeholder="Recipient or source tag..."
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

                  {/* Primary 5-Collection Navigation Tabs + Search */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                    <div className="flex flex-wrap items-center gap-2" role="tablist">
                      {(
                        [
                          { id: 'sessions', label: `Sessions (${sessions.length})`, icon: Users },
                          { id: 'sources', label: 'Sources (4)', icon: BarChart3 },
                          { id: 'projects', label: `Projects (${projects.length})`, icon: FolderKanban },
                          { id: 'events', label: `Events (${events.length})`, icon: Activity },
                          { id: 'leads', label: `Leads (${leads.length})`, icon: Mail },
                        ] as const
                      ).map((tab) => {
                        const TabIcon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              setActiveTab(tab.id);
                              setSearchQuery('');
                            }}
                            className={`btn-3d text-xs !py-2 !px-3 ${
                              active ? 'btn-3d-glass-active' : 'btn-3d-glass'
                            }`}
                          >
                            <TabIcon className="w-3.5 h-3.5 text-[#00d4ff]" aria-hidden="true" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {activeTab !== 'sources' && (
                      <div className="relative w-full lg:w-64">
                        <Search
                          className="w-3.5 h-3.5 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={`Search ${activeTab}...`}
                          className="w-full rounded-xl bg-[#090c13] border border-white/15 pl-8 pr-3 py-2 text-xs text-white placeholder:text-[#6b7280] focus:outline-none focus:border-[#00d4ff]"
                        />
                      </div>
                    )}
                  </div>

                  {analyticsError && (
                    <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
                      {analyticsError}
                    </div>
                  )}

                  {analyticsLoading && sessions.length === 0 && events.length === 0 ? (
                    <div className="py-12 flex items-center justify-center gap-2.5 text-sm text-[#b3b3b3]">
                      <Loader2 className="w-5 h-5 animate-spin text-[#00d4ff]" />
                      <span>Loading analytics from Firestore...</span>
                    </div>
                  ) : (
                    <>
                      {/* TAB 1: VISITOR SESSIONS */}
                      {activeTab === 'sessions' && (
                        <div className="space-y-3.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {(
                              [
                                { id: 'all', label: 'All Sessions' },
                                { id: 'tagged', label: 'Tagged Links' },
                                { id: 'anonymous', label: 'Anonymous' },
                              ] as const
                            ).map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setSessionFilter(f.id)}
                                className={`btn-3d text-[11px] !py-1.5 !px-3 ${
                                  sessionFilter === f.id ? 'btn-3d-glass-active' : 'btn-3d-glass'
                                }`}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>

                          {filteredSessions.length === 0 ? (
                            <EmptyTabState
                              icon={Users}
                              title="No visitor sessions recorded yet"
                              subtitle="Each returning browser keeps one persistent session ID, tracking first visit, last visit, visit count, and country."
                            />
                          ) : (
                            <div className="space-y-3">
                              {filteredSessions.map((session) => {
                                const isTagged =
                                  session.visitorLabel &&
                                  session.visitorLabel !== 'Anonymous Visitor';
                                const loc = [session.city, session.country]
                                  .filter((p) => p && p !== 'Unknown')
                                  .join(', ');
                                return (
                                  <div
                                    key={session.id}
                                    className={`rounded-2xl border p-4 transition-colors ${
                                      isTagged
                                        ? 'bg-[#121a2d] border-[#00d4ff]/30'
                                        : 'bg-[#131827]/80 border-white/10'
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <div className="flex items-start gap-3 min-w-0">
                                        <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                                          <DeviceIcon type={session.deviceType} />
                                        </div>

                                        <div className="min-w-0 space-y-1">
                                          <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-bold text-white truncate">
                                              {session.visitorLabel || 'Anonymous Visitor'}
                                            </p>
                                            <span className="text-[11px] font-mono text-[#00d4ff]">
                                              · {session.visitCount}{' '}
                                              {session.visitCount === 1 ? 'visit' : 'visits'}
                                            </span>
                                            <span className="text-[11px] font-medium text-[#c084fc]">
                                              · {session.sourceCategory}
                                            </span>
                                          </div>

                                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#b3b3b3]">
                                            <span className="inline-flex items-center gap-1">
                                              <Globe className="w-3 h-3 text-[#00d4ff]" />
                                              {loc || session.timezone || 'Unknown'}
                                            </span>
                                            <span aria-hidden="true" className="text-white/25">
                                              ·
                                            </span>
                                            <span>
                                              {session.deviceType} ({session.os} · {session.browser})
                                            </span>
                                            <span aria-hidden="true" className="text-white/25">
                                              ·
                                            </span>
                                            <span className="font-mono text-[11px] text-[#9ca3af]">
                                              ID: {shortId(session.sessionId)}
                                            </span>
                                          </div>

                                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#9ca3af] font-mono">
                                            <span>First: {formatVisitTime(session.firstVisit)}</span>
                                            <span>Last: {formatVisitTime(session.lastVisit)}</span>
                                          </div>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        disabled={deletingId === session.id}
                                        onClick={async () => {
                                          setDeletingId(session.id);
                                          try {
                                            await onDeleteSession(session.id);
                                          } finally {
                                            setDeletingId(null);
                                          }
                                        }}
                                        aria-label={`Delete session ${session.sessionId}`}
                                        className="p-1.5 rounded-lg text-[#9ca3af] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                                      >
                                        {deletingId === session.id ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Trash2 className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 2: VISITOR SOURCES */}
                      {activeTab === 'sources' && (
                        <div className="space-y-3.5">
                          <div className="rounded-2xl bg-[#131827]/85 border border-white/10 p-5 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h3 className="text-sm font-bold text-white">
                                  Traffic Source Breakdown
                                </h3>
                                <p className="text-xs text-[#9ca3af] mt-0.5">
                                  Aggregated counters stored in{' '}
                                  <span className="font-mono text-[#00d4ff]">visitor_sources</span>{' '}
                                  to avoid scanning every visit document.
                                </p>
                              </div>
                              <span className="text-xs font-mono text-[#00d4ff]">
                                Total Visits: {mergedSources.totalVisits}
                              </span>
                            </div>

                            <div className="space-y-3.5 pt-1">
                              {mergedSources.rows.map((row) => {
                                const pct =
                                  mergedSources.totalVisits > 0
                                    ? Math.round((row.visits / mergedSources.totalVisits) * 100)
                                    : 0;
                                return (
                                  <div
                                    key={row.sourceId}
                                    className="rounded-xl bg-[#0c1019] border border-white/[0.08] p-4 space-y-2.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div>
                                        <p className="text-sm font-bold text-white">
                                          {row.sourceName}
                                        </p>
                                        <p className="text-xs text-[#9ca3af]">{row.description}</p>
                                      </div>
                                      <div className="text-right font-mono">
                                        <p className="text-base font-extrabold text-white">
                                          {row.visits}{' '}
                                          <span className="text-xs font-normal text-[#9ca3af]">
                                            ({pct}%)
                                          </span>
                                        </p>
                                        <p className="text-[11px] text-[#9ca3af]">
                                          {row.lastVisitAt
                                            ? `Last: ${formatVisitTime(row.lastVisitAt)}`
                                            : 'No visits yet'}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                                      <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                          width: `${Math.max(pct, row.visits > 0 ? 4 : 0)}%`,
                                          backgroundColor: row.color,
                                        }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB 3: PORTFOLIO PROJECTS ENGAGEMENT */}
                      {activeTab === 'projects' && (
                        <div className="space-y-3">
                          {sortedProjects.length === 0 ? (
                            <EmptyTabState
                              icon={FolderKanban}
                              title="No project engagement recorded yet"
                              subtitle="Views and clicks on Projects, Showcase items, and Case Studies are aggregated here once per visitor tab."
                            />
                          ) : (
                            <div className="rounded-2xl bg-[#131827]/80 border border-white/10 overflow-hidden">
                              <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-5 py-3 bg-[#0c1019] border-b border-white/10 text-xs font-semibold text-[#9ca3af]">
                                <div className="col-span-5">Project / Case Study</div>
                                <div className="col-span-2">Category</div>
                                <div className="col-span-1 text-right text-[#00d4ff]">Views</div>
                                <div className="col-span-1 text-right text-[#c084fc]">Clicks</div>
                                <div className="col-span-3 text-right">Last Engaged</div>
                              </div>

                              <div className="divide-y divide-white/[0.07]">
                                {sortedProjects.map((proj) => (
                                  <div
                                    key={proj.id}
                                    className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 items-center"
                                  >
                                    <div className="sm:col-span-5 min-w-0">
                                      <p className="text-sm font-bold text-white truncate">
                                        {proj.title}
                                      </p>
                                      <p className="text-[11px] font-mono text-[#9ca3af] truncate">
                                        {proj.projectId}
                                      </p>
                                    </div>

                                    <div className="sm:col-span-2 text-xs font-medium text-[#00d4ff]">
                                      {proj.category}
                                    </div>

                                    <div className="sm:col-span-1 sm:text-right text-sm font-mono font-bold text-white">
                                      <span className="sm:hidden text-xs font-sans text-[#9ca3af] mr-1">
                                        Views:
                                      </span>
                                      {proj.views}
                                    </div>

                                    <div className="sm:col-span-1 sm:text-right text-sm font-mono font-bold text-[#c084fc]">
                                      <span className="sm:hidden text-xs font-sans text-[#9ca3af] mr-1">
                                        Clicks:
                                      </span>
                                      {proj.clicks}
                                    </div>

                                    <div className="sm:col-span-3 sm:text-right text-[11px] font-mono text-[#9ca3af]">
                                      {formatVisitTime(proj.lastEngagedAt)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 4: VISITOR EVENTS */}
                      {activeTab === 'events' && (
                        <div className="space-y-3.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {(
                              [
                                { id: 'all', label: 'All Events' },
                                { id: 'page_view', label: 'Page Views' },
                                { id: 'project_view', label: 'Project Views' },
                                { id: 'resume_download', label: 'Resume Downloads' },
                                { id: 'click', label: 'Clicks' },
                              ] as const
                            ).map((ef) => (
                              <button
                                key={ef.id}
                                type="button"
                                onClick={() => setEventFilter(ef.id)}
                                className={`btn-3d text-[11px] !py-1.5 !px-3 ${
                                  eventFilter === ef.id ? 'btn-3d-glass-active' : 'btn-3d-glass'
                                }`}
                              >
                                {ef.label}
                              </button>
                            ))}
                          </div>

                          {filteredEvents.length === 0 ? (
                            <EmptyTabState
                              icon={Activity}
                              title="No visitor events recorded yet"
                              subtitle="Page loads, project views, case study interactions, and resume PDF downloads appear here."
                            />
                          ) : (
                            <div className="space-y-2.5">
                              {filteredEvents.map((ev) => (
                                <div
                                  key={ev.id}
                                  className="rounded-xl bg-[#131827]/80 border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                                      <EventTypeIcon type={ev.eventType} />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                        {ev.targetLabel}
                                      </p>
                                      <p className="text-[11px] text-[#9ca3af] flex flex-wrap items-center gap-2">
                                        <span className="text-[#00d4ff] font-medium">
                                          {formatEventTypeLabel(ev.eventType)}
                                        </span>
                                        <span>·</span>
                                        <span>{ev.sourceCategory}</span>
                                        {ev.country && ev.country !== 'Unknown' && (
                                          <>
                                            <span>·</span>
                                            <span>{ev.country}</span>
                                          </>
                                        )}
                                        <span>·</span>
                                        <span className="font-mono">{shortId(ev.sessionId)}</span>
                                      </p>
                                    </div>
                                  </div>

                                  <span className="text-[11px] font-mono text-[#9ca3af] shrink-0">
                                    {formatVisitTime(ev.createdAt)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 5: CONTACT LEADS */}
                      {activeTab === 'leads' && (
                        <div className="space-y-3">
                          {filteredLeads.length === 0 ? (
                            <EmptyTabState
                              icon={Mail}
                              title="No contact leads saved yet"
                              subtitle="Submissions through your Let's Connect form will be stored privately here alongside email delivery."
                            />
                          ) : (
                            <div className="space-y-3">
                              {filteredLeads.map((lead) => (
                                <div
                                  key={lead.id}
                                  className="rounded-2xl bg-[#121a2d] border border-[#00d4ff]/25 p-4 space-y-2.5"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="space-y-1 min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-sm font-bold text-white">{lead.name}</p>
                                        {lead.company && (
                                          <span className="inline-flex items-center gap-1 text-xs text-amber-300 font-medium">
                                            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                                            {lead.company}
                                          </span>
                                        )}
                                        <span className="text-xs font-medium text-emerald-300">
                                          · {lead.purpose || 'Portfolio Inquiry'}
                                        </span>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#00d4ff]">
                                        <a
                                          href={`mailto:${lead.email}`}
                                          className="inline-flex items-center gap-1.5 hover:underline"
                                        >
                                          <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                                          <span>{lead.email}</span>
                                        </a>
                                        {lead.country && lead.country !== 'Unknown' && (
                                          <span className="text-[#9ca3af]">· {lead.country}</span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                      <span className="text-[11px] font-mono text-[#9ca3af]">
                                        {formatVisitTime(lead.createdAt)}
                                      </span>
                                      <button
                                        type="button"
                                        disabled={deletingId === lead.id}
                                        onClick={async () => {
                                          setDeletingId(lead.id);
                                          try {
                                            await onDeleteLead(lead.id);
                                          } finally {
                                            setDeletingId(null);
                                          }
                                        }}
                                        aria-label={`Delete contact lead from ${lead.name}`}
                                        className="p-1.5 rounded-lg text-[#9ca3af] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                                      >
                                        {deletingId === lead.id ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Trash2 className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </div>
                                  </div>

                                  <p className="text-xs sm:text-sm text-[#e2e8f0] leading-relaxed rounded-xl bg-[#0a0e18]/80 border border-white/[0.06] px-3.5 py-2.5 whitespace-pre-wrap">
                                    {lead.message}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </>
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

function EmptyTabState({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof Eye;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl bg-[#131827]/70 border border-white/10 py-12 px-6 text-center space-y-2">
      <Icon className="w-8 h-8 text-[#00d4ff]/60 mx-auto" aria-hidden="true" />
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="text-xs text-[#9ca3af] max-w-md mx-auto">{subtitle}</p>
    </div>
  );
}
