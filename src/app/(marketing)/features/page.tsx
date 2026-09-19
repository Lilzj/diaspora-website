import type { Metadata } from 'next';

import { PageHeader, SectionHeader, Eyebrow } from '@/components/ui/SectionHeader';
import { Aurora, Container, Section } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { FeatureCard } from '@/components/marketing/FeatureCard';
import { NoteCard, StepCard } from '@/components/marketing/Cards';
import { StickyScene } from '@/components/marketing/StickyScene';
import { ScreenshotDevice } from '@/components/marketing/ScreenshotDevice';
import { CTASection, DownloadCTA } from '@/components/marketing/DownloadCTA';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';

import { metadataFor } from '@/lib/seo';
import { FEATURE_CATEGORIES, FEATURES, featureBySlug, featuresByCategory } from '@/content/features';
import { HOW_IT_WORKS } from '@/content/journey';

export const metadata: Metadata = metadataFor('features');

/**
 * `/features` is now the whole product story in one page: the catalogue, how it
 * works, and the three audience sections that used to be their own routes.
 * Anchors keep every one of them directly linkable.
 */
const JUMP_LINKS = [
  { label: 'Everything it does', href: '#catalogue' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'For creators', href: '#creators' },
  { label: 'For organisations', href: '#organizations' },
  { label: 'For businesses', href: '#businesses' },
];

