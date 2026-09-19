import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { signOutAtPlatform } from '@/lib/admin/api';
import { LOGIN_PATH } from '@/lib/admin/config';
import { navFor } from '@/lib/admin/nav';
import { isStaff } from '@/lib/admin/permissions';
import { clearTokens, currentSession } from '@/lib/admin/session';

export const metadata: Metadata = {
  title: { default: 'Staff console', template: '%s · Diaspora staff' },
  // Nothing under /admin belongs in an index, signed in or not.
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = 'force-dynamic';

async function signOutAction(): Promise<void> {
  'use server';

  await signOutAtPlatform();
  await clearTokens();
  redirect(LOGIN_PATH);
}

/**
 * The console's frame: who is signed in, what they can work, and a way out.
 *
 * <p>
 * The sign-in page is under <code>/admin/login</code> and draws its own screen,
 * so this layout renders the frame only for a session that has one. A signed-out
 * visitor gets the bare page and the guard on each route sends them to sign in.
 * </p>
 */
export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();

  if (!session || !isStaff(session.permissions)) {
    return <>{children}</>;
  }

  const sections = navFor(session.permissions);

  return (
    <div className="min-h-dvh bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-3">
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="font-display text-lg font-semibold tracking-tight text-stone-900">
              Diaspora
            </span>
            <span className="text-[11px] font-black uppercase tracking-[0.18em] text-amber-700">
              Staff
            </span>
          </Link>

          <nav aria-label="Console" className="flex flex-wrap items-center gap-1">
            {sections.flatMap((section) =>
              section.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-1.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
                >
                  {item.label}
                </Link>
              ))
            )}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-right sm:block">
              <span className="block text-sm font-semibold leading-tight text-stone-900">
                {session.name || 'Signed in'}
              </span>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                {session.role || 'Staff'}
              </span>
            </span>
            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
