'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * The console's navigation, as the sections it was always grouped into.
 *
 * <p>
 * <b>The grouping is not new — the render was throwing it away.</b> `navFor` has
 * always returned People, Content, Money, Messages and Platform, and the layout
 * flattened all of it with `sections.flatMap` into one row of thirty links that
 * wrapped onto three lines. Thirty peers in alphabetical-ish order is a list to
 * search, not a structure to navigate, and it pushed the page itself below the
 * fold on a laptop.
 * </p>
 * <p>
 * A sidebar rather than a top bar because the count demands it: thirty items
 * cannot sit on one horizontal line at any width worth designing for, and a
 * console is a place somebody spends an afternoon rather than visits once —
 * which is also why the current page is marked rather than left to be inferred.
 * </p>
 */

export interface NavSection {
  title: string;
  items: readonly { href: string; label: string }[];
}

export function ConsoleNav({
  sections,
  name,
  role,
  signOut,
}: {
  sections: readonly NavSection[];
  name: string;
  role: string;
  /**
   * The server action, not a rendered form.
   *
   * Handing the `<form>` itself across the boundary made React warn that a child
   * passed from `ConsoleLayout` had no key: JSX built in a server component
   * arrives here serialised, and what arrives is an array. An action is a
   * function, crosses cleanly, and leaves the markup where the rest of the
   * markup is.
   */
  signOut: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // A tap that navigates should also close the drawer it was tapped in.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // And Escape closes it, as any layer laid over the page should.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      {/* The bar that exists only below `lg`, where the sidebar is off-canvas. */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-stone-200 bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="console-nav"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 text-stone-700 transition hover:bg-stone-100"
        >
          <span className="sr-only">Open menu</span>
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true" fill="currentColor">
            <path d="M3 5.5A1 1 0 0 1 4 4.5h12a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1Zm0 4.5a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1Zm1 3.5a1 1 0 1 0 0 2h12a1 1 0 1 0 0-2H4Z" />
          </svg>
        </button>

        <Brand />
      </div>

      {/* The scrim. Present only while the drawer is, and only on small screens. */}
      {open ? (
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-stone-900/20 lg:hidden"
        />
      ) : null}

      <div
        id="console-nav"
        className={`fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col border-r border-stone-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Shown at every width, not just `lg`. The drawer is laid over the
            bar that opened it, so on a phone this is the only brand visible
            while the drawer is up — and the close button below is the only
            way out of it that announces itself. Dismissing by tapping the
            scrim is a thing you have to already know. */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-200 px-5 py-4">
          <Brand />

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="-mr-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 lg:hidden"
          >
            <span className="sr-only">Close menu</span>
            <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true" fill="currentColor">
              <path d="M5.3 4.3a1 1 0 0 1 1.4 0L10 7.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 9l3.3 3.3a1 1 0 0 1-1.4 1.4L10 10.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 9 5.3 5.7a1 1 0 0 1 0-1.4Z" />
            </svg>
          </button>
        </div>

        {/* The one part that scrolls. Content alone runs to sixteen entries, and
            the member and the way out below must not scroll away with it. */}
        <nav aria-label="Console" className="flex-1 overflow-y-auto px-3 py-4">
          {sections.map((section) => (
            <div key={section.title} className="mb-5 last:mb-0">
              <h2 className="px-3 pb-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-stone-400">
                {section.title}
              </h2>

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  // `startsWith` so a detail page keeps its queue marked — a
                  // reviewer three clicks into a verification is still in
                  // Verification, and exact matching would say they are nowhere.
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                          active
                            ? 'bg-amber-50 text-amber-900'
                            : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-stone-200 px-4 py-3">
          <div className="mb-2.5 flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-black text-amber-800"
            >
              {initialsOf(name, role)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold leading-tight text-stone-900">
                {name || 'Signed in'}
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                {role || 'Staff'}
              </span>
            </span>
          </div>

          <form action={signOut}>
            <button
              type="submit"
              className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-baseline gap-2">
      <span className="font-display text-lg font-semibold tracking-tight text-stone-900">
        Diaspora
      </span>
      <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-700">
        Staff
      </span>
    </Link>
  );
}

/**
 * Two letters at most, and never a dash.
 *
 * <p>
 * The platform does not always know a staff member's name — this console's own
 * Admin account has none, and showed an em dash in the disc, which reads as an
 * element that failed to load rather than as a fact about the account. The role
 * is always there, so an account with no name wears the first letter of what it
 * is. Falling back to the role rather than to nothing keeps the disc meaning
 * something.
 * </p>
 */
function initialsOf(name: string, role: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length > 0) {
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  const fallback = role.trim();

  return fallback ? fallback[0].toUpperCase() : 'S';
}
