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

/** The session the current request carries, or null when there is none. */
export async function currentSession(): Promise<StaffSession | null> {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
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
  return jar.get(ACCESS_COOKIE)?.value ?? null;
}

export async function refreshToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(REFRESH_COOKIE)?.value ?? null;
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

  jar.set(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: new Date(tokens.accessTokenExpiresAt),
  });

  jar.set(REFRESH_COOKIE, tokens.refreshToken, {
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
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}
