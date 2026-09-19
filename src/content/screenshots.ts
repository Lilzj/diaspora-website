/**
 * Diaspora — the app screenshot registry.
 *
 * Every screenshot on the website is registered here with its dimensions and a
 * description that doubles as its alt text. Components take a `ScreenshotId`
 * rather than a path, so a re-capture is one edit and a missing capture is a
 * type error rather than a broken image.
 *
 * ── Where these come from ────────────────────────────────────────────────────
 *
 * They are captures of the real Diaspora application, taken from the app running
 * in a mobile viewport against its development data set. They are not mockups
 * and they are not redrawn: what the site shows is what the app renders.
 *
 * Because the captures use development data, the names, figures and listings in
 * them are fixtures rather than real members. That is deliberate — publishing
 * screenshots of real people's listings and messages would be a privacy problem.
 * It also means no figure in a screenshot should be read as a platform
 * statistic, and none is quoted as one anywhere on this site.
 *
 * ── Alt text ─────────────────────────────────────────────────────────────────
 *
 * `alt` describes what the screen *does*, not what it looks like, and every
 * section that uses a screenshot also states its content in text. §42: a
 * screenshot is never the only way something is communicated.
 */

export type ScreenshotId =
  | 'home'
  | 'discover'
  | 'jobs'
  | 'housing'
  | 'marketplace'
  | 'community-life'
  | 'events'
  | 'organizations'
  | 'guides'
  | 'creator-studio'
  | 'wallet'
  | 'grow'
  | 'analytics'
  | 'messaging'
  | 'maps'
  | 'trust-center'
  | 'search'
  | 'profile';

export interface Screenshot {
  id: ScreenshotId;
  /** Path under /public. */
  src: string;
  width: number;
  height: number;
  /** Human label, shown as a caption in galleries. */
  label: string;
  /** Alt text. Describes the screen's purpose. */
  alt: string;
  /** The route in the app this was captured from. */
  appRoute: string;
}

const W = 414;
const H = 896;

function shot(
  id: ScreenshotId,
  label: string,
  alt: string,
  appRoute: string
): Screenshot {
  return { id, src: `/screenshots/${id}.png`, width: W, height: H, label, alt, appRoute };
}

export const SCREENSHOTS: Record<ScreenshotId, Screenshot> = {
  home: shot(
    'home',
    'Home',
    'The Diaspora home screen, showing community announcements and updates for the place the member lives.',
    '/(tabs)'
  ),
  discover: shot(
    'discover',
    'Discover',
    'The Discover screen, where jobs, housing, marketplace listings, providers and guides near the member are browsed in one place.',
    '/(tabs)/discover'
  ),
  jobs: shot(
    'jobs',
    'Jobs',
    'The jobs list in Discover, showing roles near the member with contract type and employer verification visible on each result.',
    '/(tabs)/discover?tab=Jobs'
  ),
  housing: shot(
    'housing',
    'Housing',
    'The housing list in Discover, showing rooms and flats near the member with price, type and distance on each listing.',
    '/(tabs)/discover?tab=Housing'
  ),
  marketplace: shot(
    'marketplace',
    'Marketplace',
    'The marketplace in Discover, showing items for sale nearby with their condition and whether each is for sale, rent, swap or free.',
    '/(tabs)/discover?tab=Marketplace'
  ),
  'community-life': shot(
    'community-life',
    'Community Life',
    'The Community Life screen, collecting events, organisations and neighbourhood activity happening near the member.',
    '/community-life'
  ),
  events: shot(
    'events',
    'Events',
    'The events list, showing community gatherings near the member with date, location and organiser.',
    '/community-life/events'
  ),
  organizations: shot(
    'organizations',
    'Organisations',
    'A community organisation profile, showing what the organisation does, its events and how to follow it.',
    '/community-life/events?tab=directory'
  ),
  guides: shot(
    'guides',
    'Guides',
    'The knowledge hub, showing community-written guides on settling in and everyday practicalities.',
    '/(tabs)/knowledge/guides'
  ),
  'creator-studio': shot(
    'creator-studio',
    'Creator Studio',
    'Creator Studio, where a member who publishes guides sees their drafts, their published work and the reach it has had.',
    '/creator'
  ),
  wallet: shot(
    'wallet',
    'Wallet',
    'The wallet screen, showing the member’s balance and their record of payments, receipts and giving.',
    '/wallet'
  ),
  grow: shot(
    'grow',
    'Grow',
    'The Grow screen, where a member or business promotes a listing, a role or a profile to more people nearby.',
    '/monetization'
  ),
  analytics: shot(
    'analytics',
    'Analytics',
    'The analytics screen, showing reach and engagement for what a member has published.',
    '/analytics'
  ),
  messaging: shot(
    'messaging',
    'Messages',
    'The messages screen, showing conversations with sellers, landlords and employers from across the platform.',
    '/(tabs)/messages'
  ),
  maps: shot(
    'maps',
    'Maps',
    'The map view, showing listings, events and organisations as places on a map of the member’s area.',
    '/map'
  ),
  'trust-center': shot(
    'trust-center',
    'Trust Centre',
    'The Trust Centre, where a member sees which of their phone, identity, residency and diaspora checks have been verified.',
    '/profile/trust-center'
  ),
  search: shot(
    'search',
    'Search',
    'Universal search, running one query across jobs, housing, listings, guides and people near the member.',
    '/(tabs)/search'
  ),
  profile: shot(
    'profile',
    'Profile',
    'A member profile, showing their verifications, reputation and contributions to the community.',
    '/(tabs)/profile'
  ),
};

export function screenshot(id: ScreenshotId): Screenshot {
  return SCREENSHOTS[id];
}
