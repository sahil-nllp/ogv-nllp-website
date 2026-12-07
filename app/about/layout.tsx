import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata({
  title: 'About',
  path: '/about',
  description:
    'OGV is a private, independent venture studio and product development partner, building and scaling new ventures in focused 30-day sprints with predictable costs and transparent work.',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
