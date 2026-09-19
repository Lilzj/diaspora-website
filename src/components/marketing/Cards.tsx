'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Audience } from '@/content/audiences';
import type { Principle } from '@/content/brand';
import { Reveal } from '@/components/ui/Reveal';

/**
 * Writes the cursor position into two custom properties the `.spotlight` class
 * reads. Decorative only, and it never runs on a touch device because there is
 * no pointer to follow.
 */
function useSpotlight() {
  return (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };
}

const CARD =
  'spotlight relative flex h-full flex-col rounded-3xl border border-hairline bg-raised p-6 shadow-[var(--shadow-card)] transition-all duration-500 sm:p-7';
const CARD_HOVER = 'hover:-translate-y-1 hover:border-hairline-strong hover:shadow-[var(--shadow-lift)]';

/**
 * "For people who…". One card per situation a visitor might recognise as theirs.
 */
export function AudienceCard({ audience, delay = 0 }: { audience: Audience; delay?: number }) {
  const onPointerMove = useSpotlight();

  return (
    <Reveal as="li" delay={delay} className="h-full">
      <Link href={audience.href} onPointerMove={onPointerMove} className={`${CARD} ${CARD_HOVER} group`}>
        <h3 className="text-lg font-bold text-fg">{audience.title}</h3>
        <p className="mt-1.5 text-[0.9375rem] font-bold text-teal-700">{audience.promise}</p>
        <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-fg-muted">
          {audience.description}
        </p>
        <span
          aria-hidden="true"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-fg-secondary transition-transform duration-300 group-hover:translate-x-1"
        >
          See how →
        </span>
      </Link>
    </Reveal>
  );
}

/**
 * A community principle. Numbered, because seven unnumbered cards read as a
 * grid of nothing in particular.
 */
export function ValueCard({
  principle,
  index,
  delay = 0,
}: {
  principle: Principle;
  index?: number;
  delay?: number;
}) {
  const onPointerMove = useSpotlight();

  return (
    <Reveal as="li" delay={delay} className="h-full">
      <div onPointerMove={onPointerMove} className={`${CARD} ${CARD_HOVER}`}>
        {typeof index === 'number' ? (
          <span
            aria-hidden="true"
            className="mb-5 font-display text-2xl font-semibold text-amber-800/90"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        ) : null}
        <h3 className="text-lg font-bold text-fg">{principle.title}</h3>
        <p className="mt-2 text-[0.9375rem] font-semibold leading-snug text-amber-800">
          {principle.summary}
        </p>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">
          {principle.detail}
        </p>
      </div>
    </Reveal>
  );
}

/** A numbered step. */
export function StepCard({
  number,
  title,
  detail,
  delay = 0,
}: {
  number: number;
  title: string;
  detail: string;
  delay?: number;
}) {
  const onPointerMove = useSpotlight();

  return (
    <Reveal as="li" delay={delay} className="h-full">
      <div onPointerMove={onPointerMove} className={`${CARD} ${CARD_HOVER} gap-0`}>
        <span
          aria-hidden="true"
          className="mb-5 flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-base font-bold text-stone-900 shadow-[0_6px_16px_-6px_rgba(245,147,0,0.8)]"
        >
          {number}
        </span>
        <h3 className="text-lg font-bold text-fg">
          <span className="sr-only">Step {number}: </span>
          {title}
        </h3>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{detail}</p>
      </div>
    </Reveal>
  );
}

/** A plain statement card, where there is no link and no number. */
export function NoteCard({
  title,
  children,
  delay = 0,
  tone = 'default',
}: {
  title: string;
  children: ReactNode;
  delay?: number;
  tone?: 'default' | 'sunken';
}) {
  const onPointerMove = useSpotlight();

  return (
    <Reveal as="li" delay={delay} className="h-full">
      <div
        onPointerMove={onPointerMove}
        className={`${CARD} ${CARD_HOVER} ${tone === 'sunken' ? 'bg-page' : ''}`}
      >
        <h3 className="text-base font-bold text-fg">{title}</h3>
        <div className="mt-2.5 text-[0.9375rem] leading-relaxed text-fg-muted">{children}</div>
      </div>
    </Reveal>
  );
}

/**
 * The bento tile used for the "what you can do" grid.
 *
 * `span` lets a tile take two columns on a wide screen, which is what turns a
 * uniform 3×3 grid into a composition. The emoji is decorative; the need — the
 * question a member actually asks — is the thing carrying the meaning.
 */
export function BentoTile({
  icon,
  title,
  need,
  summary,
  href,
  span = false,
  delay = 0,
}: {
  icon: string;
  title: string;
  need: string;
  summary: string;
  href: string;
  span?: boolean;
  delay?: number;
}) {
  const onPointerMove = useSpotlight();

  return (
    <Reveal as="li" delay={delay} className={`h-full ${span ? 'sm:col-span-2' : ''}`}>
      <a
        href={href}
        onPointerMove={onPointerMove}
        className={`${CARD} ${CARD_HOVER} group overflow-hidden ${
          // The wide tile splits into two columns rather than stretching one
          // column of text across twice the width and leaving the rest empty.
          span ? 'sm:flex-row sm:items-center sm:gap-10 sm:p-9' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br from-amber-100 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        <div className={span ? 'sm:shrink-0' : ''}>
          <span aria-hidden="true" className={span ? 'text-4xl' : 'text-3xl'}>
            {icon}
          </span>
          <h3 className={`mt-4 font-bold text-fg ${span ? 'text-xl sm:text-2xl' : 'text-lg'}`}>
            {title}
          </h3>
          <p className="mt-1.5 text-sm font-semibold italic text-amber-800">“{need}”</p>
        </div>

        <div className={`flex flex-1 flex-col ${span ? '' : 'mt-3'}`}>
          <p className="flex-1 text-[0.9375rem] leading-relaxed text-fg-muted">{summary}</p>
          <span
            aria-hidden="true"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-fg-secondary transition-transform duration-300 group-hover:translate-x-1"
          >
            Explore →
          </span>
        </div>
      </a>
    </Reveal>
  );
}
