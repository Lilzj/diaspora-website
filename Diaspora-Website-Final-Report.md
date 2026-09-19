# Diaspora Website — Final Report

The public front door for the Diaspora platform.

## What was delivered

A production-grade Next.js marketing website: six public routes plus a branded
404, three navigation items, no authentication, and one conversion goal —
download the app. Eighteen screenshots of the real Diaspora application,
captured for this site. All marketing copy held in a content layer rather than
in components.

| | |
| --- | --- |
| Framework | Next.js 15.5 (App Router), React 19, TypeScript 5.9, Tailwind CSS 4 |
| Routes | 6 public + 404 + 5 permanent redirects + sitemap, robots, social card |
| Rendering | Every route statically prerendered at build time |
| First-load JS | 102 KB shared, 109–118 KB per route |
| Homepage transfer | 145 KB on first paint, 237 KB after scrolling the whole page |
| Screenshots | 18, captured from the running app; 15 placed |
| Stock photography | None |
| Fabricated statistics | None |

## The argument the site makes

1. **The problem, in their voice.** Eight questions somebody actually asks
   themselves — "Where am I going to live?", "Who can I actually trust?"
2. **Why the answers are hard to find.** Eight scattered places: a WhatsApp
   group with 400 people and no search, a Facebook group where the good post is
   from 2021.
3. **The turn.** "Diaspora brings it together."
4. **What you can do.** Nine areas of life as a bento grid, each stated as the
   need rather than the module.
5. **The product, six scenes deep.** Community Life, guides, creators, wallet,
   Grow, analytics — each with the real screen pinned beside the argument.
6. **Trust, stated honestly.** "We cannot make strangers safe. We can make them
   less unknown."
7. **Recognition.** Eight "I'm…" cards.
8. **Belief, how to start, what people ask, download.**

## Design

The site was rebuilt once, after the first version was judged to look like a
learner's project. What changed and why:

**Light everywhere, depth without darkness.** There is no dark band anywhere.
Sections separate by *tint* — white, warm stone, an amber wash, a teal wash —
plus hairlines, warm-tinted shadows and slow aurora gradients. Every tint is
within a few percent of white, so contrast barely moves between bands and text
can be checked once rather than per section.

**A warm neutral ramp.** The brand hues come from the app's design tokens; the
neutrals do not. The app uses cool blue-greys. A site that is entirely light
needs warm stone instead — a large expanse of cool grey reads as cheap where the
same expanse of warm stone reads as considered. Amber sits inside a warm ramp
naturally; teal supplies the cool counterpoint.

**A display typeface.** Bricolage Grotesque for `h1`–`h3`, Inter for everything
else. Bricolage carries an optical-size axis, so a 60px headline is drawn with
the tight apertures a headline wants rather than a body face scaled up — which
is most of what separates a designed page from a templated one.

**Effects that do work, not effects for their own sake:**

| Effect | What it is for |
| --- | --- |
| Sticky-scroll scenes | The device pins while the copy scrolls past. The reader's eye stays on the product while the argument moves. Pure CSS. |
| Aurora gradients | Three soft brand-hue washes drifting on a 34-second loop. On a white ground, this is what stops a page reading as a blank document. |
| Grain film | SVG turbulence at 3.5% over everything. Kills gradient banding, and gives flat white a texture that reads as printed. |
| Spotlight cards | An amber glow following the cursor. Never on touch — there is no cursor to follow. |
| Reveal with blur | A 14px rise with a hair of defocus. The blur is what separates it from the fade-up every template ships. |
| Marquee | Twelve capability nouns, slowly scrolling. States the breadth in two seconds. |
| Scroll progress | A hairline in the floating header. On pages this long it is genuinely useful. |
| Hero parallax | Three devices drifting at different rates. Never attached under reduced motion. |

**A floating header.** A pill that detaches from the top edge, narrows and
frosts on scroll, rather than a full-width bar welded to the viewport.

## Consolidation

Eleven routes became six, and six nav items became three.

