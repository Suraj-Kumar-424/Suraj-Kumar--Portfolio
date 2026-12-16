import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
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
  mediaType: 'video' | 'mobile-flow' | 'image';
  src?: string;
  poster?: string;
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
      'Interactive GIS platform mapping 248 schemes, 15,504 nodes, and 13,399 pipeline paths with JMR filters and node drilldowns.',
    highlights: ['248 Schemes', '15,504 Nodes', '13,399 Paths'],
    mediaType: 'video',
    src: '/assets/aistudio/aquaview_demo.mp4',
    poster: '/assets/aistudio/aquaview_demo_poster.jpg',
    relatedCardIds: ['dpms-tracker-app', 'project-dashboard', 'contractor-performance'],
  },
  {
    id: 'dpms-tracker-app',
    category: 'mobile',
    eyebrow: 'Interactive Mobile Prototype · 11 Screens',
    eyebrowColor: '#34d399',
    title: 'DPMS Tracker Mobile App',
    description:
      'Clickable prototype covering Field Roles, QA Checklists, Billing Approval, and Material Stock tracking.',
    highlights: ['Clickable Hotspots', '11 Live UI Screens', '4 Field Roles'],
    mediaType: 'mobile-flow',
    src: '/assets/aistudio/image__41__b8d1b10e.png',
    relatedCardIds: ['project-dashboard', 'contractor-performance', 'aquaview-live-demo'],
  },
  {
    id: 'project-dashboard',
    category: 'dashboard',
    eyebrow: 'Power BI · DPMS Execution',
    eyebrowColor: '#10b981',
    title: 'Project Execution Dashboard',
    description:
      'Executive tracker showing 60.7% overall progress, 46.77% financial progress, pipe scope, and WBS plan vs actual.',
    highlights: ['60.7% Progress', '4,340 KM Pipe Scope', 'WBS Plan vs Actual'],
    mediaType: 'image',
    src: '/assets/aistudio/image_a3e328a4.png',
    relatedCardIds: ['dpms-tracker-app', 'contractor-performance', 'inventory-dashboard'],
  },
  {
    id: 'contractor-performance',
    category: 'dashboard',
    eyebrow: 'Power BI · Vendor Analytics',
    eyebrowColor: '#00d4ff',
    title: 'Contractor Performance BI',
    description:
      'Vendor scorecard covering 3,035 work orders across 340 active contractors with tiering and radar scoring.',
    highlights: ['3,035 Work Orders', '340 Contractors', 'Radar Matrix'],
    mediaType: 'image',
    src: '/assets/aistudio/image_6f4fe55d.png',
    relatedCardIds: ['project-dashboard', 'inventory-dashboard', 'dpms-tracker-app'],
  },
  {
    id: 'inventory-dashboard',
    category: 'dashboard',
    eyebrow: 'Power BI · Supply Chain',
    eyebrowColor: '#60a5fa',
    title: 'Enterprise Inventory Dashboard',
    description:
      'Multi-project inventory tracker monitoring 251.4 Cr. stock across godown categories and SKU closing balances.',
    highlights: ['251.4 Cr. Stock', '2,605+ KM Pipes', 'Godown Breakdown'],
    mediaType: 'image',
    src: '/assets/aistudio/image_4a8251a0.png',
    relatedCardIds: ['dpms-tracker-app', 'project-dashboard', 'aquaview-live-demo'],
  },
];

const FILTER_TABS: { id: ShowcaseFilter; label: string }[] = [
  { id: 'all', label: 'All (5)' },
  { id: 'video', label: 'Aquaview Video' },
  { id: 'mobile', label: 'Mobile App (11 Screens)' },
  { id: 'dashboard', label: 'Power BI (3)' },
];

