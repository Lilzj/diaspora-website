import 'server-only';

import { redirect } from 'next/navigation';

import { LOGIN_PATH } from './config';
import { holds, isStaff, type PermissionKey } from './permissions';
import { currentSession, type StaffSession } from './session';

/**
 * The session a console page runs as, or a redirect to sign-in.
 *
 * <p>
 * Every page under <code>/admin</code> calls this. It is the console's own front
 * door, not the platform's: the API re-checks the caller on every route, so what
 * this prevents is a signed-out visitor seeing an empty page full of controls
 * that would all fail.
 * </p>
 */
export async function requireStaff(returnTo?: string): Promise<StaffSession> {
  const session = await currentSession();

  if (!session || !isStaff(session.permissions)) {
    const target = returnTo ? `${LOGIN_PATH}?next=${encodeURIComponent(returnTo)}` : LOGIN_PATH;
    redirect(target);
  }

  return session;
}

/**
 * The session, having checked it holds a particular permission.
 *
 * <p>
 * A staff member who reaches a page they cannot work sees the console say so,
 * rather than a list of buttons that answer 403. The refusal is still the API's;
 * this only makes it legible earlier.
 * </p>
 */
export async function requirePermission(
  permission: PermissionKey,
  returnTo?: string
): Promise<{ session: StaffSession; permitted: boolean }> {
  const session = await requireStaff(returnTo);
  return { session, permitted: holds(session.permissions, permission) };
}
