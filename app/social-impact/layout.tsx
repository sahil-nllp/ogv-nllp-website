import type { Metadata } from 'next';

const description =
  'OGV architects and builds ventures engineered for social good, backing high-conviction impact founders through 100% OGV-Funded Builds or flexible Pay-What-You-Can-Afford partnerships.';

export const metadata: Metadata = {
  title: 'Social Impact — OGV',
  description,
  alternates: { canonical: '/social-impact' },
  openGraph: {
    title: 'Social Impact — OGV',
    description,
    url: '/social-impact',
  },
  twitter: {
    title: 'Social Impact — OGV',
    description,
  },
};

export default function SocialImpactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
