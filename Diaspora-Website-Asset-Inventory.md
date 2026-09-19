# Diaspora Website — Asset Inventory

Every image the site ships, where it came from, and what it is used for.

## Summary

| Class | Count | Source bytes |
| --- | --- | --- |
| App screenshots | 18 | 3.9 MB |
| Brand marks | 1 | 107 KB |
| Favicon | 1 | 56 KB |
| Generated at build | 2 (the social card, the grain film) | — |
| Stock photography | **0** | — |
| Illustrations | **0** | — |

Nothing here is stock imagery, and no illustration stands in for the product.
Every visual is either the real application or the brand mark.

## App screenshots

**How they were produced.** The Diaspora app was run on its Expo web target with
the development data set, signed in through the app's own OTP flow, and captured
in headless Chrome at a 414×896 viewport with `deviceScaleFactor: 2` — so each
file is 828×1792 and stays sharp on a retina display. The capture script is
reproducible: it navigates a fixed route list, waits for fonts, images and the
mock adapter's delay, dismisses the first-visit product tour, and scrolls to a
per-screen offset before shooting.

**These are captures, not mockups.** Nothing was redrawn, recomposed or
retouched.

**Three capture decisions worth recording:**

1. *Location.* Geolocation was declined so the app used its manual fallback
   (Peckham, London). Granting it resolved to a locality with no listings, and
   capturing empty screens would misrepresent the product.
2. *Scroll offsets.* Several screens open on a search block; each capture has an
   offset chosen so the frame contains the listings or figures.
3. *Expo's LogBox.* The development error overlay renders into `#error-toast`,
   outside the app root, and was hidden. Nothing inside `#root` was altered.

**The data in them is fixtures** — development data, not real members. No figure
visible in a screenshot is quoted as a platform statistic anywhere on this site.

## Placement

Verified rather than assumed: a script crawls every route, reads the rendered
`<img>` sources and maps them back to the files. Current result —
**15 of 18 placed**.

| File | App route | Used on |
| --- | --- | --- |
| `discover.png` | `/(tabs)/discover` | Home hero, Features `#place`, Download hero |
| `community-life.png` | `/community-life` | Home hero (behind), home Community Life scene, Features `#community` |
| `guides.png` | `/(tabs)/knowledge/guides` | Home hero (behind), home Knowledge scene, Features `#knowledge`, Download hero |
| `creator-studio.png` | `/creator` | Home Creators scene, Features `#grow` and the creators section |
| `wallet.png` | `/wallet` | Home Wallet scene, Download hero |
| `grow.png` | `/monetization` | Home Grow scene, Features businesses section |
| `analytics.png` | `/analytics` | Home Analytics scene, Features businesses section |
| `trust-center.png` | `/profile/trust-center` | Home trust section, Features `#trust`, Community trust section |
| `housing.png` | `/(tabs)/discover?tab=Housing` | Features `#settle`, Features how-it-works |
| `jobs.png` | `/(tabs)/discover?tab=Jobs` | Features `#work` |
| `marketplace.png` | `/(tabs)/discover?tab=Marketplace` | Features `#trade` |
| `messaging.png` | `/(tabs)/messages` | Features `#connect`, Features how-it-works |
| `maps.png` | `/map` | Features `#place` |
| `events.png` | `/community-life/events` | Features organisations section |
| `organizations.png` | `/community-life/events?tab=directory` | Features organisations section |
| `home.png` | `/(tabs)` | Captured; not placed |
| `profile.png` | `/(tabs)/profile` | Captured; not placed |
| `search.png` | `/(tabs)/search` | Captured; not placed |

The three unplaced files are kept rather than deleted. They cost nothing at
runtime — `next/image` only serves what a page references — and they are the
screens most likely to be wanted next.

## How screenshots are presented

The site went through two structural changes here.

**The galleries are gone.** Seven "In the app" sections — a twelve-screen
swipeable showcase on the homepage and one gallery each on six other pages —
were removed at the client's request. The `ScreenshotGallery` component, the
`rail` CSS utility and `DOWNLOAD.gallery` went with them.

**What replaced them is stronger.** Screens now appear one at a time in
`StickyScene`: the device pins in place while the copy scrolls past it, so the
reader's eye stays on the product while the argument moves. A screenshot beside
the sentence it evidences does work that a row of unreadable thumbnails does
not.

The phone frame is drawn in CSS — a stone gradient bezel with an inner highlight
down the left edge — rather than shipped as a PNG overlay. No bytes, sharp at
any size, and it reads as a moulded object on a light page rather than a black
rectangle.

## Brand assets

| File | Source | Used for |
| --- | --- | --- |
| `public/brand/logo-mark.png` | `assets/diaspora-logo.png` in the app repository | Header, footer, structured data |
| `src/app/icon.png` | `assets/icon.png`, downscaled to 256px | Browser tab icon |

**The logo needed repair.** `diaspora-logo.png` in the app repository is a
24-bit PNG with a *painted-on* transparency checkerboard — the grey-and-white
squares are pixels in the file, not an alpha channel. On the site's header it
would show as a grey rectangle. The background was keyed out by alpha
(low-saturation, high-luminance pixels), cropped to its opaque bounding box, and
downscaled to 320px — 4× the 34px it renders at, and 810 KB down to 107 KB.

**Worth fixing upstream:** re-export it with a real alpha channel. Any other
surface that composites it will hit the same problem.

## Generated assets

**`/opengraph-image`** — the 1200×630 social card, generated at build time by
`src/app/opengraph-image.tsx`. Generating rather than shipping it means it
cannot drift from the brand copy.

**The grain film** — an SVG `feTurbulence` pattern inlined as a data URI in
`globals.css`, fixed over the whole page at 3.5% opacity. It does two jobs: it
stops the wide soft gradients from banding on 8-bit displays, and it gives large
flat areas of white a texture that reads as printed rather than blank. One
decode, no request, and it satisfies the site's `img-src 'self' data:` policy.

## Assets considered and rejected

| Asset | Why not |
| --- | --- |
| `assets/globe-hero.png` (app repo) | A world map with ~30 pins across six continents. Using it would make an implicit coverage claim the platform cannot support. Not shipped. |
| Stock photography of people | Ruled out, and it would be the one dishonest thing on a site whose argument is that the product is real. |
| A rendered device-frame PNG | The frame is CSS instead: no bytes, sharp at any size. |

## Delivery

Screenshots are served through `next/image` as AVIF and WebP, at only the widths
the site renders. `next.config.ts` caps `imageSizes` at 636px because the widest
a device frame ever renders is 324 CSS pixels.

Only the hero screenshot and the logo carry `priority`. Measured on the
homepage: 145 KB transferred on first paint, 237 KB after scrolling the entire
page. `/about` and `/community-guidelines` transfer nothing extra after first
paint at all.

First paint grew from 91 KB to 145 KB in the redesign — that is the display
typeface plus the larger hero composition, and it buys the design.

## Alt text

Every screenshot's alt text lives in `content/screenshots.ts` next to the file it
describes, and describes what the screen *does* rather than what it looks like.
Decorative images — the logo mark next to the wordmark, the rear devices in the
hero stack — carry `alt=""` and sit inside `aria-hidden` wrappers, because the
adjacent text already names them.

## Reproducing the screenshots

1. In the app repository: `npx expo start --web --port 8081`. Development mode
   enables the mock adapters, so no backend is required.
2. Run the capture script (kept in the session scratchpad) against
   `http://localhost:8081`, writing to `public/screenshots/`.
3. Sign-in is automatic: any phone number, any six-digit code except `000000`.

If the app's design changes, re-running the script replaces every file at once.
