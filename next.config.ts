import type { NextConfig } from 'next';

/**
 * Security headers.
 *
 * The public pages are static content: no third-party scripts, no analytics
 * collector, nothing fetched from anywhere but this origin. The staff console
 * under `/admin` adds forms and nothing else — its pages render on the server
 * and its calls to the platform are made server-to-server, so the browser still
 * talks only to this origin and `connect-src 'self'` still holds.
 *
 * `form-action` was `'none'` while the site had no form at all, and the console's
 * sign-in was silently blocked by it until this was noticed in a browser. `'self'`
 * is the honest version: a form on this origin may post to this origin, and a
 * page that tried to post a member's credentials anywhere else would still be
 * stopped.
 *
 * `'unsafe-inline'` for styles is required by Next's own inlined critical CSS;
 * there is no inline style attack surface here worth the build gymnastics of
 * nonce-ing it. Scripts are nonce-free but restricted to `'self'`, plus the
 * `'unsafe-inline'` that Next's bootstrap and the JSON-LD block need — both are
 * literals compiled at build time from files in this repository, never from
 * anything a visitor supplies.
 *
 * Development adds `'unsafe-eval'`, which React Refresh needs to hot-reload a
 * component. It is added to the development policy only, so what ships is the
 * policy above it.
 */
const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * The platform's origin, for images only.
 *
 * A reviewer has to see the passport and the selfie they are deciding on. The
 * platform hands the console a signed link to each, valid for ten minutes, and
 * the browser loads it directly — so `img-src` admits that one origin. Nothing
 * else widens: scripts, styles and `connect-src` still name this origin alone,
 * so the page can display the platform's images but cannot call it.
 */
const PLATFORM_ORIGIN = new URL(
  process.env.DIASPORA_API_URL ?? 'https://diaspora-api.fly.dev/api/v1',
).origin;

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${PLATFORM_ORIGIN}`,
  "font-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  images: {
    // Screenshots are PNG captures of a phone; AVIF and WebP take them from
    // ~50 KB each to a fraction of that, and there are eighteen of them.
    formats: ['image/avif', 'image/webp'],
    // The widest a device frame ever renders is 318 CSS px, so the largest
    // useful variant is 636 for a 2× display. Generating 1920px versions of a
    // 414px-wide screenshot would be pure waste.
    imageSizes: [96, 128, 168, 232, 276, 318, 464, 552, 636],
    deviceSizes: [640, 828, 1080, 1200],
  },

  /**
   * The site was consolidated from eleven routes to five. These five pages were
   * folded into `/features` and `/community`, and are redirected permanently to
   * the anchor that now holds their content — so an existing link, a bookmark or
   * an indexed result lands on the right part of the page rather than a 404.
   */
  async redirects() {
    return [
      { source: '/creators', destination: '/features#creators', permanent: true },
      { source: '/organizations', destination: '/features#organizations', permanent: true },
      { source: '/businesses', destination: '/features#businesses', permanent: true },
      { source: '/how-it-works', destination: '/features#how-it-works', permanent: true },
      { source: '/trust-and-safety', destination: '/community#trust', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: CSP },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
