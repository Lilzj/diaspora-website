/**
 * A slow horizontal ticker of everything the platform covers.
 *
 * The content is duplicated once and the track translates by exactly -50%, which
 * is what makes the loop seamless. The duplicate is `aria-hidden`, and the whole
 * strip is a single list to a screen reader rather than the same words twice.
 *
 * It stops entirely under `prefers-reduced-motion` — the global rule in
 * globals.css collapses the animation, leaving a static row.
 */
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
      // Only the first copy is announced; the second exists to close the loop.
      aria-label={hidden ? undefined : 'What Diaspora covers'}
    >
      {items.map((item) => (
        <li key={item} className="flex items-center whitespace-nowrap">
          <span className="px-6 text-lg font-semibold text-fg-secondary sm:px-8 sm:text-xl">
            {item}
          </span>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500/60" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="relative overflow-hidden border-y border-hairline bg-sunken py-6">
      {/* Fades at both edges, so items enter and leave rather than being cut. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-sunken to-transparent sm:w-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-sunken to-transparent sm:w-40"
      />
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
