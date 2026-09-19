import { PROBLEM, WHY_DIASPORA } from '@/content/journey';
import { Aurora, Container, Section } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/ui/Reveal';

/**
 * The problem, then the turn.
 *
 * Two bands rather than one: the questions somebody actually has, then the
 * observation that the answers are scattered. Keeping them apart is what makes
 * the second one land — a visitor has to recognise the problem before the
 * diagnosis means anything.
 */
export function ProblemSection() {
  return (
    <>
      <Section id="problem" tone="page" labelledBy="problem-heading">
        <Container>
          <SectionHeader
            eyebrow={PROBLEM.eyebrow}
            title={PROBLEM.headline}
            id="problem-heading"
          />

          {/* Each question is set large and separated by a hairline, so the
              block reads as a list of thoughts rather than a paragraph broken
              up. The counter is what gives it rhythm. */}
          <ul className="mt-14 grid gap-x-14 sm:grid-cols-2">
            {PROBLEM.questions.map((question, index) => (
              <Reveal as="li" key={question} delay={Math.min(index, 7) * 50}>
                <p className="flex items-baseline gap-4 border-b border-hairline py-5 text-lg font-medium text-fg-secondary sm:text-xl">
                  <span
                    aria-hidden="true"
                    className="font-display text-sm font-semibold text-amber-800"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {question}
                </p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="sunken" labelledBy="scattered-heading">
        <Container>
          <SectionHeader
            title={PROBLEM.turn.headline}
            id="scattered-heading"
            lede={PROBLEM.turn.close}
          />

          <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEM.turn.scattered.map((place, index) => (
              <Reveal as="li" key={place} delay={Math.min(index, 7) * 45}>
                <p className="h-full rounded-2xl border border-dashed border-hairline-strong bg-page/60 px-5 py-4 text-[0.9375rem] leading-snug text-fg-muted">
                  {place}
                </p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}

/**
 * The transition into the product. The first time the site says the word
 * "Diaspora" as an answer rather than a name, so it gets the whole band and the
 * only gradient headline on the page after the hero.
 */
export function WhyDiasporaSection() {
  return (
    <Section id="why" tone="amber" size="loose" labelledBy="why-heading">
      <Aurora variant="soft" />
      <Container className="relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2
            id="why-heading"
            className="text-balance text-[2.5rem] leading-[1.04] text-fg sm:text-6xl lg:text-display"
          >
            Diaspora <span className="text-gradient">brings it together.</span>
          </h2>
          <div className="mt-7 space-y-4 text-lg leading-relaxed text-fg-muted sm:text-xl">
            {WHY_DIASPORA.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>

        <ul className="mx-auto mt-16 grid max-w-4xl gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_DIASPORA.verbs.map((item, index) => (
            <Reveal as="li" key={item.verb} delay={Math.min(index, 5) * 65}>
              <p className="font-display text-xl font-semibold text-fg">{item.verb}</p>
              <p className="mt-1 text-[0.9375rem] leading-snug text-fg-muted">{item.detail}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
