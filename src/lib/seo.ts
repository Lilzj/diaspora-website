/**
 * Diaspora public website — metadata construction.
 *
 * Every page's Metadata is built here from its `PageMeta` entry, so canonical
 * URLs, Open Graph and Twitter cards cannot drift apart or be forgotten on a new
 * page.
 */

import type { Metadata } from 'next';
import { BRAND } from '@/content/brand';
import { PAGES, type PageMeta } from '@/content/pages';
import { SITE_URL } from '@/content/site';

/** The social preview image, rendered by src/app/opengraph-image.tsx. */
const OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `${BRAND.name} — ${BRAND.tagline}`,
};

export function metadataFor(key: keyof typeof PAGES): Metadata {
  const page: PageMeta = PAGES[key];
  const canonical = page.path;
  const isHome = page.path === '/';

  return {
    title: isHome ? page.title : { absolute: `${page.title} · ${BRAND.name}` },
    description: page.description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      siteName: BRAND.name,
      url: `${SITE_URL}${page.path === '/' ? '' : page.path}`,
      title: page.title,
      description: page.description,
      images: [OG_IMAGE],
      locale: 'en_GB',
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
      images: [OG_IMAGE.url],
    },
  };
}

/**
 * Structured data for the organisation and the app.
 *
 * Deliberately minimal. Schema.org offers `aggregateRating`, `ratingCount` and
 * `interactionStatistic`, and every one of them would be a fabricated number
 * here — so none of them is emitted. Only facts the project can stand behind.
 */
export function structuredData(storeUrls: string[]) {
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: BRAND.legalName,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo-mark.png`,
      description: BRAND.shortDescription,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND.name,
      description: BRAND.metaDescription,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en-GB',
    },
    {
      '@type': 'MobileApplication',
      '@id': `${SITE_URL}/#app`,
      name: BRAND.name,
      applicationCategory: 'SocialNetworkingApplication',
      operatingSystem: 'Android, iOS',
      description: BRAND.shortDescription,
      publisher: { '@id': `${SITE_URL}/#organization` },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'GBP',
      },
      // Only present once a real store listing is configured.
      ...(storeUrls.length > 0 ? { downloadUrl: storeUrls } : {}),
    },
  ];

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** FAQPage structured data, built from the FAQ content module. */
export function faqStructuredData(faqs: { question: string; answer: string[] }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer.join(' ') },
    })),
  };
}
