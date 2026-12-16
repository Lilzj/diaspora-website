import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { ConsoleNav } from '@/components/admin/ConsoleNav';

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

  const sections = navFor(session.permissions, session.role);

  return (
    <div className="min-h-dvh bg-stone-50">
      <ConsoleNav
        sections={sections}
        name={session.name ?? ''}
        role={session.role ?? ''}
        signOut={signOutAction}
      />

      {/* The sidebar is fixed, so the page is inset past it rather than laid out
          beside it — a long queue then scrolls under a navigation that stays
          put. Below `lg` the sidebar is off-canvas and the inset goes away. */}
      <div className="lg:pl-[17rem]">
        {/* `max-w-6xl`, not `7xl`. The member lookup was one short field alone
            in a nineteen-hundred-pixel row, which reads as a page that failed
            to load rather than a page with one question on it. */}
        <main className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-9">{children}</main>
      </div>
    </div>
  );
}
