# Diaspora Website — Content Map

Where every piece of copy on the site lives, and which module it comes from.

## The rule

**No marketing copy is written inside a component.** Every headline, paragraph,
list item, rule, question and answer lives in `src/content/`. Components take
data and decide layout. This is why a wording change is one edit in one file,
and why the same sentence is never maintained in two places.

The only strings inside page files are section-specific framing — a heading that
exists solely to introduce that page's arrangement of shared content.

## Content modules

| File | Holds | Consumed by |
| --- | --- | --- |
| `content/site.ts` | Canonical origin, store listing config, social accounts, legal links, contact address | Layout, footer, store buttons, sitemap, robots, SEO |
| `content/brand.ts` | Name, tagline, descriptions, mission, vision, the story, the seven principles | Home, About, Community, footer, OG image |
| `content/navigation.ts` | Three primary nav items, one secondary, three footer columns | Navbar, mobile drawer, footer |
| `content/features.ts` | Nine capability categories; 28 capabilities with headline, description, audience, benefits and app route | Home, Features |
| `content/screenshots.ts` | 18 screenshots with path, dimensions, label, alt text and source route | Every screenshot on the site |
| `content/journey.ts` | The problem questions, the scattered places, the "why Diaspora" turn, the six how-it-works steps, four CTA copy blocks | Home, Features |
| `content/audiences.ts` | Eight "For people who…" cards | Home, About |
| `content/guidelines.ts` | Eight rules with examples; the enforcement ladder; the trust model with five pillars and their limits; the safety advice | Community, Community guidelines |
| `content/faqs.ts` | 16 questions across four topics; the homepage subset | Home, Download |
| `content/download.ts` | Download intro, four benefits, five setup steps | Download |
| `content/pages.ts` | Per-route title, H1, description, sitemap priority and change frequency | Every page's metadata, the sitemap |

## Page-by-page content map

### `/` — Homepage

| Section | Source |
| --- | --- |
| Hero headline, subhead | `BRAND.tagline`, `BRAND.shortDescription` |
| Hero devices | `discover` front, `community-life` and `guides` behind |
| Store buttons | `STORE_LISTINGS` |
| Marquee | in-page `MARQUEE_ITEMS` (12 capability nouns) |
| The problem | `PROBLEM.questions` (8) |
| Where the answers are | `PROBLEM.turn.scattered` (8), `.headline`, `.close` |
| Why Diaspora | `WHY_DIASPORA.headline`, `.body`, `.verbs` (6) |
| What you can do | `FEATURE_CATEGORIES` (9), as a bento grid |
| Mid CTA | `CTA_COPY.midway` |
| Six sticky scenes | `featureBySlug()` for community-life, guides, creator-studio, wallet, grow, analytics — plus in-page `points` |
| Trust | in-page four-pillar summary; `SCREENSHOTS['trust-center']` |
| CTA | `CTA_COPY.afterFeatures` |
| Who is Diaspora for | `AUDIENCES` (8) |
| Community values | `STORY.headline`, `PRINCIPLES` (first 4) |
| How it works | `HOW_IT_WORKS` (6) |
| FAQ | `HOMEPAGE_FAQS` (6) |
| Final CTA | `CTA_COPY.final` |

### `/features`

The whole product story in one page:

1. Page header, then sticky jump links.
2. **The catalogue** — nine category sections from `FEATURE_CATEGORIES`, each
   with its `featuresByCategory()` capabilities as cards and one small
   screenshot. Alternating page/sunken tones.
3. **How it works** — `HOW_IT_WORKS` (6 steps) plus a row of the four screens
   those steps reference, on an amber wash.
4. **For creators** — audience intro, Creator Studio sticky scene, six
   recognition cards (in-page).
5. **For organisations** — audience intro, organisation profile sticky scene,
   events sticky scene, nine management cards (in-page).
6. **For businesses** — audience intro, six "why here" cards (in-page), Grow
   sticky scene, analytics sticky scene, what-it-costs (in-page, three lines).

### `/community`

Belonging (`STORY`) → seven principles (`PRINCIPLES`, numbered) → eight ways to
contribute (in-page `CONTRIBUTIONS`) → **trust and safety**: headline, intro and
five pillars each with its `limit` (`TRUST_MODEL`) → six pieces of advice
(`TRUST_MODEL.advice`) → six privacy controls (in-page) → eight rules in short
(`GUIDELINES`) → enforcement ladder and appeals (`ENFORCEMENT`).

### `/about`

Story (`STORY.paragraphs`) → mission (`MISSION`) → vision (`VISION`) → seven
principles (`PRINCIPLES`) → audiences as cards (`AUDIENCES`) → "Not a plan. A
built thing." closing note.

### `/download`

Intro (`DOWNLOAD.intro`) → store buttons and platform requirements
(`STORE_LISTINGS`) → four benefits (`DOWNLOAD.benefits`) → five setup steps
(`DOWNLOAD.steps`) → download FAQ → final store panel.

### `/community-guidelines`

Contents chips → eight rules in full (`GUIDELINES`) → enforcement ladder and
appeals (`ENFORCEMENT`).

## Voice

British English, second person, short sentences, no exclamation marks. Concrete
nouns over abstractions: "a room, a job, a plumber, a doctor" rather than
"essential services". Benefits over mechanisms — the site never says
"recommendation algorithm", "hyperlocal discovery engine" or a phase number.

Capabilities are written in the **present tense**, as things a member has. Copy
that hedges — "coming", "rolling out", "finishing" — does not appear anywhere,
and a comment at the top of `content/features.ts` says so.

Two things the copy still consistently refuses to do:

- **Claim coverage.** No country count, no city list, no map with pins. The FAQ
  answers coverage by describing how the app orients around wherever you are.
- **Claim safety.** Every trust mechanism on `/community#trust` is paired with
  its limit. That page's headline is the concession, not the promise — and it is
  the one place where stating a limit *is* the persuasive move.

## Numbers that appear on the site

Only these, and each is derived or verifiable:

- The capability count on `/features` — computed from `FEATURES`.
- Eight rules, seven principles, six steps — computed from their arrays.
- Platform requirements (Android 8.0, iOS 15.1) — from `STORE_LISTINGS`.
- The copyright year — from the clock.

No user counts, download counts, ratings, review counts, country counts, partner
logos, press mentions or testimonials anywhere. Figures visible inside
screenshots are development fixtures and are never quoted as platform
statistics.
