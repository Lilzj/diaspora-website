import type { ReactNode } from 'react';
import type { ScreenshotId } from '@/content/screenshots';
import { ScreenshotDevice } from './ScreenshotDevice';
import { Reveal } from '@/components/ui/Reveal';
import { Container, Section } from '@/components/ui/Container';

/**
 * A capability told as a scene: copy on one side, the real screen on the other.
 *
 * `flip` alternates the side the screenshot sits on, which is what stops a page
 * of these reading as a spreadsheet. On a phone the screenshot always follows
 * the copy, because reading the claim before seeing the evidence is the right
 * order and a 320px-wide screenshot explains nothing on its own.
 */
export function FeatureSection({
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
  title: string;
  lede: ReactNode;
  points?: { title: string; detail: string }[];
  screenshot: ScreenshotId;
  flip?: boolean;
  tone?: 'page' | 'sunken';
  children?: ReactNode;
}) {
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <Section id={id} tone={tone} labelledBy={headingId}>
      <Container>
        <div
          className={`grid items-center gap-12 lg:grid-cols-2 lg:gap-16 ${
            flip ? 'lg:[&>*:first-child]:order-2' : ''
          }`}
        >
          <Reveal>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-amber-800">
              {eyebrow}
            </p>
            <h2
              id={headingId}
              className="text-balance text-3xl font-bold text-fg sm:text-4xl"
            >
              {title}
            </h2>

            <div className="mt-5 text-lg leading-relaxed text-fg-muted">{lede}</div>

            {points && points.length > 0 ? (
              <dl className="mt-8 space-y-5">
                {points.map((point) => (
                  <div key={point.title} className="border-l-2 border-amber-500/40 pl-4">
                    <dt className="text-[0.9375rem] font-bold text-fg">{point.title}</dt>
                    <dd className="mt-1 text-[0.9375rem] leading-relaxed text-fg-muted">
                      {point.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {children ? <div className="mt-8">{children}</div> : null}
          </Reveal>

          <Reveal delay={80} className="flex justify-center lg:justify-end">
            <ScreenshotDevice id={screenshot} size="lg" />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
