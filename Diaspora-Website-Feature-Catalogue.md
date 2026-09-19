# Diaspora Website — Feature Catalogue

Every capability the website advertises.

## Source of truth

`src/content/features.ts` holds all 28 capabilities in nine categories. The
`/features` page, the homepage scene sections and the audience pages
(`/creators`, `/organizations`, `/businesses`) are all generated from it, so
adding or changing a capability is one edit in one file. This document is the
human-readable mirror and should be updated in the same change.

Every entry is written in the present tense, as a capability the member has.
Copy that hedges — "finishing", "rolling out", "coming" — does not belong in the
file, and a comment at the top of it says so.

An earlier version of this site carried per-capability maturity labels
("Available now" / "Rolling out"), status notes, a legend on `/features` and two
roadmap sections. All of it was removed at the client's direction. The
consequence is recorded at the end of this document and should not be lost.

## The catalogue

### 🏠 Find a place to live — *"Where am I going to live?"*

| Capability | What it gives the member |
| --- | --- |
| Housing | Rooms, flats and house-shares filtered by distance, budget and lifestyle; host profiles and verification before contact |
| Listing a property | Publish a full listing from a phone; enquiries in one inbox |

### 💼 Find work and opportunities — *"How do I find work here?"*

| Capability | What it gives the member |
| --- | --- |
| Jobs | Roles filtered by contract type, distance and visa sponsorship; verified employers; apply with your profile and a CV |
| Hiring | Post a role, receive applications with verified profiles attached, one employer page for all your roles |

### 🛍️ Buy, sell and discover — *"Where do I get what I need?"*

| Capability | What it gives the member |
| --- | --- |
| Marketplace | Local buying and selling sorted by proximity; condition and intent on every listing; filter to verified sellers; swaps and giveaways |
| Service providers | A searchable directory with profiles, reviews and reputation |

### 🤝 Find your community — *"Who is around me?"*

| Capability | What it gives the member |
| --- | --- |
| Community Life | Events, the organisation directory, neighbourhood context and announcements in one place |
| Events | Browse by date, category and distance; publish an event; see who is going |
| Organisations | A followable profile, announcements, events, members, roles and permissions, and a dashboard |
| Volunteering and polls | Opportunities with applications, assignments and logged hours; polls with visible results |
| Community fundraising | Campaigns with targets, updates and a transparent record of where the money went |

### 📚 Learn how life works here — *"How does any of this work?"*

| Capability | What it gives the member |
| --- | --- |
| Guides and community knowledge | Member-written practical guides, helpful votes, version history, a contributor directory |
| Community updates | Short, time-sensitive posts, kept apart from evergreen guides |

### 💬 Stay connected — *"How do I reach people?"*

| Capability | What it gives the member |
| --- | --- |
| Messaging | Direct messages without handing over a phone number; message requests; block, report and archive; shared media per conversation |
| Notifications | Per-category control and an inbox you can go back through |
| Saved | One saved list across every part of the platform |

### 🗺️ Discover your surroundings — *"What is this neighbourhood like?"*

| Capability | What it gives the member |
| --- | --- |
| Maps | Everything on the platform shown spatially; neighbourhood pages; compare two areas; directions |
| Neighbourhoods and countries | A page per place, built from what the community has put there |
| Discover and search | One search across every kind of listing, with a radius from 1 km to city-wide |

### 📈 Build and grow — *"How do I get seen?"*

| Capability | What it gives the member |
| --- | --- |
| Creator Studio | Drafts and published work, real reach figures, suggestions for what to write next, a creator profile |
| Creator standing, milestones and challenges | Standing from reach and helpfulness; milestones; open briefs; grants; the Academy |
| Wallet | Balance, transactions, statements, top-ups, withdrawals, receipts, giving and rewards |
| Grow | Promote a listing, role or profile locally; plans and featured placement; campaign performance; billing and invoices |
| Analytics | Reach, engagement and activity per role — creator, provider, employer, seller, landlord, organisation — with saved reports and exports |
| Automations | Saved searches that notify on a match; reminders tied to events and applications |

