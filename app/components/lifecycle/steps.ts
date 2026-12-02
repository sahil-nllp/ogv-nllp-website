// The five venture-plumbing stages (handoff section 3), shared by the Venture Lifecycle design variants.
// `includes` lists the nouns each stage's own description names, for layouts that show them separately.
export const lifecycleSteps = [
  {
    id: '01',
    phase: 'Architecture',
    title: 'Technical Architecture',
    description:
      'Every venture begins as a hypothesis. We map the technical architecture, data flows and commercial model before a line of production code is written.',
    includes: ['Technical architecture', 'Data flows', 'Commercial model'],
  },
  {
    id: '02',
    phase: 'Integration',
    title: 'AI & MCP Integration',
    description:
      "Proprietary AI workflows and MCP servers are plumbed into the venture's core, so models, tools and data talk to each other from day one.",
    includes: ['Proprietary AI workflows', 'MCP servers', 'Connected tools and data'],
  },
  {
    id: '03',
    phase: 'Retirement',
    title: 'SaaS Retirement',
    description:
      'Rigid, off-the-shelf SaaS is retired in favour of purpose-built, AI-native systems, eliminating recurring licence bloat and building defensible IP.',
    includes: ['Purpose-built systems', 'Licence bloat removed', 'Defensible IP'],
  },
  {
    id: '04',
    phase: 'Compliance',
    title: 'Regulatory & Financial Compliance',
    description:
      'Audit-ready financial controls, privacy and regulatory compliance are engineered into the stack rather than retrofitted at scale.',
    includes: ['Financial controls', 'Privacy', 'Regulatory compliance'],
  },
  {
    id: '05',
    phase: 'Capital',
    title: 'Capital Readiness',
    description:
      'Technical roadmaps are structured for grants, tenders and R&D tax offsets, so the venture is ready to draw on non-dilutive capital as it scales.',
    includes: ['Grants', 'Tenders', 'R&D tax offsets'],
  },
];

export const lifecycleIntro =
  'Watch the progression from hypothesis to a scaling venture. Our venture-plumbing methodology ensures nothing is lost between the roadmap and the build.';
