'use client';

import { useEffect, useRef, useState } from 'react';
import { BRAND } from '@/content/brand';
import { AppStoreButtons } from './AppStoreButtons';
import { ButtonLink } from '@/components/ui/Button';
import { Aurora } from '@/components/ui/Container';
import { ScreenshotDevice } from './ScreenshotDevice';

/**
 * The homepage hero.
 *
 * Light, with an aurora wash behind it and three devices arranged in depth. The
 * two rear devices drift at different rates as the page scrolls, which gives the
 * composition parallax without moving anything the reader is trying to read.
 *
 * On a phone only the front device renders — a 375px column has no room for
 * three, and the two behind carry no information the copy does not.
 */
export function Hero() {
  const offset = useParallax();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-stone-50 via-page to-page pt-32 pb-20 sm:pt-40 sm:pb-28 lg:pt-44">
      <Aurora variant="hero" />

      {/* Wider than the site's `max-w-7xl` at xl. The headline and the device
          stack are both wide, and 1216px of content is not enough to give the
          headline the room its three-line structure needs. */}
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:gap-8 xl:max-w-[88rem]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page/60 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-fg-muted backdrop-blur-sm">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-teal-500" />
            For people living away from home
          </p>

          {/*
            `text-wrap` overrides the `balance` set on every h1 in globals.css.
            Balancing fights the explicit line breaks below: it tries to even out
            the three segments and ends up splitting "Find your people." across
            two lines, turning a deliberate three-line headline into five.
          */}
          {/*
            Every size here was measured, not guessed: at each breakpoint this is
            the largest the headline can be while "Find opportunities." still
            holds one line. It drops at `lg` rather than growing, because that is
            where the device stack claims its column and the text column narrows.
          */}
          <h1 className="mt-7 text-wrap text-[2.375rem] leading-[1.02] text-fg sm:text-[3.5rem] lg:text-[3.25rem] xl:text-[3.75rem]">
            Find your people.
            <br />
            Find opportunities.
            <br />
            <span className="text-gradient">Feel at home.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-fg-muted sm:text-xl">
            {BRAND.shortDescription}
          </p>

          <div className="mt-10 flex flex-col gap-5">
            <AppStoreButtons context="hero" />
            <div className="flex flex-wrap items-center gap-4">
              <ButtonLink
                href="/features"
                variant="ghost"
                event="feature_cta_click"
                eventPayload={{ context: 'hero', target: '/features' }}
              >
                Explore the platform
              </ButtonLink>
            </div>
          </div>

          <p className="mt-8 text-sm text-fg-faint">
            Free to download. Free to use. Android and iPhone.
          </p>
        </div>

        {/* The three devices are wider than the column they sit in. Rather than
            let one of them cut off at the viewport edge, the whole stack scales
            down to fit and only reaches full size at `xl`, where there is room.
            Centred rather than right-aligned, so it stays balanced at every
            width. */}
        <div className="relative flex items-end justify-center">
          {/* A soft halo behind the devices, so they sit on light rather than
              float on nothing. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 mx-auto size-[28rem] self-center rounded-full bg-gradient-to-br from-amber-200/40 to-teal-200/30 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="hidden -mr-14 sm:block xl:-mr-16"
            style={{ transform: `translate3d(0, ${offset * 0.18}px, 0) rotate(-7deg)` }}
          >
            <ScreenshotDevice id="community-life" size="sm" alt="" tilt className="xl:hidden" />
            <ScreenshotDevice id="community-life" size="md" alt="" tilt className="hidden xl:block" />
          </div>

          <div
            className="relative z-10"
            style={{ transform: `translate3d(0, ${offset * -0.06}px, 0)` }}
          >
            <ScreenshotDevice id="discover" size="xl" priority />
          </div>

          {/* The third device only appears at `xl`. Below that its width comes
              straight out of the headline's column, and a two-device stack with
              a headline that holds its shape beats three devices with a headline
              that breaks. */}
          <div
            aria-hidden="true"
            className="hidden -ml-16 xl:block"
            style={{ transform: `translate3d(0, ${offset * 0.24}px, 0) rotate(7deg)` }}
          >
            <ScreenshotDevice id="guides" size="md" alt="" tilt />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Scroll offset for the hero parallax, clamped to the height of the hero itself
 * so the devices stop moving once it is off screen.
 *
 * Returns 0 for the whole session under `prefers-reduced-motion`, and updates
 * inside a rAF so a fast scroll cannot queue a frame per event.
 */
function useParallax() {
  const [offset, setOffset] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onScroll = () => {
      if (frame.current) return;
      frame.current = window.requestAnimationFrame(() => {
        frame.current = 0;
        setOffset(Math.min(window.scrollY, 900));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame.current) window.cancelAnimationFrame(frame.current);
    };
  }, []);

  return offset;
}
