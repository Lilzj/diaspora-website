# The Diaspora staff console

Everything a member of staff does to the platform, other than through the database.

It lives in this repository under `/admin`, behind the same Next.js app that serves the public
site, and shares nothing with it but the layout root: the marketing pages sit in the
`(marketing)` route group with their own chrome, and `/admin` draws its own.

## How it talks to the platform

Every call is server-to-server. The browser never holds a token and never reaches the API.

That is not a stylistic choice. The platform's CORS policy admits the public site's origin and
nothing else, so a browser-side call from a console on any other host is refused before it is read.
Proxying through the server sidesteps CORS entirely and — more usefully — keeps the access token
out of JavaScript's reach: both cookies are `httpOnly`, so an XSS on this origin cannot steal a
session.

`DIASPORA_API_URL` is deliberately **not** a `NEXT_PUBLIC_` variable. Set it in `.env.local`:

```bash
DIASPORA_API_URL=https://diaspora-api.fly.dev/api/v1
```

## Signing in

`/admin/login` takes an email address and a password. The console does not offer the one-time-code
route the app leads with: a staff console is used from a desk, the code arrives on a phone, and the
platform's security log reads more clearly when a console session is always a password sign-in.

A wrong password and an unknown address produce the same message, because the platform answers them
identically and the console must not improve on that by guessing which one it was.

**Signing out ends this session only.** The platform's logout takes `revokeAllSessions`, and a staff
member signing out of the console has not asked to be signed out of their phone.

## What the console shows you

Nothing here decides what you are allowed to do — the API re-checks the caller on every route, and
a console that showed a button it should not would produce a refusal, not an action. Hiding what
somebody cannot do is a courtesy to them, not a control.

Navigation is per permission, so a Moderator and an Admin see different consoles without either
seeing a door that will not open.

| Page | Needs | What it is for |
| --- | --- | --- |
| `/admin/verifications` | `trust:verification:review` | The ten kinds of verification, including proof of residence and diaspora eligibility. |
| `/admin/appeals` | `trust:appeal:review` | Members contesting a verification, a removal, a suspension or a refusal to publish. |
| `/admin/members` | `identity:users:read` | Find an account, read its history, suspend, reinstate, sign out, close, or change its role. |
| `/admin/reports` | `community:moderation:read` | Reported posts and comments, grouped by what they are about. |
| `/admin/housing` | `housing:moderate` | Reports about rental listings, scams first. |
| `/admin/marketplace` | `marketplace:moderate` | Reports about things members are selling. |
| `/admin/guides` | `guides:moderate` | Guides flagged or hidden, and the trail that explains why. |
| `/admin/events` | `community-life:moderate` | Reports about events and the organizations behind them. |
| `/admin/notices` | `guides:intelligence:notices:verify` | Did that authority really issue this? |
| `/admin/media` | `media:administer` | Files a scanner refused. |
| `/admin/insights` | `housing:insight:moderate` | What members wrote about their neighbourhood, waiting to be let through. |
| `/admin/neighbourhoods` | `housing:neighborhood:manage` | Profiles waiting to be signed off. |
| `/admin/advertising` | `financial:advertising:read` | Campaigns waiting to be approved or rejected. |
| `/admin/operations` | `platform:operations:read` | Health, workers, flags and the outbox. Read-only. |

## Things that are true and invisible

Each of these is behaviour the platform has, that a moderator would not guess, and that the
relevant page therefore says out loud.

- **Closing one marketplace report closes every open report on that listing.** A moderator looks at
  a listing, not at a report, and closing one of five would put the same listing back at the top of
  the queue four more times.
- **Upholding a housing report and taking the home down are separate decisions.** A report can be
  well founded about a detail that does not warrant removing somebody's listing.
- **Dismissing clears an automatic flag**, in both housing and marketplace. A listing flagged by the
  threshold and found to be nothing goes back into discovery rather than being quietly penalised.
- **A duplicate event is not abuse.** Four committee members posting one festival is a duplicate, and
  upholding it merges into a surviving listing rather than punishing anybody — so the outcome asks
  which listing survives.
- **Hiding takes a reason and lifting a hide does not.** Friction belongs on the restricting side of
  a moderation decision, never on the side that undoes it.
- **Verifying a notice is barred to the person who wrote it.** Anybody on the desk may transcribe a
  notice; confirming that an authority really said it is a separate grant, drawn at the role — Admin
  and SuperAdmin verify, a Moderator does not. A Moderator holding the verify permission reads that
  queue and cannot decide it.
- **Nothing in the insights queue is live yet.** An unworked insights backlog is a member's
  contribution sitting unseen, not something harmful staying up — a different kind of backlog from
  reports, and not to be triaged the same way.
- **Releasing a quarantine overrides a security control**, so the reason is required and kept. It is
  the only thing that will explain, months later, why a flagged file is live.

## Words the platform parses

Several routes take a decision as a string and refuse anything they do not recognise. Every such
word in `src/lib/admin/` is quoted from the platform's own switch statement, not invented to read
well, because three of them do not survive a guess:

| Route | Accepts |
| --- | --- |
| Marketplace report | `Actioned`, `Dismissed` — not `Upheld` |
| Marketplace listing | `Flag`, `Hide`, `Suspend`, `Restore`, `Note` |
| Housing listing | `Hide`, `Suspend`, `Clear`, `Archive`, `Note` |
| Community-life report | `Upheld`, `Dismissed`, `Duplicate` |
| Community-life subject | `Clear`, `Hidden`, `Suspended` — the *states*, not the verbs |
| Community report | `Approve`, `Reject`, `Hide`, `Archive`, `Pin`, `Unpin` |
| Insight | `Approve`, `Reject`, `Retire` |

## Gates

```bash
npm run check
```

That runs, in order:

- `npx tsc --noEmit`
- `node scripts/check-permissions.mjs` — every permission string the console gates on, checked
  against the platform's own permission constants. A permission the platform does not have is the
  quietest possible bug here: the console hides a section, nobody sees an error, and the page simply
  never appears for anybody. It happened three times while this console was being written. The check
  skips itself with a note when the backend is not checked out beside this repository.

And separately, because it writes to `.next`:

```bash
npx next build
```

**Stop the dev server before building.** `next build` and `next dev` share `.next`, and running the
build while the dev server is up leaves it serving `Cannot find module` on whichever route is asked
for first. If that happens: stop the server, confirm nothing still holds port 3000, `rm -rf .next`,
and start it again.

## What is not built

Deliberately absent, because each is a lever rather than a queue and belongs where somebody has to
mean it: engaging the kill switch, setting a feature flag, replaying a dead letter, changing
platform configuration.

Not built yet, and worth having: notification templates and delivery retries, provider
administration, the recommendation policy surfaces, commerce and service catalogue management, and
badge awards outside the automatic rules.
