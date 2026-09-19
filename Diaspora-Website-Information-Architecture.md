# Diaspora Website — Information Architecture

The public website for the Diaspora platform. Five routes, three navigation
items, no authentication, one conversion goal: download the mobile app.

## Principles that shaped the structure

**The site is a story, not a catalogue.** The homepage runs a single argument —
here is the problem, here is why the answers are scattered, here is what
Diaspora does about it, here is the product, here is who it is for, here is what
we believe, here is how to start.

**Three destinations, not nine.** The site began with six primary nav items plus
separate routes for creators, organisations, businesses, how-it-works and trust
and safety. That is a navigation a visitor has to *read* rather than glance at,
and it split one argument across nine pages. It is now: what it does, what we
believe, why it exists.

**Nothing is behind a decision.** No login, no signup, no gated content, no
email capture. The only action the site asks for is a download.

## Routes

| Route | Purpose | H1 |
| --- | --- | --- |
| `/` | The full story, and the primary conversion surface | Find your people. Find opportunities. Feel at home. |
| `/features` | Everything the platform does, how it works, and what it gives creators, organisations and businesses | Everything Diaspora does |
| `/community` | Principles, participation, trust and safety, privacy, the rules in short | A platform is just a room. The community is what happens in it. |
| `/about` | Why Diaspora exists — problem, mission, vision, philosophy | Living abroad changes your address. It does not have to change your sense of belonging. |
| `/download` | The conversion page: stores, benefits, setup steps, FAQ | Download Diaspora |
| `/community-guidelines` | The eight rules in full, with examples and enforcement | Community Guidelines |
| `/_not-found` | Branded 404 | Looks like you've wandered off the map. |

Generated: `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.png`.

## What was consolidated, and where it went

| Former route | Now lives at |
| --- | --- |
| `/how-it-works` | `/features#how-it-works` |
| `/creators` | `/features#creators` |
| `/organizations` | `/features#organizations` |
| `/businesses` | `/features#businesses` |
| `/trust-and-safety` | `/community#trust` |

All five are **308 permanent redirects** configured in `next.config.ts`, so
bookmarks, existing links and indexed results land on the right part of the
right page rather than a 404. Internal links were repointed at the real
destinations rather than left to rely on the redirect.

## Navigation

**Header** — a floating pill that detaches from the top edge on scroll, picks up
a frosted background, and carries a hairline reading-progress bar. Three items —
Features, Community, About — plus a "Get the app" button. Below `md` it collapses
to a Menu button and a drawer, which adds Community guidelines and gives each
item a one-line description.

**`/features` jump links** — a second sticky pill below the header on that page
only: Everything it does · How it works · For creators · For organisations · For
businesses. A page that long needs a way in.

**Footer** — three columns (Platform, Community, About), the store buttons, and
a legal row. Legal links and social accounts render only when a URL is
configured, so an unwritten privacy policy is absent rather than broken.

## Homepage section order

```
NAVIGATION (floating pill, frosted on scroll, progress bar)
HERO                    Find your people / Find opportunities / Feel at home
                        aurora wash + three devices with scroll parallax
↓
MARQUEE                 Twelve capability nouns, slowly scrolling
↓
THE PROBLEM             Eight questions, numbered, in the reader's own voice
↓
WHERE THE ANSWERS ARE   Eight scattered places, as dashed cards
↓
WHY DIASPORA            "Diaspora brings it together." Gradient headline,
                        amber wash, six verbs.
↓
WHAT YOU CAN DO         Nine capability areas as a bento grid
↓
MID CTA
↓
COMMUNITY LIFE          sticky-scroll scene, sunken
KNOWLEDGE               sticky-scroll scene, page, flipped
CREATORS                sticky-scroll scene, teal wash
WALLET                  sticky-scroll scene, page, flipped
GROW                    sticky-scroll scene, sunken
ANALYTICS               sticky-scroll scene, page, flipped
↓
TRUST & SAFETY          four pillars + Trust Centre screen, amber wash
↓
CTA
↓
WHO IS DIASPORA FOR     eight "I'm…" cards
↓
COMMUNITY VALUES        four of the seven principles, numbered
↓
HOW IT WORKS            six steps, teal wash
↓
FAQ                     six questions
↓
FINAL CTA               amber panel with gradient hairline
FOOTER
```

Sections separate by **tint** — white, warm stone, an amber wash, a teal wash —
never by darkness. No two adjacent sections share a tone, and the sticky scenes
alternate which side the device sits on.

## Deep links used across the site

Homepage: `#problem`, `#why`, `#what-you-can-do`, `#community-life`,
`#knowledge`, `#creators`, `#wallet`, `#grow`, `#analytics`, `#trust`,
`#audiences`, `#values`, `#how`, `#faq`.

Features: `#catalogue`, `#how-it-works`, `#creators`, `#organizations`,
`#businesses`, plus one per capability area — `#settle`, `#work`, `#trade`,
`#community`, `#knowledge`, `#connect`, `#place`, `#grow`, `#trust`.

Community: `#principles`, `#participate`, `#trust`, `#privacy`, `#rules`,
`#enforcement`, and one per trust pillar.

Others: `/about#mission`, `/about#vision`, `/community-guidelines#<rule-id>`.

`scroll-padding-top: 6rem` on `html` clears the floating header so an anchored
section never lands underneath it.

## What is deliberately absent

- No login, signup, account area or dashboard.
- No newsletter capture or contact form. `form-action 'none'` is in the CSP.
- No blog or news section.
- No pricing table. `/features#businesses` describes the shape in prose.
- No press, investor or careers page.
- No cookie banner, because nothing sets a cookie.
