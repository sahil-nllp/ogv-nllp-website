import type { MetadataRoute } from 'next';
import { siteConfig } from './lib/site-config';

// Served at /robots.txt. Preview deployments are kept out of search so only production is indexed.
export default function robots(): MetadataRoute.Robots {
  const isPreview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
  if (isPreview) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
    host: siteConfig.siteUrl,
  };
}
