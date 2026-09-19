# Diaspora Website — Responsive Test Report

## Method

Every route was loaded in headless Chrome at three viewports, scrolled from top
to bottom so lazy images and scroll-triggered reveals fired, then measured for
content escaping the viewport, layout integrity, heading structure and
touch-target size. 21 page-viewport combinations.

| Label | Size | Represents |
| --- | --- | --- |
| Mobile | 375 × 812 | iPhone-class phone, the narrowest realistic width |
| Tablet | 768 × 1024 | iPad portrait |
| Desktop | 1440 × 900 | Laptop |

The hero headline was additionally measured at eight widths (see below), and
414 × 896 and 1920 × 1080 were rendered and reviewed by eye.

The site renders light for every visitor regardless of OS colour scheme, so
there is one appearance to test rather than two — verified rather than assumed.

## Results

| Check | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| Content escaping the viewport | none | none | none |
| Console errors | none | none | none |
| Broken or missing images | none | none | none |
| Standalone controls under 40px | none | none | none |
| Content hidden after scroll | none | none | none |

### A note on how overflow is measured

The earlier version of this audit checked `scrollWidth - clientWidth` on the
document. That check was **worthless**: the site sets `overflow-x: hidden` on
`body`, so `scrollWidth` can never exceed `clientWidth` and the measurement
always read zero.

It now scans for elements whose bounding box escapes the viewport, skipping
anything inside an ancestor that clips horizontally — a marquee track, a snap
rail, the bleeding hero composition — because those are deliberate. That change
turned a check that could never fail into one that can, which is the only kind
worth running.

## The hero headline

"Find your people. / Find opportunities. / Feel at home." is a three-line
headline, and a fourth wrapped line destroys it. Two separate bugs were breaking
it, and both were found by measuring rather than looking:

1. **`text-balance` was fighting the explicit line breaks.** The base rule in
   `globals.css` sets `text-wrap: balance` on every `h1`. Balancing tries to
   even out the three `<br>`-separated segments and split "Find your people."
   across two lines — turning three lines into five. Overridden with `text-wrap`
   on the hero heading only.
2. **The device stack was taking the headline's column.** The three-device
   composition is ~548px of min-content, which at `lg` left the text column at
   380px and forced a second break.

The fix was measured, not guessed. A script reports the rendered line count,
font size and column width at each width; the type scale and the device count
were tuned until every width above the mobile breakpoint returned three lines:

| Width | Lines | Font | Text column |
| --- | --- | --- | --- |
| 375 | 3 | 38px | 335px |
| 414 | 3 | 38px | 374px |
| 768 | 3 | 56px | 704px |
| 1024 | 3 | 52px | 492px |
| 1280 | 3 | 60px | 516px |
| 1440 | 3 | 60px | 644px |
| 1600 | 3 | 60px | 644px |
| 1920 | 3 | 60px | 644px |

The type scale therefore *drops* at `lg` — from 56px to 52px — because that is
where the device stack claims its column. The third device appears only at `xl`,
where there is room for it, and the hero container widens to 88rem at `xl` for
the same reason.

## Mobile-first decisions

The mobile layout is not the desktop layout compressed:

**The hero.** Three phones on desktop, two at `lg`, one on a phone. The rear
devices are `aria-hidden` and carry no information the copy does not, so they
are removed rather than shrunk.

**Sticky scenes.** On desktop the device pins while the copy scrolls past it. On
a phone the screenshot simply follows the copy — reading the claim before seeing
the evidence is the right order, and a pinned device would eat the viewport.

**The bento grid.** Nine tiles, the first spanning two columns on `sm` and above
and splitting into a two-column internal layout so the extra width carries
content rather than whitespace. A single column on a phone.

**Navigation.** The floating pill becomes a Menu button and a drawer below `md`.
The drawer is not the bar restyled: each item gains a one-line description, and
it includes a destination the desktop bar omits.

**`/features` jump links.** Desktop only. On a phone the page is a scroll, and a
second sticky bar would cost more viewport than it saves.

**Store buttons.** Full-width stacked blocks on a phone, an inline row from `sm`
up. The download decision is the point of the site, and on a phone it deserves
the full column.

## Breakpoints

| Prefix | Width | Used for |
| --- | --- | --- |
| `sm` | 640px | Two-column grids, inline store buttons, the second hero device, larger type |
| `md` | 768px | Desktop navigation |
| `lg` | 1024px | Sticky scenes, jump links, three- and four-column grids |
| `xl` | 1280px | The third hero device, the widened hero container |

Content caps at `max-w-7xl` (wide), `max-w-6xl` (default) or `max-w-[46rem]`
(prose). The hero is the one exception, widening to `88rem` at `xl`.

## Type and spacing

Headline sizes step at `sm` and again at `lg`. Body copy stays the same size at
every viewport — 17px is right on a phone and right on a laptop, and scaling it
down for mobile is a habit worth losing. `text-wrap: balance` on headings and
`text-wrap: pretty` on paragraphs, except the hero, which sets its own breaks.

## Touch

- Standalone controls are at least 40px tall everywhere, most 44–48px.
- Card grids use a 16px gap, so adjacent tap targets are not adjacent.
- The mobile drawer's links are full-width rows with 16px vertical padding.
- `overflow-x: hidden` on `body` guarantees a stray element can never make the
  page itself pan sideways.

## Specific stress cases checked

| Case | Result |
| --- | --- |
| Hero device stack at 1024 | Two devices, no clipping, headline holds three lines |
| Hero device stack at 1440 | Three devices, bleed contained, headline holds |
| The 9-tile bento at 768 | Two columns, the spanning tile takes the full row |
| `/features` — nine categories plus five audience sections at 375 | Single column throughout, no overflow |
| Sticky scenes at 1024 | Device pins correctly, releases at the section boundary |
| Marquee at 375 | Scrolls within its clipped track; page does not move sideways |
| Guideline contents chips at 375 | Wrap onto five rows, no overflow |
| `100dvh` on mobile | Used rather than `100vh`, so the 404 is not cut by browser chrome |
| Aurora blobs at every width | Clipped by their `overflow-hidden` parents, never escape |

## Browsers

| Browser | Status |
| --- | --- |
| Chrome / Chromium | Tested directly, all viewports, OS colour scheme emulated both ways |
| Edge | Same engine; no Chromium-only feature is used |
| Safari | Not tested directly. Nothing used is unsupported on Safari 15.4+: `dvh`, `:focus-visible`, `position: sticky`, `scroll-snap`, `text-wrap` (degrades harmlessly), `backdrop-filter`, CSS custom properties, `mask-composite` (prefixed) |
| Firefox | Not tested directly. Same assessment |

**This is a limitation, not a clean bill of health.** The areas to check on a
real device before launch: the frosted floating header, `backdrop-filter`
performance while the aurora animates, `mask-composite` on the gradient hairline,
and `100dvh` during the iOS Safari address-bar transition.

## Fixed during this pass

1. **The hero headline breaking to five lines** at 375 and 1024 — two causes,
   both described above.
2. **The third hero device clipping mid-frame** at `lg`. Now `xl` only.
3. **The wide bento tile leaving half its area empty.** It now splits into two
   internal columns at `sm`.
4. **`/features` jump links at 33px** — lifted to 40px.
5. **The jump-link pill touching the header pill** — nudged from `top-20` to
   `top-24`.
