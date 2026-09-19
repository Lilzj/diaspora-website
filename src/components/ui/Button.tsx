'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { track, type AnalyticsEvent, type AnalyticsPayload } from '@/lib/analytics';

type Variant = 'primary' | 'secondary' | 'ghost';

/**
 * The primary button carries a warm gradient rather than a flat amber fill, and
 * lifts a couple of pixels with its shadow on hover. Both are small, but a flat
 * rectangle of brand colour is the single clearest tell of an untouched
 * template.
 */
const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-gradient-to-br from-amber-400 to-amber-600 text-stone-900 shadow-[0_8px_24px_-8px_rgba(245,147,0,0.7)] hover:shadow-[0_14px_32px_-8px_rgba(245,147,0,0.8)] hover:-translate-y-0.5',
  secondary:
    'bg-stone-900 text-white shadow-[0_8px_24px_-10px_rgba(26,23,19,0.6)] hover:bg-stone-800 hover:-translate-y-0.5',
  ghost:
    'border border-hairline-strong bg-page/70 text-fg backdrop-blur-sm hover:border-stone-900 hover:bg-page',
};

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  size = 'default',
  event,
  eventPayload,
  className = '',
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: 'default' | 'large' | 'compact';
  event?: AnalyticsEvent;
  eventPayload?: AnalyticsPayload;
  className?: string;
  external?: boolean;
}) {
  const sizes = {
    compact: 'px-4 py-2 text-sm',
    default: 'px-6 py-3 text-[0.9375rem]',
    large: 'px-8 py-4 text-base',
  } as const;

  const classes = `group inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-300 ${sizes[size]} ${VARIANTS[variant]} ${className}`;
  const onClick = event ? () => track(event, eventPayload) : undefined;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={classes}
      >
        {children}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={classes}>
      {children}
    </Link>
  );
}

/**
 * A text link with an arrow that slides on hover, and an underline that grows
 * from the left rather than switching on.
 */
export function ArrowLink({
  href,
  children,
  event,
  eventPayload,
  className = '',
}: {
  href: string;
  children: ReactNode;
  event?: AnalyticsEvent;
  eventPayload?: AnalyticsPayload;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={event ? () => track(event, eventPayload) : undefined}
      // The negative margin cancels the padding visually, so the link sits where
      // it would anyway while its tap target clears 40px.
      className={`group -my-2.5 inline-flex items-center gap-1.5 py-2.5 text-[0.9375rem] font-bold text-amber-800 transition-colors hover:text-amber-900 ${className}`}
    >
      <span className="relative">
        {children}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 h-px w-0 bg-amber-800 transition-all duration-300 group-hover:w-full"
        />
      </span>
      <span
        aria-hidden="true"
        className="transition-transform duration-300 group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  );
}
