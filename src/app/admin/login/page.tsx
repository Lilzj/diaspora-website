import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { signIn } from '@/lib/admin/api';
import { CONSOLE_HOME, LOGIN_PATH } from '@/lib/admin/config';
import { isStaff } from '@/lib/admin/permissions';
import { currentSession, storeTokens } from '@/lib/admin/session';

export const metadata: Metadata = {
  title: 'Staff sign-in',
  // A sign-in page has nothing to offer a search engine, and being found is not
  // a feature here.
  robots: { index: false, follow: false },
};

/** A console page is never a cached one. */
export const dynamic = 'force-dynamic';

/** Only a path on this origin: a crafted `next` must not bounce anybody elsewhere. */
function safeNext(value: FormDataEntryValue | string | null | undefined): string {
  const path = typeof value === 'string' ? value : '';
  return path.startsWith('/') && !path.startsWith('//') ? path : CONSOLE_HOME;
}

/**
 * Signs a staff member in.
 *
 * <p>
 * The password is read from the form, sent to the platform from the server, and
 * kept nowhere: what comes back is a token pair written into httpOnly cookies the
 * browser cannot read. The password does not survive the request.
 * </p>
 */
async function signInAction(formData: FormData): Promise<void> {
  'use server';

  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const next = safeNext(formData.get('next'));

  const fail = (message: string): never =>
    redirect(`${LOGIN_PATH}?error=${encodeURIComponent(message)}&next=${encodeURIComponent(next)}`);

  if (!email || !password) {
    fail('Enter your email address and password.');
  }

  const result = await signIn(email, password);

  if (!result.ok) {
    fail(result.message);
    return;
  }

  await storeTokens(result.data.tokens);

  const session = await currentSession();

  if (!session || !isStaff(session.permissions)) {
    // The credentials were right and the account simply is not staff. Saying so
    // plainly beats signing somebody in and showing them an empty console.
    fail('That account is not a staff account. Ask an administrator to grant you a staff role.');
  }

  redirect(next);
}

export default async function StaffLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const session = await currentSession();

  if (session && isStaff(session.permissions)) {
    redirect(safeNext(next));
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-stone-50 px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-700">
            Diaspora
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-900">
            Staff console
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            For the people who review verifications, answer reports and keep the platform
            running. Everything done here is recorded against your account.
          </p>
        </div>

        <form
          action={signInAction}
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <input type="hidden" name="next" value={safeNext(next)} />

          {error ? (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
            >
              {error}
            </p>
          ) : null}

          <label className="block text-sm font-semibold text-stone-800" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
          />

          <label className="mt-5 block text-sm font-semibold text-stone-800" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
          />

          <button
            type="submit"
            className="mt-6 w-full rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2"
          >
            Sign in
          </button>
        </form>

        <p className="mt-6 text-xs leading-relaxed text-stone-500">
          Staff sign in with an email address and a password. The one-time code the app leads
          with sends the code to a phone, which is no use at a desk.
        </p>
      </div>
    </main>
  );
}
