import type { Metadata, Viewport } from 'next';
import { Inter, Bricolage_Grotesque } from 'next/font/google';
import './globals.css';

import { BRAND } from '@/content/brand';
import { SITE_URL } from '@/content/site';

/** Body and UI. The same typeface the mobile app uses. */
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

/**
 * Display.
 *
 * Bricolage Grotesque carries an optical-size axis, so a 96px headline is drawn
 * with the tight apertures and short extenders that size wants rather than a
 * body face scaled up — which is most of what separates a designed page from a
 * templated one. Used for h1–h3 only; everything else stays in Inter.
 */
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  weight: ['500', '600', '700'],
  variable: '--font-display-face',
});

/**
 * The root layout holds only what every route needs: the document, the fonts and
 * the page ground.
 *
 * <p>
 * The marketing chrome — navbar, footer, skip link, structured data — moved into
 * <code>(marketing)/layout.tsx</code> when the staff console arrived. A console
 * behind a sign-in has no business rendering a "Download the app" footer, and a
 * nested layout cannot remove what its parent drew.
 * </p>
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description: BRAND.metaDescription,
  applicationName: BRAND.name,
  referrer: 'strict-origin-when-cross-origin',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${inter.variable} ${display.variable}`}>
      <body className="min-h-dvh bg-page antialiased">{children}</body>
    </html>
  );
}
