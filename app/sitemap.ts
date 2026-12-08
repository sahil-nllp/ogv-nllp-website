import type { MetadataRoute } from 'next';
import { siteConfig } from './lib/site-config';
import { insightsData } from './lib/insights-data';

// Served at /sitemap.xml. Add a route here when a new page goes live.
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string) => `${siteConfig.siteUrl}${path}`;
  const pages: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' | 'yearly' }[] = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/expertise', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/ventures', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/social-impact', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/insights', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/contact', priority: 0.8, changeFrequency: 'yearly' },
  ];
  const articles = insightsData.map((a) => {
    const t = new Date(`${a.date} 12:00 UTC`);
    return {
      url: u(`/insights/${a.slug}`),
      lastModified: Number.isNaN(t.getTime()) ? undefined : t,
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    };
  });
  // Pages change with each deploy, so the build time is their honest last-modified date
  const built = new Date();
  return [...pages.map((p) => ({ url: u(p.path), lastModified: built, changeFrequency: p.changeFrequency, priority: p.priority })), ...articles];
}