### ⭐ Build trust — *"Can I trust this person?"*

| Capability | What it gives the member |
| --- | --- |
| Verification | Four separate checks — phone, identity, residency, diaspora status — shown separately |
| Reputation and reviews | Reviews from members who dealt with them; reputation from participation, scoped per country |
| Reporting and moderation | Report and block from anywhere; a moderation queue; appeals and an audit log |
| Privacy controls | Location precision, per-field visibility, device and session management |

## Totals

28 capabilities across 9 categories. 16 have a screenshot placed beside them
somewhere on the site.

## Where each capability is rendered

The site was consolidated from eleven routes to six; the audience pages are now
anchored sections inside `/features`.

| Surface | What it shows |
| --- | --- |
| `/features#catalogue` | All 28, grouped into the nine categories, as cards with headline, description and benefits |
| Homepage | Six given a sticky-scroll scene with a screenshot: Community Life, guides, Creator Studio, wallet, Grow, analytics |
| `/features#creators` | Creator Studio scene, plus six recognition cards |
| `/features#organizations` | Organisation profile and events scenes, plus nine management cards |
| `/features#businesses` | Six "why here" cards, Grow scene, analytics scene, what it costs |
| `/community#trust` | The four trust capabilities, expanded into five pillars with their limits |

## Claims audit

Checked against the Diaspora app repository.

| Claim on the site | Basis |
| --- | --- |
| "Free to download. Free to use." | Core surfaces have no paywall; promotion is the only paid path, and `/businesses` says so |
| "Android and iPhone" | `app.json` configures both; one Expo/React Native codebase |
| "Android 8.0 or later", "iOS 15.1 or later" | Expo SDK 57 minimum platform versions |
| Four separate verification checks | `/verification/{phone,identity,country,diaspora}` |
| Reputation scoped per country | The app's reputation screens track points per country |
| Filter listings to verified members | Verification filters on the discover surfaces |
| Message requests, blocking, archiving | `/conversation/{request,blocked,archived}` |
| Version history on guides | `/guide/[id]/versions` |
| Map covers listings, jobs, events, organisations, guides, alerts | `/map` filter chips |
| Organisation membership, roles, volunteering, polls, fundraising, dashboard | `/community-life/{membership,volunteer,poll,campaign,dashboard}` |
| Wallet top-ups, withdrawals, rewards | `/wallet/{add-money,withdraw,rewards}` |
| Analytics per role | `/analytics/{creator,provider,employer,seller,landlord,organization}` |
| Six-step setup | Matches the app's onboarding flow |

## What the site still does not claim

Unchanged, and worth keeping that way:

- **No user counts, downloads, ratings, reviews or testimonials.** None exist to
  quote, and inventing them is the fastest way to lose a reader who checks.
- **No country or city list.** The FAQ answers coverage by describing how the
  app works — it orients around wherever you are — rather than naming a number.
- **No guarantee of safety.** `/trust-and-safety` still pairs every trust
  mechanism with its limit. That page is the one place on the site where
  stating a limit *is* the persuasive move: a platform that admits verification
  only proves a document was checked is more believable than one that does not.
- **No price table.** `/businesses` describes the shape — free to be listed,
  paid to be promoted — and points at the app for the plans.

## One thing to keep in step

Nine of these capabilities are served in the app by development adapters while
their backend is completed, and several of those screens render their own
in-app notices — `PREVIEW · NOT CONNECTED`, `DEVELOPMENT DATA · NOT MEASURED`.
This website presents all 28 as available.

Those in-app notices need to come down on the same timeline as launch.
A visitor who reads "Analytics shows reach and engagement", installs the app and
meets a banner saying Diaspora does not record most of what the report shows
will trust the next claim less. The affected areas: creator standing and
rewards, Grow campaigns, analytics, organisation membership and dashboards,
volunteering, polls, fundraising, wallet top-ups and withdrawals, automations,
and the map's neighbourhood scoring.
