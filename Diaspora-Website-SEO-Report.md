# Diaspora Website — SEO Report

## Approach

Metadata is generated, not hand-written per page. `src/content/pages.ts` holds
one `PageMeta` per route — path, title, H1, description, sitemap priority and
change frequency — and `src/lib/seo.ts` turns each into a Next.js `Metadata`
object with canonical, Open Graph and Twitter data. A new route cannot ship
without an entry, and a duplicate title is visible in one file rather than
discovered in a crawl six months later.

The H1 lives in the same record as the `<title>`, so the two cannot drift apart.

## Per-route metadata

Verified by loading every route in a headless browser and reading the rendered
`<head>`.

| Route | Title | Description length |
| --- | --- | --- |
| `/` | Diaspora — Find your people. Find opportunities. Feel at home. | 170 |
| `/features` | Features — everything Diaspora does · Diaspora | 168 |
| `/community` | Community, trust and safety · Diaspora | 147 |
| `/about` | About Diaspora — why it exists · Diaspora | 145 |
| `/community-guidelines` | Community Guidelines · Diaspora | 115 |
| `/download` | Download Diaspora · Diaspora | 95 |
| 404 | Page not found · Diaspora | 51 |

All titles and descriptions are unique, and every description is under 175
characters so none is truncated in a result page.

The homepage title is absolute; every other page uses the `%s · Diaspora`
template, which puts the distinguishing words first — the half a search result
actually shows.

## The consolidation, and how link equity was preserved

The site went from eleven routes to six. Five pages were folded into `/features`
and `/community`:

| Former route | Redirects to | Status |
| --- | --- | --- |
| `/creators` | `/features#creators` | 308 |
| `/organizations` | `/features#organizations` | 308 |
| `/businesses` | `/features#businesses` | 308 |
| `/how-it-works` | `/features#how-it-works` | 308 |
| `/trust-and-safety` | `/community#trust` | 308 |

All five verified live. Two decisions worth recording:

- **308, not 302.** These pages are not coming back, and a permanent redirect is
  what passes ranking signals to the destination.
- **Internal links were repointed, not left to redirect.** Every `href` in
  `content/audiences.ts` and `content/faqs.ts` now targets the real anchor. A
  redirect is a safety net for links we do not control; relying on it for our
  own is sloppy, and it showed up as failed prefetches in the console audit.

The consolidated pages absorbed the removed pages' priority: `/features` and
`/community` are both 0.9 in the sitemap.

## Head elements, every route

| Element | Status |
| --- | --- |
| `<title>` | Unique per route |
| `<meta name="description">` | Unique per route |
| `<link rel="canonical">` | Present on all six public routes; absent on 404 by design |
| `og:type`, `og:site_name`, `og:url`, `og:title`, `og:description`, `og:locale` | Present |
| `og:image` (1200×630, with `alt`) | Present |
| `twitter:card` (`summary_large_image`), title, description, image | Present |
| `<html lang="en-GB">` | Present |
| `theme-color` | `#ffffff` — the site is light |
| `color-scheme` | `light` — the site does not follow the OS scheme |
| `viewport` | `width=device-width, initial-scale=1` |
| `referrer` | `strict-origin-when-cross-origin` |

The 404 carries `robots: { index: false, follow: true }` and deliberately has no
canonical — a canonical on a non-existent URL invites indexing.

## Heading hierarchy

Checked programmatically on every route at three viewports: **exactly one `<h1>`
per page, and no skipped levels anywhere.**

Section headings take an explicit `level` prop rather than each component
choosing its own tag. Two `<h2>`s are `sr-only` (`/community-guidelines` "The
guidelines in full") — the visible structure there is a numbered list, and an
invisible heading is the right way to name it without inventing a visible one.

Every `<section>` carries `aria-labelledby` pointing at its own heading.

## Structured data

Emitted once in the root layout as a single `@graph`:

- **Organization** — name, URL, logo, description.
- **WebSite** — URL, name, description, publisher, `inLanguage`.
- **MobileApplication** — name, category, `operatingSystem: "Android, iOS"`,
  publisher, a zero-price `Offer`. `downloadUrl` appears only once a real store
  listing is configured.

The homepage additionally emits **FAQPage** built from the same six FAQs it
renders, so the markup cannot describe questions the page does not show.

**Deliberately omitted:** `aggregateRating`, `ratingCount`,
`interactionStatistic`, `numberOfEmployees`, `foundingDate`, `address`,
`sameAs`. Every one would have to be fabricated.

## Sitemap and robots

`/sitemap.xml` is generated from `ALL_PAGES`. Six URLs, verified live:

| Priority | Routes |
| --- | --- |
| 1.0 | `/` |
| 0.9 | `/features`, `/community`, `/download` |
| 0.8 | `/about` |
| 0.6 | `/community-guidelines` |

The 404 and the five redirected routes are not in the sitemap.

`/robots.txt` allows everything and points at the sitemap. There is nothing to
disallow: no authenticated area, no admin route, no private path.

## Rendering and crawlability

Every route is statically prerendered at build time — the build output marks all
eleven entries `○ (Static)`. A crawler receives complete HTML with no
client-side data fetching.

Specifically crawlable without JavaScript:

- **FAQ answers.** `<details>`/`<summary>`, so every answer is in the DOM
  whether or not it has been opened.
- **Reveal-on-scroll content.** `.reveal` renders in its final state until
  JavaScript arms the observer.
- **Sticky scenes.** `position: sticky` is layout; the content is ordinary
  server-rendered markup.
- **The marquee.** Real list items; the animation is decoration on top.

## Social sharing

`/opengraph-image` is generated at build time from the brand copy — name,
tagline, one-line explanation, on the ink-to-teal gradient. One card for the
whole site, referenced by every route, with `alt` text.

## Internal linking

Checked programmatically: **every internal `href` resolves to a 200**, every
same-page anchor has a matching element, and no internal link relies on a
redirect.

The consolidation made the link graph denser rather than sparser: the homepage's
six sticky scenes each link onward to the relevant `/features` anchor, and
`/features` links back to `/community` and `/about`. No page is more than two
clicks from any other.

## What is not done

- **No `hreflang`.** The site is English-only.
- **No blog or content marketing surface.**
- **No analytics or Search Console verification tag.** No provider is configured.
- **`NEXT_PUBLIC_SITE_URL` must be set at deploy time.** It defaults to
  `https://diaspora.app`, and canonical URLs, Open Graph URLs, the sitemap and
  robots all derive from it. Deploying on a different domain without setting it
  would publish canonicals pointing at the wrong origin — the single most
  important environment variable on the site.
