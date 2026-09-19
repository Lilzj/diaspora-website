import type { Metadata } from 'next';

import { PageHeader, SectionHeader } from '@/components/ui/SectionHeader';
import { Container, Section } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { NoteCard } from '@/components/marketing/Cards';
import { DownloadCTA } from '@/components/marketing/DownloadCTA';
import { ArrowLink } from '@/components/ui/Button';

import { metadataFor } from '@/lib/seo';
import { ENFORCEMENT, GUIDELINES } from '@/content/guidelines';

export const metadata: Metadata = metadataFor('community-guidelines');

export default function CommunityGuidelinesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Community Guidelines"
        title={
          <>
            Eight rules, and what <span className="text-gradient">breaking them</span> looks like
          </>
        }
        lede="Written to be read by somebody who is not a lawyer and is not in the mood. These apply to everyone on Diaspora, everywhere on it."
      />

      {/* ── Contents ─────────────────────────────────────────────────────── */}
      <Section tone="sunken" size="tight" labelledBy="contents-heading">
        <Container>
          <h2
            id="contents-heading"
            className="text-xs font-bold uppercase tracking-[0.16em] text-fg-faint"
          >
            The rules
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {GUIDELINES.map((guideline, index) => (
              <li key={guideline.id}>
                <a
                  href={`#${guideline.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page px-4 py-2 text-sm font-semibold text-fg-secondary shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:border-hairline-strong hover:text-fg"
                >
                  <span aria-hidden="true" className="font-display text-xs text-amber-800">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {guideline.rule}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* ── The rules in full ────────────────────────────────────────────── */}
      <Section tone="page" labelledBy="rules-heading">
        <Container width="prose">
          <h2 id="rules-heading" className="sr-only">
            The guidelines in full
          </h2>

          <ol className="space-y-16">
            {GUIDELINES.map((guideline, index) => (
              <Reveal as="li" key={guideline.id} id={guideline.id} className="scroll-mt-32">
                <article>
                  <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-800">
                    <span aria-hidden="true" className="h-px w-7 bg-amber-500" />
                    Rule {index + 1}
                  </p>
                  <h3 className="mt-4 text-[1.75rem] leading-[1.14] text-fg sm:text-4xl">
                    {guideline.rule}
                  </h3>
                  <p className="mt-3 text-lg font-semibold text-fg-secondary">
                    {guideline.summary}
                  </p>
                  <p className="mt-4 text-[1.0625rem] leading-relaxed text-fg-muted">
                    {guideline.detail}
                  </p>

                  <div className="mt-6 rounded-2xl border border-hairline bg-sunken p-6">
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-fg-faint">
                      What crossing this line looks like
                    </h4>
                    <ul className="mt-3.5 space-y-2.5">
                      {guideline.examples.map((example) => (
                        <li
                          key={example}
                          className="flex gap-3 text-[0.9375rem] leading-snug text-fg-secondary"
                        >
                          <span aria-hidden="true" className="shrink-0 text-coral-700">
                            ✕
                          </span>
                          {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </ol>
        </Container>
      </Section>

      {/* ── Enforcement ──────────────────────────────────────────────────── */}
      <Section tone="sunken" labelledBy="enforcement-heading">
        <Container width="wide">
          <SectionHeader
            eyebrow="Enforcement"
            title="What happens when someone breaks one"
            id="enforcement-heading"
            lede={ENFORCEMENT.intro}
          />

          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ENFORCEMENT.steps.map((step, index) => (
              <NoteCard
                key={step.title}
                title={step.title}
                tone="sunken"
                delay={Math.min(index, 3) * 55}
              >
                {step.detail}
              </NoteCard>
            ))}
          </ol>

          <Reveal className="mt-10 max-w-2xl rounded-3xl border border-hairline bg-page p-7 shadow-[var(--shadow-card)]">
            <h3 className="text-base font-bold text-fg">If we get it wrong</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">
              {ENFORCEMENT.appeal}
            </p>
          </Reveal>

          <div className="mt-12 flex flex-wrap gap-8">
            <ArrowLink href="/community#trust">How verification and reporting work</ArrowLink>
            <ArrowLink href="/community#principles">The principles behind these rules</ArrowLink>
          </div>
        </Container>
      </Section>

      <DownloadCTA
        headline="A community platform has to protect its people."
        body="These rules are the floor. The app gives you the tools to hold it."
        context="guidelines-final"
      />
    </>
  );
}
