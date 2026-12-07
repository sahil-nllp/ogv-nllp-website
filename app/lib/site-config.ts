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

  // TODO(owner): production domain name (used for metadata URLs)
  siteUrl: 'https://ogv.com.au',
} as const;

export const navLinks = [
  { label: 'Expertise', href: '/expertise' },
  { label: 'Ventures', href: '/ventures' },
  { label: 'Insights', href: '/insights' },
  { label: 'Social Impact', href: '/social-impact' },
] as const;
