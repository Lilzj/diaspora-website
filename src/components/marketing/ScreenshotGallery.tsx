import { screenshot, type ScreenshotId } from '@/content/screenshots';
import { ScreenshotDevice } from './ScreenshotDevice';

/*
 * This file used to also export `ScreenshotGallery`, a swipeable horizontal rail
 * used for the "In the app" sections on the homepage and on six other pages.
 * Every one of those sections was removed at the client's request, so the rail
 * went with them rather than sitting here unused. Screens are still shown
 * throughout the site — one at a time, beside the copy that explains them, via
 * `FeatureSection` and `ScreenshotDevice`.
 */

/**
 * The hero composition: one screen in front, two behind and turned slightly.
 *
 * Only the front screen is announced. The two behind are decorative — they are
 * partly obscured, and describing three overlapping images would be noise
 * rather than information.
 */
export function ScreenshotStack({
  primary,
  behind,
  className = '',
}: {
  primary: ScreenshotId;
  behind: [ScreenshotId, ScreenshotId];
  className?: string;
}) {
  const front = screenshot(primary);

  return (
    <div
      className={`relative flex items-end justify-center ${className}`}
      // The two rear screens carry no information the copy does not; the group
      // is labelled once, by the front screen's own alt text.
      role="group"
      aria-label={front.alt}
    >
      <div
        aria-hidden="true"
        className="hidden -mr-16 translate-y-6 -rotate-6 opacity-70 blur-[0.4px] sm:block"
      >
        <ScreenshotDevice id={behind[0]} size="md" alt="" />
      </div>

      <div className="relative z-10">
        <ScreenshotDevice id={primary} size="xl" priority />
      </div>

      <div
        aria-hidden="true"
        className="hidden -ml-16 translate-y-6 rotate-6 opacity-70 blur-[0.4px] sm:block"
      >
        <ScreenshotDevice id={behind[1]} size="md" alt="" />
      </div>
    </div>
  );
}
