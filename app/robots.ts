import type { MetadataRoute } from 'next';
import { siteConfig } from './lib/site-config';

// AI search and answer engines named explicitly, so it is clear they may read and cite the site.
// (The '*' rule already allows them; naming them guards against a future blanket rule.)
const AI_SEARCH_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
];

// Served at /robots.txt. Preview deployments are kept out of search so only production is indexed.
export default function robots(): MetadataRoute.Robots {
  const isPreview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
  if (isPreview) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [
      // No 'Allow: /': everything not disallowed is allowed, and a leading Allow confuses parsers
      // that apply the first matching rule rather than the most specific one.
      { userAgent: '*', disallow: ['/api/', '/subscribed'] },
      { userAgent: AI_SEARCH_BOTS, disallow: ['/api/', '/subscribed'] },
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
