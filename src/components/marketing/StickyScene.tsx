import type { ReactNode } from 'react';
import type { ScreenshotId } from '@/content/screenshots';
import { ScreenshotDevice } from './ScreenshotDevice';
import { Reveal } from '@/components/ui/Reveal';
import { Container, Section } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/SectionHeader';

/**
 * A capability told as a scene: copy on one side, the real screen on the other,
 * with the screen pinned while the copy scrolls past it.
 *
 * The sticky device is the single change that most separates this from a stack
 * of alternating marketing rows. The reader's eye stays on the product while the
 * argument moves — and because `position: sticky` is CSS, it costs no JavaScript
 * and degrades to an ordinary two-column layout wherever it is unsupported.
 *
 * Below `lg` the screenshot always follows the copy: reading the claim before
 * seeing the evidence is the right order, and a pinned device on a phone would
 * eat the viewport.
 */
export function StickyScene({
  id,
  eyebrow,
  title,
  lede,
  points,
  screenshot,
  flip = false,
  tone = 'page',
  children,
}: {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  lede: ReactNode;
  points?: { title: string; detail: string }[];
  screenshot: ScreenshotId;
  flip?: boolean;
  tone?: 'page' | 'sunken' | 'amber' | 'teal';
  children?: ReactNode;
}) {
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <Section id={id} tone={tone} labelledBy={headingId}>
      <Container width="wide">
        <div
          className={`grid gap-12 lg:grid-cols-2 lg:gap-20 ${
            flip ? 'lg:[&>*:first-child]:order-2' : ''
          }`}
        >
          <div className="lg:py-8">
            <Reveal>
              <Eyebrow>{eyebrow}</Eyebrow>
              <h2 id={headingId} className="text-balance text-[2rem] leading-[1.08] text-fg sm:text-[2.75rem]">
                {title}
              </h2>
              <div className="mt-5 text-lg leading-relaxed text-fg-muted">{lede}</div>
            </Reveal>

            {points && points.length > 0 ? (
              <dl className="mt-10 space-y-7">
                {points.map((point, index) => (
                  <Reveal key={point.title} delay={Math.min(index, 4) * 70}>
                    <div className="relative pl-6">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 size-2 rounded-full bg-gradient-to-br from-amber-400 to-coral-500"
                      />
                      <dt className="text-[1.0625rem] font-bold text-fg">{point.title}</dt>
                      <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-fg-muted">
                        {point.detail}
                      </dd>
                    </div>
                  </Reveal>
                ))}
              </dl>
            ) : null}

            {children ? <div className="mt-10">{children}</div> : null}
          </div>

          <div className="flex justify-center lg:block">
            <Reveal
              delay={80}
              className="flex justify-center lg:sticky lg:top-28 lg:justify-end"
            >
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-gradient-to-br from-amber-200/35 to-teal-200/25 blur-3xl"
                />
                <ScreenshotDevice id={screenshot} size="lg" />
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
