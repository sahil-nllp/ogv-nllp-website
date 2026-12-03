// OGV's own products, shown on /ventures under "Our products".
// TradiePay and Industrial Shield are real (screenshots captured from their live sites). For the rest:
// TODO(owner): replace each placeholder with a real product: its name, one line
// on what it does and for whom, its stage, the area it serves, and (optionally) a screenshot in
// public/assets/products/ referenced from `image`, plus `url` for live ones. Add or remove entries freely; the page adapts.
export type Product = {
  id: string;
  name: string;
  line: string;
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
  // TODO(owner): placeholder slots for products still in build. Replace or delete.
  {
    id: 'product-03',
    name: 'Product name',
    line: 'One line on what this product does and who it is for.',
    stage: 'In development',
    area: 'Area it serves',
    placeholder: true,
  },
  {
    id: 'product-04',
    name: 'Product name',
    line: 'One line on what this product does and who it is for.',
    stage: 'In development',
    area: 'Area it serves',
    placeholder: true,
  },
];
