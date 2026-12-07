// OGV's own products, shown on /ventures under "Our products".
// TradiePay, Industrial Shield and Remixcode AI are real (screenshots captured from their live sites). For the rest:
// TODO(owner): replace each placeholder with a real product: its name, one line
// on what it does and for whom, its stage, the area it serves, and (optionally) a screenshot in
// public/assets/products/ referenced from `image`, plus `url` for live ones. Add or remove entries freely; the page adapts.
export type Product = {
  id: string;
  name: string;
  line: string; // short, for the cards and the ledger
  eyebrow?: string; // the tag line above the name in the drawer
  description?: string; // the drawer's body copy; falls back to `line`
  stage: 'In development' | 'Pilot' | 'Live';
  area: string;
  image?: string;
  url?: string;
  placeholder?: boolean;
};

export const productsData: Product[] = [
  {
    id: 'tradiepay',
    name: 'TradiePay',
    line: 'Escrow-backed payments for home improvement: money held safely and released milestone by milestone, with AI-assisted quoting.',
    stage: 'Live',
    area: 'Home improvement · Fintech',
    image: '/assets/products/tradiepay.webp',
    url: 'https://www.tradiepay.ai/',
  },
  {
    id: 'industrial-shield',
    name: 'Industrial Shield',
    line: 'A wearable early-warning system for dust, heat and physical strain underground, mounted where the lamp already goes.',
    stage: 'Pilot',
    area: 'Mining · Worker safety',
    image: '/assets/products/industrialshield.webp',
    url: 'https://www.industrialshield.com.au/',
  },
  {
    id: 'remixcode-ai',
    name: 'Remixcode AI',
    line: 'An ownable software store: buy standalone web apps once, with no monthly fees, and have a verified developer tailor the last mile.',
    eyebrow: 'Ownable software marketplace // .plumb architecture',
    description:
      'Plumbing the antidote to recurring SaaS fatigue—an ownable software store powered by the .plumb architectural standard, where businesses purchase standalone web applications (Stockroom, Invoice Desk, Prompt Library, Studio Bookings) once with zero monthly fees and tap verified developers to tailor the final mile.',
    // TODO(owner): switch to 'Live' once the store leaves test pricing
    stage: 'Pilot',
    area: 'Software marketplace · Ownable apps',
    image: '/assets/products/remixcode.webp',
    url: 'https://remixcode.ai/',
  },
  // TODO(owner): placeholder slot for a product still in build. Replace or delete.
  {
    id: 'product-04',
    name: 'Product name',
    line: 'One line on what this product does and who it is for.',
    stage: 'In development',
    area: 'Area it serves',
    placeholder: true,
  },
];
