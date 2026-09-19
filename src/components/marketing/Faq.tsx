'use client';

import Link from 'next/link';
import type { Faq } from '@/content/faqs';
import { track } from '@/lib/analytics';
import { Reveal } from '@/components/ui/Reveal';

/**
 * The FAQ list.
 *
 * Built on <details>/<summary>, so it opens, closes and is announced correctly
 * with no JavaScript at all, and every answer is in the DOM for a crawler
 * whether or not it has been opened. The only script here is the conversion
 * event.
 */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <ul className="mt-12 space-y-3">
      {faqs.map((faq, index) => (
        <Reveal as="li" key={faq.id} delay={Math.min(index, 5) * 45}>
          <details
            className="group rounded-2xl border border-hairline bg-raised px-5 shadow-[var(--shadow-card)] transition-all duration-300 open:border-hairline-strong open:shadow-[var(--shadow-lift)] hover:border-hairline-strong"
            onToggle={(event) => {
              if ((event.currentTarget as HTMLDetailsElement).open) {
                track('faq_opened', { question: faq.id });
              }
            }}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-bold text-fg marker:content-none [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full border border-hairline-strong text-lg leading-none text-fg-muted transition-all duration-300 group-open:rotate-45 group-open:border-amber-500 group-open:bg-amber-50 group-open:text-amber-800"
              >
                +
              </span>
            </summary>
            <div className="pb-6 pr-8">
              {faq.answer.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted"
                >
                  {paragraph}
                </p>
              ))}
              {faq.link ? (
                <Link
                  href={faq.link.href}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 hover:text-amber-900"
                >
                  {faq.link.label}
                  <span aria-hidden="true">→</span>
                </Link>
              ) : null}
            </div>
          </details>
        </Reveal>
      ))}
    </ul>
  );
}
