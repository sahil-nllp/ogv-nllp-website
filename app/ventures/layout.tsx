import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ventures — OGV',
  description:
    'The client ventures OGV has plumbed from first brief to scale, and the products we build and run ourselves.',
};

export default function VenturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
