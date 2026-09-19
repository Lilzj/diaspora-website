/**
 * Diaspora public website — site-wide configuration.
 *
 * Everything in this file is a deployment decision rather than a content
 * decision: where the site lives, where the app can be downloaded, which social
 * accounts exist. Copy belongs in the other modules in this directory.
 *
 * Nothing here is a secret. This file is compiled into a public bundle, so it
 * must never carry an API key, a token or a private endpoint.
 */

/**
 * The canonical origin, used for canonical URLs, Open Graph URLs, the sitemap
 * and robots.txt. Override per environment with NEXT_PUBLIC_SITE_URL.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://diaspora.app'
).replace(/\/$/, '');

/**
 * Store links.
 *
 * ── These must be set before launch ──────────────────────────────────────────
 *
 * Every store button on the site reads from here. Set both variables and the
 * buttons become real links; leave one unset and that button still renders
 * normally but does not navigate, because there is nowhere yet to send anybody.
 *
 *   NEXT_PUBLIC_GOOGLE_PLAY_URL=https://play.google.com/store/apps/details?id=…
 *   NEXT_PUBLIC_APPLE_APP_STORE_URL=https://apps.apple.com/app/id…
 *
 * The URLs are not hard-coded here on purpose: a guessed store URL that 404s is
 * worse than a button that waits. See .env.example.
 */
export const GOOGLE_PLAY_URL = process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL ?? '';
export const APPLE_APP_STORE_URL = process.env.NEXT_PUBLIC_APPLE_APP_STORE_URL ?? '';

export type StorePlatform = 'android' | 'ios';

export interface StoreListing {
  platform: StorePlatform;
  /** The store's own name, used in button copy and analytics event names. */
  store: string;
  url: string;
  /** True when a listing URL has been configured for this environment. */
  available: boolean;
  requirement: string;
}

export const STORE_LISTINGS: StoreListing[] = [
  {
    platform: 'android',
    store: 'Google Play',
    url: GOOGLE_PLAY_URL,
    available: GOOGLE_PLAY_URL.length > 0,
    requirement: 'Android 8.0 or later',
  },
  {
    platform: 'ios',
    store: 'App Store',
    url: APPLE_APP_STORE_URL,
    available: APPLE_APP_STORE_URL.length > 0,
    requirement: 'iOS 15.1 or later, iPhone and iPad',
  },
];

/** True when at least one store listing is configured. */
export const ANY_STORE_AVAILABLE = STORE_LISTINGS.some((listing) => listing.available);

/**
 * Social accounts.
 *
 * Only accounts that genuinely exist belong here. An empty array renders no
 * social row at all rather than a set of dead icons — §36 of the brief, and the
 * right default for a site whose job is to be trusted.
 */
export interface SocialAccount {
  name: string;
  url: string;
}

export const SOCIAL_ACCOUNTS: SocialAccount[] = [];

/**
 * Legal documents.
 *
 * Same rule as social: link only what exists. The community guidelines page is
 * part of this site and is always present; a privacy policy and terms of service
 * are hosted documents that have to be written and approved before they can be
 * linked, so they stay out of the footer until a URL is configured.
 */
export const LEGAL_DOCUMENTS: { label: string; href: string }[] = [
  { label: 'Community Guidelines', href: '/community-guidelines' },
  ...(process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL
    ? [{ label: 'Privacy Policy', href: process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL }]
    : []),
  ...(process.env.NEXT_PUBLIC_TERMS_URL
    ? [{ label: 'Terms of Service', href: process.env.NEXT_PUBLIC_TERMS_URL }]
    : []),
];

/** Contact address shown on the site, when one is configured. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '';
