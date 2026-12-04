// ─────────────────────────────────────────────
// Site-wide configuration
// Values marked TODO are "Pre-Launch Configuration Values" the owner
// still has to supply (see ogv_master_developer_handoff.md).
// ─────────────────────────────────────────────

// TODO(owner): OGV's WhatsApp business number, digits only with country code, e.g. '61400000000'.
// Until it is set, every WhatsApp link falls back to the contact page.
const whatsappNumber = '';

export const siteConfig = {
  name: 'OGV',
  legalName: 'Ocean Green Ventures',
  title: 'OGV — Venture Plumbing & Digital Infrastructure',
  description:
    'OGV plumbs proprietary AI and MCP infrastructure, connected health ecosystems and non-dilutive capital pathways into market-ready ventures.',

  whatsappNumber,
  whatsappUrl: whatsappNumber ? `https://wa.me/${whatsappNumber}` : '/contact',

  // TODO(owner): primary OGV contact & form destination email
  contactEmail: 'hello@ogv.com.au',

  // TODO(owner): production domain name (used for metadata URLs)
  siteUrl: 'https://ogv.com.au',
} as const;

export const navLinks = [
  { label: 'Expertise', href: '/expertise' },
  { label: 'Ventures', href: '/ventures' },
  { label: 'Insights', href: '/insights' },
  { label: 'Social Impact', href: '/social-impact' },
] as const;
