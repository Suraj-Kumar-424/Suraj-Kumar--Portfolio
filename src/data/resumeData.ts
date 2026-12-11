export interface SkillTile {
  name: string;
  category: 'analytics' | 'product' | 'ai-tools';
  color: string;
  shortCode: string;
}

export interface CompetencyCard {
  title: string;
  description: string;
  items: string[];
  accent: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: string;
  stack: string;
  glow: string;
  metrics: string[];
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  organization: string;
  impactHeadline: string;
  overview: string;
  features: string[];
  tech: { name: string; color: string }[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
}

export interface CertificationItem {
  title: string;
  category: 'product' | 'ai-data' | 'delivery';
  issuer?: string;
}

export const RESUME_PDF_PATH = '/assets/aistudio/Suraj_APM_Resume__1_d8132a99.pdf';

export const PROFILE = {
  name: 'Suraj Kumar',
  initials: 'SK',
  role: 'Associate Product Manager — Analytics & Product Insights',
  tagline:
    'Transforming large-scale product & operational data into self-serve Power BI dashboards, high-impact experiments, and AI-first product outcomes.',
  phone: '+91 9828053228',
  location: 'Jaipur, Rajasthan, India',
  email: 'surajkumarskc@gmail.com',
  linkedin: 'https://www.linkedin.com/search/results/all/?keywords=Suraj%20Kumar%20Desire%20Energy%20Solutions',
  summary:
    'Results-driven analytics professional with 9+ years of overall professional experience, including 3+ years of hands-on Agile Product Delivery experience transforming large-scale product and user data into actionable insights that drive adoption, conversion, and revenue outcomes. Deep expertise in end-to-end dashboarding (Power BI), funnel and cohort analysis, A/B experimentation, and KPI definition — partnering closely with Product, Engineering, Finance, and GTM stakeholders to inform roadmap decisions and quantify business impact. Skilled in expert-level SQL (Query Writing and Data Manipulation), Python (Pandas, Matplotlib), and AI-first product thinking, with a strong track record of owning analytical initiatives from problem framing to delivery in fast-paced, ambiguous environments.',
  highlights: [
    { value: '9+ Yrs', label: 'Overall Experience' },
    { value: '500+', label: 'Dashboard User Base' },
    { value: '~30%', label: 'Faster Reporting' },
    { value: '+25%', label: 'Sprint Velocity Lift' },
  ],
  pillars: [
    {
      title: 'Product Analytics & BI',
      desc: 'Self-serve Power BI dashboards, expert SQL, Python (Pandas, Matplotlib), funnel & cohort analytics, and A/B testing.',
    },
    {
      title: 'Agile Product Delivery',
      desc: 'End-to-end PRDs, BRDs, INVEST user stories, RICE/MoSCoW prioritization, Jira backlog ownership, and cross-functional alignment.',
    },
    {
      title: 'AI Product Thinking',
      desc: 'Building AI/LLM products, RAG workflows, AI agents, prompt engineering, LLM evaluation, and customer-centric AI UX.',
    },
  ],
};

export const EDUCATION: EducationItem[] = [
  {
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Sikkim Manipal University, Gangtok',
    period: '2024 – 2026',
  },
  {
    degree: 'Civil Engineering (B.Tech)',
    institution: 'Rajasthan Technical University, Kota',
    period: '2011 – 2017',
  },
];

export const SKILL_TILES: SkillTile[] = [
  { name: 'Power BI', category: 'analytics', color: '#F2C811', shortCode: 'BI' },
  { name: 'SQL', category: 'analytics', color: '#00d4ff', shortCode: 'SQL' },
  { name: 'Python / Pandas', category: 'analytics', color: '#3776AB', shortCode: 'Py' },
  { name: 'Matplotlib', category: 'analytics', color: '#11557C', shortCode: 'Plt' },
  { name: 'Advanced Excel', category: 'analytics', color: '#217346', shortCode: 'XLS' },
  { name: 'Mixpanel', category: 'analytics', color: '#7856FF', shortCode: 'MP' },
  { name: 'Amplitude', category: 'analytics', color: '#1D74F5', shortCode: 'Amp' },
  { name: 'GA4', category: 'analytics', color: '#F9AB00', shortCode: 'GA4' },
  { name: 'Jira', category: 'product', color: '#2684FF', shortCode: 'Jra' },
  { name: 'Confluence', category: 'product', color: '#0052CC', shortCode: 'Cnf' },
  { name: 'Figma', category: 'product', color: '#F24E1E', shortCode: 'Fig' },
  { name: 'Miro', category: 'product', color: '#FFD02F', shortCode: 'Mir' },
  { name: 'Notion', category: 'product', color: '#FFFFFF', shortCode: 'Ntn' },
  { name: 'Zoho CRM', category: 'product', color: '#E42527', shortCode: 'Zho' },
  { name: 'Balsamiq', category: 'product', color: '#CC0200', shortCode: 'Bls' },
  { name: 'Coda / Draw.io', category: 'product', color: '#F46A54', shortCode: 'Cod' },
  { name: 'AI / LLM & RAG', category: 'ai-tools', color: '#9d4edd', shortCode: 'RAG' },
  { name: 'Google Gemini', category: 'ai-tools', color: '#4285F4', shortCode: 'Gem' },
  { name: 'Google AI Studio', category: 'ai-tools', color: '#00d4ff', shortCode: 'AIS' },
  { name: 'Claude & ChatGPT', category: 'ai-tools', color: '#D97757', shortCode: 'LLM' },
  { name: 'Firebase Studio', category: 'ai-tools', color: '#FFA000', shortCode: 'FB' },
  { name: 'Lovable / Stitch', category: 'ai-tools', color: '#EC4899', shortCode: 'AI' },
  { name: 'Perplexity', category: 'ai-tools', color: '#20B2AA', shortCode: 'Ppx' },
  { name: 'Prompt Eng.', category: 'ai-tools', color: '#A855F7', shortCode: 'Prm' },
];

export const COMPETENCIES: CompetencyCard[] = [
  {
    title: 'Product Management',
    description: 'Translating vision into roadmaps, specs, and prioritized delivery.',
    items: [
      'Product Charter & Vision',
      'Roadmapping',
      'BRD & PRD Writing',
      'INVEST User Stories & JTBD',
      'RICE & MoSCoW Prioritization',
    ],
    accent: '#00d4ff',
  },
  {
    title: 'Product Analytics',
    description: 'Defining North Star metrics and uncovering user behavior drivers.',
    items: [
      'DAU / WAU / MAU & North Star Metrics',
      'Funnel, Cohort & Retention Analysis',
      'A/B Testing & Feature Adoption',
      'Root-Cause Analysis & KPI Definition',
      'Mixpanel, Amplitude & GA4',
    ],
    accent: '#9d4edd',
  },
  {
    title: 'Customer & Conversion',
    description: 'Diagnosing UX friction to lift task completion and retention.',
    items: [
      'Customer Satisfaction',
      'Pain-Point Discovery',
      'Funnel Optimization',
      'UX/UI Collaboration',
      'Conversion Rate & Retention Strategy',
    ],
    accent: '#00d4ff',
  },
  {
    title: 'Agile Delivery',
    description: 'Driving predictable, iterative velocity across engineering squads.',
    items: [
      'Jira & Confluence',
      'Scrum & Sprint Planning',
      'Backlog Prioritization',
      'Product Reviews',
      'Continuous Improvement',
    ],
    accent: '#9d4edd',
  },
  {
    title: 'Digital Product',
    description: 'Shaping cohesive digital journeys from wireframes to GTM launch.',
    items: [
      'Digital Journeys',
      'Customer-Centric Design',
      'UX Collaboration',
      'Figma Wireframing',
      'Go-to-Market Execution',
    ],
    accent: '#00d4ff',
  },
  {
    title: 'Stakeholder Engagement',
    description: 'Aligning PO, UX, Engineering, Finance, and Business leadership.',
    items: [
      'Cross-Functional Collaboration',
      'Executive Presentations',
      'Requirements Communication',
      'Roadmap Alignment',
    ],
    accent: '#9d4edd',
  },
  {
    title: 'Data & Insights',
    description: 'Automating analytical workflows and self-serve business intelligence.',
    items: [
      'KPI Tracking & Usage Metrics',
      'Expert SQL Query Writing',
      'Python (Pandas, Matplotlib)',
      'Power BI & Advanced Excel',
    ],
    accent: '#00d4ff',
  },
  {
    title: 'AI Product Management',
    description: 'Designing practical, evaluated LLM and agent-powered experiences.',
    items: [
      'AI / LLM Products',
      'RAG & AI Agents',
      'Prompt Engineering',
      'LLM Evaluation & AI UX',
    ],
    accent: '#9d4edd',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'desire-energy',
    role: 'Associate Product Manager — Analytics & Product Insights',
    company: 'Desire Energy Solutions Pvt. Ltd.',
    location: 'Jaipur, India',
    period: 'Sep 2023 – Present',
    type: 'Full-Time',
    stack: 'Power BI · SQL · Python (Pandas, Matplotlib) · DPMS · Aquaview · A/B Testing · Agile',
    glow: '#00d4ff',
    metrics: ['500+ Users', '~30% Faster Reporting', '+25% Sprint Velocity', '~40% Less Ambiguity'],
    bullets: [
      'Designed, built, and maintained self-serve Power BI dashboards — tracking product usage, feature adoption, and operational KPIs for a 500+ user base — reducing stakeholder reporting turnaround by ~30% and enabling data-driven roadmap prioritization.',
      'Led deep-dive funnel and cohort analyses using expert SQL (Query Writing and Data Manipulation) and Python (Pandas, Matplotlib) to identify friction in user journeys across web and mobile platforms; translated findings into actionable UX improvements that measurably lifted task completion rates.',
      'Defined and evolved product success metrics and KPIs for DPMS, aligning performance indicators with product strategy and business objectives; transformed operational data into structured insights for engineering, operations, and leadership, while enabling real-time project monitoring through Aquaview — giving management a single-click view of project progress, execution status, and site-level performance.',
      'Designed product experiments — framing hypotheses, selecting success metrics, and evaluating results — accelerating sprint velocity by 25% and reducing requirement ambiguity by ~40% through clear acceptance criteria, iterative measurement, and stakeholder alignment.',
    ],
  },
  {
    id: 'larsen-toubro',
    role: 'Civil Project Management',
    company: 'Larsen & Toubro',
    location: 'Rajasthan, India',
    period: 'Jul 2020 – Jul 2023',
    type: 'Full-Time',
    stack: 'Process-Flow Dashboards · BI Reporting · Jira · Excel · Root-Cause Analysis · KPI Systems',
    glow: '#9d4edd',
    metrics: ['30% Faster Turnaround', '15+ Jira Milestones', '~20% Efficiency Gain'],
    bullets: [
      'Built and maintained process-flow dashboards and BI reporting frameworks adopted enterprise-wide by operations teams; improved stakeholder visibility and reduced reporting turnaround by 30% across 15+ concurrent project milestones tracked in Jira.',
      'Performed root-cause analysis on KPI movements, anomalies, and performance changes using Excel and BI tools; synthesized insights into improvement recommendations that drove ~20% gain in delivery efficiency — presented to cross-functional leadership.',
      'Partnered with engineering, operations, and business stakeholders to align analytical deliverables with strategic goals; owned sprint backlog prioritization and milestone tracking end-to-end with strong sense of ownership in ambiguous problem spaces.',
      'Developed structured data-tracking systems monitoring timelines, material consumption, and productivity KPIs; authored weekly performance reports with clear narratives tailored to management and operational audiences — analogous to Finance/GTM collaboration.',
    ],
  },
  {
    id: 'kartik-construction',
    role: 'Construction Operations Analyst',
    company: 'Kartik Construction',
    location: 'Rajasthan, India',
    period: 'Jun 2017 – Mar 2020',
    type: 'Full-Time',
    stack: 'Operational Analytics · Advanced Excel · KPI Reporting · Vendor Alignment',
    glow: '#06b6d4',
    metrics: ['8+ Vendors Aligned', 'Weekly Executive KPIs'],
    bullets: [
      'Analyzed end-to-end operational workflows and site-level data across multiple concurrent sites to identify bottlenecks, improve cost efficiency, and accelerate project delivery speed — managing data alignment across 8+ vendor and contractor relationships.',
      'Built Excel-based KPI tracking and reporting systems monitoring project timelines, material usage, and productivity; delivered structured weekly performance reports to senior management, establishing a culture of data-driven decision making.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'dpms-aquaview',
    title: 'DPMS & Aquaview Real-Time Monitoring',
    subtitle: 'Product Strategy, KPI Architecture & Executive Visibility Platform',
    organization: 'Desire Energy Solutions Pvt. Ltd.',
    impactHeadline: 'Single-click executive monitoring of site-level execution & product KPIs',
    overview:
      'Defined and evolved the end-to-end product success metrics and KPI architecture for DPMS while launching real-time operational monitoring through Aquaview, giving engineering, operations, and leadership immediate clarity into project execution status.',
    features: [
      'Defined North Star and operational product KPIs aligned to business objectives',
      'Enabled single-click executive visibility into project progress and site-level performance via Aquaview',
      'Transformed raw operational telemetry into structured insights for Engineering, Ops, and Leadership',
      'Aligned roadmap trade-offs directly to measurable operational throughput outcomes',
    ],
    tech: [
      { name: 'Power BI', color: '#F2C811' },
      { name: 'SQL', color: '#00d4ff' },
      { name: 'KPI Design', color: '#9d4edd' },
      { name: 'Product Strategy', color: '#38bdf8' },
      { name: 'Aquaview', color: '#22d3ee' },
    ],
  },
  {
    id: 'self-serve-bi',
    title: 'Self-Serve Power BI Analytics Suite',
    subtitle: 'Enterprise Product Usage & Feature Adoption Intelligence',
    organization: 'Desire Energy Solutions Pvt. Ltd.',
    impactHeadline: '500+ user base served · ~30% reduction in reporting turnaround',
    overview:
      'Designed, built, and maintained an end-to-end self-serve Power BI dashboard suite tracking product usage, feature adoption, and operational KPIs across a 500+ user base — eliminating manual reporting bottlenecks and powering roadmap prioritization.',
    features: [
      'Self-serve reporting architecture serving 500+ internal & operational users',
      'Reduced stakeholder reporting turnaround time by ~30%',
      'Tracked feature adoption curves, usage cohorts, and operational SLA health',
      'Enabled Product, Engineering, Finance, and GTM teams to quantify business impact',
    ],
    tech: [
      { name: 'Power BI', color: '#F2C811' },
      { name: 'SQL', color: '#00d4ff' },
      { name: 'Python (Pandas)', color: '#3776AB' },
      { name: 'Matplotlib', color: '#38bdf8' },
      { name: 'DAU/WAU/MAU', color: '#9d4edd' },
    ],
  },
  {
    id: 'funnel-experimentation',
    title: 'Web & Mobile Funnel, Cohort & Experimentation Program',
    subtitle: 'UX Friction Discovery & Agile Velocity Acceleration',
    organization: 'Desire Energy Solutions Pvt. Ltd.',
    impactHeadline: '+25% sprint velocity · ~40% less requirement ambiguity · lifted completion rates',
    overview:
      'Led deep-dive SQL and Python funnel and cohort analyses across web and mobile journeys to pinpoint drop-off friction, paired with structured hypothesis-driven A/B product experiments and crystal-clear acceptance criteria.',
    features: [
      'Deep-dive funnel and cohort diagnostics across web and mobile platforms using SQL & Python',
      'Translated behavioral insights into UX improvements that measurably lifted task completion rates',
      'Structured experimentation framework: hypothesis framing, success metrics, and post-launch readout',
      'Accelerated sprint velocity by 25% and cut requirement ambiguity by ~40% via clear acceptance criteria',
    ],
    tech: [
      { name: 'SQL', color: '#00d4ff' },
      { name: 'Python', color: '#3776AB' },
      { name: 'A/B Testing', color: '#9d4edd' },
      { name: 'Funnel & Cohort', color: '#22d3ee' },
      { name: 'Figma & UX', color: '#F24E1E' },
    ],
  },
  {
    id: 'enterprise-process-bi',
    title: 'Enterprise Process-Flow BI & Jira Delivery Framework',
    subtitle: 'Multi-Milestone Operations Tracking & Root-Cause Analytics',
    organization: 'Larsen & Toubro',
    impactHeadline: '30% faster reporting across 15+ Jira milestones · ~20% delivery efficiency gain',
    overview:
      'Architected enterprise-wide process-flow dashboards and BI reporting frameworks for operations teams managing 15+ concurrent project milestones in Jira, backed by structured root-cause analysis and weekly executive narratives.',
    features: [
      'Enterprise-adopted process-flow dashboards across 15+ concurrent Jira milestones',
      'Cut stakeholder reporting turnaround by 30% with real-time milestone visibility',
      'Root-cause analysis on KPI anomalies drove ~20% improvement in delivery efficiency',
      'Structured tracking of timelines, material consumption, and productivity with weekly leadership reports',
    ],
    tech: [
      { name: 'BI Dashboards', color: '#F2C811' },
      { name: 'Jira', color: '#2684FF' },
      { name: 'Advanced Excel', color: '#217346' },
      { name: 'Root-Cause Analysis', color: '#9d4edd' },
      { name: 'Sprint Backlog', color: '#00d4ff' },
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { title: 'Product Management for AI & Data Science', category: 'ai-data' },
  { title: 'Product Strategy, Road-mapping & Discovery', category: 'product' },
  { title: 'Scrum Master (PSM)', category: 'product' },
  { title: 'SQL for Data Analysis', category: 'ai-data' },
  { title: 'Power BI', category: 'ai-data' },
  { title: 'Gen AI for Productivity', category: 'ai-data' },
  { title: 'Lean Six Sigma', category: 'delivery' },
  { title: 'Advanced Project Management', category: 'delivery' },
  { title: 'Mistakes to Avoid in Agile Project Management (PMI)', category: 'product', issuer: 'PMI' },
  { title: 'Mistakes to Avoid in Agile Project Management (NASBA)', category: 'product', issuer: 'NASBA' },
  { title: 'Atlassian Agile Project Management Professional Certificate', category: 'product', issuer: 'Atlassian' },
  { title: 'AI Product Foundations: Planning Strategies for Data Scientists', category: 'ai-data' },
  { title: 'Artificial Intelligence Foundations: Machine Learning', category: 'ai-data' },
  { title: 'Civil Software Master Program (CMP)', category: 'delivery' },
];

export const ALL_TOOLS_LIST = [
  'Figma',
  'Miro',
  'Balsamiq',
  'Zoho CRM',
  'Notion',
  'Draw.io',
  'Coda',
  'Visio',
  'Whimsical',
  'InVision',
  'Lovable.dev',
  'Globe Explorer',
  'Napkin',
  'Design Arena',
  'Topview',
  'Firebase Studio',
  'Stitch',
  'Omma',
  'Ideogram 4.0',
  'Google AI Studio',
  'Antigravity',
  'Gemini Notebook',
  'ChatGPT',
  'Claude',
  'Google Gemini',
  'Perplexity',
];
