import type { Metadata } from 'next';

import { PageHeader, SectionHeader } from '@/components/ui/SectionHeader';
import { Aurora, Container, Section } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { NoteCard, ValueCard } from '@/components/marketing/Cards';
import { DownloadCTA } from '@/components/marketing/DownloadCTA';
import { ArrowLink, ButtonLink } from '@/components/ui/Button';

import { metadataFor } from '@/lib/seo';
import { MISSION, PRINCIPLES, STORY, VISION } from '@/content/brand';
import { AUDIENCES } from '@/content/audiences';

export const metadata: Metadata = metadataFor('about');

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Diaspora"
        title={
          <>
            Living abroad changes your address. It does not have to change your{' '}
            <span className="text-gradient">sense of belonging.</span>
          </>
        }
        lede="Diaspora is a platform for people living away from where they call home. This is why it exists, what it is trying to do, and where it is going."
      >
        <ButtonLink
          href="/download"
          variant="primary"
          size="large"
          event="download_cta_click"
          eventPayload={{ context: 'about-header' }}
        >
          Get the app
        </ButtonLink>
      </PageHeader>

      {/* ── The story ────────────────────────────────────────────────────── */}
      <Section tone="page" labelledBy="story-heading">
        <Container width="prose">
          <SectionHeader eyebrow="The problem" title="Knowing who to ask" id="story-heading" />
          <div className="mt-10 space-y-6">
            {STORY.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph} delay={Math.min(index, 3) * 55}>
                <p className="text-lg leading-relaxed text-fg-secondary">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Mission ──────────────────────────────────────────────────────── */}
      <Section id="mission" tone="amber" size="loose" labelledBy="mission-heading">
        <Aurora variant="soft" />
        <Container width="prose" className="relative">
          <Reveal>
            <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-800">
              <span aria-hidden="true" className="h-px w-7 bg-amber-500" />
              Our mission
            </p>
            <h2
              id="mission-heading"
              className="text-balance text-[1.75rem] leading-[1.18] text-fg sm:text-4xl"
            >
              {MISSION.statement}
            </h2>
          </Reveal>
          <div className="mt-8 space-y-5">
            {MISSION.supporting.map((paragraph) => (
              <Reveal key={paragraph}>
                <p className="text-lg leading-relaxed text-fg-muted">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Vision ───────────────────────────────────────────────────────── */}
      <Section id="vision" tone="page" labelledBy="vision-heading">
        <Container width="prose">
          <Reveal>
            <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-800">
              <span aria-hidden="true" className="h-px w-7 bg-amber-500" />
              Our vision
            </p>
            <h2
              id="vision-heading"
              className="text-balance text-[1.75rem] leading-[1.18] text-fg sm:text-4xl"
            >
              {VISION.statement}
            </h2>
          </Reveal>
          <div className="mt-8 space-y-5">
            {VISION.supporting.map((paragraph) => (
              <Reveal key={paragraph}>
                <p className="text-lg leading-relaxed text-fg-muted">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* ── Philosophy ───────────────────────────────────────────────────── */}
      <Section tone="sunken" labelledBy="philosophy-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="What we believe"
            title="Seven things that decide how this gets built"
            id="philosophy-heading"
            lede="These are not values on a wall. Each one has cost us a feature, a shortcut or a number we could have printed."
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

          <div className="mt-12">
            <ArrowLink href="/community">How this plays out in the community</ArrowLink>
          </div>
        </Container>
      </Section>

      {/* ── Who it is for ────────────────────────────────────────────────── */}
      <Section tone="page" labelledBy="for-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Who it is for"
            title="Anyone living away from home"
            id="for-heading"
            lede="Whether you arrived last week or fifteen years ago, and whichever side of the exchange you are on."
          />

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((audience, index) => (
              <NoteCard
                key={audience.id}
                title={audience.title}
                delay={Math.min(index, 7) * 40}
              >
                {audience.promise}
              </NoteCard>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── The product ──────────────────────────────────────────────────── */}
      <Section tone="teal" labelledBy="product-heading">
        <Container width="prose">
          <SectionHeader
            eyebrow="The product"
            title="Not a plan. A built thing."
            id="product-heading"
            lede="Diaspora is a working mobile application with hundreds of screens across housing, jobs, marketplace, community life, knowledge, messaging, maps, wallet and trust. Every image on this site is a capture of it running."
          />
          <div className="mt-8">
            <ArrowLink href="/features">See what it does</ArrowLink>
          </div>
        </Container>
      </Section>

      <DownloadCTA
        headline="Living abroad should not mean living disconnected."
        body="That is the whole idea. Everything else is implementation."
        context="about-final"
        size="large"
        secondary={{ label: 'See what it does', href: '/features' }}
      />
    </>
  );
}
