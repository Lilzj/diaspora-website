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
| `/admin/appeals` | `trust:appeal:review` | Members contesting a verification, a removal, a suspension, a refusal to publish, a hold on their points, or a decision about their wallet or a refund. Each one opens on a page of its own, with the photos that came with it. |
| `/admin/members` | `identity:users:read` | Find an account, read its history, suspend, reinstate, sign out, close, or change its role. |
| `/admin/creator-applications` | `creator:verification:review` | Creators who ask to be verified, and their appeals against a refusal. |
| `/admin/reports` | `community:moderation:read` | Reported posts and comments, grouped by what they are about. |
| `/admin/housing` | `housing:moderate` | Reports about rental listings, scams first. |
| `/admin/marketplace` | `marketplace:moderate` | Reports about things members are selling. |
| `/admin/guides` | `guides:moderate` | Guides flagged or hidden, and the trail that explains why. |
| `/admin/jobs` | `jobs:moderate` | Reports about job adverts. The ones about money come first. |
| `/admin/events` | `community-life:moderate` | Reports about events and the organizations behind them. |
| `/admin/notices` | `guides:intelligence:notices:verify` | Did that authority really issue this? |
| `/admin/media` | `media:administer` | Files a scanner refused. |
| `/admin/insights` | `housing:insight:moderate` | What members wrote about their neighbourhood, waiting to be let through. |
| `/admin/neighbourhoods` | `housing:neighborhood:manage` | Profiles waiting to be signed off. |
| `/admin/authorities` | `guides:intelligence:authorities:manage` | The bodies notices are attributed to. |
| `/admin/providers` | `providers:administer` | Suspend, reinstate, and fill the featured carousel. |
| `/admin/notifications` | `notifications.templates:read` | Whether messages arrive, and what they say. |
| `/admin/refunds` | `financial:payments:manage:any` | Members asking for their money back. |
| `/admin/countries` | `guides:knowledge:directory:manage` | Where a member lands when they pick where they are going. |
| `/admin/paths` | `guides:knowledge:paths:manage` | What somebody is walked through when they arrive. |
| `/admin/directories` | `guides:intelligence:directory:manage` | Embassies and visa advice. |
| `/admin/featured` | `guides:feature` | Everything the platform is promoting, in its own name. |
| `/admin/catalogues` | `marketplace:categories:manage` | The shelves everything is filed into. |
| `/admin/ranking` | `recommendations.strategies:read` | What the platform decides to show people. |
| `/admin/money` | `financial:policies:read` | What this deployment can do with money. Read-only. |
| `/admin/advertising` | `financial:advertising:read` | Campaigns waiting to be approved or rejected. |
| `/admin/operations` | `platform:operations:read` | Health, workers, flags and the outbox. Read-only. |

## Things that are true and invisible

Each of these is behaviour the platform has, that a moderator would not guess, and that the
relevant page therefore says out loud.

- **A check comes back by itself when the member answers.** Asking for more opens the member's form
  again, and what they send goes on the same check. It returns to the queue as Pending and marked
  Answered, for whoever takes it, with the whole time to review it again.
- **A check under appeal is answered on the appeal, not on the check.** The answer there decides both:
  approving the appeal approves the check. So the check's page points to the appeal instead of
  offering the form.
- **Opening an appeal is recorded, and its links last ten minutes.** The queue therefore only counts
  the files. They are kept while the appeal is open and for 30 days after it is closed.
- **The member is sent the answer to an appeal, but not word of an escalation.** The explanation of
  both answers goes out in the notification. What is written when escalating is sent to nobody, and
  the member can still read it.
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
- **An approval speaks for a name.** The queue has sixteen kinds of check, and one of them asks only about the
  name on a landlord's or a seller's page. It usually has no document: the reviewer holds that name against
  the one that was proved. When the name on the page changes, a new check comes.
- **Verifying a notice is barred to the person who wrote it.** Anybody on the desk may transcribe a
  notice; confirming that an authority really said it is a separate grant, drawn at the role — Admin
  and SuperAdmin verify, a Moderator does not. A Moderator holding the verify permission reads that
  queue and cannot decide it.
- **Nothing in the insights queue is live yet.** An unworked insights backlog is a member's
  contribution sitting unseen, not something harmful staying up — a different kind of backlog from
  reports, and not to be triaged the same way.
- **Releasing a quarantine overrides a security control**, so the reason is required and kept. It is
  the only thing that will explain, months later, why a flagged file is live.
- **Approving a refund pays the money back in the same change.** There is no provisional approval
  and no second step; the platform calls the processor inside the approval.
- **Featuring earns nothing.** No rating, no completeness score and no payment puts a provider in
  the carousel — somebody chose it — and only a provider members can actually open may be in one.
- **An unconfirmed issuing authority is a queue of notices that cannot go out.** The platform
  refuses to publish a notice naming a body Trust has not confirmed, so the authorities page is
  about unblocking publication rather than tidying records.
- **A financial policy is never edited.** Publishing writes a new version and closes the old one, so
  every historical charge still points at the rule it was actually charged under.
- **Restoring an archived country brings it back unpublished.** Publishing is a second decision, so
  a country retired for a reason does not reappear in front of readers because somebody undid the
  retirement.
