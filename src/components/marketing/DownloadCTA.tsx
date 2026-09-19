import { AppStoreButtons } from './AppStoreButtons';
import { ButtonLink } from '@/components/ui/Button';
import { Aurora, Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';

/**
 * The recurring call to action.
 *
 * The large variant is the closing band of a page: an amber-washed panel with a
 * gradient hairline and an aurora behind it, so it reads as the loudest thing on
 * the page without being the darkest. The same component carries every CTA on
 * the site, so a page cannot invent its own download button.
 */
export function DownloadCTA({
  headline,
  body,
  context,
  size = 'default',
  secondary,
}: {
  headline: string;
  body?: string;
  /** Where this CTA sits, for the conversion event. */
  context: string;
  size?: 'default' | 'large';
  secondary?: { label: string; href: string };
}) {
  return (
    <section className={`relative bg-page ${size === 'large' ? 'py-20 sm:py-28' : 'py-14 sm:py-20'}`}>
      <Container>
        <Reveal className="gradient-edge relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-amber-50 via-stone-50 to-page px-6 py-16 text-center sm:rounded-[2.5rem] sm:px-12 sm:py-20">
          <Aurora variant="soft" />

          <div className="relative mx-auto max-w-3xl">
            <h2
              className={`text-balance text-fg ${
                size === 'large'
                  ? 'text-[2rem] leading-[1.06] sm:text-5xl lg:text-display'
                  : 'text-[1.75rem] leading-[1.1] sm:text-4xl'
              }`}
            >
              {headline}
            </h2>

            {body ? (
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
                {body}
              </p>
            ) : null}

            <div className="mt-10 flex flex-col items-center gap-5">
              <AppStoreButtons context={context} className="items-stretch justify-center" />

              {secondary ? (
                <ButtonLink
                  href={secondary.href}
                  variant="ghost"
                  event="feature_cta_click"
                  eventPayload={{ context, target: secondary.href }}
                >
                  {secondary.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/**
 * A slimmer inline CTA, used between sections where a full band would interrupt
 * the rhythm.
 */
export function CTASection({
  headline,
  body,
  primary,
  secondary,
  context,
}: {
  headline: string;
  body?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  context: string;
}) {
  return (
    <section className="bg-page py-14 sm:py-16">
      <Container>
        <Reveal className="flex flex-col items-start gap-6 rounded-[1.75rem] border border-hairline bg-sunken p-8 shadow-[var(--shadow-card)] sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-balance text-2xl text-fg sm:text-3xl">{headline}</h2>
            {body ? (
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-fg-muted">{body}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <ButtonLink
              href={primary.href}
              variant="primary"
              event="download_cta_click"
              eventPayload={{ context }}
            >
              {primary.label}
            </ButtonLink>
            {secondary ? (
              <ButtonLink
                href={secondary.href}
                variant="ghost"
                event="feature_cta_click"
                eventPayload={{ context, target: secondary.href }}
              >
                {secondary.label}
              </ButtonLink>
            ) : null}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