| Former route | Now |
| --- | --- |
| `/how-it-works` | `/features#how-it-works` |
| `/creators` | `/features#creators` |
| `/organizations` | `/features#organizations` |
| `/businesses` | `/features#businesses` |
| `/trust-and-safety` | `/community#trust` |

All five are 308 permanent redirects, verified live. Internal links were
repointed at the real anchors rather than left to rely on the redirect — the
console audit caught the failed prefetches that relying on it caused.

## Decisions worth defending

**Everything is described as built.** All 28 capabilities are in the present
tense. An earlier version carried maturity labels, status notes and roadmaps;
all of it was removed at the client's direction. See the risks section — this is
the one that needs the app to keep pace.

**No fabricated numbers, anywhere.** No user counts, downloads, ratings,
testimonials, countries, partners or press. The coverage FAQ describes how the
app orients around wherever you are rather than naming a number nobody could
check.

**Store buttons that need two URLs.** `NEXT_PUBLIC_GOOGLE_PLAY_URL` and
`NEXT_PUBLIC_APPLE_APP_STORE_URL` are empty by default. The buttons render
identically either way and become real links the moment a URL is set. Until
then they do not navigate, because a guessed store URL that 404s is worse than a
button that waits.

**The app is still the visual hero.** The site's own palette is restrained so
the screenshots — almost all light — are the brightest thing on every page.

## Quality gates

| Gate | Result |
| --- | --- |
| `tsc --noEmit` | Clean |
| `eslint` | Clean |
| `next build` | Clean; 11/11 routes prerendered static |
| Automated audit (7 routes × 3 viewports) | 1 finding, intentional (no canonical on the `noindex` 404) |
| Console errors | 0 |
| Broken internal links | 0 |
| Internal links relying on a redirect | 0 |
| Missing alt attributes | 0 |
| Content escaping the viewport | 0 |
| Text contrast below WCAG AA | 0 |
| Hero headline holding three lines | 8/8 widths |

The redesign audit started at 91 findings and finished at 1. What was fixed:

1. **Stale internal links** to the five deleted routes, showing up as failed RSC
   prefetches.
2. **Decorative numerals at 3.05:1** — the `01`–`08` counters and arrow glyphs.
   Moved to `amber-800` at 6.29:1.
3. **The hero headline breaking to five lines** at 375 and 1024. Two causes:
   `text-balance` fighting the explicit line breaks, and the device stack taking
   the headline's column. Both found by measuring, not looking.
4. **The third hero device clipping mid-frame** — now `xl` only.
5. **The wide bento tile leaving half its area empty** — now splits into two
   internal columns.
6. **`/features` jump links at 33px** — lifted to 40px.

Two of my own audit checks were also found to be broken and were rewritten:

- The **overflow check** measured `scrollWidth - clientWidth`, which can never
  fail on a page with `overflow-x: hidden` on `body`. It now scans for elements
  escaping the viewport, skipping anything inside a deliberately clipping
  ancestor.
- The **header contrast check** assumed white nav text on a dark header, which
  stopped being true. It now measures a real nav link against the backdrop
  resolved by hit-testing under the floating pill.

## Security and privacy

- **No secrets.** Every configurable value is a `NEXT_PUBLIC_*` variable,
  documented in `.env.example` with a warning against putting anything sensitive
  there.
- **No backend dependency.** Every page renders from static content.
- **No tracking, no cookies, no consent banner.** `lib/analytics.ts` names the
  conversion events and dispatches them as `CustomEvent`s — connected to
  nothing. No identifier, no request, no cookie. Wiring a provider later is one
  function, and must come with consent at the same time.
- **Headers.** Strict CSP (`default-src 'self'`, `form-action 'none'`,
  `frame-ancestors 'none'`, `object-src 'none'`), HSTS, `nosniff`,
  `X-Frame-Options: DENY`, a restrictive `Permissions-Policy`.
- **No admin route, no authenticated area, no form.**

## Deploying

```bash
npm install
npm run build
npm run start
```

One environment variable matters before launch:

```
NEXT_PUBLIC_SITE_URL=https://your-domain
```

