'use client';

import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';

/**
 * Reveal-on-scroll.
 *
 * One IntersectionObserver per element, disconnected the moment it fires — the
 * animation happens once and then costs nothing. The CSS in globals.css carries
 * the actual transition and short-circuits it under `prefers-reduced-motion`.
 *
 * The element is rendered with `data-revealed="true"` when JavaScript has not
 * yet run, so a visitor with scripting disabled sees the content rather than a
 * page of invisible sections.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  delay = 0,
  className = '',
  id,
}: {
  children: ReactNode;
  as?: ElementType;
  /** Stagger, in milliseconds. Kept small; a long stagger reads as a slow page. */
  delay?: number;
  className?: string;
  /** Anchor target, where the revealed element is also a deep-link destination. */
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    setArmed(true);
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal ${className}`}
      data-revealed={!armed || revealed ? 'true' : 'false'}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