export default function FeaturesPage() {
  const studio = featureBySlug('creator-studio')!;
  const growth = featureBySlug('creator-growth')!;
  const organizations = featureBySlug('organizations')!;
  const events = featureBySlug('events')!;
  const grow = featureBySlug('grow')!;
  const analytics = featureBySlug('analytics')!;

  return (
    <>
      <PageHeader
        eyebrow="Features"
        title={
          <>
            Everything Diaspora <span className="text-gradient">does</span>
          </>
        }
        lede={`${FEATURES.length} capabilities across nine areas of life abroad — housing, work, the marketplace, community, knowledge, messaging, place, growth and trust.`}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink
            href="/download"
            variant="primary"
            size="large"
            event="download_cta_click"
            eventPayload={{ context: 'features-header' }}
          >
            Get the app
          </ButtonLink>
        </div>
      </PageHeader>

      {/* ── Jump links. A page this long needs a way in. ──────────────────── */}
      <div className="sticky top-24 z-30 hidden justify-center px-5 lg:flex">
        <nav
          aria-label="On this page"
          className="rounded-full border border-hairline bg-page/80 px-2 py-2 shadow-[var(--shadow-card)] backdrop-blur-xl"
        >
          <ul className="flex items-center gap-1">
            {JUMP_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block rounded-full px-4 py-2.5 text-sm font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* ── The catalogue, by area of life ───────────────────────────────── */}
      <div id="catalogue" className="scroll-mt-32">
        {FEATURE_CATEGORIES.map((category, categoryIndex) => {
          const features = featuresByCategory(category.id);
          const hero = features.find((feature) => feature.screenshot);

          return (
            <Section
              key={category.id}
              id={category.id}
              tone={categoryIndex % 2 === 0 ? 'page' : 'sunken'}
              labelledBy={`${category.id}-heading`}
            >
              <Container width="wide">
                <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
                  <SectionHeader
                    eyebrow={
                      <>
                        <span aria-hidden="true">{category.icon}</span> {category.need}
                      </>
                    }
                    title={category.title}
                    id={`${category.id}-heading`}
                    lede={category.summary}
                  />

                  {hero?.screenshot ? (
                    <Reveal delay={60} className="hidden lg:block">
                      <div className="relative">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-gradient-to-br from-amber-200/30 to-teal-200/20 blur-2xl"
                        />
                        <ScreenshotDevice id={hero.screenshot} size="sm" />
                      </div>
                    </Reveal>
                  ) : null}
                </div>

                <div className="mt-14 grid gap-4 lg:grid-cols-2">
                  {features.map((feature, index) => (
                    <FeatureCard
                      key={feature.slug}
                      feature={feature}
                      delay={Math.min(index, 3) * 55}
                    />
                  ))}
                </div>
              </Container>
            </Section>
          );
        })}
      </div>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <Section id="how-it-works" tone="amber" size="loose" labelledBy="how-heading">
        <Aurora variant="soft" />
        <Container width="wide" className="relative">
          <SectionHeader
            eyebrow="How it works"
            title="From download to first connection"
            id="how-heading"
            align="center"
            lede="Six steps. The whole thing takes a few minutes."
          />

          <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS.map((step, index) => (
              <StepCard
                key={step.number}
                number={step.number}
                title={step.title}
                detail={step.detail}
                delay={Math.min(index, 5) * 55}
              />
            ))}
          </ol>

          <Reveal className="mt-14 flex flex-wrap items-center justify-center gap-6">
            {HOW_IT_WORKS.filter((step) => step.screenshot).map((step) => (
              <ScreenshotDevice key={step.number} id={step.screenshot!} size="sm" />
            ))}
          </Reveal>
        </Container>
      </Section>

      {/* ── For creators ─────────────────────────────────────────────────── */}
      <AudienceIntro
        id="creators"
        eyebrow="For creators"
        title="What you learned the hard way can make someone else’s journey easier"
        lede="You worked something out that took a week and three wrong turns. Somebody arriving next month is about to take exactly the same three wrong turns. Creator Studio is how you stop that."
      />

      <StickyScene
        eyebrow="Creator Studio"
        title="Your work, your standing, what it reached"
        lede={studio.description}
        screenshot="creator-studio"
        tone="sunken"
        points={[
          { title: 'Drafts and published work', detail: 'Everything you have written, in one place, in whatever state it is in.' },
          { title: 'What to do next', detail: 'Diaspora suggests the guide worth writing, the milestone within reach, the challenge open now.' },
          { title: 'Real reach', detail: 'Views, saves and helpful votes — how many people your work actually got to.' },
          { title: 'Your creator profile', detail: 'A page that collects your contribution and makes you findable as somebody who knows things.' },
        ]}
      />

      <Section tone="page" labelledBy="standing-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Recognition"
            title="Contribution that is recognised, not just absorbed"
            id="standing-heading"
            lede={growth.description}
          />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Creator standing', detail: 'A verified creator status built from the reach and helpfulness of what you publish.' },
              { title: 'Milestones', detail: 'Markers along the way — ten guides, a thousand people helped — that pay out in points.' },
              { title: 'Challenges', detail: 'Open briefs for guides the community actually needs and nobody has written yet.' },
              { title: 'Grants', detail: 'Support for work that would not otherwise get done.' },
              { title: 'The Academy', detail: 'How to write a guide somebody can actually follow. Structure, sourcing, keeping it current.' },
              { title: 'Rewards in your wallet', detail: 'Points earned from contributing, held in the same wallet as everything else.' },
            ].map((item, index) => (
              <NoteCard key={item.title} title={item.title} delay={Math.min(index, 5) * 45}>
                {item.detail}
              </NoteCard>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── For organisations ────────────────────────────────────────────── */}
      <AudienceIntro
        id="organizations"
        eyebrow="For organisations"
        title="Bring your community together"
        lede="You are already doing the work — the events, the announcements, the group chat with 400 people and no search. Diaspora gives it somewhere to live, and gives the people looking for you somewhere to find you."
      />

      <StickyScene
        eyebrow="Your presence"
        title="A profile people can find and follow"
        lede={organizations.description}
        screenshot="organizations"
        tone="sunken"
        points={[
          { title: 'Findable', detail: 'You appear in the community directory, filterable by category and by area, next to the other groups people are looking for.' },
          { title: 'Followable', detail: 'Members follow you, and what you publish reaches them in the app rather than being missed in a feed.' },
          { title: 'Verified', detail: 'Organisations can be verified, so a member can tell you apart from somebody using your name.' },
        ]}
      />

      <StickyScene
        eyebrow="Events"
        title="Events people can actually find"
        lede={events.description}
        screenshot="events"
        flip
        points={[
          { title: 'In three places at once', detail: 'A list, a calendar and a map — because people look for events in all three ways.' },
          { title: 'Filtered by distance', detail: 'A member two neighbourhoods away sees it. Somebody in another city is not spammed by it.' },
          { title: 'Attached to you', detail: 'Every event carries the organisation running it, so one good event grows your following.' },
        ]}
      />

      <Section tone="page" labelledBy="running-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Managing your community"
            title="Members, volunteers, decisions and money"
            id="running-heading"
            lede="The administrative side of running a community group, built into the app rather than spread across a spreadsheet, a form and a payment link."
          />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Membership programmes', detail: 'Tiers, joining rules, applications and approvals — who is a member and what that means.' },
              { title: 'Roles and permissions', detail: 'Admins, organisers and moderators, each with what they need and nothing more.' },
              { title: 'Announcements', detail: 'Reach your members where they already are, without a broadcast list to maintain.' },
              { title: 'Volunteering', detail: 'Post opportunities, manage applicants and assignments, and log hours.' },
              { title: 'Polls', detail: 'Ask your members something and see the result, rather than counting reactions in a chat.' },
              { title: 'Fundraising', detail: 'Campaigns with a target, updates and a transparent record of where the money went.' },
              { title: 'Recurring series', detail: 'A weekly class or a monthly meet-up, defined once instead of re-posted every time.' },
              { title: 'Dashboard', detail: 'Members, events, activity and how it is changing, in one view.' },
              { title: 'Impact', detail: 'What your organisation has actually done, in figures you can put in front of a funder.' },
            ].map((item, index) => (
              <NoteCard key={item.title} title={item.title} delay={Math.min(index, 5) * 45}>
                {item.detail}
              </NoteCard>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── For businesses ───────────────────────────────────────────────── */}
      <AudienceIntro
        id="businesses"
        eyebrow="For businesses and providers"
        title="Reach the community that is already around you"
        lede="Diaspora communities run on recommendation. The problem is that a recommendation only travels as far as the conversation it happened in. This makes it searchable."
      />

      <Section tone="sunken" labelledBy="why-here-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Why here"
            title="Word of mouth, but it does not evaporate"
            id="why-here-heading"
            lede="You are not competing for attention with the whole internet. You are visible to the people near you who are actively looking for exactly what you do."
          />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Intent, not impressions', detail: 'Somebody browsing the provider directory in your area is not idly scrolling. They need a thing done.' },
              { title: 'Proximity is the filter', detail: 'Distance is on every result, because for most services it is the deciding factor.' },
              { title: 'Reputation carries over', detail: 'Reviews and verification travel with your profile and keep working when you are not.' },
              { title: 'A community, not a market', detail: 'People here would rather use somebody from their own community. That is most of why they came.' },
              { title: 'One profile, many surfaces', detail: 'Provider directory, marketplace, jobs, housing — whichever of them you are actually in.' },
              { title: 'Free to be listed', detail: 'A profile and listings cost nothing. Promotion is optional and separate.' },
            ].map((item, index) => (
              <NoteCard key={item.title} title={item.title} tone="sunken" delay={Math.min(index, 5) * 45}>
                {item.detail}
              </NoteCard>
            ))}
          </ul>
        </Container>
      </Section>

      <StickyScene
        eyebrow="Grow"
        title="Promotion aimed at your community, not the whole internet"
        lede={grow.description}
        screenshot="grow"
        flip
        points={[
          { title: 'Boost a listing', detail: 'Put one thing in front of more people nearby, for a period you choose.' },
          { title: 'Featured placement', detail: 'A position at the top of your category, for the people already looking in it.' },
          { title: 'Plans', detail: 'Subscription tiers with what each one includes stated plainly, and billing and invoices in one place.' },
          { title: 'Performance', detail: 'What the campaign did, so the next one is a decision rather than a hope.' },
        ]}
      />

      <StickyScene
        eyebrow="Analytics"
        title="Understand whether it is working"
        lede={analytics.description}
        screenshot="analytics"
        tone="teal"
        points={[
          { title: 'Per role', detail: 'Whether you are a creator, a provider, an employer, a seller or a landlord — the view matches what you actually do.' },
          { title: 'Reach and engagement', detail: 'Who saw your listings, who acted on them, and how that is changing.' },
          { title: 'Saved reports', detail: 'The figures you check regularly, kept where you can get them.' },
        ]}
      />

      <Section tone="page" size="tight" labelledBy="pricing-heading">
        <Container width="prose">
          <SectionHeader
            eyebrow="What it costs"
            title="Being listed is free. Being promoted is not."
            id="pricing-heading"
            lede="Plans and prices are shown in the app, where you can see exactly what each one includes before you choose."
          />
          <ul className="mt-10 space-y-4">
            {[
              'Creating a profile, listing what you offer, receiving enquiries and collecting reviews: free.',
              'Boosting a listing, featured placement and subscription plans: paid, optional, and priced in the app.',
              'Nothing paid changes how the free experience works for the people looking at you.',
            ].map((line) => (
              <Reveal as="li" key={line}>
                <p className="flex gap-3.5 text-lg leading-relaxed text-fg-secondary">
                  <span aria-hidden="true" className="mt-1 shrink-0 text-amber-800">
                    →
                  </span>
                  {line}
                </p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>

      <CTASection
        headline="Want the rules and the values behind all this?"
        body="How the community works, what we ask of people, and how trust and safety actually operate."
        primary={{ label: 'Read about the community', href: '/community' }}
        secondary={{ label: 'Why we built it', href: '/about' }}
        context="features-community"
      />

      <DownloadCTA
        headline="Ready to explore your community?"
        body="Set your location, set your radius, and see what is actually there."
        context="features-final"
        size="large"
      />
    </>
  );
}

/**
 * The divider that opens each audience section.
 *
 * A full-width statement rather than another card grid, so a reader scrolling
 * the catalogue knows the page has changed subject.
 */
function AudienceIntro({
  id,
  eyebrow,
  title,
  lede,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lede: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-intro-heading`}
      className="relative scroll-mt-32 overflow-hidden border-y border-hairline bg-gradient-to-b from-stone-50 to-page py-20 sm:py-28"
    >
      <Aurora variant="corner" />
      <Container className="relative">
        <Reveal className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2
            id={`${id}-intro-heading`}
            className="text-balance text-[2rem] leading-[1.06] text-fg sm:text-5xl"
          >
            {title}
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted sm:text-xl">{lede}</p>
          <div className="mt-8">
            <ArrowLink href="/download">Get the app</ArrowLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
