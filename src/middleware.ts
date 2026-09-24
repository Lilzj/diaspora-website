import { NextResponse, type NextRequest } from 'next/server';

import { deleteChunked, readChunked, writeChunked } from './lib/admin/token-cookies';

/**
 * Keeps a staff session alive for as long as its refresh token says it should.
 *
 * <h4>What was wrong</h4>
 * <p>
 * The console's session lasted exactly as long as its <i>access</i> token, and
 * the refresh token beside it was never spent. Each cookie is written to expire
 * when its own token does, so once the access token lapsed the browser dropped
 * that cookie, <code>currentSession</code> — which reads only that cookie —
 * found nothing, and every page redirected to sign-in. A perfectly good refresh
 * token sat in the jar the whole time.
 * </p>
 * <p>
 * <b>Nothing could have spent it, either.</b> The one place that tried is
 * <code>refreshSession</code> inside <code>api()</code>, which runs during a
 * page render — and a Server Component render cannot write cookies. Measured,
 * not assumed:
 * </p>
 * <pre>
 *   cookies().set(…)
 *   → Cookies can only be modified in a Server Action or Route Handler.
 * </pre>
 * <p>
 * So that path could only ever have made things worse: it spends the refresh
 * token at the platform, which rotates it, and then throws on the way to
 * storing the new pair. The old token is gone, the new one is never kept, and
 * the session is over. It was reachable only when an access cookie was present
 * but refused, which is why the console merely felt short-lived rather than
 * visibly broken.
 * </p>
 *
 * <h4>Why here</h4>
 * <p>
 * Middleware is the one place in this framework that sees the request before a
 * page renders and may still set cookies on the response. It runs once per
 * request rather than once per call, so a page making thirteen API calls
 * refreshes at most once — no stampede of concurrent exchanges racing to rotate
 * the same token.
 * </p>
 */

const ACCESS_COOKIE = 'diaspora_admin_at';
const REFRESH_COOKIE = 'diaspora_admin_rt';

const API_BASE_URL = (
  process.env.DIASPORA_API_URL ?? 'https://diaspora-api.fly.dev/api/v1'
).replace(/\/$/, '');

interface TokenPair {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

export async function middleware(request: NextRequest) {
  // Still signed in. The overwhelmingly common case, and it costs a cookie read.
  if (readChunked(request.cookies, ACCESS_COOKIE)) return NextResponse.next();

  const refresh = readChunked(request.cookies, REFRESH_COOKIE);

  // Never signed in, or the refresh token has expired too. The page's own guard
  // sends them to sign in; that is not this function's job.
  if (!refresh) return NextResponse.next();

  let exchanged: TokenPair | null = null;
  let refused = false;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
      cache: 'no-store',
    });

    if (response.ok) {
      const body = (await response.json()) as { data?: { tokens?: TokenPair } };
      exchanged = body?.data?.tokens ?? null;
    } else {
      // **A refusal, not a failure.** The platform has looked at this token and
      // said no, so it will never work again and keeping it only means asking
      // again on every request.
      refused = true;
    }
  } catch {
    // A transport failure is not a refusal. The session may be perfectly good
    // and the platform merely unreachable, so the token stays and the next
    // request tries again.
    return NextResponse.next();
  }

  if (refused) {
    const response = NextResponse.next();
    deleteChunked(response.cookies, REFRESH_COOKIE);
    return response;
  }

  if (!exchanged) return NextResponse.next();

  // The new pair travels on this response, so the page rendering behind it
  // still reads the old (absent) cookie and redirects once. The next request
  // carries the new token. One redirect is the cost of not being able to write
  // cookies from a render.
  const response = NextResponse.redirect(request.url);
  const secure = process.env.NODE_ENV === 'production';

  writeChunked(response.cookies, ACCESS_COOKIE, exchanged.accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: new Date(exchanged.accessTokenExpiresAt),
  });

  writeChunked(response.cookies, REFRESH_COOKIE, exchanged.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: new Date(exchanged.refreshTokenExpiresAt),
  });

  return response;
}

/**
 * The console only.
 *
 * <p>
 * Sign-in is excluded: somebody on that page has no session by definition, and
 * refreshing into one behind their back would bounce them off the form they are
 * filling in. Nothing on the public site carries these cookies.
 * </p>
 */
export const config = {
  matcher: ['/admin', '/admin/((?!login).*)'],
};
