import Image from 'next/image';
import { screenshot, type ScreenshotId } from '@/content/screenshots';

const SIZES = {
  sm: { frame: 'w-[168px] rounded-[1.9rem] p-[5px]', screen: 'rounded-[1.6rem]', px: 168 },
  md: { frame: 'w-[236px] rounded-[2.4rem] p-1.5', screen: 'rounded-[2rem]', px: 236 },
  lg: { frame: 'w-[280px] rounded-[2.7rem] p-2', screen: 'rounded-[2.2rem]', px: 280 },
  xl: { frame: 'w-[324px] rounded-[3rem] p-2', screen: 'rounded-[2.45rem]', px: 324 },
} as const;

/**
 * One app screenshot in a phone frame.
 *
 * The frame is drawn in CSS rather than shipped as a PNG overlay, so it costs
 * nothing and stays sharp at any size. The bezel is a subtle gradient with an
 * inner highlight down the left edge, which is what makes it read as a moulded
 * object on a light page rather than a black rectangle.
 *
 * `priority` should be set on the hero image only. Every other screenshot loads
 * lazily.
 */
export function ScreenshotDevice({
  id,
  size = 'lg',
  priority = false,
  className = '',
  /** Overrides the registry alt text where the surrounding copy already says it. */
  alt,
  /** Slight 3D tilt, for devices sitting behind the focal one. */
  tilt = false,
}: {
  id: ScreenshotId;
  size?: keyof typeof SIZES;
  priority?: boolean;
  className?: string;
  alt?: string;
  tilt?: boolean;
}) {
  const shot = screenshot(id);
  const dims = SIZES[size];

  return (
    <div
      className={`relative ${dims.frame} shrink-0 bg-gradient-to-b from-stone-700 via-stone-900 to-stone-800 shadow-[var(--shadow-device)] ${
        tilt ? 'opacity-90' : ''
      } ${className}`}
    >
      {/* Bezel highlight. Decorative. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-r from-white/20 via-transparent to-white/10"
      />
      {/* The speaker slot. */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[7px] z-10 h-[5px] w-14 -translate-x-1/2 rounded-full bg-black/40"
      />
      <Image
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt={alt ?? shot.alt}
        priority={priority}
        loading={priority ? undefined : 'lazy'}
        sizes={`${dims.px}px`}
        className={`relative block h-auto w-full ${dims.screen} bg-stone-100`}
      />
    </div>
  );
}

/**
 * A screenshot with its caption. The caption is what makes a row of screens
 * navigable for somebody who cannot see the images.
 */
export function CaptionedScreenshot({
  id,
  size = 'md',
  caption,
  className = '',
}: {
  id: ScreenshotId;
  size?: keyof typeof SIZES;
  caption?: string;
  className?: string;
}) {
  const shot = screenshot(id);

  return (
    <figure className={`flex flex-col items-center gap-4 ${className}`}>
      <ScreenshotDevice id={id} size={size} />
      <figcaption className="max-w-[18rem] text-center">
        <span className="block text-sm font-bold text-fg">{shot.label}</span>
        {caption ? (
          <span className="mt-1 block text-sm leading-snug text-fg-faint">{caption}</span>
        ) : null}
      </figcaption>
    </figure>
  );
}
