import 'server-only';

import { cookies } from 'next/headers';

import { ACCESS_COOKIE, REFRESH_COOKIE } from './config';

/**
 * What the console knows about whoever is signed in.
 *
 * <p>
 * Everything here is read from the access token the platform issued. The token
 * carries the member's permissions as claims, which is what lets the console
 * decide what to offer without asking the API a second question on every render.
 * </p>
 */
export interface StaffSession {
  userId: string;
  name: string;
  role: string;
  permissions: string[];
  /** Seconds since the epoch, from the token's own `exp`. */
  expiresAt: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

/**
 * Reads the claims out of a JWT without verifying its signature.
 *
 * <p>
 * <b>Not a security check, and not pretending to be one.</b> The signature is
 * the platform's to verify, and it does on every request. This decode exists so
 * the console can label a page and draw a menu; a forged token would buy nothing
 * but a menu, because every action behind it is refused by the API.
 * </p>
 */
function readClaims(token: string): Record<string, unknown> | null {
  const payload = token.split('.')[1];
  if (!payload) return null;

  try {
    const json = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
      'utf8'
    );
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** A claim the issuer writes once or many times, read as a list either way. */
function claimList(claims: Record<string, unknown>, name: string): string[] {
  const value = claims[name];
  if (Array.isArray(value)) return value.filter((entry): entry is string => typeof entry === 'string');
  return typeof value === 'string' ? [value] : [];
}

function claimOne(claims: Record<string, unknown>, ...names: string[]): string {
  for (const name of names) {
    const value = claims[name];
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return '';
}


// ── Why these cookies are written in pieces ──────────────────────────────────
//
// **The console could not get past its first page.** Sign-in appeared to work —
// the server action set the cookie in its own request-scoped jar and rendered
// the page in the same cycle — and the very next navigation bounced to the login
// screen. Nothing was logged anywhere, because nothing failed: the browser had
// silently declined to store the cookie and simply sent no cookie afterwards.
//
// An access token carries one claim per permission. An Admin holds 232 of them,
// which is about 5.8 KB of permission strings, roughly 10 KB once it is a signed
// JWT. **A browser cookie caps at 4096 bytes**, name and attributes included, and
// an oversized one is dropped without an error.
//
// The mobile app never hit this: it keeps its tokens in secure storage, which has
// no such limit. The console is the first thing to put a platform token in a
// cookie.
//
// So each token is stored as `<name>.0`, `<name>.1`, … and read back by
// concatenating them in order. This is the same shape ASP.NET uses for its own
// oversized auth cookies, and it keeps `httpOnly` — the alternative, a
// server-side session store, is a database for something the token already says.

/** Headroom under the 4096-byte cap for the cookie name, path and flags. */
const CHUNK_BYTES = 3500;

/**
 * More than any real token needs, and a bound on the read loop so a malformed
 * jar cannot spin.
 */
const MAX_CHUNKS = 12;

function writeChunked(
  jar: Awaited<ReturnType<typeof cookies>>,
  name: string,
  value: string,
  options: Parameters<Awaited<ReturnType<typeof cookies>>['set']>[2]
): void {
  const parts: string[] = [];
  for (let at = 0; at < value.length; at += CHUNK_BYTES) {
    parts.push(value.slice(at, at + CHUNK_BYTES));
  }

  parts.forEach((part, index) => jar.set(`${name}.${index}`, part, options));

  // A shorter token than last time leaves the tail behind, and a stale tail
  // concatenates into rubbish. Clear beyond what was just written.
  for (let index = parts.length; index < MAX_CHUNKS; index += 1) {
    jar.delete(`${name}.${index}`);
  }

  // The unchunked form this replaced, so an existing session does not keep a
  // half-token that would now be read in preference to the chunks.
  jar.delete(name);
}

function readChunked(
  jar: Awaited<ReturnType<typeof cookies>>,
  name: string
): string | null {
  let value = '';

  for (let index = 0; index < MAX_CHUNKS; index += 1) {
    const part = jar.get(`${name}.${index}`)?.value;
    if (part === undefined) break;
    value += part;
  }

  // Falls back to the single cookie, which is what a small token written by an
  // older build looks like.
  return value || jar.get(name)?.value || null;
}

function deleteChunked(jar: Awaited<ReturnType<typeof cookies>>, name: string): void {
  jar.delete(name);
  for (let index = 0; index < MAX_CHUNKS; index += 1) {
    jar.delete(`${name}.${index}`);
  }
}

/** The session the current request carries, or null when there is none. */
export async function currentSession(): Promise<StaffSession | null> {
  const jar = await cookies();
  const token = readChunked(jar, ACCESS_COOKIE);
  if (!token) return null;

  const claims = readClaims(token);
  if (!claims) return null;

  return {
    userId: claimOne(
      claims,
      'sub',
      'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
    ),
    name: claimOne(
      claims,
      'name',
      'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
    ),
    // `rol` is the platform's own short claim type; the long URI is what
    // ASP.NET writes when a role travels as a framework claim.
    role: claimOne(claims, 'rol', 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'),
    permissions: claimList(claims, 'perm'),
    expiresAt: typeof claims.exp === 'number' ? claims.exp : 0,
  };
}

/** The bearer token for a server-side call, if the request carries one. */
export async function accessToken(): Promise<string | null> {
  const jar = await cookies();
  return readChunked(jar, ACCESS_COOKIE);
}

export async function refreshToken(): Promise<string | null> {
  const jar = await cookies();
  return readChunked(jar, REFRESH_COOKIE);
}

/**
 * Stores a token pair.
 *
 * <p>
 * Each cookie expires when its own token does, so a stale cookie is not left
 * behind to be sent and refused. `httpOnly` keeps both out of any script on the
 * page, and `secure` is set everywhere except local development, where there is
 * no TLS to attach it to.
 * </p>
 */
export async function storeTokens(tokens: TokenPair): Promise<void> {
  const jar = await cookies();
  const secure = process.env.NODE_ENV === 'production';

  writeChunked(jar, ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: new Date(tokens.accessTokenExpiresAt),
  });

  writeChunked(jar, REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: new Date(tokens.refreshTokenExpiresAt),
  });
}

/** Forgets the session on this browser. The platform's own revocation is separate. */
export async function clearTokens(): Promise<void> {
  const jar = await cookies();
  deleteChunked(jar, ACCESS_COOKIE);
  deleteChunked(jar, REFRESH_COOKIE);
}
