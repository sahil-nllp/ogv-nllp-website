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
  // Every title carries the full brand, so a search for "Ocean Green Ventures" matches every page
  const fullTitle = title ? `${title} | ${siteConfig.brand}` : siteConfig.title;
  const url = `${siteConfig.siteUrl}${path === '/' ? '/' : path}`;
  const images = [image ?? siteConfig.ogImage];
  return {
    // absolute: a nested layout's own title would otherwise stop the root title template
    ...(title ? { title: { absolute: fullTitle } } : {}),
    description,
    // The home page's canonical is rendered by app/page.tsx instead (HomeCanonical): Next.js strips
    // the trailing slash from metadata canonicals, and audit tools flag "https://domain" when the
    // page is fetched as "https://domain/".
    ...(path === '/' ? {} : { alternates: { canonical: url } }),
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.legalName,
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
      name: siteConfig.legalName,
      alternateName: siteConfig.alternateNames,
      legalName: siteConfig.legalName,
      url: siteConfig.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.siteUrl}/brand/ogv-icon-512.png`,
        width: 512,
        height: 512,
      },
      image: `${siteConfig.siteUrl}${siteConfig.ogImage.url}`,
      description: siteConfig.definition,
      slogan: 'Venture Plumbing & Digital Infrastructure',
      areaServed: ['Australia', 'Worldwide'],
      knowsAbout: [
        'Venture building',
        'Product development',
        'Proprietary AI',
        'Model Context Protocol (MCP) engineering',
        'Connected health and HealthTech',
        'Digital health infrastructure',
        'Non-dilutive capital',
        'R&D tax incentive',
        'Grants and tenders',
        'Social impact ventures',
      ],
      ...(siteConfig.sameAs.length ? { sameAs: siteConfig.sameAs } : {}),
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
        url: `${siteConfig.siteUrl}/contact`,
        areaServed: 'Worldwide',
        availableLanguage: 'English',
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteConfig.siteUrl}/#website`,
      url: siteConfig.siteUrl,
      // Google takes the site name shown in results from here
      name: siteConfig.legalName,
      alternateName: siteConfig.alternateNames,
      description: siteConfig.description,
      inLanguage: 'en-AU',
      publisher: { '@id': `${siteConfig.siteUrl}/#organization` },
    },
  ],
});

// The home page's canonical, exactly as browsers and Search Console request it (with the slash).
// React hoists this <link> into <head>.
export function HomeCanonical() {
  return <link rel="canonical" href={`${siteConfig.siteUrl}/`} />;
}
