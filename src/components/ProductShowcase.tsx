import { MouseEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { trackProjectEngagement } from '../utils/visitorTracker';

interface ScreenHotspot {
  label: string;
  targetIdx: number;
  top: string;
  left: string;
  width: string;
  height: string;
}

interface MobileScreenItem {
  step: string;
  label: string;
  role: string;
  summary: string;
  src: string;
  relatedIndices: number[];
  hotspots: ScreenHotspot[];
}

const DPMS_MOBILE_SCREENS: MobileScreenItem[] = [
  {
    step: '01',
    label: 'Desire Login',
    role: 'Authentication',
    summary: 'Secure field login for Desire Integrated Water Management engineers.',
    src: '/assets/aistudio/image__40__79704a2a.png',
    relatedIndices: [1, 2, 3, 7],
    hotspots: [
      { label: 'Tap Login → Role Hub', targetIdx: 1, top: '60%', left: '8%', width: '84%', height: '8%' },
    ],
  },
  {
    step: '02',
    label: 'Role Selection Hub',
    role: '4 Field Roles · V-1.8.24',
    summary: 'Tap any of the 4 engineer roles right on the screen to jump into its workflow.',
    src: '/assets/aistudio/image__41__b8d1b10e.png',
    relatedIndices: [2, 3, 7, 4],
    hotspots: [
      { label: 'Site Engineer', targetIdx: 2, top: '33%', left: '9%', width: '39%', height: '13%' },
      { label: 'Quality Engineer', targetIdx: 3, top: '33%', left: '52%', width: '39%', height: '13%' },
      { label: 'Billing Engineer', targetIdx: 7, top: '47.5%', left: '9%', width: '39%', height: '13%' },
      { label: 'APM / DPM Approval', targetIdx: 4, top: '47.5%', left: '52%', width: '39%', height: '13%' },
    ],
  },
  {
    step: '03',
    label: 'Site Engineer Entry',
    role: 'Site Engineer',
    summary: 'Select scheme, WBS, contractor team, and crew size to log site execution.',
    src: '/assets/aistudio/image__42__b1c46585.png',
    relatedIndices: [4, 1, 3],
    hotspots: [
      { label: 'Back to Role Hub', targetIdx: 1, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Start → Inspection Request', targetIdx: 4, top: '84%', left: '5%', width: '90%', height: '8%' },
    ],
  },
  {
    step: '04',
    label: 'Quality Filter Setup',
    role: 'Quality Engineer',
    summary: 'Filter EPC projects by scheme, WBS, contractor team, and representative.',
    src: '/assets/aistudio/image__43__759699cf.png',
    relatedIndices: [4, 5, 6, 1],
    hotspots: [
      { label: 'Back to Role Hub', targetIdx: 1, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Filter → Inspections', targetIdx: 4, top: '76%', left: '6%', width: '88%', height: '8%' },
    ],
  },
  {
    step: '05',
    label: 'Inspection Request',
    role: 'APM / DPM Approval',
    summary: 'Review submitted WBS completion (90%), APM approval by Suraj Kumar, and QA parameters.',
    src: '/assets/aistudio/image__44__3b96dd1b.png',
    relatedIndices: [5, 6, 3, 7],
    hotspots: [
      { label: 'Back → Quality Filter', targetIdx: 3, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Quality Parameters → Checklist', targetIdx: 5, top: '79%', left: '47%', width: '28%', height: '6%' },
    ],
  },
  {
    step: '06',
    label: '7-Point QA Checklist',
    role: 'Quality Inspection',
    summary: 'Structured 7-stage engineering QA checklist covering excavation, materials, and concrete.',
    src: '/assets/aistudio/image__45__84091731.png',
    relatedIndices: [6, 4, 7],
    hotspots: [
      { label: 'Back → Inspection Request', targetIdx: 4, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Open Step 1 → Photo & Rating', targetIdx: 6, top: '22%', left: '4%', width: '92%', height: '12%' },
      { label: 'Submit QA → Billing', targetIdx: 7, top: '92%', left: '4%', width: '92%', height: '7%' },
    ],
  },
  {
    step: '07',
    label: 'Rating & Photo Proof',
    role: 'Field Verification',
    summary: 'Capture Accepted/Rejected status, 5-star quality score, remarks, and 6 geo-tagged photos.',
    src: '/assets/aistudio/image__46__48454139.png',
    relatedIndices: [5, 7, 8],
    hotspots: [
      { label: 'Back → QA Checklist', targetIdx: 5, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Submit → Billing Workflow', targetIdx: 7, top: '92%', left: '4%', width: '92%', height: '7%' },
    ],
  },
  {
    step: '08',
    label: 'Billing Selection',
    role: 'Billing Engineer',
    summary: 'Choose scheme, WBS, contractor team, and Work Order number to initiate billing.',
    src: '/assets/aistudio/image__47__81b95df5.png',
    relatedIndices: [8, 9, 10, 1],
    hotspots: [
      { label: 'Back → Role Hub', targetIdx: 1, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Start → Billing Verification', targetIdx: 8, top: '77%', left: '6%', width: '88%', height: '8%' },
    ],
  },
  {
    step: '09',
    label: 'WO Billing Approval',
    role: 'Billing Process',
    summary: 'Verify 100% completed OHSR milestones, QA acceptance, and payment terms before payout.',
    src: '/assets/aistudio/image__48__610c3e38.png',
    relatedIndices: [9, 10, 7],
    hotspots: [
      { label: 'Back → Billing Selection', targetIdx: 7, top: '2%', left: '2%', width: '16%', height: '6%' },
      { label: 'Billing Process → Material Stock', targetIdx: 9, top: '67%', left: '36%', width: '30%', height: '6%' },
    ],
  },
  {
    step: '10',
    label: 'Material Consumption',
    role: 'TMT Steel Stock',
    summary: 'Track issued material (696), current consumption (100), and live remaining stock (596).',
    src: '/assets/aistudio/image__49__66d0a829.png',
    relatedIndices: [10, 8, 1],
    hotspots: [
      { label: 'Back → WO Billing', targetIdx: 8, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Switch to Service Tab', targetIdx: 10, top: '25%', left: '50%', width: '44%', height: '7%' },
      { label: 'Submit → Service Entry', targetIdx: 10, top: '92%', left: '3%', width: '94%', height: '7%' },
    ],
  },
  {
    step: '11',
    label: 'Service Completion %',
    role: 'OHSR Work Order',
    summary: 'Record service completion % (20%) against total WO scope with auto-calculated remaining %.',
    src: '/assets/aistudio/image__51__d310aee9.png',
    relatedIndices: [9, 8, 1],
    hotspots: [
      { label: 'Back → WO Billing', targetIdx: 8, top: '1%', left: '2%', width: '16%', height: '6%' },
      { label: 'Switch to Material Tab', targetIdx: 9, top: '25%', left: '5%', width: '44%', height: '7%' },
      { label: 'Submit → Back to Role Hub', targetIdx: 1, top: '92%', left: '3%', width: '94%', height: '7%' },
    ],
  },
];

type ShowcaseFilter = 'all' | 'video' | 'mobile' | 'dashboard';

interface ShowcaseCardItem {
  id: string;
  category: Exclude<ShowcaseFilter, 'all'>;
  eyebrow: string;
  eyebrowColor: string;
  title: string;
  description: string;
  highlights: string[];
  swatches: { name: string; color: string; glow: string }[];
  mediaType: 'video' | 'mobile-flow' | 'image';
  src?: string;
  poster?: string;
  badgeText: string;
  relatedCardIds: string[];
}

const SHOWCASE_CARDS: ShowcaseCardItem[] = [
  {
    id: 'aquaview-live-demo',
    category: 'video',
    eyebrow: 'GIS & Telemetry Product',
    eyebrowColor: '#22d3ee',
    title: 'Aquaview Live Walkthrough',
    description:
      'Interactive GIS platform mapping 248 schemes, 15,504 nodes, and 13,399 pipeline paths with JMR filters, satellite clusters, and node route drilldowns.',
    highlights: ['248 Schemes', '15,504 Nodes', '13,399 Paths'],
    swatches: [
      { name: 'Ocean Cyan', color: '#22d3ee', glow: 'rgba(34, 211, 238, 0.36)' },
      { name: 'Marine Blue', color: '#0284c7', glow: 'rgba(2, 132, 199, 0.36)' },
      { name: 'Teal Glow', color: '#14b8a6', glow: 'rgba(20, 184, 166, 0.36)' },
      { name: 'Neon Purple', color: '#9d4edd', glow: 'rgba(157, 78, 221, 0.36)' },
    ],
    mediaType: 'video',
    src: '/assets/aistudio/aquaview_demo.mp4',
    poster: '/assets/aistudio/aquaview_demo_poster.jpg',
    badgeText: 'Aquaview · Live Walkthrough',
    relatedCardIds: ['dpms-tracker-app', 'project-dashboard', 'contractor-performance'],
  },
  {
    id: 'dpms-tracker-app',
    category: 'mobile',
    eyebrow: 'Interactive Mobile Prototype · 11 Screens',
    eyebrowColor: '#34d399',
    title: 'DPMS Tracker Mobile App',
    description:
      'Click buttons right on the phone screen or pick a related screen to step through Login, Field Roles, QA Checklists, Billing Approval, and Material Tracking.',
    highlights: ['Clickable Hotspots', '11 Live UI Screens', '4 Field Roles'],
    swatches: [
      { name: 'Desire Green', color: '#10b981', glow: 'rgba(16, 185, 129, 0.38)' },
      { name: 'Cyan Pulse', color: '#00d4ff', glow: 'rgba(0, 212, 255, 0.36)' },
      { name: 'Emerald Mint', color: '#34d399', glow: 'rgba(52, 211, 153, 0.36)' },
      { name: 'Royal Violet', color: '#9d4edd', glow: 'rgba(157, 78, 221, 0.36)' },
    ],
    mediaType: 'mobile-flow',
    badgeText: 'DPMS App · Interactive Flow',
    relatedCardIds: ['project-dashboard', 'contractor-performance', 'aquaview-live-demo'],
  },
  {
    id: 'project-dashboard',
    category: 'dashboard',
    eyebrow: 'Power BI · DPMS Execution',
    eyebrowColor: '#10b981',
    title: 'Project Execution Dashboard',
    description:
      'Executive tracker for EPC SWSM Ballia 2023–24 showing 60.7% overall progress, 46.77% financial progress, DI/HDPE pipe scope, WBS plan vs actual, and holds.',
    highlights: ['60.7% Progress', '4,340 KM Pipe Scope', 'WBS Plan vs Actual'],
    swatches: [
      { name: 'Emerald BI', color: '#10b981', glow: 'rgba(16, 185, 129, 0.36)' },
      { name: 'Cyan Pulse', color: '#00d4ff', glow: 'rgba(0, 212, 255, 0.36)' },
      { name: 'Royal Purple', color: '#9d4edd', glow: 'rgba(157, 78, 221, 0.36)' },
      { name: 'Ocean Blue', color: '#3b82f6', glow: 'rgba(59, 130, 246, 0.36)' },
    ],
    mediaType: 'image',
    src: '/assets/aistudio/image_a3e328a4.png',
    badgeText: 'Power BI · EPC Execution',
    relatedCardIds: ['dpms-tracker-app', 'contractor-performance', 'inventory-dashboard'],
  },
  {
    id: 'contractor-performance',
    category: 'dashboard',
    eyebrow: 'Power BI · Vendor Analytics',
    eyebrowColor: '#00d4ff',
    title: 'Contractor Performance BI',
    description:
      'Vendor scorecard covering 3,035 work orders across 340 active contractors with Diamond-to-Bronze tiering and multi-axis radar scoring.',
    highlights: ['3,035 Work Orders', '340 Contractors', 'Radar Matrix'],
    swatches: [
      { name: 'Electric Blue', color: '#00d4ff', glow: 'rgba(0, 212, 255, 0.36)' },
      { name: 'Violet Score', color: '#a855f7', glow: 'rgba(168, 85, 247, 0.36)' },
      { name: 'Rose Matrix', color: '#ec4899', glow: 'rgba(236, 72, 153, 0.36)' },
      { name: 'Cobalt Core', color: '#2563eb', glow: 'rgba(37, 99, 235, 0.36)' },
    ],
    mediaType: 'image',
    src: '/assets/aistudio/image_6f4fe55d.png',
    badgeText: 'Power BI · Contractor Scorecard',
    relatedCardIds: ['project-dashboard', 'inventory-dashboard', 'dpms-tracker-app'],
  },
  {
    id: 'inventory-dashboard',
    category: 'dashboard',
    eyebrow: 'Power BI · Supply Chain',
    eyebrowColor: '#60a5fa',
    title: 'Enterprise Inventory Dashboard',
    description:
      'Multi-project inventory tracker monitoring 251.4 Cr. stock across godown categories, DI and HDPE pipe KMs, and SKU-level closing balances.',
    highlights: ['251.4 Cr. Stock', '2,605+ KM Pipes', 'Godown Breakdown'],
    swatches: [
      { name: 'Sky Blue', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.36)' },
      { name: 'Indigo Stock', color: '#6366f1', glow: 'rgba(99, 102, 241, 0.36)' },
      { name: 'Cyan Grid', color: '#00d4ff', glow: 'rgba(0, 212, 255, 0.36)' },
      { name: 'Emerald Ops', color: '#10b981', glow: 'rgba(16, 185, 129, 0.36)' },
    ],
    mediaType: 'image',
    src: '/assets/aistudio/image_4a8251a0.png',
    badgeText: 'Power BI · Inventory Tracker',
    relatedCardIds: ['dpms-tracker-app', 'project-dashboard', 'aquaview-live-demo'],
  },
];

const FILTER_TABS: { id: ShowcaseFilter; label: string }[] = [
  { id: 'all', label: 'All Showcase (5)' },
  { id: 'video', label: 'Aquaview Video' },
  { id: 'mobile', label: 'DPMS App (11 Screens)' },
  { id: 'dashboard', label: 'BI Dashboards (3)' },
];

/**
 * Full-display interactive smartphone screen with real clickable hotspots
 * mapped directly to the DPMS Tracker UI buttons (Login, 4 Roles, Start, Filter,
 * Quality Parameters, Checklist, Billing Process, Material/Service tabs, Submit).
 */
function ClickableMobilePhone({
  screenIdx,
  accent,
  onSelectScreen,
  sizeClass = 'h-full',
}: {
  screenIdx: number;
  accent: string;
  onSelectScreen: (nextIdx: number) => void;
  sizeClass?: string;
}) {
  const screen = DPMS_MOBILE_SCREENS[screenIdx] ?? DPMS_MOBILE_SCREENS[0];

  return (
    <div
      className={`relative ${sizeClass} aspect-[9/18.5] rounded-[24px] p-[3px] shadow-[0_20px_48px_rgba(0,0,0,0.82)] shrink-0`}
      style={{
        background: `linear-gradient(155deg, ${accent}, rgba(255,255,255,0.32) 55%, ${accent})`,
      }}
    >
      <div className="relative w-full h-full rounded-[21px] overflow-hidden bg-white">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen.step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full"
          >
            <img
              src={screen.src}
              alt={screen.label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-white select-none"
            />

            {/* Clickable interactive hotspots directly over the app's real UI controls */}
            {screen.hotspots.map((spot) => (
              <button
                key={`${screen.step}-${spot.label}`}
                type="button"
                title={spot.label}
                aria-label={spot.label}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectScreen(spot.targetIdx);
                }}
                style={{
                  top: spot.top,
                  left: spot.left,
                  width: spot.width,
                  height: spot.height,
                }}
                className="group/spot absolute rounded-lg border-2 border-[#00d4ff]/75 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/28 hover:border-[#00d4ff] transition-all cursor-pointer shadow-[0_0_12px_rgba(0,212,255,0.4)]"
              >
                <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#090e1a]/95 border border-[#00d4ff]/60 px-2 py-0.5 text-[9px] font-semibold text-white opacity-0 group-hover/spot:opacity-100 transition-opacity shadow-lg z-30">
                  {spot.label}
                </span>
              </button>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Card-embedded Full-Display Mobile UI Stage:
 * Left side displays the COMPLETE portrait DPMS app screen (zero clipping, clickable hotspots!).
 * Right side dynamically displays clickable Related UI screen cards for the currently active screen!
 */
function InteractiveMobileStage({
  accent,
  glow,
  onInspect,
}: {
  accent: string;
  glow: string;
  onInspect: (startScreenIndex: number) => void;
}) {
  const [screenIdx, setScreenIdx] = useState(1); // Start on Role Hub (4 clickable roles right away!)
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    if (manualMode) return;
    const timer = window.setInterval(() => {
      setScreenIdx((prev) => (prev + 1) % DPMS_MOBILE_SCREENS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [manualMode]);

  const current = DPMS_MOBILE_SCREENS[screenIdx];
  const relatedScreens = current.relatedIndices.map((idx) => ({
    idx,
    item: DPMS_MOBILE_SCREENS[idx],
  }));

  const handleSelectScreen = (nextIdx: number) => {
    setManualMode(true);
    setScreenIdx(nextIdx);
  };

  return (
    <div
      className="relative w-full h-[230px] sm:h-[340px] lg:h-[375px] rounded-[24px] p-[3px] shadow-[0_22px_44px_rgba(0,0,0,0.65)] transition-all duration-300 select-none"
      style={{
        background: `linear-gradient(145deg, ${accent}, rgba(255,255,255,0.22) 55%, ${accent}77)`,
      }}
    >
      <div className="relative w-full h-full rounded-[21px] overflow-hidden bg-gradient-to-br from-[#0a1220] via-[#0d1927] to-[#081018] flex flex-col">
        {/* Top Header Bar with Right-Side Top-Edge Full Display Button */}
        <div className="h-8 px-3 bg-[#101626] border-b border-white/10 flex items-center justify-between gap-2 shrink-0 z-20">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#ff5f56]" />
            <span className="w-2 h-2 rounded-full bg-[#ffbd2e]" />
            <span className="w-2 h-2 rounded-full bg-[#27c93f]" />
          </div>
          <span className="text-[10px] font-mono text-[#9ca3af] truncate">
            DPMS App · Screen {current.step} of {DPMS_MOBILE_SCREENS.length}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(screenIdx);
            }}
            aria-label="Open full display of DPMS Tracker Mobile App"
            className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-[#00d4ff]/25 border border-white/20 hover:border-[#00d4ff] px-2.5 py-0.5 text-[10px] font-semibold text-white cursor-pointer transition-colors shrink-0"
          >
            <Maximize2 className="w-2.5 h-2.5" style={{ color: accent }} />
            <span>Full Display</span>
          </button>
        </div>

        <div className="relative flex-1 min-h-0 p-2.5 sm:p-3.5 flex items-stretch gap-3 sm:gap-4">
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="absolute -left-8 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full blur-3xl opacity-45 pointer-events-none"
            style={{ background: glow }}
          />

          {/* LEFT: Full-Height Portrait App Screen (100% visible, real clickable buttons!) */}
          <div className="relative z-10 h-full flex items-center justify-center shrink-0">
            <ClickableMobilePhone
              screenIdx={screenIdx}
              accent={accent}
              onSelectScreen={handleSelectScreen}
              sizeClass="h-full"
            />
          </div>

          {/* RIGHT: Active Screen Context + Click-Based Related UI Screens */}
          <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <div>
              <span
                className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono font-bold"
                style={{ color: accent }}
              >
                <Smartphone className="w-3 h-3 shrink-0" />
                <span>
                  {current.step}/{DPMS_MOBILE_SCREENS.length} · {current.role}
                </span>
              </span>

              <h4 className="text-sm sm:text-base font-extrabold text-white leading-tight mt-0.5 truncate">
                {current.label}
              </h4>
              <p className="hidden sm:block text-[11px] text-[#b3b3b3] leading-snug mt-0.5 line-clamp-2">
                {current.summary}
              </p>
            </div>

          {/* Click-Based Related UI Screens Panel */}
          <div className="mt-2 flex-1 flex flex-col justify-center min-h-0">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#00d4ff] mb-1.5">
              <span>Related Screens</span>
              {manualMode && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setManualMode(false);
                  }}
                  className="text-[9px] text-[#9ca3af] hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Auto</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-1.5 overflow-y-auto max-h-[120px] sm:max-h-[185px] pr-0.5">
              {relatedScreens.slice(0, 3).map(({ idx, item }) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectScreen(idx);
                  }}
                  className="group/rel flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-[#00d4ff]/16 border border-white/12 hover:border-[#00d4ff]/70 p-1.5 text-left transition-all cursor-pointer"
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="w-7 h-11 sm:w-8 sm:h-12 rounded-md object-contain bg-white shrink-0 border border-white/20"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[9px] font-mono text-[#00d4ff]">
                      STEP {item.step} · {item.role}
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold text-white truncate">
                      {item.label}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#00d4ff] shrink-0 transition-transform group-hover/rel:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Prev / Next Step Controls */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 mt-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectScreen(
                  (screenIdx - 1 + DPMS_MOBILE_SCREENS.length) % DPMS_MOBILE_SCREENS.length
                );
              }}
              aria-label="Previous app screen"
              className="rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 px-2 py-1 text-[10px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(screenIdx);
              }}
              className="text-[10px] font-mono text-[#34d399] hover:text-white cursor-pointer truncate"
            >
              All 11 Screens ↗
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectScreen((screenIdx + 1) % DPMS_MOBILE_SCREENS.length);
              }}
              aria-label="Next app screen"
              className="rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 px-2 py-1 text-[10px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShowcaseMediaFrame({
  card,
  accent,
  glow,
  onInspect,
}: {
  card: ShowcaseCardItem;
  accent: string;
  glow: string;
  onInspect: (startMobileIdx?: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);

  useEffect(() => {
    if (card.mediaType === 'video' && videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  }, [card.mediaType]);

  const toggleVideoPlayback = (e: MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  if (card.mediaType === 'mobile-flow') {
    return (
      <InteractiveMobileStage
        accent={accent}
        glow={glow}
        onInspect={(idx) => onInspect(idx)}
      />
    );
  }

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      {/* Ambient accent glow behind the dashboard/video frame */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-3xl blur-2xl opacity-45 transition-colors duration-300 pointer-events-none"
        style={{ background: glow }}
      />

      <div
        onClick={() => onInspect()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspect();
          }
        }}
        aria-label={`Expand ${card.title} full preview`}
        className="group relative w-full h-[230px] sm:h-[340px] lg:h-[375px] rounded-[24px] p-[3px] shadow-[0_22px_44px_rgba(0,0,0,0.65)] transition-all duration-300 hover:scale-[1.012] cursor-pointer text-left"
        style={{
          background: `linear-gradient(145deg, ${accent}, rgba(255,255,255,0.22) 55%, ${accent}77)`,
        }}
      >
        <div className="relative w-full h-full rounded-[21px] overflow-hidden bg-[#0a0f1c] flex flex-col">
          {/* Sleek Window Header Bar with Right-Side Top-Edge Full Display Button */}
          <div className="h-8 px-3 bg-[#101626] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#ff5f56]" />
              <span className="w-2 h-2 rounded-full bg-[#ffbd2e]" />
              <span className="w-2 h-2 rounded-full bg-[#27c93f]" />
            </div>
            <span className="text-[10px] font-mono text-[#9ca3af] truncate">
              {card.badgeText}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect();
              }}
              aria-label={`Open full display of ${card.title}`}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-[#00d4ff]/25 border border-white/20 hover:border-[#00d4ff] px-2.5 py-0.5 text-[10px] font-semibold text-white cursor-pointer transition-colors shrink-0"
            >
              <Maximize2 className="w-2.5 h-2.5" style={{ color: accent }} />
              <span>Full Display</span>
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden bg-white">
            {card.mediaType === 'video' ? (
              <video
                ref={videoRef}
                key="aquaview-demo-video"
                src={card.src}
                poster={card.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="w-full h-full object-cover scale-[1.13]"
              />
            ) : (
              <img
                src={card.src}
                alt={card.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain bg-white transition-transform duration-500 group-hover:scale-[1.02]"
              />
            )}

            {/* Video Play/Pause toggle */}
            {card.mediaType === 'video' && (
              <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleVideoPlayback}
                  aria-label={videoPlaying ? 'Pause preview video' : 'Play preview video'}
                  className="flex items-center gap-1 rounded-full bg-[#090e1a]/85 backdrop-blur-md border border-white/20 hover:border-[#00d4ff] px-2.5 py-1 text-[10px] font-semibold text-white cursor-pointer shadow-md"
                >
                  {videoPlaying ? (
                    <Pause className="w-3 h-3" style={{ color: accent }} />
                  ) : (
                    <Play className="w-3 h-3" style={{ color: accent }} />
                  )}
                  <span>{videoPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductShowcase() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const currentXRef = useRef(0);
  const targetXRef = useRef(0);
  const maxScrollRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartTargetRef = useRef(0);

  const [filter, setFilter] = useState<ShowcaseFilter>('all');
  const [activeSwatches, setActiveSwatches] = useState<Record<string, number>>({});
  const [scrollProgress, setScrollProgress] = useState(0);

  // Full-screen interactive portfolio modal state
  const [expandedCardIndex, setExpandedCardIndex] = useState<number | null>(null);
  const [modalMobileIdx, setModalMobileIdx] = useState(1);
  const [modalMobileAutoplay, setModalMobileAutoplay] = useState(false);
  const [dashboardZoomed, setDashboardZoomed] = useState(false);

  const visibleCards =
    filter === 'all' ? SHOWCASE_CARDS : SHOWCASE_CARDS.filter((c) => c.category === filter);

  const expandedCard =
    expandedCardIndex !== null ? SHOWCASE_CARDS[expandedCardIndex] ?? null : null;

  // Measure horizontal overflow range whenever filter or window size changes
  useEffect(() => {
    const measure = () => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;
      const max = Math.max(0, track.scrollWidth - viewport.clientWidth);
      maxScrollRef.current = max;
      if (targetXRef.current > max) targetXRef.current = max;
      if (currentXRef.current > max) currentXRef.current = max;
      if (max === 0) {
        currentXRef.current = 0;
        targetXRef.current = 0;
        if (track) track.style.transform = 'translate3d(0px, 0, 0)';
        setScrollProgress(1);
      }
    };

    measure();
    window.addEventListener('resize', measure);

    let rafId = 0;
    const tick = () => {
      const diff = targetXRef.current - currentXRef.current;
      if (Math.abs(diff) > 0.15) {
        currentXRef.current += diff * 0.085;
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${-currentXRef.current.toFixed(2)}px, 0, 0)`;
        }
        if (maxScrollRef.current > 0) {
          setScrollProgress(currentXRef.current / maxScrollRef.current);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', measure);
      window.cancelAnimationFrame(rafId);
    };
  }, [filter]);

  // Modal keyboard controls + background scroll lock
  useEffect(() => {
    if (expandedCardIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedCardIndex(null);
      } else if (e.key === 'ArrowRight') {
        if (expandedCard?.mediaType === 'mobile-flow') {
          setModalMobileIdx((p) => (p + 1) % DPMS_MOBILE_SCREENS.length);
        } else {
          setExpandedCardIndex((prev) =>
            prev === null ? null : (prev + 1) % SHOWCASE_CARDS.length
          );
          setDashboardZoomed(false);
        }
      } else if (e.key === 'ArrowLeft') {
        if (expandedCard?.mediaType === 'mobile-flow') {
          setModalMobileIdx(
            (p) => (p - 1 + DPMS_MOBILE_SCREENS.length) % DPMS_MOBILE_SCREENS.length
          );
        } else {
          setExpandedCardIndex((prev) =>
            prev === null ? null : (prev - 1 + SHOWCASE_CARDS.length) % SHOWCASE_CARDS.length
          );
          setDashboardZoomed(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expandedCardIndex, expandedCard?.mediaType]);

  // Optional auto-tour in modal
  useEffect(() => {
    if (expandedCard?.mediaType !== 'mobile-flow' || !modalMobileAutoplay) return;
    const timer = window.setInterval(() => {
      setModalMobileIdx((prev) => (prev + 1) % DPMS_MOBILE_SCREENS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [expandedCard?.mediaType, modalMobileAutoplay]);

  const openModalForCard = (cardId: string, startMobileIdx = 1) => {
    const idx = SHOWCASE_CARDS.findIndex((c) => c.id === cardId);
    if (idx === -1) return;
    const card = SHOWCASE_CARDS[idx];
    void trackProjectEngagement(card.id, card.title, 'Showcase', 'view').catch(() => {});
    setModalMobileIdx(startMobileIdx);
    setModalMobileAutoplay(false);
    setDashboardZoomed(false);
    setExpandedCardIndex(idx);
  };

  // Move cards smoothly left-to-right and right-to-left according to pointer position
  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport || maxScrollRef.current <= 0) return;

    if (isDraggingRef.current) {
      const dx = e.clientX - dragStartXRef.current;
      const next = Math.max(
        0,
        Math.min(maxScrollRef.current, dragStartTargetRef.current - dx * 1.35)
      );
      targetXRef.current = next;
      return;
    }

    const rect = viewport.getBoundingClientRect();
    const rawRatio = (e.clientX - rect.left) / rect.width;
    const clampedRatio = Math.max(0, Math.min(1, (rawRatio - 0.08) / 0.84));
    targetXRef.current = clampedRatio * maxScrollRef.current;
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartTargetRef.current = targetXRef.current;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const nudgeBy = (delta: number) => {
    targetXRef.current = Math.max(0, Math.min(maxScrollRef.current, targetXRef.current + delta));
  };

  const currentMobileScreen = DPMS_MOBILE_SCREENS[modalMobileIdx] ?? DPMS_MOBILE_SCREENS[0];

  return (
    <section
      id="product-showcase"
      aria-label="Interactive Product and Analytics Dashboard Showcase"
      className="relative z-10 w-full py-16 bg-[#0a0d16]/52 border-t border-white/[0.08]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        {/* Top Row: Clean Section Heading + Pointer Hint & Prev/Next Arrows */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs sm:text-sm font-medium text-[#00d4ff] mb-1.5">
              Interactive Work Samples · Mobile App, GIS Walkthrough &amp; Power BI
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Product &amp; Analytics <span className="gradient-text">Showcase</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs text-[#b3b3b3]">
              <MoveHorizontal className="w-4 h-4 text-[#00d4ff]" aria-hidden="true" />
              <span>Move pointer left or right to glide cards</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => nudgeBy(-600)}
                aria-label="Slide cards left"
                className="btn-3d btn-3d-glass !p-2.5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => nudgeBy(600)}
                aria-label="Slide cards right"
                className="btn-3d btn-3d-glass !p-2.5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3D Interactive Category Filter Buttons */}
        <div
          className="flex flex-wrap items-center gap-2.5 mb-7"
          role="tablist"
          aria-label="Filter product showcase items"
        >
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => {
                setFilter(tab.id);
                targetXRef.current = 0;
              }}
              className={`btn-3d text-xs sm:text-sm !py-2 !px-4 ${
                filter === tab.id ? 'btn-3d-glass-active' : 'btn-3d-glass'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Pointer-Controlled Horizontal Card Track (Full-Display Double-Size Square Cards) */}
        <div
          ref={viewportRef}
          onMouseMove={handlePointerMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="relative w-full overflow-hidden py-3 cursor-ew-resize select-none"
        >
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 sm:gap-8 w-max will-change-transform"
          >
            {visibleCards.map((card) => {
              const selectedIdx = activeSwatches[card.id] ?? 0;
              const activeSwatch = card.swatches[selectedIdx] ?? card.swatches[0];

              return (
                <article
                  key={card.id}
                  className="relative w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] lg:w-[600px] lg:h-[600px] shrink-0 rounded-[32px] bg-[#101420]/92 backdrop-blur-xl border border-white/15 p-5 sm:p-7 shadow-[0_12px_0_rgba(5,8,16,0.88),0_28px_54px_rgba(0,0,0,0.55)] flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:border-[#00d4ff]/55"
                >
                  {/* Upper Full-Display Interactive Stage + Accent Dots */}
                  <div className="flex flex-col items-center">
                    <ShowcaseMediaFrame
                      card={card}
                      accent={activeSwatch.color}
                      glow={activeSwatch.glow}
                      onInspect={(mobileStartIdx) => openModalForCard(card.id, mobileStartIdx ?? 1)}
                    />

                    <div
                      className="flex items-center justify-center gap-3 mt-2.5 sm:mt-3"
                      role="group"
                      aria-label={`${card.title} accent themes`}
                    >
                      {card.swatches.map((swatch, sIdx) => {
                        const isSelected = sIdx === selectedIdx;
                        return (
                          <button
                            key={swatch.name}
                            type="button"
                            onClick={() =>
                              setActiveSwatches((prev) => ({ ...prev, [card.id]: sIdx }))
                            }
                            aria-label={`Select ${swatch.name} accent`}
                            aria-pressed={isSelected}
                            className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${
                              isSelected
                                ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#101420]'
                                : 'opacity-75 hover:opacity-100 hover:scale-110'
                            }`}
                            style={{ backgroundColor: swatch.color }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Lower Copy + Right-Aligned Circular Full-Display Button */}
                  <div className="flex items-end justify-between gap-4 pt-1">
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-[11px] sm:text-xs font-bold tracking-wide mb-0.5"
                        style={{ color: card.eyebrowColor }}
                      >
                        {card.eyebrow}
                      </p>
                      <h3 className="text-base sm:text-xl lg:text-2xl font-extrabold text-white tracking-tight leading-snug truncate">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#b3b3b3] leading-relaxed mt-1 line-clamp-2">
                        {card.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openModalForCard(card.id, 1)}
                      aria-label={`Open full display of ${card.title}`}
                      className="btn-3d btn-3d-glass !rounded-full !p-0 w-11 h-11 sm:w-12 sm:h-12 shrink-0"
                    >
                      <ChevronRight className="w-5 h-5 text-[#00d4ff]" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Sleek Live Position Track Bar */}
        <div className="mt-5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00d4ff] to-[#9d4edd] transition-[width] duration-75"
            style={{ width: `${Math.max(18, scrollProgress * 100)}%` }}
          />
        </div>
      </div>

      {/* Full-Display Interactive Portfolio Modal rendered via Portal above Navbar */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {expandedCard && expandedCardIndex !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setExpandedCardIndex(null)}
                className="fixed inset-0 z-[9999] bg-black/88 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 lg:p-6"
                role="dialog"
                aria-modal="true"
                aria-label={`${expandedCard.title} full interactive display`}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.22 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[1360px] h-[94dvh] max-h-[860px] rounded-[22px] bg-[#0e121e] border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
                >
                  {/* Modal Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0b0f1a] shrink-0">
                    <div className="min-w-0">
                      <p
                        className="text-[11px] sm:text-xs font-bold uppercase tracking-wider"
                        style={{ color: expandedCard.eyebrowColor }}
                      >
                        {expandedCard.eyebrow} · {expandedCardIndex + 1} / {SHOWCASE_CARDS.length}
                      </p>
                      <h3 className="text-base sm:text-xl font-bold text-white truncate">
                        {expandedCard.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {expandedCard.mediaType === 'image' && (
                        <button
                          type="button"
                          onClick={() => {
                            void trackProjectEngagement(
                              expandedCard.id,
                              expandedCard.title,
                              'Showcase',
                              'click'
                            ).catch(() => {});
                            setDashboardZoomed((z) => !z);
                          }}
                          className="btn-3d btn-3d-glass text-xs !py-1.5 !px-3"
                        >
                          {dashboardZoomed ? (
                            <>
                              <ZoomOut className="w-3.5 h-3.5 text-[#00d4ff]" />
                              <span>Fit Screen</span>
                            </>
                          ) : (
                            <>
                              <ZoomIn className="w-3.5 h-3.5 text-[#00d4ff]" />
                              <span>Zoom 150%</span>
                            </>
                          )}
                        </button>
                      )}

                      {expandedCard.mediaType === 'mobile-flow' && (
                        <button
                          type="button"
                          onClick={() => {
                            void trackProjectEngagement(
                              expandedCard.id,
                              expandedCard.title,
                              'Showcase',
                              'click'
                            ).catch(() => {});
                            setModalMobileAutoplay((p) => !p);
                          }}
                          className="btn-3d btn-3d-outline text-xs !py-1.5 !px-3"
                        >
                          {modalMobileAutoplay ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>Pause Tour</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>Auto Tour</span>
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setExpandedCardIndex(
                            (expandedCardIndex - 1 + SHOWCASE_CARDS.length) % SHOWCASE_CARDS.length
                          );
                          setDashboardZoomed(false);
                        }}
                        aria-label="Previous showcase item"
                        className="btn-3d btn-3d-glass !p-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedCardIndex((expandedCardIndex + 1) % SHOWCASE_CARDS.length);
                          setDashboardZoomed(false);
                        }}
                        aria-label="Next showcase item"
                        className="btn-3d btn-3d-glass !p-2"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedCardIndex(null)}
                        aria-label="Close full preview"
                        className="btn-3d btn-3d-glass !p-2"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Modal Body */}
                  <div
                    className={`flex-1 min-h-0 bg-[#070a12] p-3 sm:p-5 ${
                      expandedCard.mediaType === 'image' && dashboardZoomed
                        ? 'overflow-auto'
                        : 'overflow-y-auto lg:overflow-hidden'
                    }`}
                  >
                    {expandedCard.mediaType === 'mobile-flow' ? (
                      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-6 items-stretch h-full max-w-[1280px] mx-auto">
                        {/* LEFT: Full-Height Auto-Fitting Clickable Mobile App Prototype */}
                        <div className="lg:col-span-5 flex flex-col items-center justify-between gap-2.5 lg:h-full min-h-0">
                          <div className="flex-1 min-h-0 w-full flex items-center justify-center">
                            <ClickableMobilePhone
                              screenIdx={modalMobileIdx}
                              accent="#10b981"
                              onSelectScreen={(idx) => {
                                void trackProjectEngagement(
                                  expandedCard.id,
                                  expandedCard.title,
                                  'Showcase',
                                  'click'
                                ).catch(() => {});
                                setModalMobileIdx(idx);
                                setModalMobileAutoplay(false);
                              }}
                              sizeClass="h-[46vh] sm:h-[52vh] lg:h-full max-h-[540px]"
                            />
                          </div>

                          <p className="text-[11px] font-mono text-[#00d4ff] text-center shrink-0 leading-tight">
                            Click any highlighted area on the phone screen to step through the workflow
                          </p>

                          <div className="flex items-center gap-3 shrink-0 pb-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setModalMobileAutoplay(false);
                                setModalMobileIdx(
                                  (modalMobileIdx - 1 + DPMS_MOBILE_SCREENS.length) %
                                    DPMS_MOBILE_SCREENS.length
                                );
                              }}
                              className="btn-3d btn-3d-glass !py-1.5 !px-3.5 text-xs"
                            >
                              <ChevronLeft className="w-4 h-4" />
                              <span>Prev</span>
                            </button>
                            <span className="text-xs font-mono tabular-nums text-white min-w-[46px] text-center">
                              {currentMobileScreen.step} / {DPMS_MOBILE_SCREENS.length}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setModalMobileAutoplay(false);
                                setModalMobileIdx((modalMobileIdx + 1) % DPMS_MOBILE_SCREENS.length);
                              }}
                              className="btn-3d btn-3d-glass !py-1.5 !px-3.5 text-xs"
                            >
                              <span>Next</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* RIGHT: Active Screen Card + Complete 11-Screen Card Grid */}
                        <div className="lg:col-span-7 flex flex-col justify-center gap-4 lg:h-full min-h-0 lg:overflow-y-auto pr-0.5">
                          <div className="rounded-2xl bg-[#101626] border border-white/12 p-4 sm:p-5 shrink-0">
                            <p className="text-xs font-mono uppercase tracking-wider text-[#34d399]">
                              Active Screen · Step {currentMobileScreen.step} ({currentMobileScreen.role})
                            </p>
                            <h4 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                              {currentMobileScreen.label}
                            </h4>
                            <p className="text-sm text-[#c4c8d1] mt-1.5 leading-relaxed">
                              {currentMobileScreen.summary}
                            </p>
                          </div>

                          {/* Complete 11-Screen Quick Switcher */}
                          <div className="shrink-0">
                            <p className="text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-2.5">
                              Complete 11-Screen DPMS Tracker Flow
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                              {DPMS_MOBILE_SCREENS.map((screen, idx) => {
                                const isCurrent = idx === modalMobileIdx;
                                return (
                                  <button
                                    key={screen.step}
                                    type="button"
                                    onClick={() => {
                                      setModalMobileIdx(idx);
                                      setModalMobileAutoplay(false);
                                    }}
                                    className={`flex items-center gap-2 rounded-xl p-2 border text-left transition-all cursor-pointer ${
                                      isCurrent
                                        ? 'bg-[#13263a] border-[#00d4ff] shadow-[0_0_16px_rgba(0,212,255,0.28)]'
                                        : 'bg-white/[0.03] border-white/10 hover:border-white/30'
                                    }`}
                                  >
                                    <img
                                      src={screen.src}
                                      alt={screen.label}
                                      referrerPolicy="no-referrer"
                                      className="w-7 h-12 rounded-md object-contain bg-white shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <div className="text-[9px] font-mono text-[#00d4ff]">
                                        {screen.step}
                                      </div>
                                      <div className="text-[11px] font-semibold text-white leading-tight line-clamp-2">
                                        {screen.label}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : expandedCard.mediaType === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <video
                          src={expandedCard.src}
                          poster={expandedCard.poster}
                          controls
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full max-h-full rounded-xl object-contain bg-black"
                        />
                      </div>
                    ) : (
                      <div
                        className={
                          dashboardZoomed
                            ? 'flex items-start justify-start min-h-full'
                            : 'w-full h-full flex items-center justify-center'
                        }
                      >
                        <img
                          src={expandedCard.src}
                          alt={expandedCard.title}
                          referrerPolicy="no-referrer"
                          onClick={() => setDashboardZoomed((z) => !z)}
                          className={`rounded-xl bg-white transition-all duration-300 ${
                            dashboardZoomed
                              ? 'w-[150%] max-w-none cursor-zoom-out'
                              : 'max-w-full max-h-full object-contain cursor-zoom-in'
                          }`}
                        />
                      </div>
                    )}
                  </div>

                  {/* Modal Footer with Click-Based Related Portfolio Items */}
                  <div className="px-4 sm:px-6 py-3 border-t border-white/10 bg-[#0b0f1a] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono uppercase text-[#9ca3af] mr-1">
                        Related Views:
                      </span>
                      {expandedCard.relatedCardIds.map((relId) => {
                        const relCard = SHOWCASE_CARDS.find((c) => c.id === relId);
                        if (!relCard) return null;
                        return (
                          <button
                            key={relCard.id}
                            type="button"
                            onClick={() => {
                              void trackProjectEngagement(
                                expandedCard.id,
                                expandedCard.title,
                                'Showcase',
                                'click'
                              ).catch(() => {});
                              openModalForCard(relCard.id, 1);
                            }}
                            className="btn-3d btn-3d-glass !py-1 !px-3 text-[11px]"
                          >
                            <span>{relCard.title}</span>
                            <ArrowRight className="w-3 h-3 text-[#00d4ff]" />
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#00d4ff]">
                      {expandedCard.highlights.join('  ·  ')}
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
