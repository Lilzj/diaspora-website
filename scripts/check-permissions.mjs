/**
 * Checks every permission string the console gates on against the platform's own
 * permission constants.
 *
 * A permission the platform does not have is the quietest possible bug here: the
 * console hides a section, nobody sees an error, and the page simply never
 * appears for anybody. It happened three times while this console was being
 * written — `identity:users:read-any` for `identity:users:read`,
 * `community:moderation:decide` for `community:moderate`, and
 * `intelligence:notices:verify` for `guides:intelligence:notices:verify` — each
 * found by eye, which is not a method.
 *
 * Run with the backend checked out beside this repository:
 *
 *     node scripts/check-permissions.mjs
 *     node scripts/check-permissions.mjs ../some/other/path
 *
 * Skips itself with a note, rather than failing, when the backend is not there:
 * the website builds on its own, and a check that cannot run is not a failure of
 * the thing being checked. A path that was given and is not there does fail: CI
 * gives one, and a skip there would look like a pass.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const given = process.argv[2];
const backend = resolve(given ?? '../diaspora-backend/src');

if (!existsSync(backend)) {
  if (given) {
    console.error(`permission check: no backend at ${backend}`);
    process.exit(1);
  }
  console.log(`· permission check skipped: no backend at ${backend}`);
  process.exit(0);
}

/** Every `public const string X = "a:b:c";` in the platform's permission files. */
function platformPermissions(directory, found = new Set()) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    const info = statSync(path);

    if (info.isDirectory()) {
      if (entry !== 'bin' && entry !== 'obj' && entry !== 'node_modules') {
        platformPermissions(path, found);
      }
      continue;
    }

    if (!entry.endsWith('.cs')) continue;

    const source = readFileSync(path, 'utf8');

    // A dot is legal inside a segment — `notifications.templates:read` is a real
    // permission, and a pattern that admitted only colons silently reported every
    // one of that module's gates as nonexistent, which is the exact failure this
    // script exists to prevent.
    for (const [, value] of source.matchAll(
      /public\s+const\s+string\s+\w+\s*=\s*"([a-z][a-z0-9.-]*(?::[a-z0-9.-]+)+)"/g
    )) {
      found.add(value);
    }

    // Some modules compose their permissions from a prefix in the same file —
    // `Read = Prefix + ":programme:read"` with `Prefix = "communities"` — and a
    // pattern that read only whole literals reported every one of them as
    // nonexistent (all nine of Community Programme's, found 16 Dec 2026).
    const constants = new Map();
    for (const [, name, value] of source.matchAll(/const\s+string\s+(\w+)\s*=\s*"([^"]*)"\s*;/g)) {
      constants.set(name, value);
    }
    for (const [, prefix, rest] of source.matchAll(
      /public\s+const\s+string\s+\w+\s*=\s*(\w+)\s*\+\s*"([^"]*)"\s*;/g
    )) {
      const value = constants.has(prefix) ? constants.get(prefix) + rest : null;
      if (value && /^[a-z][a-z0-9.-]*(?::[a-z0-9.-]+)+$/.test(value)) found.add(value);
    }
  }

  return found;
}

const known = platformPermissions(backend);

const source = readFileSync(new URL('../src/lib/admin/permissions.ts', import.meta.url), 'utf8');
const used = [...source.matchAll(/^\s*(\w+):\s*'([^']+)'/gm)].map(([, key, value]) => ({ key, value }));

const unknown = used.filter((entry) => !known.has(entry.value));

for (const entry of used) {
  console.log(`${known.has(entry.value) ? 'ok  ' : 'FAIL'}  ${entry.key.padEnd(24)} ${entry.value}`);
}

console.log(
  `\n${used.length - unknown.length} of ${used.length} permissions exist in the platform ` +
    `(${known.size} declared there).`
);

if (used.length === 0) {
  console.error('\nNo permissions were read from the console, so nothing was checked.');
  process.exit(1);
}

if (unknown.length > 0) {
  console.error('\nThese gate on strings the platform does not have, so they can only ever hide:');
  for (const entry of unknown) console.error(`   ${entry.key}: ${entry.value}`);
  process.exit(1);
}
