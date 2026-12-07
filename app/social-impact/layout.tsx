import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata({
  title: 'Social Impact',
  path: '/social-impact',
  description:
    'OGV architects and builds ventures engineered for social good, backing high-conviction impact founders through 100% OGV-Funded Builds or flexible Pay-What-You-Can-Afford partnerships.',
});

export default function SocialImpactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
