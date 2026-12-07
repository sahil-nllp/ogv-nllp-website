import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata({
  title: 'Insights',
  path: '/insights',
  description:
    'Thoughts, methodologies and updates from OGV on venture building, healthcare infrastructure and clinical operations.',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
