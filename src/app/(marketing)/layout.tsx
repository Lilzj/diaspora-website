import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { STORE_LISTINGS } from '@/content/site';
import { structuredData } from '@/lib/seo';

/**
 * The public site: everything a visitor who has never signed in can reach.
 *
 * <p>
 * This is where the navbar, the footer, the skip link, the grain film and the
 * structured data live. They used to sit in the root layout, which meant every
 * route on the origin drew them — including, once it existed, the staff console.
 * </p>
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  const storeUrls = STORE_LISTINGS.filter((listing) => listing.available).map(
    (listing) => listing.url
  );

  return (
    <>
      <a
        href="#main"
        className="skip-link rounded-full bg-stone-900 px-5 py-3 text-sm font-bold text-white"
      >
        Skip to content
      </a>

      {/* Decorative film over the whole page. See the `grain` utility. */}
      <div aria-hidden="true" className="grain" />

      <Navbar />
      <main id="main" className="relative z-0">
        {children}
      </main>
      <Footer />

      <script
        type="application/ld+json"
        // Serialised from a literal built in `lib/seo.ts`; no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(storeUrls)) }}
      />
    </>
  );
}