function ClickableMobilePhone({
  screenIdx,
  onSelectScreen,
  sizeClass = 'h-full',
}: {
  screenIdx: number;
  onSelectScreen: (nextIdx: number) => void;
  sizeClass?: string;
}) {
  const screen = DPMS_MOBILE_SCREENS[screenIdx] ?? DPMS_MOBILE_SCREENS[0];

  return (
    <div className={`relative ${sizeClass} aspect-[9/18.5] rounded-[24px] p-[3px] bg-white/30 shadow-2xl shrink-0`}>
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
                className="group/spot absolute rounded-lg border-2 border-[#00d4ff]/80 bg-[#00d4ff]/12 hover:bg-[#00d4ff]/30 hover:border-[#00d4ff] transition-all cursor-pointer"
              >
                <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#090e1a]/95 border border-[#00d4ff]/60 px-2 py-0.5 text-[9px] font-semibold text-white opacity-0 group-hover/spot:opacity-100 transition-opacity shadow-lg z-30">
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

function CardMediaPreview({ card }: { card: ShowcaseCardItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (card.mediaType === 'video' && videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  }, [card.mediaType]);

  if (card.mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={card.src}
        poster={card.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    );
  }

  if (card.mediaType === 'mobile-flow') {
    return (
      <div className="w-full h-full bg-[#EFECE6] flex items-center justify-center gap-4 p-4">
        <img
          src={DPMS_MOBILE_SCREENS[1].src}
          alt={card.title}
          referrerPolicy="no-referrer"
          className="h-full max-h-[210px] w-auto object-contain rounded-xl bg-white border border-black/10 shadow-md transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <div className="hidden sm:flex flex-col text-left text-[#1F1D18] max-w-[140px]">
          <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#3D5A4C] mb-1">
            <Smartphone className="w-3 h-3" />
            Interactive
          </span>
          <p className="text-xs font-bold leading-snug">11 Clickable Workflow Screens</p>
          <p className="text-[11px] text-[#5C5850] mt-1">Login · QA · Billing · Stock</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={card.src}
      alt={card.title}
      referrerPolicy="no-referrer"
      className="w-full h-full object-contain bg-white transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
}

export default function ProductShowcase() {
  const [filter, setFilter] = useState<ShowcaseFilter>('all');
  const [expandedCardIndex, setExpandedCardIndex] = useState<number | null>(null);
  const [modalMobileIdx, setModalMobileIdx] = useState(1);
  const [modalMobileAutoplay, setModalMobileAutoplay] = useState(false);
  const [dashboardZoomed, setDashboardZoomed] = useState(false);

  const visibleCards =
    filter === 'all' ? SHOWCASE_CARDS : SHOWCASE_CARDS.filter((c) => c.category === filter);

  const expandedCard =
    expandedCardIndex !== null ? SHOWCASE_CARDS[expandedCardIndex] ?? null : null;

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

  const currentMobileScreen = DPMS_MOBILE_SCREENS[modalMobileIdx] ?? DPMS_MOBILE_SCREENS[0];

  return (
    <section
      id="product-showcase"
      aria-label="Portfolio Showcase"
      className="w-full bg-[#F7F5F0] text-[#1F1D18] py-20 sm:py-24"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="cozy-kicker mb-2">Selected Work</p>
          <h2 className="cozy-heading mb-4">Products &amp; live dashboards</h2>
          <p className="text-sm sm:text-base text-[#5C5850] leading-relaxed">
            Interactive product walkthroughs, clickable field-app prototypes, and Power BI suites.
            Click any piece to inspect it up close.
          </p>
        </div>

        {/* Cozy Filter Tabs */}
        <div
          className="flex flex-wrap items-center justify-center gap-2.5 mb-12"
          role="tablist"
          aria-label="Filter product showcase items"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors border ${
                  isActive
                    ? 'bg-[#3D5A4C] text-white border-[#3D5A4C]'
                    : 'bg-white text-[#5C5850] border-black/12 hover:text-[#1F1D18] hover:border-black/25'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Clean 3-Column Rounded Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCards.map((card) => (
            <article
              key={card.id}
              onClick={() => openModalForCard(card.id, 1)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openModalForCard(card.id, 1);
                }
              }}
              aria-label={`Open full preview of ${card.title}`}
              className="group rounded-2xl bg-white border border-black/[0.08] hover:border-[#3D5A4C]/45 shadow-[0_4px_20px_rgba(31,29,24,0.04)] hover:shadow-[0_14px_34px_rgba(31,29,24,0.09)] flex flex-col overflow-hidden cursor-pointer transition-all duration-300"
            >
              {/* Media Stage */}
              <div className="relative w-full aspect-[4/3] bg-[#EFECE6] overflow-hidden border-b border-black/[0.06]">
                <CardMediaPreview card={card} />
                <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1F1D18]/85 text-white px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Explore</span>
                </span>
              </div>

              {/* Warm Editorial Card Body */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#3D5A4C] mb-1.5">
                    {card.eyebrow}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold text-[#1F1D18] leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed mt-2 line-clamp-2">
                    {card.description}
                  </p>
                </div>

                <p className="font-mono tabular-nums text-[11px] text-[#706B62] mt-4 pt-3 border-t border-black/[0.07]">
                  {card.highlights.join('  ·  ')}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="text-center text-xs sm:text-sm text-[#5C5850] mt-10">
          And more operational systems and product case studies below.
        </p>
      </div>

      {/* Full-Display Interactive Portfolio Modal rendered via Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {expandedCard && expandedCardIndex !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setExpandedCardIndex(null)}
                className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 lg:p-6"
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
                  className="w-full max-w-[1360px] h-[94dvh] max-h-[860px] rounded-[18px] bg-[#0e121e] border border-white/20 shadow-[0_30px_90px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden text-white"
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
                        <div className="lg:col-span-5 flex flex-col items-center justify-between gap-2.5 lg:h-full min-h-0">
                          <div className="flex-1 min-h-0 w-full flex items-center justify-center">
                            <ClickableMobilePhone
                              screenIdx={modalMobileIdx}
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
                            Click any highlighted area on the phone screen to step through the
                            workflow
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
                                setModalMobileIdx(
                                  (modalMobileIdx + 1) % DPMS_MOBILE_SCREENS.length
                                );
                              }}
                              className="btn-3d btn-3d-glass !py-1.5 !px-3.5 text-xs"
                            >
                              <span>Next</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="lg:col-span-7 flex flex-col justify-center gap-4 lg:h-full min-h-0 lg:overflow-y-auto pr-0.5">
                          <div className="rounded-xl bg-[#101626] border border-white/12 p-4 sm:p-5 shrink-0">
                            <p className="text-xs font-mono uppercase tracking-wider text-[#34d399]">
                              Active Screen · Step {currentMobileScreen.step} (
                              {currentMobileScreen.role})
                            </p>
                            <h4 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                              {currentMobileScreen.label}
                            </h4>
                            <p className="text-sm text-[#c4c8d1] mt-1.5 leading-relaxed">
                              {currentMobileScreen.summary}
                            </p>
                          </div>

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
                                    className={`flex items-center gap-2 rounded-lg p-2 border text-left transition-all cursor-pointer ${
                                      isCurrent
                                        ? 'bg-[#13263a] border-[#00d4ff]'
                                        : 'bg-white/[0.03] border-white/10 hover:border-white/30'
                                    }`}
                                  >
                                    <img
                                      src={screen.src}
                                      alt={screen.label}
                                      referrerPolicy="no-referrer"
                                      className="w-7 h-12 rounded object-contain bg-white shrink-0"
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

                  {/* Modal Footer */}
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
