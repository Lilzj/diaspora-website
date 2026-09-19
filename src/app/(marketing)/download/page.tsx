import type { Metadata } from 'next';

import { SectionHeader, Eyebrow } from '@/components/ui/SectionHeader';
import { Aurora, Container, Section } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { NoteCard } from '@/components/marketing/Cards';
import { AppStoreButtons } from '@/components/marketing/AppStoreButtons';
import { ScreenshotDevice } from '@/components/marketing/ScreenshotDevice';
import { FaqList } from '@/components/marketing/Faq';
import { ArrowLink } from '@/components/ui/Button';

import { metadataFor } from '@/lib/seo';
import { DOWNLOAD } from '@/content/download';
import { STORE_LISTINGS } from '@/content/site';
import { faqsByTopic } from '@/content/faqs';
import { BRAND } from '@/content/brand';

export const metadata: Metadata = metadataFor('download');

export default function DownloadPage() {
  return (
    <>
      {/* ── The download hero. This page has one job. ─────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-stone-50 via-page to-page pt-32 pb-20 sm:pt-40 sm:pb-24">
        <Aurora variant="hero" />

        <Container width="wide" className="relative">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
            <Reveal>
              <Eyebrow>Get the app</Eyebrow>
              <h1 className="text-balance text-[2.75rem] leading-[1.02] text-fg sm:text-6xl lg:text-display">
                Download <span className="text-gradient">Diaspora</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-fg-muted sm:text-xl">
                {DOWNLOAD.intro}
              </p>

              <div className="mt-10">
                <AppStoreButtons context="download-hero" />
              </div>

              <ul className="mt-10 space-y-1.5">
                {STORE_LISTINGS.map((listing) => (
                  <li key={listing.platform} className="text-sm text-fg-faint">
                    <span className="font-semibold text-fg-muted">{listing.store}: </span>
                    {listing.requirement}
                  </li>
                ))}
              </ul>
            </Reveal>

            <div className="relative flex items-end justify-center lg:justify-end">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 mx-auto size-[26rem] self-center rounded-full bg-gradient-to-br from-amber-200/40 to-teal-200/30 blur-3xl"
              />
              <div aria-hidden="true" className="hidden -mr-20 rotate-[-7deg] opacity-90 sm:block">
                <ScreenshotDevice id="guides" size="md" alt="" tilt />
              </div>
              <div className="relative z-10">
                <ScreenshotDevice id="discover" size="xl" priority />
              </div>
              <div aria-hidden="true" className="hidden -ml-20 rotate-[7deg] opacity-90 sm:block">
                <ScreenshotDevice id="wallet" size="md" alt="" tilt />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Why it is worth installing ───────────────────────────────────── */}
      <Section tone="page" labelledBy="benefits-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="What you get"
            title="What Diaspora gives you"
            id="benefits-heading"
            lede={BRAND.shortDescription}
          />

          <ul className="mt-14 grid gap-4 sm:grid-cols-2">
            {DOWNLOAD.benefits.map((benefit, index) => (
              <NoteCard key={benefit.title} title={benefit.title} delay={Math.min(index, 3) * 50}>
                {benefit.detail}
              </NoteCard>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── Getting started ──────────────────────────────────────────────── */}
      <Section tone="amber" labelledBy="start-heading">
        <Aurora variant="soft" />
        <Container width="wide" className="relative">
          <SectionHeader
            eyebrow="Getting started"
            title="Five steps, a few minutes"
            id="start-heading"
            align="center"
          />

          <ol className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DOWNLOAD.steps.map((step, index) => (
              <Reveal as="li" key={step.title} delay={Math.min(index, 4) * 50}>
                <div className="flex h-full flex-col rounded-3xl border border-hairline bg-page p-6 shadow-[var(--shadow-card)]">
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-sm font-bold text-stone-900"
                  >
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-fg">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-snug text-fg-muted">
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>

          <div className="mt-12 flex justify-center">
            <ArrowLink href="/features#how-it-works">See each step with the actual screens</ArrowLink>
          </div>
        </Container>
      </Section>

      {/* ── Download FAQ ─────────────────────────────────────────────────── */}
      <Section tone="page" labelledBy="faq-heading">
        <Container width="prose">
          <SectionHeader
            eyebrow="Questions"
            title="Before you install"
            id="faq-heading"
            align="center"
          />
          <FaqList faqs={faqsByTopic('download')} />
        </Container>
      </Section>

      {/* ── Final store row ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-page py-20 sm:py-28">
        <Container>
          <Reveal className="gradient-edge relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-amber-50 via-stone-50 to-page px-6 py-16 text-center sm:rounded-[2.5rem] sm:px-12 sm:py-20">
            <Aurora variant="soft" />
            <div className="relative mx-auto max-w-3xl">
              <h2 className="text-balance text-[2rem] leading-[1.06] text-fg sm:text-5xl lg:text-display">
                Find your people. Find opportunities.{' '}
                <span className="text-gradient">Feel at home.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
                Free to download. Free to use. Android and iPhone.
              </p>
              <div className="mt-10 flex justify-center">
                <AppStoreButtons context="download-final" />
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
