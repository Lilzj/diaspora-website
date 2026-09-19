import type { Metadata } from 'next';

import { PageHeader, SectionHeader } from '@/components/ui/SectionHeader';
import { Aurora, Container, Section } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { NoteCard, ValueCard } from '@/components/marketing/Cards';
import { CaptionedScreenshot } from '@/components/marketing/ScreenshotDevice';
import { DownloadCTA } from '@/components/marketing/DownloadCTA';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';

import { metadataFor } from '@/lib/seo';
import { PRINCIPLES, STORY } from '@/content/brand';
import { ENFORCEMENT, GUIDELINES, TRUST_MODEL } from '@/content/guidelines';

export const metadata: Metadata = metadataFor('community');

/** Ways to participate. Concrete acts, not "engage with the community". */
const CONTRIBUTIONS = [
  { title: 'Write a guide', detail: 'The thing you spent a week working out. Registering somewhere, dealing with a form, which office and what to bring.' },
  { title: 'Answer the question', detail: 'You have answered it in a group chat four times. Answer it once here and it stays answered.' },
  { title: 'Run an event', detail: 'A dinner, a language swap, a seminar. Put it where people can find it.' },
  { title: 'List the spare room', detail: 'To somebody who will actually fit, rather than to whoever replies first.' },
  { title: 'Post the role', detail: 'If you are hiring, hire from the community that is already around you.' },
  { title: 'Review honestly', detail: 'Good and bad. A directory without honest reviews is just a phone book.' },
  { title: 'Report what is wrong', detail: 'Even when it did not cost you anything. It will cost the next person.' },
  { title: 'Moderate', detail: 'Members with standing in their community can help work the moderation queue.' },
];

const PRIVACY_CONTROLS = [
  { title: 'Location precision', detail: 'Show an exact point, or a general area. Listings still work; your address does not become public.' },
  { title: 'What your verification reveals', detail: 'You choose who can see which of your checks. Verified does not have to mean visible.' },
  { title: 'Your phone number', detail: 'Messaging happens in the app. You never have to hand your number to a stranger to arrange a viewing.' },
  { title: 'Devices and sessions', detail: 'See everywhere you are signed in, and end a session you do not recognise.' },
  { title: 'Security activity', detail: 'A record of the sign-ins and changes on your account.' },
  { title: 'Your audit log', detail: 'Every moderation action taken on your account, visible to you, with the reason.' },
];

