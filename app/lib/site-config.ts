// ─────────────────────────────────────────────
// Site-wide configuration
// Values marked TODO are "Pre-Launch Configuration Values" the owner
// still has to supply (see ogv_master_developer_handoff.md).
// ─────────────────────────────────────────────

// OGV's WhatsApp Business short link: it opens a chat without the site ever showing the number.
// If it is ever cleared, every WhatsApp button hides and links fall back to the contact page.
// OGV publishes no direct email address or phone number: enquiries come through the contact form
// or WhatsApp.
const whatsappLink = 'https://wa.me/message/MHAJ3NJNA4IQH1';

export const siteConfig = {
  name: 'OGV',
  legalName: 'Ocean Green Ventures',
  // How the brand is written when it must be unambiguous: "OGV" alone is also a video format, so
  // titles, structured data and the one-line definition below always pair it with the full name.
  brand: 'Ocean Green Ventures (OGV)',
  alternateNames: ['OGV', 'Ocean Green Ventures (OGV)', 'OceanGreen Ventures', 'oceangreen.ventures'],
  // Home page title and description, kept within what Google shows (~60 and ~160 characters)
  title: 'Ocean Green Ventures (OGV) | Venture Studio, Sydney',
  description:
    'Ocean Green Ventures (OGV) is a Sydney venture studio building proprietary AI, MCP infrastructure, connected health systems and non-dilutive capital pathways.',
  // The one-sentence answer to "What is OGV?", shown in every footer and used by /llms.txt
  definition:
    'Ocean Green Ventures (OGV) is an independent venture studio headquartered in Sydney, Australia. It builds and scales new ventures — proprietary AI and MCP infrastructure, connected health systems and non-dilutive capital pathways — in focused 30-day sprints.',
  // TODO(owner): OGV's official profiles (LinkedIn company page, Crunchbase, X, YouTube, Google Business
  // Profile...). Each one confirms to Google and AI assistants that this site and that company are the
  // same entity. Add full URLs only for profiles that exist.
  sameAs: [] as string[],

  hasWhatsapp: Boolean(whatsappLink),
  whatsappUrl: whatsappLink || '/contact',

  // The canonical origin for metadata, the sitemap and share links. Set NEXT_PUBLIC_SITE_URL in
  // Vercel once a custom domain is attached; until then the Vercel production domain is used.
  siteUrl: siteUrl(),

  keywords: [
    'venture studio',
    'venture building',
    'venture plumbing',
    'product development partner',
    'proprietary AI',
    'MCP engineering',
    'connected health',
    'digital health',
    'healthtech development',
    'non-dilutive capital',
    'R&D tax incentive',
    'grants and tenders',
    'Sydney',
    'Australia',
  ],
  locale: 'en_AU',
  themeColor: '#0c0d0c',
  address: {
    street: 'Level 32, 1 Farrer Place',
    locality: 'Sydney',
    region: 'NSW',
    postcode: '2000',
    country: 'AU',
  },
  ogImage: { url: '/og.png', width: 1200, height: 630, alt: 'OGV' },
} as const;

function siteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

export const navLinks = [
  { label: 'Expertise', href: '/expertise' },
  { label: 'Ventures', href: '/ventures' },
  { label: 'Insights', href: '/insights' },
  { label: 'Social Impact', href: '/social-impact' },
] as const;
