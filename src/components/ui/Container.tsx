import type { ElementType, ReactNode } from 'react';

const WIDTHS = {
  prose: 'max-w-[46rem]',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
} as const;

export function Container({
  children,
  as: Tag = 'div',
  width = 'default',
  className = '',
}: {
  children: ReactNode;
  as?: ElementType;
  width?: keyof typeof WIDTHS;
  className?: string;
}) {
  return (
    <Tag className={`mx-auto w-full ${WIDTHS[width]} px-5 sm:px-8 ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * A page band.
 *
 * `tone` is the only way a section gets a background, and every option is within
 * a few percent of white — the site separates its sections by tint, hairline and
 * light rather than by darkness. Sections are also the only thing that sets
 * vertical rhythm, so a page cannot end up with two different section paddings
 * side by side.
 */
const TONES = {
  page: 'bg-page',
  sunken: 'bg-sunken',
  /** A warm amber wash. For the sections that should feel like the warm centre. */
  amber: 'bg-gradient-to-b from-amber-50/70 via-amber-50/30 to-transparent',
  /** A cool teal wash, used where amber would be too loud two sections running. */
  teal: 'bg-gradient-to-b from-teal-50/80 via-teal-50/30 to-transparent',
} as const;

const SIZES = {
  tight: 'py-14 sm:py-20',
  default: 'py-20 sm:py-28',
  loose: 'py-24 sm:py-36',
} as const;

export function Section({
  children,
  id,
  tone = 'page',
  size = 'default',
  className = '',
  labelledBy,
}: {
  children: ReactNode;
  id?: string;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`relative ${TONES[tone]} ${SIZES[size]} text-fg ${className}`}
    >
      {children}
    </section>
  );
}

/**
 * A hairline that fades out at both ends.
 *
 * Used between sections that share a tone, where a full-width rule would cut the
 * page in half but no separation at all lets two sections run together.
 */
export function FadedRule({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto h-px w-full max-w-6xl bg-gradient-to-r from-transparent via-hairline-strong to-transparent ${className}`}
    />
  );
}

/**
 * Decorative aurora washes.
 *
 * Two or three soft brand-hue blobs behind a section. Always `aria-hidden`,
 * always `pointer-events-none`, always behind the content. The parent must be
 * `relative` and `overflow-hidden`.
 */
export function Aurora({
  variant = 'hero',
}: {
  variant?: 'hero' | 'soft' | 'corner';
}) {
  if (variant === 'corner') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="aurora-blob -right-32 -top-40 size-[30rem] bg-amber-300/25" />
        <div
          className="aurora-blob -bottom-48 -left-32 size-[26rem] bg-teal-300/20"
          style={{ animationDelay: '-12s' }}
        />
      </div>
    );
  }

  if (variant === 'soft') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="aurora-blob left-1/4 top-0 size-[34rem] bg-amber-200/30" />
        <div
          className="aurora-blob -right-24 bottom-0 size-[30rem] bg-teal-200/25"
          style={{ animationDelay: '-18s' }}
        />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="aurora-blob -left-40 -top-32 size-[38rem] bg-amber-300/35" />
      <div
        className="aurora-blob -right-32 top-10 size-[42rem] bg-teal-300/30"
        style={{ animationDelay: '-11s' }}
      />
      <div
        className="aurora-blob bottom-0 left-1/3 size-[30rem] bg-coral-300/20"
        style={{ animationDelay: '-22s' }}
      />
    </div>
  );
}