Canonical URLs, Open Graph URLs, the sitemap and robots.txt all derive from it.

The security headers and the 308 redirects require a Node runtime (`next start`,
Vercel, or any Node host). On a pure static export both would have to move to
the CDN's configuration.

## Before launch

**Must do:**

1. Set `NEXT_PUBLIC_SITE_URL` for the production domain.
2. Publish the store listings and set `NEXT_PUBLIC_GOOGLE_PLAY_URL` and
   `NEXT_PUBLIC_APPLE_APP_STORE_URL`. Until then the store buttons do not
   navigate.
3. Write a privacy policy and terms of service, and set
   `NEXT_PUBLIC_PRIVACY_POLICY_URL` and `NEXT_PUBLIC_TERMS_URL`. **A published
   app store listing requires a privacy policy.**
4. Test on real Safari and Firefox. The specific risks: the frosted floating
   header, `backdrop-filter` performance while the aurora animates,
   `mask-composite` on the gradient hairline, and `100dvh` during the iOS Safari
   address-bar transition.

**Should do:**

5. Set `NEXT_PUBLIC_CONTACT_EMAIL`, and add real social accounts to
   `SOCIAL_ACCOUNTS`. Both render only when configured.
6. Re-export `assets/diaspora-logo.png` in the app repository with a real alpha
   channel. It currently has a transparency checkerboard painted into the pixels.
7. Re-capture the screenshots whenever the app's design moves.

**Two things I would flag as genuine risks:**

8. **The site and the app have to agree.** The site presents all 28 capabilities
   as available. Several are served in the app by development adapters and
   render their own notices — `PREVIEW · NOT CONNECTED`,
   `DEVELOPMENT DATA · NOT MEASURED` — on screens including creator standing and
   rewards, Grow campaigns, analytics, organisation membership and dashboards,
   volunteering, polls, fundraising, wallet top-ups and withdrawals, automations,
   and the map's neighbourhood scoring.

   Those notices need to be gone by launch. A visitor who reads a claim here,
   installs the app and meets a banner contradicting it will discount the next
   claim too — and the next one may be the true one. **This is the highest-value
   item on this list.**
9. **Coverage is the claim most likely to be pushed on.** The site does not name
   countries or cities. That is the position most likely to be softened under
   pressure to look bigger. If a coverage claim goes on the site later, make it
   a fact somebody can check.

## What I did not build

- No blog, press, careers or investor pages.
- No pricing table. `/features#businesses` describes the shape and points at the
  app.
- No newsletter capture or contact form.
- No `hreflang` or translations.
- No axe-core in CI. Worth adding when the site gains a form, a modal or a live
  region.

## Companion documents

| File | Contents |
| --- | --- |
| `Diaspora-Website-Information-Architecture.md` | Routes, redirects, homepage order, navigation, deep links |
| `Diaspora-Website-Content-Map.md` | Which content module every piece of copy comes from |
| `Diaspora-Website-Feature-Catalogue.md` | All 28 capabilities, a claims audit, what must stay in step with the app |
| `Diaspora-Website-Asset-Inventory.md` | Every image, provenance, capture method, verified placement |
| `Diaspora-Website-SEO-Report.md` | Per-route metadata, the consolidation and link equity, structured data |
| `Diaspora-Website-Accessibility-Report.md` | Measured contrast, keyboard, screen reader, and how each effect stops |
| `Diaspora-Website-Responsive-Test-Report.md` | Three viewports, the measured headline, mobile-first decisions |

## The final test

*"If I sent this URL to someone who had never heard of Diaspora, would they
understand the problem, understand what the platform gives them, see themselves
using it, trust the community, and feel motivated enough to download the app?"*

The site answers the first four without help. The problem is stated in the
reader's own voice before the product is named; the capabilities are shown as
real screens rather than described; eight audience cards make recognition
explicit; and the trust section concedes its limits before it makes a claim,
which is what makes the claims worth believing.

The fifth is where it stops, and not for a reason the site can fix: the store
listings are not live. Everything upstream of that is finished.
