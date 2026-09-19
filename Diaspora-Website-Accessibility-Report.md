# Diaspora Website — Accessibility Report

Target: WCAG 2.1 AA. Everything below was checked programmatically across all
seven routes at three viewports, unless marked otherwise.

## Automated checks and results

The audit loads every route at 375×812, 768×1024 and 1440×900, scrolls the full
page so lazy content and scroll-triggered reveals have fired, then measures.

| Check | Result |
| --- | --- |
| Exactly one `<h1>` per page | Pass, 21/21 page-viewport combinations |
| No skipped heading levels | Pass |
| Images with a missing `alt` attribute | 0 |
| Images that failed to load | 0 |
| Links with no accessible name | 0 |
| Buttons with no accessible name | 0 |
| `target="_blank"` without `rel="noopener"` | 0 |
| Same-page anchors with no target element | 0 |
| Exactly one `<main>` landmark | Pass |
| `<html lang>` set correctly | Pass (`en-GB`) |
| Header text contrast against its live backdrop | Pass |
| Text contrast below WCAG AA | 0 |
| Standalone controls under 40px tall | 0 |
| Content escaping the viewport | 0 |
| Content left hidden by the reveal animation | 0 |
| Console errors | 0 |

## Contrast

Measured against the rendered page, not the design file. The neutral ramp is
warm stone rather than the cool grey the mobile app uses; every pairing was
re-measured after that change.

| Pairing | Ratio |
| --- | --- |
| `text-primary` on page | 17.86:1 |
| `text-secondary` on page | 10.79:1 |
| `text-muted` on page | 7.29:1 |
| `text-faint` on page | 5.60:1 |
| `text-faint` on sunken | 5.33:1 |
| `amber-800` (all accent text) on page | 6.29:1 |
| `amber-800` on sunken | 5.97:1 |
| `amber-800` on the amber wash | 5.95:1 |
| `teal-700` on page | 9.49:1 |
| `coral-700` on sunken | 6.24:1 |
| stone-900 on the amber primary button | 7.70:1 |
| white on the stone-900 store button | 17.86:1 |

**Failures found and fixed during this pass:**

1. **Decorative numerals.** The section counters — `01`–`08` on the problem
   questions, the principles and the guideline chips — were `amber-500` at 50–70%
   opacity and `amber-600` solid, measuring 3.05:1. All moved to `amber-800`.
   They are `aria-hidden` and duplicate the list semantics, but they are still
   rendered text a sighted reader looks at, and an accessibility check that
   excuses text because it is decorative is a check that has stopped working.
2. **The arrow glyphs** in the "what it costs" list, same `amber-600`, same fix.

One deliberate exception: the focus ring is `amber-700` at 4.35:1. Non-text UI
components need 3:1, not 4.5:1, and the ring is 2px with a 3px offset — its
contrast against the adjacent content is what matters, and that clears the
requirement comfortably.

## Keyboard

- **Skip link.** First focusable element on every page. Hidden by transform
  until focused, then a stone-900 pill at the top-left, targeting `#main`.
- **Focus indicator.** A 2px solid `amber-700` outline with 3px offset on every
  interactive element, defined once in `globals.css` on
  `:where(a, button, summary, input, select, textarea, [tabindex]):focus-visible`.
- **Focus order** follows the DOM, which follows the reading order. No
  `tabindex` above 0 anywhere.
- **Mobile drawer.** Opening it moves focus to the first link; Escape closes it;
  the trigger carries `aria-expanded` and `aria-controls`; body scroll is locked
  while open and restored to its previous value on close.
- **FAQ accordions** are `<details>`/`<summary>`, so they open with Enter and
  Space and are announced with their expanded state by the browser, with no ARIA
  of ours to get wrong.
- **`/features` jump links** are ordinary in-page anchors in a labelled `<nav>`.

Verified by hand: tabbing from the top of the homepage reaches skip link → logo
→ three nav links → Get the app → both store buttons → Explore the platform →
into the page content, with a visible ring at every stop and nothing trapped.

## Screen reader semantics

- **Landmarks.** One `<header>`, one `<main>`, one `<footer>` per page.
  `<nav aria-label="Main">`, `<nav aria-label="Footer">`, and on `/features`
  `<nav aria-label="On this page">`.
- **Sections** carry `aria-labelledby` pointing at their own visible heading.
- **Current page** is `aria-current="page"` in both the desktop bar and drawer.
- **Numbered steps** render a visually-hidden "Step 3: " before the heading, so
  the decorative numeral circle can stay `aria-hidden`.
- **Lists are lists.** Feature grids, bento tiles, audience cards, principles,
  guidelines and steps are all `<ul>`/`<ol>`, so counts are announced.
- **The marquee** duplicates its content to close the loop seamlessly; the second
  copy is `aria-hidden`, so it is announced once.
- **External links** append a visually-hidden "(opens in a new tab)".
- **Unpublished store buttons** are not links and not disabled controls — they
  are plain elements, so nothing announces a destination that does not exist.

## Information is never image-only

Every screenshot is accompanied by text that states what it shows: sticky scenes
carry a headline, a lede and a bulleted point list beside the screen; the
captioned screenshots name the screen. Alt text describes what a screen *does*,
not what it looks like. In the hero, the two rear devices are `aria-hidden` with
`alt=""` — narrating three overlapping, partly obscured images would be noise.

## Motion

This redesign added five moving things. Each was built to stop.

| Effect | Under `prefers-reduced-motion: reduce` |
| --- | --- |
| Aurora gradient drift (34s loop) | Animation collapsed to 0.001ms — blobs render static |
| Hero device parallax | The scroll listener is **never attached**; the hook checks the media query first and returns 0 for the session |
| Marquee ticker | Animation collapsed; the row renders static |
| Reveal-on-scroll (rise + blur) | `.reveal` resolves to its final state **in CSS**, not by waiting for an observer |
| Card hover lift and spotlight | Transitions collapsed; the spotlight never runs on touch anyway |

The reveal is the important one: the failure mode of a scroll-reveal is content
stranded invisible when the animation is disabled, which makes reduced-motion
support worse than none. `.reveal` is visible by default and only hidden once
JavaScript arms the observer, so a visitor with scripting disabled sees the
whole page.

The sticky scenes use `position: sticky`, which is layout rather than animation —
it is unaffected by the motion preference and degrades to an ordinary two-column
layout wherever it is unsupported.

## Touch targets

WCAG 2.2 asks for 24×24; the site targets 44px for standalone controls. The
`/features` jump links were found at 33px and lifted to 40px. Inline text links
inside running copy are exempt and are not padded — inflating them would break
the line rhythm for no benefit. The "read more" arrow links carry padding
cancelled by negative margin, so they clear the target size without moving.

## Colour scheme

**The site has one appearance: light.** It does not follow the OS colour scheme,
and `color-scheme: light` stops the browser auto-darkening scrollbars. Verified:
all routes render byte-identical computed colours with `prefers-color-scheme`
emulated as light and as dark.

No information is carried by colour alone. The clearest case is the guideline
examples, where the coral ✕ is paired with the sentence describing what crossing
the line looks like — the glyph adds emphasis, never meaning.

## Known limitations

- **No automated axe-core run.** The checks above are hand-written and cover what
  this site contains — no forms, no modals beyond the nav drawer, no tab panels,
  no live regions, no custom widgets. Worth adding to CI if the site gains any.
- **No screen-reader testing on a real device.** Semantics were verified by
  reading the accessibility tree, not by listening to NVDA or VoiceOver.
- **Motion preference is not user-overridable on the site.** It follows the OS
  setting only.
