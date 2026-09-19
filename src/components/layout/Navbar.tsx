'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { PRIMARY_NAV, SECONDARY_NAV } from '@/content/navigation';
import { track } from '@/lib/analytics';

/**
 * The site header.
 *
 * A floating pill rather than a full-width bar: it detaches from the top edge on
 * scroll, narrows, and picks up a frosted background and a shadow. A hairline
 * progress bar across the bottom tracks how far down the page the reader is,
 * which on pages this long is genuinely useful rather than decorative.
 */
export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, y / scrollable) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Route changes close the drawer. Without this, tapping a link leaves the
  // drawer open over the page it just navigated to.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`relative mx-auto w-full max-w-6xl rounded-2xl transition-all duration-500 ${
          scrolled || open
            ? 'border border-hairline bg-page/80 shadow-[0_8px_32px_-12px_rgba(26,23,19,0.15)] backdrop-blur-xl'
            : 'border border-transparent bg-transparent'
        }`}
      >
        <nav
          aria-label="Main"
          className="flex h-14 items-center gap-6 px-3 sm:h-16 sm:px-5"
        >
          <Logo className="shrink-0" />

          <ul className="ml-auto hidden items-center gap-1 md:flex">
            {PRIMARY_NAV.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      active ? 'text-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    {link.label}
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-amber-500 to-coral-500"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="/download"
            onClick={() => track('download_cta_click', { context: 'navbar' })}
            className="ml-auto hidden rounded-full bg-stone-900 px-5 py-2.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-10px_rgba(26,23,19,0.7)] md:ml-0 md:block"
          >
            Get the app
          </Link>

          <MobileMenuButton open={open} onToggle={() => setOpen((value) => !value)} />
        </nav>

        {/* Reading progress. Decorative — the same information is available from
            the scrollbar, so it is hidden from assistive technology. */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-3 bottom-0 h-px overflow-hidden rounded-full transition-opacity duration-500 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className="h-full origin-left bg-gradient-to-r from-amber-500 via-coral-500 to-teal-500"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>

        <MobileNav open={open} pathname={pathname} onClose={() => setOpen(false)} />
      </div>
    </header>
  );
}

function MobileMenuButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!open) track('nav_open_mobile');
        onToggle();
      }}
      aria-expanded={open}
      aria-controls="mobile-nav"
      className="ml-auto flex items-center gap-2 rounded-full border border-hairline-strong bg-page/70 px-4 py-2.5 text-sm font-bold text-fg backdrop-blur-sm md:hidden"
    >
      <span className="grid gap-[5px]" aria-hidden="true">
        <span
          className={`block h-[2px] w-4 bg-current transition-transform duration-300 ${
            open ? 'translate-y-[7px] rotate-45' : ''
          }`}
        />
        <span
          className={`block h-[2px] w-4 bg-current transition-opacity duration-300 ${
            open ? 'opacity-0' : ''
          }`}
        />
        <span
          className={`block h-[2px] w-4 bg-current transition-transform duration-300 ${
            open ? '-translate-y-[7px] -rotate-45' : ''
          }`}
        />
      </span>
      {open ? 'Close' : 'Menu'}
    </button>
  );
}

/**
 * The mobile drawer.
 *
 * Escape closes it, the body stops scrolling behind it, and focus moves into it
 * on open so the next Tab lands on the first link rather than back at the top of
 * the page.
 */
function MobileNav({
  open,
  onClose,
  pathname,
}: {
  open: boolean;
  onClose: () => void;
  pathname: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    panelRef.current?.querySelector<HTMLElement>('a')?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div
      id="mobile-nav"
      ref={panelRef}
      hidden={!open}
      className="max-h-[calc(100dvh-6rem)] overflow-y-auto border-t border-hairline px-4 pb-6 md:hidden"
    >
      <ul className="pt-2">
        {[...PRIMARY_NAV, ...SECONDARY_NAV].map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="flex flex-col gap-0.5 border-b border-hairline py-4 last:border-0"
            >
              <span
                className={`text-base font-bold ${
                  pathname === link.href ? 'text-amber-800' : 'text-fg'
                }`}
              >
                {link.label}
              </span>
              {link.description ? (
                <span className="text-sm text-fg-faint">{link.description}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/download"
        onClick={() => track('download_cta_click', { context: 'mobile-nav' })}
        className="mt-5 block rounded-full bg-gradient-to-br from-amber-400 to-amber-600 px-6 py-3.5 text-center text-base font-bold text-stone-900"
      >
        Get the app
      </Link>
    </div>
  );
}
