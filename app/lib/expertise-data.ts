import { projectsData, type Project } from './projects-data';

// Content for /expertise: the four disciplines, the leaks that lead to them, and the proof ventures.
// Proof ventures are referenced by id from projects-data, so names, photos and sprint counts stay in one place.

export type DisciplineId = 'architecture' | 'ai' | 'health' | 'capital';

export type Discipline = {
  id: DisciplineId;
  n: string;
  title: string;
  short: string; // used in running text: "the capital chapter"
  lead: string;
  builds: string[];
  proof: string[]; // project ids
};

export const disciplines: Discipline[] = [
  {
    id: 'architecture',
    n: '01',
    title: 'Venture architecture & go-to-market',
    short: 'architecture',
    lead: 'Tools, tech stack, business model and launch designed as one architecture, so the build and the go-to-market pull in the same direction from the first sprint.',
    builds: [
      'Technical architecture and stack selection',
      'Business model, pricing and unit economics',
      'Go-to-market and launch plan',
      'Retiring rented SaaS for systems the venture owns',
    ],
    proof: ['efficiency-works', 'canopy-plus', 'buildcert', 'edfin'],
  },
  {
    id: 'ai',
    n: '02',
    title: 'Proprietary AI & MCP engineering',
    short: 'AI & MCP',
    lead: 'AI built into the core of the product rather than bolted on, wired to live tools and data through MCP, and owned outright as defensible IP.',
    builds: [
      'Bespoke AI workflows, owned as IP',
      'MCP servers with governed access to tools and data',
      'Model development and clinical-grade validation',
      'Audit trails and evaluation built in from day one',
    ],
    proof: ['helfie', 'kyhealth-care', 'quadsafe'],
  },
  {
    id: 'health',
    n: '03',
    title: 'Connected health ecosystems',
    short: 'connected health',
    lead: 'Telehealth, monitoring and diagnostic systems for providers and clinics, connected so records, results and reporting move between them instead of sitting in silos.',
    builds: [
      'Telehealth and booking platforms',
      'Clinical data pipelines, de-identified by design',
      'Integrations across providers, labs and devices',
      'Real-time dashboards and reporting',
    ],
    proof: ['onephenix', 'iscope-systems', 'prevents-md', 'kyhealth-care'],
  },
  {
    id: 'capital',
    n: '04',
    title: 'Non-dilutive capital pathways',
    short: 'capital',
    lead: 'Grants, tenders and R&D tax offsets, with the technical roadmaps, evidence and compliance architecture that make a venture competitive for them.',
    builds: [
      'Grant-ready technical roadmaps',
      'Tender solution design and delivery evidence',
      'R&D tax offset alignment and experiment logs',
      'Financial models and capital raising support',
    ],
    proof: ['iscope-systems', 'equiomics', 'volt-capital-asia', 'nzimmr'],
  },
];

export type Leak = {
  id: string;
  symptom: string;
  discipline: DisciplineId;
  first: string;
  then: string;
  proof: string; // project id
};

export const leaks: Leak[] = [
  {
    id: 'rented',
    symptom: 'We rent software that doesn’t fit how we work',
    discipline: 'architecture',
    first: 'Map how the venture actually runs, then design the system around it.',
    then: 'Replace the rented stack piece by piece with software you own.',
    proof: 'efficiency-works',
  },
  {
    id: 'manual',
    symptom: 'Too much of the job is done by hand',
    discipline: 'ai',
    first: 'Find the repeatable decisions and the data behind them.',
    then: 'Build AI workflows that run on your live systems through MCP, with every step logged.',
    proof: 'helfie',
  },
  {
    id: 'silos',
    symptom: 'Our systems don’t talk to each other',
    discipline: 'health',
    first: 'Trace where records, results and bookings get stuck between systems.',
    then: 'Connect them into one flow with a shared record and real-time reporting.',
    proof: 'onephenix',
  },
  {
    id: 'runway',
    symptom: 'We need runway without giving up equity',
    discipline: 'capital',
    first: 'Check which grants, tenders and R&D offsets the roadmap qualifies for.',
    then: 'Shape the technical roadmap and evidence so the applications are competitive.',
    proof: 'iscope-systems',
  },
  {
    id: 'team',
    symptom: 'We have the idea, not the team to build it',
    discipline: 'architecture',
    first: 'Scope the venture and put the right builders on it.',
    then: 'Architect, build and hand over, with knowledge transfer so it stays yours.',
    proof: 'buildcert',
  },
];

export const projectById = (id: string): Project => {
  const p = projectsData.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown project id in expertise-data: ${id}`);
  return p;
};

export const sprintsOf = (p: Project) => parseFloat(p.duration ?? '') || 0;
export const daysOf = (p: Project) => Number(p.duration?.match(/\((\d+)\s*days?\)/i)?.[1] ?? 0);
export const disciplineById = (id: DisciplineId) => disciplines.find((d) => d.id === id)!;
