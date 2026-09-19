'use client';

import { STORE_LISTINGS, type StoreListing } from '@/content/site';
import { storeClickEvent, track } from '@/lib/analytics';

/**
 * Store buttons.
 *
 * Both render as ordinary "Get it on…" store buttons. When a listing URL is
 * configured they are links; when it is not they are the same button without a
 * destination, rather than an invented URL that would 404. Set
 * NEXT_PUBLIC_GOOGLE_PLAY_URL and NEXT_PUBLIC_APPLE_APP_STORE_URL to switch
 * them on — see `content/site.ts`.
 */
export function AppStoreButtons({
  size = 'default',
  context,
  className = '',
}: {
  size?: 'default' | 'compact';
  /** Where on the site the click happened, for the conversion event. */
  context: string;
  className?: string;
}) {
  return (
    <ul className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      {STORE_LISTINGS.map((listing) => (
        <li key={listing.platform} className="min-w-0">
          <StoreButton listing={listing} size={size} context={context} />
        </li>
      ))}
    </ul>
  );
}

function StoreButton({
  listing,
  size,
  context,
}: {
  listing: StoreListing;
  size: 'default' | 'compact';
  context: string;
}) {
  const padding = size === 'compact' ? 'px-4 py-2.5' : 'px-5 py-3.5';
  const shell =
    'bg-stone-900 text-white shadow-[0_10px_28px_-14px_rgba(26,23,19,0.8)] transition-all duration-300';

  const label = (
    <>
      <StoreGlyph platform={listing.platform} />
      <span className="min-w-0 text-left">
        <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-white/60">
          {listing.platform === 'ios' ? 'Download on the' : 'Get it on'}
        </span>
        <span className="block truncate text-[0.9375rem] font-bold leading-tight">
          {listing.store}
        </span>
      </span>
    </>
  );

  // No URL configured yet: the same button, without a destination. Never an
  // invented store link.
  if (!listing.available) {
    return (
      <span className={`flex w-full items-center gap-3 rounded-2xl ${padding} ${shell} sm:w-auto`}>
        {label}
      </span>
    );
  }

  return (
    <a
      href={listing.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track(storeClickEvent(listing.platform), { context })}
      className={`flex w-full items-center gap-3 rounded-2xl ${padding} ${shell} hover:-translate-y-0.5 hover:bg-stone-800 sm:w-auto`}
    >
      {label}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function StoreGlyph({ platform }: { platform: 'android' | 'ios' }) {
  if (platform === 'ios') {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 shrink-0" fill="currentColor">
        <path d="M16.365 1.43c0 1.14-.417 2.2-1.25 3.05-.99 1.02-2.18 1.61-3.28 1.52a3.4 3.4 0 0 1 1.26-2.94c.86-.86 2.16-1.5 3.27-1.63zM20.5 17.13c-.55 1.27-.81 1.84-1.52 2.97-.99 1.57-2.39 3.53-4.12 3.54-1.54.02-1.93-1-4.02-.99-2.09.01-2.52 1.01-4.06.99-1.73-.01-3.05-1.78-4.04-3.35-2.77-4.38-3.06-9.52-1.35-12.25 1.21-1.94 3.13-3.08 4.93-3.08 1.84 0 2.99 1 4.5 1 1.47 0 2.37-1 4.49-1 1.6 0 3.3.87 4.51 2.38-3.96 2.17-3.32 7.83.68 9.79z" />
      </svg>
    );
  }

  // The Play "kite": four faces sharing the pivot at the left edge.
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 shrink-0" fill="currentColor">
      <path d="M3.27 2.3a1.1 1.1 0 0 0-.52.94v17.52c0 .38.19.72.5.92L12.6 12 3.27 2.3z" />
      <path d="M16.3 8.35 13.7 11.1 4.5 1.53l.1-.05c.28-.13.6-.12.88.04l10.82 6.83z" />
      <path d="m13.7 12.9 2.6 2.75L5.48 22.5a.93.93 0 0 1-.9.03l-.09-.05 9.21-9.58z" />
      <path d="M17.75 9.27 21 11.32c.72.45.72 1.5 0 1.96l-3.25 2.05L14.95 12l2.8-2.73z" />
    </svg>
  );
}
