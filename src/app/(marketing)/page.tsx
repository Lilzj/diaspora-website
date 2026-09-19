import type { Metadata } from 'next';

import { Hero } from '@/components/marketing/Hero';
import { ProblemSection, WhyDiasporaSection } from '@/components/marketing/ProblemSection';
import { Marquee } from '@/components/marketing/Marquee';
import { StickyScene } from '@/components/marketing/StickyScene';
import { AudienceCard, BentoTile, StepCard, ValueCard } from '@/components/marketing/Cards';
import { CaptionedScreenshot } from '@/components/marketing/ScreenshotDevice';
import { FaqList } from '@/components/marketing/Faq';
import { CTASection, DownloadCTA } from '@/components/marketing/DownloadCTA';
import { Aurora, Container, Section } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ArrowLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

import { metadataFor, faqStructuredData } from '@/lib/seo';
import { FEATURE_CATEGORIES, featureBySlug } from '@/content/features';
import { AUDIENCES } from '@/content/audiences';
import { PRINCIPLES, STORY } from '@/content/brand';
import { CTA_COPY, HOW_IT_WORKS } from '@/content/journey';
import { HOMEPAGE_FAQS } from '@/content/faqs';

export const metadata: Metadata = metadataFor('home');

/** The capabilities given a full sticky scene, in narrative order. */
const SCENES = ['community-life', 'guides', 'creator-studio', 'wallet', 'grow', 'analytics'] as const;

/** The ticker under the hero. Plain nouns — what the platform actually covers. */
const MARQUEE_ITEMS = [
  'Housing',
  'Jobs',
  'Marketplace',
  'Community events',
  'Local guides',
  'Organisations',
  'Messaging',
  'Maps',
  'Wallet',
  'Verification',
  'Reviews',
  'Neighbourhoods',
];

