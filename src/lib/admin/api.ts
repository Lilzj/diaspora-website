import 'server-only';

import { API_BASE_URL, CONSOLE_DEVICE_NAME } from './config';
import { accessToken, clearTokens, refreshToken, storeTokens, type TokenPair } from './session';

/**
 * The console's one way of talking to the platform.
 *
 * <p>
 * Every call is server-to-server: the browser never holds a token and never
 * reaches the API, so the platform's CORS policy is not in the way and an XSS
 * on this origin cannot steal a session.
 * </p>
 */

/** The platform wraps every success in `{ data }` and every failure in RFC 7807. */
interface Envelope<T> {
  data: T;
}

export interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  code?: string;
}

/**
 * What a call produced: the value, or the reason there isn't one.
 *
 * <p>
 * A result rather than an exception, because almost every failure here is one a
 * page has to render — a refusal, a not-found, a platform that did not answer —
 * and an exception would turn each of those into the same blank error screen.
 * </p>
 */
export type ApiResult<T> =
  /**
   * `status` is the success code the platform answered with. Most callers never
   * read it; it matters where one route answers two ways — `202` is a proposal a
   * second member of staff must confirm, `200` is a change that happened.
   */
  | { ok: true; data: T; status?: number }
  | { ok: false; status: number; code?: string; message: string };

function messageFor(status: number, problem: ProblemDetails | null): string {
  if (problem?.detail) return problem.detail;
  if (problem?.title) return problem.title;

  switch (status) {
    case 401:
      return 'That session is no longer valid. Sign in again.';
    case 403:
      return 'Your account does not hold the permission this needs.';
    case 404:
      return 'The platform has no record of that.';
    case 0:
      return 'The platform did not answer. It may be restarting.';
    default:
      return `The platform answered ${status}.`;
  }
}

async function readProblem(response: Response): Promise<ProblemDetails | null> {
  try {
    return (await response.json()) as ProblemDetails;
  } catch {
    return null;
  }
}

interface CallOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Seconds to cache a GET. Left unset, nothing is cached — staff pages read live state. */
  revalidate?: number;
  /** Set once by the retry after a refresh, so a loop cannot form. */
  retried?: boolean;
}

/**
 * Exchanges the refresh token for a new pair.
 *
 * <p>
 * Returns false when the platform refuses, which means the session is genuinely
 * over — the tokens are dropped so the next page redirects to sign-in rather
 * than retrying a credential that will never work again.
 * </p>
 */
async function refreshSession(): Promise<boolean> {
  const token = await refreshToken();
  if (!token) return false;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
      cache: 'no-store',
    });
  } catch {
    // A transport failure is not a refusal: the session may be perfectly good and
    // the platform merely unreachable, so the tokens stay.
    return false;
  }

  if (!response.ok) {
    await clearTokens();
    return false;
  }

  const body = (await response.json()) as Envelope<{ tokens: TokenPair }>;
  if (!body?.data?.tokens) {
    await clearTokens();
    return false;
  }

  await storeTokens(body.data.tokens);
  return true;
}

/** Calls the platform as the signed-in staff member. */
export async function api<T>(path: string, options: CallOptions = {}): Promise<ApiResult<T>> {
  const token = await accessToken();
  if (!token) {
    return { ok: false, status: 401, message: 'Not signed in.' };
  }

  const method = options.method ?? 'GET';

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      ...(method === 'GET' && options.revalidate !== undefined
        ? { next: { revalidate: options.revalidate } }
        : { cache: 'no-store' as const }),
    });
  } catch {
    return { ok: false, status: 0, message: messageFor(0, null) };
  }

  // One retry, and only after a refresh that actually succeeded.
  if (response.status === 401 && !options.retried) {
    if (await refreshSession()) {
      return api<T>(path, { ...options, retried: true });
    }
  }

  if (!response.ok) {
    const problem = await readProblem(response);
    return {
      ok: false,
      status: response.status,
      code: problem?.code,
      message: messageFor(response.status, problem),
    };
  }

  if (response.status === 204) {
    return { ok: true, data: undefined as T, status: 204 };
  }

  try {
    const body = (await response.json()) as Envelope<T>;
    return { ok: true, data: body.data, status: response.status };
  } catch {
    return { ok: false, status: response.status, message: 'The platform sent something unreadable.' };
  }
}

export interface SignInOutcome {
  tokens: TokenPair;
  user: { id: string; fullName: string; role: string; email?: string | null };
}

/**
 * Signs in with an email address and a password.
 *
 * <p>
 * The console deliberately does not offer the one-time-code route the app leads
 * with: a staff console is used from a desk, the code arrives on a phone, and
 * the platform's own security log reads more clearly when a console session is
 * always a password sign-in.
 * </p>
 */
export async function signIn(email: string, password: string): Promise<ApiResult<SignInOutcome>> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        deviceName: CONSOLE_DEVICE_NAME,
        platform: 'Web',
      }),
      cache: 'no-store',
    });
  } catch {
    return { ok: false, status: 0, message: messageFor(0, null) };
  }

  if (!response.ok) {
    const problem = await readProblem(response);
    return {
      ok: false,
      status: response.status,
      code: problem?.code,
      // A wrong password and an unknown address answer identically here, and the
      // console must not improve on that by guessing which one it was.
      message:
        response.status === 401 || response.status === 400
          ? 'That email address and password did not match an account.'
          : messageFor(response.status, problem),
    };
  }

  const body = (await response.json()) as Envelope<SignInOutcome>;
  return { ok: true, data: body.data };
}

/**
 * Ends the session at the platform, so its refresh token cannot be used again.
 *
 * <p>
 * Only this session: the platform's logout takes `revokeAllSessions`, and a staff
 * member signing out of the console has not asked to be signed out of their phone.
 * </p>
 */
export async function signOutAtPlatform(): Promise<void> {
  const token = await accessToken();
  if (!token) return;

  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ revokeAllSessions: false }),
      cache: 'no-store',
    });
  } catch {
    // The local cookies are cleared regardless: a staff member who pressed sign
    // out must end up signed out here even if the platform is unreachable.
  }
}
