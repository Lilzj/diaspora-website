/**
 * Diaspora — per-route metadata.
 *
 * One entry per public route. Titles and descriptions are unique by
 * construction: a duplicate would be visible here rather than discovered in a
 * crawl six months later. `lib/seo.ts` turns these into Next.js Metadata.
 */

export interface PageMeta {
  /** Route path, used as the canonical URL and the sitemap entry. */
  path: string;
  /** <title>, without the brand suffix — that is appended by the template. */
  title: string;
  /** The <h1>. Kept next to the title so the two cannot drift apart. */
  h1: string;
  description: string;
  /** Sitemap hints. */
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export const PAGES: Record<string, PageMeta> = {
  home: {
    path: '/',
    title: 'Diaspora — Find your people. Find opportunities. Feel at home.',
    h1: 'Find your people. Find opportunities. Feel at home.',
    description:
      'The app for people living away from home. Housing, jobs, a local marketplace, community events and guides written by people who have already worked it out — in one place.',
    priority: 1,
    changeFrequency: 'weekly',
  },
  about: {
    path: '/about',
    title: 'About Diaspora — why it exists',
    h1: 'Living abroad changes your address. It does not have to change your sense of belonging.',
    description:
      'Why Diaspora was built, what it is for, and where it is going. A platform for diaspora communities, built around the places people actually live.',
    priority: 0.8,
    changeFrequency: 'monthly',
  },
  features: {
    path: '/features',
    title: 'Features — everything Diaspora does',
    h1: 'Everything Diaspora does',
    description:
      'Housing, jobs, marketplace, community life, guides, messaging, maps, wallet and analytics — plus how it works, and what it gives creators, organisations and businesses.',
    priority: 0.9,
    changeFrequency: 'monthly',
  },
  community: {
    path: '/community',
    title: 'Community, trust and safety',
    h1: 'A platform is just a room. The community is what happens in it.',
    description:
      'The principles Diaspora is built on, the rules everyone is held to, and how verification, reputation, reporting and privacy controls actually work.',
    priority: 0.9,
    changeFrequency: 'monthly',
  },
  'community-guidelines': {
    path: '/community-guidelines',
    title: 'Community Guidelines',
    h1: 'Community Guidelines',
    description:
      'The eight rules everyone on Diaspora is held to, what breaking them looks like, and what happens when someone does.',
    priority: 0.6,
    changeFrequency: 'yearly',
  },
  download: {
    path: '/download',
    title: 'Download Diaspora',
    h1: 'Download Diaspora',
    description:
      'Get Diaspora on Android and iPhone. Free to download, free to use, and set up in a few minutes.',
    priority: 0.9,
    changeFrequency: 'monthly',
  },
};

export const ALL_PAGES = Object.values(PAGES);