- **Registration is not coverage.** A settlement provider being registered says the deployment does
  payouts somewhere; whether one can be routed is a separate answer, and it is the one the money
  page reports.
- **A configured ranking key nothing implements adds a silent zero** to every score on its surface,
  and a policy key nothing implements enforces nothing. Neither reports an error anywhere, so the
  ranking page leads with that rather than with the weights.
- **A published learning path with no required steps cannot be finished**, so the platform can never
  tell anybody they are ready. It is a reading list wearing the shape of a checklist.
- **A mission with no emergency number looks like a complete record** until the moment somebody
  needs that field, which is the worst moment to find out.
- **Visa advice is either the authority's or our reading of the authority's.** Those are not the
  same claim, and the page labels which.
- **A job advert demanding money flags on the first report.** `Scam` and `FeeRequested` do not wait
  for a second reporter; every other reason does. Recruitment fraud takes from somebody who has
  just arrived and has nobody to ask whether being charged for a visa is normal.
- **Flagging a job advert does not hide it.** It stays up and a moderator looks at it, because
  taking somebody's advert down on two anonymous reports would make that queue a weapon.
- **One decision closes every open report about the same job advert**, as in marketplace. The
  employer's upheld-report count across all their adverts is on every card, because a pattern of
  charging candidates is what recruitment fraud looks like and it is invisible on one card.
- **Taking up a creator's application reserves it for nobody.** It is the step the platform wants
  before an approval or a refusal, and another reviewer can still decide it.
- **Approving a creator does not check the requirements again.** That happened when they applied. The
  page counts them as they are today, and says so when one is no longer met.
- **A creator can appeal once, and never to whoever refused them.** After a suspension they can
  neither appeal nor apply again, and nothing in the console lifts it. They can still publish.
- **The day a creator should answer by does nothing when it passes.** The creator is shown it, and
  the application waits until they answer.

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
| Jobs posting | `Hide`, `Unhide`, `Flag`, `Note` — verbs, unlike community-life's states |
| Insight | `Approve`, `Reject`, `Retire` |
| Creator application | `review`, `more-information`, `approve`, `reject`, `suspend` |

## Gates

```bash
npm run check
```

That runs, in order:

- `npx tsc --noEmit`
- `npm run lint`
- `node scripts/check-permissions.mjs` — every permission string the console gates on, checked
  against the platform's own permission constants. A permission the platform does not have is the
  quietest possible bug here: the console hides a section, nobody sees an error, and the page simply
  never appears for anybody. It happened three times while this console was being written.
- `node scripts/check-routes.mjs` — every API path the console calls, checked against the platform's
  route table. A path the platform does not serve is a 404 the console renders as "The platform has
  no record of that", which is indistinguishable from an empty queue.

Both checks skip themselves with a note when the backend is not checked out beside this repository.
They fail when a path was given and nothing is there. Both are mutation-checked: a single-character
typo in a permission or a path makes them exit 1 and name the file.

`.github/workflows/ci.yml` runs all of these on every pull request, against the backend's `master`.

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

## What cannot be built

Some staff capabilities the platform declares gate no route at all. A permission with no endpoint
is a capability nobody can exercise and nobody can be refused — the console can neither offer it
nor explain its absence, and a correct refusal looks exactly like a missing feature.

Found by reading every `RequireAuthorization` and every handler-level `[Authorize(Permission = …)]`
against the declared permission constants (100 of 330 declared strings gate nothing; most of those
are configuration section names, and these are the staff ones that are not):

| Declared | What it claims to allow |
| --- | --- |
| `trust:queue:manage` | Assign and escalate moderation queue items. |
| `trust:badge:manage` | Award or revoke a badge outside the automatic rules. |
| `conversations:moderate` | Moderate direct messages. |
| `community:administer` | Manage reactions and audience rules. |
| `location:catalog:manage` | Amend the geographic catalogue. |
| `providers:catalog:administer` | Manage the service category catalogue. |
| `providers:statistics:read` | Read a provider's statistics. |
| `notifications.catalog:manage` | Manage notification categories and routing rules. |
| `marketplace:listing:feature`, `marketplace:listing:edit:any`, `marketplace:seller:manage:any` | Feature and edit any listing; manage any seller. |
| `community-life:organization:verify`, `community-life:event:edit:any` | Confirm an organization; edit any event. |
| `recommendations.candidates:read`, `recommendations.operations:run` | Inspect the candidate projection; run a sweep by hand. |

`jobs:moderate` and `jobs:report` were the worst entry on this list and left it on 19 September
2026. Jobs was the only vertical with no way to report anything: a member who found a scam advert
could not say so and staff could not take it down. `providers:administer` left the same day, when
featuring gave it a route. The four staff identity permissions — read any user, read any security
events, revoke any session, assign roles — were on it until earlier the same week.

## What is deliberately absent

Levers rather than queues, which belong where somebody has to mean it: engaging the kill switch,
setting a feature flag, replaying a dead letter, changing platform configuration.

Buildable and not yet built: knowledge curation (the featured shelf per country), knowledge
categories, wallet provisioning and credit grants, public holidays, and the financial product
catalogue.