export default function CommunityPage() {
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title={
          <>
            A platform is just a room. The <span className="text-gradient">community</span> is what
            happens in it.
          </>
        }
        lede="Almost everything useful on Diaspora was put there by a member. These are the principles it is built on, the rules everyone is held to, and how trust and safety actually work."
      >
        <ButtonLink
          href="/download"
          variant="primary"
          size="large"
          event="download_cta_click"
          eventPayload={{ context: 'community-header' }}
        >
          Join your community
        </ButtonLink>
      </PageHeader>

      {/* ── Belonging ────────────────────────────────────────────────────── */}
      <Section tone="page" labelledBy="belonging-heading">
        <Container width="prose">
          <SectionHeader eyebrow="Belonging" title={STORY.headline} id="belonging-heading" />
          <div className="mt-10 space-y-6">
            {STORY.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph} delay={Math.min(index, 3) * 55}>
                <p className="text-lg leading-relaxed text-fg-secondary">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── The seven principles ─────────────────────────────────────────── */}
      <Section id="principles" tone="sunken" labelledBy="principles-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Our principles"
            title="Seven things we hold to"
            id="principles-heading"
            lede="Each of these has cost us something — a feature, a shortcut, or a number we could have printed and did not."
          />

          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle, index) => (
              <ValueCard
                key={principle.id}
                principle={principle}
                index={index}
                delay={Math.min(index, 5) * 50}
              />
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── Participation ────────────────────────────────────────────────── */}
      <Section id="participate" tone="amber" labelledBy="participate-heading">
        <Aurora variant="soft" />
        <Container width="wide" className="relative">
          <SectionHeader
            eyebrow="Participation"
            title="Diaspora is not something you only consume"
            id="participate-heading"
            lede="Every member can be a contributor. Most of what makes the platform worth opening was put there by somebody who was new not long ago."
          />

          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONTRIBUTIONS.map((item, index) => (
              <NoteCard key={item.title} title={item.title} delay={Math.min(index, 7) * 40}>
                {item.detail}
              </NoteCard>
            ))}
          </ul>

          <div className="mt-12">
            <ArrowLink href="/features#creators">
              If you want to contribute knowledge, start here
            </ArrowLink>
          </div>
        </Container>
      </Section>

      {/* ── Trust & Safety ───────────────────────────────────────────────── */}
      <Section id="trust" tone="page" size="loose" labelledBy="trust-heading">
        <Container width="wide">
          <div className="grid gap-14 lg:grid-cols-[1.25fr_auto] lg:items-center lg:gap-16">
            <SectionHeader
              eyebrow="Trust & Safety"
              title={TRUST_MODEL.headline}
              id="trust-heading"
              lede={TRUST_MODEL.intro}
            />
            <Reveal delay={60} className="hidden lg:block">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-gradient-to-br from-amber-200/35 to-teal-200/25 blur-3xl"
                />
                <CaptionedScreenshot
                  id="trust-center"
                  size="md"
                  caption="Every check, and exactly which ones you have completed."
                />
              </div>
            </Reveal>
          </div>

          <div className="mt-16 space-y-4">
            {TRUST_MODEL.pillars.map((pillar, index) => (
              <Reveal as="article" key={pillar.id} delay={Math.min(index, 4) * 50}>
                <div
                  id={pillar.id}
                  className="scroll-mt-32 rounded-3xl border border-hairline bg-raised p-7 shadow-[var(--shadow-card)] sm:p-9"
                >
                  <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-12">
                    <div>
                      <h3 className="text-xl font-bold text-fg">{pillar.title}</h3>
                      <p className="mt-2 text-[0.9375rem] font-semibold text-amber-800">
                        {pillar.summary}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.9375rem] leading-relaxed text-fg-muted">
                        {pillar.detail}
                      </p>
                      <p className="mt-4 rounded-2xl bg-coral-50 px-4 py-3 text-[0.9375rem] leading-relaxed text-fg-secondary">
                        <span className="font-bold">What it does not mean: </span>
                        {pillar.limit}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Staying safe ─────────────────────────────────────────────────── */}
      <Section tone="teal" labelledBy="advice-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Your part"
            title={TRUST_MODEL.advice.title}
            id="advice-heading"
            lede={TRUST_MODEL.advice.intro}
          />

          <ul className="mt-14 grid gap-4 lg:grid-cols-2">
            {TRUST_MODEL.advice.items.map((item, index) => (
              <Reveal as="li" key={item} delay={Math.min(index, 5) * 45}>
                <p className="flex h-full gap-3.5 rounded-2xl border border-hairline bg-page px-5 py-4 text-[0.9375rem] leading-relaxed text-fg-secondary shadow-[var(--shadow-card)]">
                  <span aria-hidden="true" className="mt-0.5 shrink-0 text-teal-600">
                    ✓
                  </span>
                  {item}
                </p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── Privacy ──────────────────────────────────────────────────────── */}
      <Section id="privacy" tone="page" labelledBy="privacy-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Privacy"
            title="You decide how visible you are"
            id="privacy-heading"
            lede="Being findable is the point of the platform. Being exposed is not, and the difference is a set of controls you own."
          />

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRIVACY_CONTROLS.map((item, index) => (
              <NoteCard key={item.title} title={item.title} delay={Math.min(index, 5) * 45}>
                {item.detail}
              </NoteCard>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── The rules, in short ──────────────────────────────────────────── */}
      <Section id="rules" tone="sunken" labelledBy="rules-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="What we ask"
            title="Eight rules, in plain language"
            id="rules-heading"
            lede="Short enough to actually read. The full version, with what breaking each one looks like, is on the guidelines page."
          />

          <ul className="mt-14 grid gap-x-12 lg:grid-cols-2">
            {GUIDELINES.map((guideline, index) => (
              <Reveal as="li" key={guideline.id} delay={Math.min(index, 7) * 35}>
                <div className="flex gap-5 border-b border-hairline py-5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 font-display text-sm font-semibold text-amber-800"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-fg">{guideline.rule}</h3>
                    <p className="mt-1 text-[0.9375rem] leading-snug text-fg-muted">
                      {guideline.summary}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>

          <div className="mt-12">
            <ArrowLink href="/community-guidelines">
              Read the full guidelines, with examples
            </ArrowLink>
          </div>
        </Container>
      </Section>

      {/* ── Enforcement ──────────────────────────────────────────────────── */}
      <Section id="enforcement" tone="page" labelledBy="enforcement-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Enforcement"
            title="What happens when a rule is broken"
            id="enforcement-heading"
            lede={ENFORCEMENT.intro}
          />

          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ENFORCEMENT.steps.map((step, index) => (
              <NoteCard key={step.title} title={step.title} delay={Math.min(index, 3) * 55}>
                {step.detail}
              </NoteCard>
            ))}
          </ol>

          <Reveal className="mt-10 max-w-2xl rounded-3xl border border-hairline bg-sunken p-7 shadow-[var(--shadow-card)]">
            <h3 className="text-base font-bold text-fg">Appeals</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">
              {ENFORCEMENT.appeal}
            </p>
          </Reveal>
        </Container>
      </Section>

      <DownloadCTA
        headline="Your community is out there."
        body="Now there is a place to find it."
        context="community-final"
        size="large"
        secondary={{ label: 'Read the guidelines', href: '/community-guidelines' }}
      />
    </>
  );
}
