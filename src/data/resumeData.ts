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
    'I turn complex product and field-operations data into self-serve Power BI dashboards, clearer user journeys, and practical AI-assisted workflows that teams rely on every day.',
  phone: '+91 9828053228',
  location: 'Jaipur, Rajasthan, India',
  email: 'surajkumarskc@gmail.com',
  linkedin: 'https://www.linkedin.com/search/results/all/?keywords=Suraj%20Kumar%20Desire%20Energy%20Solutions',
  summary:
    'Results-driven analytics professional with 9+ years of overall professional experience, including 3+ years of hands-on Agile Product Delivery experience transforming large-scale product and user data into actionable insights that drive adoption, conversion, and revenue outcomes. Deep expertise in end-to-end dashboarding (Power BI), funnel and cohort analysis, A/B experimentation, and KPI definition — partnering closely with Product, Engineering, Finance, and GTM stakeholders to inform roadmap decisions and quantify business impact. Skilled in expert-level SQL (Query Writing and Data Manipulation), Python (Pandas, Matplotlib), and AI-first product thinking, with a strong track record of owning analytical initiatives from problem framing to delivery in fast-paced, ambiguous environments.',
  aboutStory: [
    'Over the last 9+ years — including 3+ years in hands-on Agile product delivery — I have worked right where large-scale field operations meet digital products. Starting in civil project execution at Kartik Construction and Larsen & Toubro showed me firsthand how messy operational data can get, and how much clarity a well-built reporting system brings to a team.',
    'Today at Desire Energy Solutions, I partner closely with Engineering, Operations, Finance, and leadership to build self-serve Power BI suites for 500+ users, run SQL and Python funnel deep-dives, evolve products like DPMS and Aquaview, and explore practical AI workflows. I enjoy stepping into ambiguous problems and leaving behind clear metrics, crisp requirements, and measurable impact.',
  ],
  highlights: [
    { value: '9+ Years', label: 'Analytics & Delivery' },
    { value: '500+ Users', label: 'Self-Serve Power BI' },
    { value: '~30% Faster', label: 'Stakeholder Reporting' },
    { value: '+25% Lift', label: 'In Sprint Velocity' },
  ],
  pillars: [
    {
      title: 'Product Analytics & BI',
      desc: 'Building self-serve Power BI dashboards, writing production SQL and Python analyses, and uncovering funnel and cohort patterns that guide better product bets.',
    },
    {
      title: 'Agile Product Delivery',
      desc: 'Turning messy stakeholder needs into crisp PRDs, INVEST user stories, RICE-prioritized backlogs, and predictable sprints with engineering squads.',
    },
    {
      title: 'Practical AI Products',
      desc: 'Designing grounded LLM and RAG workflows, agent prototypes, prompt evaluations, and straightforward AI experiences that save teams real time.',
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
    description: 'Turning business goals into clear roadmaps, crisp specs, and focused releases.',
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
    description: 'Defining meaningful North Star metrics and spotting what really moves user behavior.',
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
    description: 'Finding where users get stuck and partnering with design to make tasks effortless.',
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
    description: 'Keeping engineering squads unblocked with clean backlogs and steady sprint rhythm.',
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
    description: 'Guiding web and mobile journeys from early wireframes through launch.',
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
    description: 'Keeping Product, UX, Engineering, Finance, and leadership aligned on priorities.',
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
    description: 'Automating recurring analysis and making decision-ready numbers self-serve.',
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
    description: 'Scoping, testing, and refining practical LLM and agent-powered features.',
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
      'Built and maintained self-serve Power BI dashboards tracking product usage, feature adoption, and field KPIs for 500+ users, cutting stakeholder reporting turnaround by ~30% and grounding roadmap discussions in shared numbers.',
      'Ran deep-dive funnel and cohort analyses in SQL and Python (Pandas, Matplotlib) to pinpoint drop-off points across web and mobile journeys, working with UX to ship fixes that measurably lifted task completion.',
      'Defined and evolved success KPIs for DPMS and rolled out real-time project visibility through Aquaview, giving engineering, operations, and leadership a single-click view of project progress and site-level health.',
      'Structured product experiments around clear hypotheses and acceptance criteria, lifting sprint velocity by 25% and cutting requirement ambiguity by ~40% across product and engineering teams.',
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
      'Created process-flow dashboards and BI reporting frameworks adopted across operations teams, improving visibility and cutting reporting turnaround by 30% across 15+ active project milestones tracked in Jira.',
      'Investigated KPI swings and operational anomalies using Excel and BI tools, turning root-cause findings into leadership recommendations that improved delivery efficiency by ~20%.',
      'Partnered with engineering, operations, and business teams to own backlog prioritization and end-to-end milestone tracking across complex, shifting field schedules.',
      'Set up structured tracking for timelines, material consumption, and crew productivity, authoring concise weekly executive narratives tailored to leadership and operational teams.',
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
      'Reviewed end-to-end site workflows across multiple concurrent projects to surface bottlenecks, tighten cost control, and keep data aligned across 8+ vendor and contractor partners.',
      'Built practical Excel KPI trackers for timelines, material usage, and productivity, delivering weekly management reports that shifted daily site reviews from guesswork to numbers.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'dpms-aquaview',
    title: 'DPMS & Aquaview Real-Time Monitoring',
    subtitle: 'Product Strategy, KPI Architecture & Executive Visibility',
    organization: 'Desire Energy Solutions Pvt. Ltd.',
    impactHeadline: 'Single-click executive visibility into site execution and live product KPIs',
    overview:
      'Leadership and operations teams previously had to chase updates across disconnected spreadsheets. I defined the product KPI architecture for DPMS and helped shape real-time operational monitoring in Aquaview so engineering, field teams, and executives can check project progress and site health in one click.',
    features: [
      'Defined shared North Star and operational KPIs linking daily field updates to leadership goals',
      'Enabled single-click visibility into project execution status and site-level performance via Aquaview',
      'Translated raw field telemetry into clean, decision-ready views for Engineering, Ops, and Management',
      'Connected roadmap trade-offs directly to measurable execution and throughput improvements',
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
    subtitle: 'Product Usage & Feature Adoption Intelligence',
    organization: 'Desire Energy Solutions Pvt. Ltd.',
    impactHeadline: '500+ users served · ~30% faster stakeholder reporting',
    overview:
      'Recurring ad-hoc data pulls were slowing down both analysts and decision-makers. I designed and maintained an end-to-end self-serve Power BI suite covering product usage, feature adoption, and operational health for 500+ users — giving teams direct answers without waiting on manual reports.',
    features: [
      'Built a self-serve reporting layer actively used by 500+ internal and field stakeholders',
      'Cut recurring stakeholder reporting turnaround time by ~30%',
      'Surfaced feature adoption curves, usage cohorts, and operational SLA health in one place',
      'Gave Product, Engineering, Finance, and GTM teams a shared baseline for roadmap decisions',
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
    title: 'Web & Mobile Funnel & Experimentation Program',
    subtitle: 'UX Friction Discovery & Agile Velocity',
    organization: 'Desire Energy Solutions Pvt. Ltd.',
    impactHeadline: '+25% sprint velocity · ~40% less requirement ambiguity · higher task completion',
    overview:
      'To understand why users dropped off mid-workflow, I led SQL and Python funnel and cohort analyses across web and mobile screens, then paired those findings with hypothesis-driven experiments and clearer acceptance criteria so engineering squads shipped faster with less rework.',
    features: [
      'Pinpointed high-friction steps across web and mobile flows using SQL and Python cohort analysis',
      'Partnered with UX to ship targeted workflow fixes that measurably lifted task completion rates',
      'Introduced lightweight experiment briefs covering hypotheses, guardrails, and post-launch readouts',
      'Improved sprint velocity by 25% and cut requirement ambiguity by ~40% through clearer acceptance criteria',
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
    title: 'Enterprise Process-Flow BI & Jira Delivery System',
    subtitle: 'Multi-Milestone Operations Tracking & Root-Cause Analysis',
    organization: 'Larsen & Toubro',
    impactHeadline: '30% faster reporting across 15+ Jira milestones · ~20% delivery efficiency gain',
    overview:
      'Managing 15+ overlapping project milestones required more than static status sheets. I built enterprise-wide process-flow dashboards connected to Jira tracking and paired them with structured root-cause analysis so leadership could spot delays early and act before schedules slipped.',
    features: [
      'Rolled out process-flow dashboards tracking 15+ concurrent project milestones in Jira',
      'Reduced stakeholder reporting turnaround by 30% through real-time milestone visibility',
      'Ran root-cause diagnostics on KPI anomalies that unlocked a ~20% gain in delivery efficiency',
      'Standardized weekly timeline, material, and productivity reports for senior leadership',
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

export interface CaseStudyItem {
  id: string;
  number: string;
  title: string;
  goal: string;
  dataSignal: string;
  managementInsight: string;
  actionImplemented: string;
  outcome: string;
  accent: string;
}

export const CASE_STUDY_IMAGE_PATH = '/assets/aistudio/image_c17eab7f.png';

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'pipeline-scope-control',
    number: '01',
    title: 'Pipeline Scope Control',
    goal: 'Prevent excess execution and ensure compliance',
    dataSignal: 'Node actual quantity and pipe length were approaching or exceeding assigned scope.',
    managementInsight: 'Field execution was moving past approved quantity and variation limits without early guardrails.',
    actionImplemented: 'Introduced scope and variation validation directly inside DPMS before excess work could be logged.',
    outcome: 'Better Execution Control',
    accent: '#00d4ff',
  },
  {
    id: 'jmr-measurement-control',
    number: '02',
    title: 'JMR Measurement Control',
    goal: 'Ensure accurate measurement and reliable billing',
    dataSignal: 'Existing node measurements were still being edited while Joint Measurement Records (JMR) were being prepared.',
    managementInsight: 'Uncontrolled measurement edits during JMR preparation risked distorting contractor billing.',
    actionImplemented: 'Implemented node freeze locks, clear visual status states, and a final sign-off approval workflow.',
    outcome: 'Improved Billing Accuracy',
    accent: '#10b981',
  },
  {
    id: 'field-accountability',
    number: '03',
    title: 'Field Accountability',
    goal: 'Verify field execution and improve productivity',
    dataSignal: 'Cross-referenced site allocation records against daily site visits and DPMS activity logs.',
    managementInsight: 'Leadership could clearly distinguish which allocated sites were actively visited and worked versus unattended.',
    actionImplemented: 'Rolled out structured Site Allocation and Site Visit reporting across operations teams.',
    outcome: 'Higher Field Productivity',
    accent: '#f97316',
  },
  {
    id: 'travel-km-automation',
    number: '04',
    title: 'Travel & KM Automation',
    goal: 'Reduce manual effort and improve transparency',
    dataSignal: 'Routine check-in, site entry, and check-out logs already captured verified daily travel movement.',
    managementInsight: 'Manual kilometer tallying and reimbursement voucher preparation was slow, repetitive, and prone to disputes.',
    actionImplemented: 'Built automated KM calculation and periodic voucher generation directly from DPMS activity data.',
    outcome: 'Automated Processes',
    accent: '#38bdf8',
  },
  {
    id: 'map-based-monitoring',
    number: '05',
    title: 'Map-Based Execution Monitoring',
    goal: 'Gain geographical visibility of project progress',
    dataSignal: 'Combined pipeline node and line geometry with KML/KMZ layers and Daily Progress Reports (DPR).',
    managementInsight: 'Spreadsheet tables alone could not give management a true geographical picture of pipeline completion.',
    actionImplemented: 'Launched Aquaview Project Map with contractor, diameter, pipe type, JMR, and scope filters.',
    outcome: 'Real-Time Project Visibility',
    accent: '#9d4edd',
  },
];

export const CASE_STUDY_OUTCOMES = [
  'Better Execution Control',
  'Improved Billing Accuracy',
  'Higher Field Productivity',
  'Real-Time Project Visibility',
  'Automated Processes',
];

export interface NextGenCaseStudyPillar {
  id: string;
  number: string;
  shortTitle: string;
  problemTitle: string;
  problemDetail: string;
  solutionTitle: string;
  solutionDetail: string;
  impactTitle: string;
  impactDetail: string;
  accent: string;
}

export const NEXT_GEN_DPMS_PDF_PATH =
  '/assets/aistudio/DPMS_Faster_Execution_4315__1__23137707.pdf';

export const NEXT_GEN_DPMS_PILLARS: NextGenCaseStudyPillar[] = [
  {
    id: 'live-data-layer',
    number: '01',
    shortTitle: 'Live Data Layer',
    problemTitle: 'Manual reports, dashboards that are not live',
    problemDetail:
      'Reports are compiled by hand and are not system-generated. Dashboards are not live, so decisions run on stale data and require human intervention at every step.',
    solutionTitle: 'One system-driven data layer: same data points for everyone',
    solutionDetail:
      'Live, system-generated dashboards that show what needs to be ensured today — zero manual compilation and one version of truth from site to leadership.',
    impactTitle: 'Decisions at the speed of the field',
    impactDetail:
      'Lag between ground reality and management view disappears. Delays are spotted the day they start, not at the next review.',
    accent: '#00d4ff',
  },
  {
    id: 'connected-five-pillars',
    number: '02',
    shortTitle: 'Connected 5 Pillars',
    problemTitle: 'Five pillars working in isolation',
    problemDetail:
      'Planning, Field progress, DPMS progress, Inventory check, and Billing progress all operate in separate silos — limiting execution speed.',
    solutionTitle: 'A single Intelligence System connecting all 5 pillars',
    solutionDetail:
      'Plan, field, inventory, and billing talk to each other in one unified flow. Material shortfalls, progress gaps, and billing triggers link automatically.',
    impactTitle: 'Fewer hand-offs, fewer blockers',
    impactDetail:
      'Inventory is ready before the crew arrives and billing follows verified progress — less waiting, less rework, and a faster cash cycle.',
    accent: '#14b8a6',
  },
  {
    id: 'boq-wise-wbs',
    number: '03',
    shortTitle: 'BOQ-Wise WBS',
    problemTitle: 'No BOQ-wise WBS: a foundational absence',
    problemDetail:
      'Without a BOQ-linked Work Breakdown Structure (WBS), there is no reliable baseline to map progress against — causing BOQ/WBS mismatches.',
    solutionTitle: 'Foundation clarity: BOQ-wise WBS with progress mapping',
    solutionDetail:
      'Every BOQ item is tied directly to a WBS activity, and field progress maps to it automatically for a clear project baseline from day one.',
    impactTitle: 'Progress you can trust and bill',
    impactDetail:
      'Accurate percentage complete, clean measurement, and a firm baseline — teams stop debating numbers and start fixing real execution gaps.',
    accent: '#f59e0b',
  },
  {
    id: 'ai-intelligence-layer',
    number: '04',
    shortTitle: 'AI Intelligence',
    problemTitle: 'No intelligence on top of the data',
    problemDetail:
      'Even with operational data available, teams only react after delays occur. Nobody warns leadership early about slippage, bottlenecks, or at-risk packages.',
    solutionTitle: 'AI Intelligence with access to all data',
    solutionDetail:
      'AI works across planning, field, inventory, and billing data to flag risks early, pinpoint root causes, and recommend corrective action.',
    impactTitle: 'Delay mitigation, productivity, cost savings',
    impactDetail:
      'Delays are mitigated before they happen — enabling faster project execution, higher field productivity, and lower overall project cost.',
    accent: '#a855f7',
  },
];

export const NEXT_GEN_DPMS_FORMULA = [
  'Live Data',
  'Connected Pillars',
  'BOQ-WBS Foundation',
  'AI Intelligence',
];


