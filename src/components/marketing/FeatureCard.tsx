'use client';

import type { Feature } from '@/content/features';
import { Reveal } from '@/components/ui/Reveal';

/** One capability, as a card. */
export function FeatureCard({
  feature,
  delay = 0,
  showBenefits = true,
}: {
  feature: Feature;
  delay?: number;
  showBenefits?: boolean;
}) {
  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <Reveal as="article" delay={delay} className="h-full">
      <div
        onPointerMove={onPointerMove}
        className="spotlight relative flex h-full flex-col rounded-3xl border border-hairline bg-raised p-6 shadow-[var(--shadow-card)] transition-all duration-500 hover:-translate-y-1 hover:border-hairline-strong hover:shadow-[var(--shadow-lift)] sm:p-8"
      >
        <h3 className="text-xl font-bold text-fg">{feature.name}</h3>

        <p className="mt-3 text-[0.9375rem] font-semibold leading-snug text-fg-secondary">
          {feature.headline}
        </p>

        <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">
          {feature.description}
        </p>

        {showBenefits && feature.benefits.length > 0 ? (
          <ul className="mt-6 space-y-2.5 border-t border-hairline pt-6">
            {feature.benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex gap-3 text-[0.9375rem] leading-snug text-fg-secondary"
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.4rem] size-1.5 shrink-0 rounded-full bg-gradient-to-br from-amber-400 to-coral-500"
                />
                {benefit}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Reveal>
  );
}
