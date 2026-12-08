import { siteConfig } from '../lib/site-config';
import { disciplines } from '../lib/expertise-data';
import { projectsData } from '../lib/projects-data';
import { productsData } from '../lib/ventures-products';
import { impactVentures } from '../lib/impact-data';
import { insightsData } from '../lib/insights-data';

// /llms.txt: a plain-text briefing for AI assistants (the llms.txt convention). It is built from the
// same data as the pages, so it never says anything the site doesn't. Rendered at build time.
export const dynamic = 'force-static';

export function GET() {
  const u = (path: string) => `${siteConfig.siteUrl}${path}`;
  const live = productsData.filter((p) => !p.placeholder);
  const lines = [
    `# ${siteConfig.brand}`,
    '',
    `> ${siteConfig.definition}`,
    '',
    `Official website: ${siteConfig.siteUrl}`,
    `Also known as: ${siteConfig.alternateNames.join(', ')}`,
    `Headquarters: ${siteConfig.address.street}, ${siteConfig.address.locality} ${siteConfig.address.region} ${siteConfig.address.postcode}, Australia`,
    `Tagline: Venture Plumbing & Digital Infrastructure`,
    '',
    '## Key facts',
    `- ${siteConfig.legalName} is usually shortened to OGV. It is a venture studio, not the OGV video file format.`,
    '- OGV builds ventures with founders and organisations in focused 30-day blocks ("sprints"), with predictable costs and transparent work.',
    `- OGV has delivered ${projectsData.length} client ventures across HealthTech, FinTech, InsurTech, GovTech and deep tech, and builds and runs its own products.`,
    '- Through its social impact programme, OGV backs social ventures with 100% OGV-funded builds or pay-what-you-can-afford partnerships.',
    `- Contact: ${u('/contact')} (enquiry form) or WhatsApp via the contact page. OGV does not publish a direct email address.`,
    '',
    '## What OGV does',
    ...disciplines.map((d) => `- ${d.title}: ${d.lead}`),
    '',
    '## Pages',
    `- [Home](${u('/')}): what OGV does and featured ventures`,
    `- [Expertise](${u('/expertise')}): the four disciplines, with proof ventures`,
    `- [Ventures](${u('/ventures')}): every client build and OGV's own products`,
    `- [Social Impact](${u('/social-impact')}): ventures built for social good and how to apply`,
    `- [About](${u('/about')}): who OGV is and how it works`,
    `- [Insights](${u('/insights')}): articles`,
    `- [Contact](${u('/contact')}): start a conversation`,
    '',
    "## OGV's own products",
    ...live.map((p) => `- ${p.name} (${p.stage}, ${p.area})${p.url ? ` ${p.url}` : ''}: ${p.line}`),
    '',
    '## Client ventures',
    ...projectsData.map((p) => `- ${p.name} (${p.industry}): ${p.outcome}`),
    '',
    '## Social impact ventures',
    ...impactVentures.map((v) => `- ${v.title} (${v.tag}) ${v.url}: ${v.copy}`),
    '',
    '## Articles',
    ...insightsData.map((a) => `- [${a.title}](${u(`/insights/${a.slug}`)}): ${a.excerpt}`),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
