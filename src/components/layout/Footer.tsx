import Link from 'next/link';
import { Logo } from './Logo';
import { FOOTER_COLUMNS } from '@/content/navigation';
import { BRAND } from '@/content/brand';
import { AppStoreButtons } from '@/components/marketing/AppStoreButtons';
import { CONTACT_EMAIL, LEGAL_DOCUMENTS, SOCIAL_ACCOUNTS } from '@/content/site';

/**
 * The site footer.
 *
 * Legal links and social accounts render only when a URL has been configured —
 * an unwritten privacy policy is absent from the footer rather than present and
 * broken. See `content/site.ts`.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-sunken">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gradient-to-b from-amber-50/60 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-fg-muted">
              {BRAND.shortDescription}
            </p>
            <AppStoreButtons size="compact" context="footer" className="mt-7" />
          </div>

          <nav aria-label="Footer" className="grid gap-10 sm:grid-cols-3">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-fg-faint">
                  {column.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[0.9375rem] text-fg-muted transition-colors hover:text-fg"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-hairline pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-fg-faint">
            © {year} {BRAND.legalName}. Built for people living away from home.
          </p>

          {/* The links here are blockified by the flex row, so they need their
              own vertical padding to clear a 44px tap target. */}
          <div className="-my-2 flex flex-wrap items-center gap-x-6">
            {LEGAL_DOCUMENTS.map((doc) => (
              <Link
                key={doc.href}
                href={doc.href}
                className="py-2.5 text-sm text-fg-faint transition-colors hover:text-fg"
              >
                {doc.label}
              </Link>
            ))}
            {CONTACT_EMAIL ? (
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="py-2.5 text-sm text-fg-faint transition-colors hover:text-fg"
              >
                Contact
              </a>
            ) : null}
            {SOCIAL_ACCOUNTS.map((account) => (
              <a
                key={account.url}
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 text-sm text-fg-faint transition-colors hover:text-fg"
              >
                {account.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
