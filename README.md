# Diaspora — public website

The public front door for the Diaspora platform: what it is, why it exists, what
it does, and where to download it.

This is a marketing site, not an application. There is no login, no signup, no
account area and no backend dependency — every page is static content, so the
site renders whether or not the Diaspora backend is up.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm run start   # production
npm run typecheck
npm run lint
```

## Checks

`.github/workflows/ci.yml` runs on every pull request, on `master`, and every
Monday: the npm audit, a scan of the whole history for secrets, the type check,
lint, the build, and whether the platform has every permission and route the
staff console uses. No check opens a page, so look at what you changed in a
browser. Dependabot opens pull requests for newer packages on Mondays.

## Configuration

Copy `.env.example` to `.env.local`. Everything is a `NEXT_PUBLIC_*` variable
and is therefore public — **never put a secret in this file.**

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, Open Graph URLs, sitemap, robots. Set this for production. |
| `NEXT_PUBLIC_GOOGLE_PLAY_URL` | Unset: the store button renders but does not navigate. Set: it becomes a real link. |
| `NEXT_PUBLIC_APPLE_APP_STORE_URL` | Same, for the App Store. |
| `NEXT_PUBLIC_PRIVACY_POLICY_URL` | Adds a Privacy Policy link to the footer. Absent when unset. |
| `NEXT_PUBLIC_TERMS_URL` | Adds a Terms of Service link to the footer. Absent when unset. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Adds a Contact link to the footer. |

## Routes

Six public pages, three navigation items.

| Route | In the nav? |
| --- | --- |
| `/` | Logo |
| `/features` | Yes — everything it does, how it works, and the creator / organisation / business sections |
| `/community` | Yes — principles, participation, trust and safety, privacy, the rules |
| `/about` | Yes — problem, mission, vision, philosophy |
| `/download` | The "Get the app" button |
| `/community-guidelines` | Footer and mobile drawer |

`/creators`, `/organizations`, `/businesses`, `/how-it-works` and
`/trust-and-safety` were folded into `/features` and `/community`. They are 308
permanent redirects in `next.config.ts`. **Link to the anchor, not the old
route** — internal links that rely on a redirect show up as failed prefetches.

## Where things live

```
src/
  content/     all copy, as data — nothing marketing-related lives in a component
  components/
    layout/    Navbar (floating pill + progress), Footer, Logo
    marketing/ Hero, StickyScene, Marquee, cards, CTAs, FAQ, store buttons
    ui/        Container, Section, Aurora, headings, Button, Reveal
  lib/         metadata construction, conversion events
  app/         one directory per route, plus sitemap, robots, social card
public/
  screenshots/ 18 captures of the real Diaspora app
  brand/       the logo mark
```

## Editing content

**Copy is data.** To change a headline, a feature description, a guideline or an
FAQ answer, edit the relevant module in `src/content/` — not a component.

| To change | Edit |
| --- | --- |
| Tagline, mission, vision, principles | `content/brand.ts` |
| A capability, its benefits | `content/features.ts` |
| The problem questions or how-it-works steps | `content/journey.ts` |
| A community rule or the trust model | `content/guidelines.ts` |
| An FAQ | `content/faqs.ts` |
| A page title, description or H1 | `content/pages.ts` |
| Navigation or footer links | `content/navigation.ts` |
| Store links, legal links, social accounts | `content/site.ts` |

### Write capabilities in the present tense

Everything in `content/features.ts` is described as something the member has. No
"coming", "rolling out" or "finishing" — the site carried maturity labels and
roadmap sections in an earlier version and they were removed deliberately.

**Keep the app in step with this.** Several capabilities the site describes are
served in the app by development adapters and render their own
`PREVIEW · NOT CONNECTED` and `DEVELOPMENT DATA · NOT MEASURED` notices. Those
need to be gone by launch — a visitor who reads a claim here, installs the app
and meets a banner contradicting it will trust the next claim less. The full
list is at the end of `Diaspora-Website-Feature-Catalogue.md`.

## The design system

**Light. Always.** No dark theme, no `prefers-color-scheme` branch. A visitor
whose machine is set to dark gets the light site — verified, not assumed.
Tailwind's `dark:` variant is rebound in `globals.css` to a `.dark` class that is
never applied, so a `dark:` utility added out of habit is inert.

**Depth comes from tint, not darkness.** `Section` takes a `tone` — `page`,
`sunken`, `amber`, `teal` — and every one is within a few percent of white. That
is the only way a section gets a background.

**Brand hues from the app, neutrals from here.** Deep Amber, Forest Teal and
Warm Coral come from the mobile app's design tokens. The neutral ramp is warm
stone rather than the app's cool blue-greys, because a site that is entirely
light needs warmth in its greys.

**Type.** Bricolage Grotesque for `h1`–`h3`, Inter for everything else.

**Motion.** Aurora drift, hero parallax, marquee, reveal-on-scroll, card
spotlight. All of it stops under `prefers-reduced-motion`, and the reveal
resolves to its visible state *in CSS* rather than waiting for an observer — so
content can never be stranded invisible.

## Two rules that shaped everything

**Never fabricate.** No user counts, downloads, ratings, testimonials, country
lists, partners or press. If a number is not derivable from the content or
verifiable in the app, it does not go on the site.

**Never claim safety.** Every trust mechanism on `/community#trust` is paired
with its limit. "Verified identity" means a document was checked, not that a
person is trustworthy, and the page says so. That page's headline is the
concession, not the promise — and it is the one place where stating a limit *is*
the persuasive move.

## Documentation

`Diaspora-Website-Final-Report.md` is the place to start. Alongside it:
Information Architecture, Content Map, Feature Catalogue, Asset Inventory, SEO
Report, Accessibility Report and Responsive Test Report.
