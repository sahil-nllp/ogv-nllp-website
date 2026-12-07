import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata({
  title: 'Ventures',
  path: '/ventures',
  description:
    'The client ventures OGV has plumbed from first brief to scale across HealthTech, FinTech, InsurTech and deep tech, plus the products we build and run ourselves: TradiePay, Industrial Shield and Remixcode AI.',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
