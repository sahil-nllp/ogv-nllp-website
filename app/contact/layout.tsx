import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata({
  title: 'Contact',
  path: '/contact',
  description:
    'Start a conversation with OGV about venture plumbing, proprietary AI and MCP infrastructure, or non-dilutive capital. Send us a message or reach us on WhatsApp.',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
