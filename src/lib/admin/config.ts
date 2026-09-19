import 'server-only';

/**
 * Where the staff console talks to the platform, and how it holds a session.
 *
 * <p>
 * <b>The API base URL is deliberately not a <code>NEXT_PUBLIC_</code> variable.</b>
 * Nothing in the browser calls the platform directly: the console's pages run on
 * the server, and the browser only ever talks to this origin. That is not a
 * stylistic choice — the platform's CORS policy admits the public site's origin
 * and nothing else, so a browser-side call from a console on any other host is
 * refused before it is read. Proxying through the server sidesteps CORS entirely
 * and, more importantly, keeps the access token out of JavaScript's reach.
 * </p>
 */
export const API_BASE_URL = (
  process.env.DIASPORA_API_URL ?? 'https://diaspora-api.fly.dev/api/v1'
).replace(/\/$/, '');

/**
 * Cookie names for the token pair.
 *
 * <p>
 * Both are <code>httpOnly</code>, so no script on the page can read them, and
 * both are <code>SameSite=Lax</code>, which lets a normal navigation carry them
 * while a cross-site form post does not. Every state-changing action in the
 * console is a POST from this origin, so Lax is the right setting rather than a
 * concession.
 * </p>
 */
export const ACCESS_COOKIE = 'diaspora_admin_at';
export const REFRESH_COOKIE = 'diaspora_admin_rt';

/** Where an unauthenticated request lands, and where a sign-in returns to. */
export const LOGIN_PATH = '/admin/login';
export const CONSOLE_HOME = '/admin';

/**
 * The device name the console reports when it signs in.
 *
 * <p>
 * It appears in the member's own session list and in the security event the
 * sign-in writes, so a staff member can tell a console session apart from their
 * phone when they review their sessions — or when somebody else has to.
 * </p>
 */
export const CONSOLE_DEVICE_NAME = 'Diaspora staff console';
