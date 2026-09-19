import type { ReactNode } from 'react';
import { Reveal } from './Reveal';
import { Aurora, Container } from './Container';

/**
 * The eyebrow above a section heading.
 *
 * A small amber rule and uppercase label. The rule is what stops it reading as
 * a stray line of small text — it ties the label to the heading beneath it.
 */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-800">
      <span aria-hidden="true" className="h-px w-7 bg-amber-500" />
      {children}
    </p>
  );
}

/**
 * The heading block that opens a section.
 *
 * `level` exists so a page's heading hierarchy is a decision the page makes
 * rather than a side effect of which component was reached for.
 */
export function SectionHeader({
  eyebrow,
  title,
  id,
  lede,
  level = 2,
  align = 'left',
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  id?: string;
  lede?: ReactNode;
  level?: 2 | 3;
  align?: 'left' | 'center';
  children?: ReactNode;
}) {
  const Heading = level === 2 ? 'h2' : 'h3';
  const centred = align === 'center';

  return (
    <Reveal className={`max-w-3xl ${centred ? 'mx-auto text-center' : ''}`}>
      {eyebrow ? (
        centred ? (
          <div className="flex justify-center">
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        ) : (
          <Eyebrow>{eyebrow}</Eyebrow>
        )
      ) : null}

      <Heading
        id={id}
        className={`text-balance text-fg ${
          level === 2
            ? 'text-[2rem] leading-[1.08] sm:text-[2.75rem] lg:text-5xl'
            : 'text-2xl sm:text-3xl'
        }`}
      >
        {title}
      </Heading>

      {lede ? (
        <div className="mt-5 text-lg leading-relaxed text-fg-muted sm:text-xl">{lede}</div>
      ) : null}

      {children}
    </Reveal>
  );
}

/**
 * The heading block that opens a page.
 *
 * Light, with an aurora wash and a soft stone gradient underneath so the header
 * has weight without a dark band. Always renders the h1.
 */
export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-b from-stone-50 to-page pt-32 pb-20 sm:pt-40 sm:pb-28">
      <Aurora variant="corner" />
      <Container className="relative">
        <Reveal className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-balance text-[2.5rem] leading-[1.04] text-fg sm:text-6xl lg:text-display">
            {title}
          </h1>
          {lede ? (
            <div className="mt-7 max-w-2xl text-lg leading-relaxed text-fg-muted sm:text-xl">
              {lede}
            </div>
          ) : null}
          {children ? <div className="mt-10">{children}</div> : null}
        </Reveal>
      </Container>
    </header>
  );
}
