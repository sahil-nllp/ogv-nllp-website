import type { Metadata } from 'next';
import { siteConfig } from './site-config';

// One place to build a page's metadata, so every page carries the same canonical URL, Open Graph
// and Twitter card shape. Child segments replace (not merge) the parent's openGraph object in
// Next.js, which is why the share image is repeated here rather than inherited.
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
}: {
  title?: string; // omitted on the home page, which uses the site's full title
  description: string;
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: 'website' | 'article';
  publishedTime?: string;
}): Metadata {
  const fullTitle = title ? `${title} — ${siteConfig.name}` : siteConfig.title;
  const images = [image ?? siteConfig.ogImage];
  return {
    // absolute: a nested layout's own title would otherwise stop the root "%s — OGV" template
    ...(title ? { title: { absolute: fullTitle } } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type,
      images,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
  };
}

// schema.org structured data, rendered as JSON-LD
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteConfig.siteUrl}/#organization`,
      name: siteConfig.name,
      legalName: siteConfig.legalName,
      url: siteConfig.siteUrl,
      logo: `${siteConfig.siteUrl}/brand/ogv-icon-512.png`,
      description: siteConfig.description,
      address: {
        '@type': 'PostalAddress',
        streetAddress: siteConfig.address.street,
        addressLocality: siteConfig.address.locality,
        addressRegion: siteConfig.address.region,
        postalCode: siteConfig.address.postcode,
        addressCountry: siteConfig.address.country,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: siteConfig.whatsappDisplay.replace(/\s/g, ''),
        url: `${siteConfig.siteUrl}/contact`,
        areaServed: 'Worldwide',
        availableLanguage: 'English',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.siteUrl}/#website`,
      url: siteConfig.siteUrl,
      name: siteConfig.name,
      description: siteConfig.description,
      inLanguage: 'en-AU',
      publisher: { '@id': `${siteConfig.siteUrl}/#organization` },
    },
  ],
});
