/**
 * Reading and writing a token across several cookies.
 *
 * <p>
 * A staff access token carries every permission the account holds and runs well
 * past the 4KB a single cookie may hold, so it is written in numbered parts and
 * joined on the way back.
 * </p>
 * <p>
 * <b>This file exists so the parts are cut in exactly one place.</b> The session
 * module reads them during a render and the middleware writes them on a
 * response, and those are two different cookie APIs — Next's `cookies()` jar and
 * `NextResponse.cookies`. Given two copies of the chunking, a change to the size
 * on one side would leave the other joining parts that no longer line up, which
 * reads as a corrupt token rather than as a mistake. So the helpers are typed
 * structurally against what both APIs actually offer, and there is one copy.
 * </p>
 * <p>
 * Deliberately no `server-only`: middleware is server code, but it is bundled
 * for the edge runtime, and the marker is a needless way for that build to fail.
 * Nothing here touches a secret — it is string slicing.
 * </p>
 */

const CHUNK_BYTES = 3500;

/**
 * More than any real token needs, and a bound on the read loop so a malformed
 * jar cannot spin.
 */
const MAX_CHUNKS = 12;

export interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  path?: string;
  expires?: Date;
}

/** What both cookie APIs offer for reading. */
export interface ReadableJar {
  get(name: string): { value: string } | undefined;
}

/** What both offer for writing. Their return types differ and are ignored. */
export interface WritableJar extends ReadableJar {
  set(name: string, value: string, options?: CookieOptions): unknown;
  delete(name: string): unknown;
}

export function writeChunked(
  jar: WritableJar,
  name: string,
  value: string,
  options: CookieOptions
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

export function readChunked(jar: ReadableJar, name: string): string | null {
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

export function deleteChunked(jar: WritableJar, name: string): void {
  jar.delete(name);

  for (let index = 0; index < MAX_CHUNKS; index += 1) {
    jar.delete(`${name}.${index}`);
  }
}
