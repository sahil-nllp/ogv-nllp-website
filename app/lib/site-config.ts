// ─────────────────────────────────────────────
// Site-wide configuration
// Values marked TODO are "Pre-Launch Configuration Values" the owner
// still has to supply (see ogv_master_developer_handoff.md).
// ─────────────────────────────────────────────

// OGV's WhatsApp business number, digits only with country code. If it is ever cleared, every
// WhatsApp link falls back to the contact page. OGV publishes no direct email address: enquiries
// come through the contact form or WhatsApp.
const whatsappNumber = '61457513359';

export const siteConfig = {
  name: 'OGV',
  legalName: 'Ocean Green Ventures',
  title: 'OGV — Venture Plumbing & Digital Infrastructure',
  description:
    'OGV plumbs proprietary AI and MCP infrastructure, connected health ecosystems and non-dilutive capital pathways into market-ready ventures.',

  whatsappNumber,
  whatsappUrl: whatsappNumber ? `https://wa.me/${whatsappNumber}` : '/contact',
  whatsappDisplay: '+61 457 513 359',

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