export default function HomePage() {
  const scenes = SCENES.map((slug) => featureBySlug(slug)!);

  return (
    <>
      <Hero />
      <Marquee items={MARQUEE_ITEMS} />
      <ProblemSection />
      <WhyDiasporaSection />

      {/* ── What can I do with Diaspora? ─────────────────────────────────── */}
      <Section id="what-you-can-do" tone="page" labelledBy="what-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="What you can do"
            title="Everything that makes a place liveable, in one app"
            id="what-heading"
            lede="Not a list of modules. The things people actually need when they are building a life somewhere new."
          />

          {/* A bento grid rather than a uniform 3×3: the first tile spans two
              columns, which stops nine identical rectangles reading as a
              spreadsheet. */}
          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CATEGORIES.map((category, index) => (
              <BentoTile
                key={category.id}
                icon={category.icon}
                title={category.title}
                need={category.need}
                summary={category.summary}
                href={`/features#${category.id}`}
                span={index === 0}
                delay={Math.min(index, 5) * 55}
              />
            ))}
          </ul>
        </Container>
      </Section>

      <CTASection
        headline={CTA_COPY.midway.headline}
        body={CTA_COPY.midway.body}
        primary={{ label: 'Get the app', href: '/download' }}
        secondary={{ label: 'See every feature', href: '/features' }}
        context="homepage-midway"
      />

      {/* ── The scenes: one capability at a time, screen pinned ───────────── */}
      <StickyScene
        id="community-life"
        eyebrow="Community Life"
        title="There is more to a community than a feed"
        lede={scenes[0].description}
        screenshot="community-life"
        tone="sunken"
        points={[
          { title: 'Events', detail: 'Cultural gatherings, seminars, mixers and language swaps near you — in a list, on a map and in a calendar.' },
          { title: 'Organisations', detail: 'A directory of the groups doing the work, each with a profile you can follow.' },
          { title: 'Saved and nearby', detail: 'Keep what you are interested in, and filter to what is actually within reach.' },
        ]}
      >
        <ArrowLink href="/features#organizations">If you run an organisation, start here</ArrowLink>
      </StickyScene>

      <StickyScene
        id="knowledge"
        eyebrow="Guides and knowledge"
        title="What you learned the hard way can make someone else’s journey easier"
        lede={scenes[1].description}
        screenshot="guides"
        flip
        points={[
          { title: 'Written by members', detail: 'People who have already registered with the doctor, dealt with the landlord, sat in that office.' },
          { title: 'Voted helpful', detail: 'The guides that actually worked rise. The ones that did not, do not.' },
          { title: 'Kept current', detail: 'Version history, so a guide can be corrected when the rule changes rather than quietly rotting.' },
        ]}
      />

      <StickyScene
        id="creators"
        eyebrow="Creators"
        title="Contribution that is recognised, not just absorbed"
        lede={scenes[2].description}
        screenshot="creator-studio"
        tone="teal"
        points={[
          { title: 'Your work in one place', detail: 'Drafts, published guides, and what to write next.' },
          { title: 'Real reach', detail: 'How many people opened it, saved it, and marked it helpful.' },
          { title: 'Standing', detail: 'Milestones, challenges and creator verification built from what you have actually contributed.' },
        ]}
      >
        <ArrowLink href="/features#creators">More for creators</ArrowLink>
      </StickyScene>

      <StickyScene
        id="wallet"
        eyebrow="Wallet"
        title="Your money on the platform, in one place"
        lede={scenes[3].description}
        screenshot="wallet"
        flip
        points={[
          { title: 'Balance and activity', detail: 'What you have, what is still clearing, and everything that has moved.' },
          { title: 'Receipts and statements', detail: 'A record for every payment, downloadable when you need it.' },
          { title: 'Giving', detail: 'Donate to a community campaign directly, with the same payment path as everything else.' },
        ]}
      />

      <StickyScene
        id="grow"
        eyebrow="Grow"
        title="Get seen by the community you are already part of"
        lede={scenes[4].description}
        screenshot="grow"
        tone="sunken"
        points={[
          { title: 'Promote what matters', detail: 'A listing, a role, an event or your whole profile — locally, not to the whole internet.' },
          { title: 'Plans and placement', detail: 'Featured positions and subscription plans, with what each one includes stated plainly.' },
          { title: 'See what it did', detail: 'Campaign performance, so promotion is a decision rather than a hope.' },
        ]}
      >
        <ArrowLink href="/features#businesses">More for businesses and providers</ArrowLink>
      </StickyScene>

      <StickyScene
        id="analytics"
        eyebrow="Analytics"
        title="Understand whether what you are doing is working"
        lede={scenes[5].description}
        screenshot="analytics"
        flip
        points={[
          { title: 'Written for decisions', detail: 'Reach, engagement and activity in language you can act on, not a dashboard to decode.' },
          { title: 'Per role', detail: 'Whether you are a creator, a provider, an employer, a seller, a landlord or an organisation.' },
          { title: 'Yours to keep', detail: 'Save the reports you check regularly, and export the figures when you need them elsewhere.' },
        ]}
      />

      {/* ── Trust ────────────────────────────────────────────────────────── */}
      <Section id="trust" tone="amber" labelledBy="trust-heading">
        <Aurora variant="corner" />
        <Container width="wide" className="relative">
          <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
            <div>
              <SectionHeader
                eyebrow="Trust & Safety"
                title="We cannot make strangers safe. We can make them less unknown."
                id="trust-heading"
                lede="No platform can guarantee that the person on the other side of a listing is who they say they are. Anyone who tells you otherwise is selling something. What we can do is give you more to go on — and act when something goes wrong."
              />
              <ul className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {[
                  ['Verification', 'Phone, identity, residency and diaspora status — four separate checks, shown separately.'],
                  ['Reputation', 'Earned from participation, and scoped per community rather than pretending to be global.'],
                  ['Reviews', 'Written by members who actually dealt with them.'],
                  ['Reporting', 'One tap from anywhere, with moderators who work the queue.'],
                ].map(([title, detail], index) => (
                  <Reveal as="li" key={title} delay={Math.min(index, 3) * 60}>
                    <p className="text-[0.9375rem] font-bold text-fg">{title}</p>
                    <p className="mt-1 text-[0.9375rem] leading-snug text-fg-muted">{detail}</p>
                  </Reveal>
                ))}
              </ul>
              <div className="mt-10">
                <ArrowLink href="/community#trust">How trust works on Diaspora</ArrowLink>
              </div>
            </div>

            <Reveal delay={80} className="flex justify-center lg:justify-end">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-gradient-to-br from-amber-200/40 to-teal-200/30 blur-3xl"
                />
                <CaptionedScreenshot
                  id="trust-center"
                  size="lg"
                  caption="Every check, and exactly which ones you have completed."
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      <CTASection
        headline={CTA_COPY.afterFeatures.headline}
        body={CTA_COPY.afterFeatures.body}
        primary={{ label: 'Get the app', href: '/download' }}
        secondary={{ label: 'How it works', href: '/features#how-it-works' }}
        context="homepage-after-features"
      />

      {/* ── Who is Diaspora for? ─────────────────────────────────────────── */}
      <Section id="audiences" tone="sunken" labelledBy="audiences-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="For people who…"
            title="Find yourself in here"
            id="audiences-heading"
            lede="Diaspora is for whoever you happen to be this year. Most people are more than one of these."
          />

          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((audience, index) => (
              <AudienceCard
                key={audience.id}
                audience={audience}
                delay={Math.min(index, 7) * 45}
              />
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── Community values ─────────────────────────────────────────────── */}
      <Section id="values" tone="page" labelledBy="values-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="What we believe"
            title={STORY.headline}
            id="values-heading"
            lede={STORY.paragraphs[3]}
          />

          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.slice(0, 4).map((principle, index) => (
              <ValueCard
                key={principle.id}
                principle={principle}
                index={index}
                delay={Math.min(index, 3) * 60}
              />
            ))}
          </ul>

          <div className="mt-12">
            <ArrowLink href="/community">All seven principles, and what they mean in practice</ArrowLink>
          </div>
        </Container>
      </Section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <Section id="how" tone="teal" labelledBy="how-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="How it works"
            title="From download to first connection"
            id="how-heading"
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

          <div className="mt-12">
            <ArrowLink href="/features#how-it-works">See it with the actual screens</ArrowLink>
          </div>
        </Container>
      </Section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <Section id="faq" tone="page" labelledBy="faq-heading">
        <Container width="prose">
          <SectionHeader
            eyebrow="Questions"
            title="The things people ask first"
            id="faq-heading"
            align="center"
          />
          <FaqList faqs={HOMEPAGE_FAQS} />
        </Container>
      </Section>

      <DownloadCTA
        headline={CTA_COPY.final.headline}
        body={CTA_COPY.final.body}
        context="homepage-final"
        size="large"
        secondary={{ label: 'Read about why we built it', href: '/about' }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData(HOMEPAGE_FAQS)),
        }}
      />
    </>
  );
}
