import type { Metadata } from 'next';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { Aurora, Container } from '@/components/ui/Container';
import { PRIMARY_NAV } from '@/content/navigation';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'That page does not exist on the Diaspora website.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col justify-center overflow-hidden bg-gradient-to-b from-stone-50 to-page px-5 py-32 sm:px-8">
      <Aurora variant="hero" />

      <Container className="relative">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-amber-800">
            <span aria-hidden="true" className="h-px w-7 bg-amber-500" />
            404 — Page not found
          </p>
          <h1 className="mt-6 text-balance text-[2.5rem] leading-[1.04] text-fg sm:text-6xl">
            Looks like you’ve <span className="text-gradient">wandered off the map.</span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-fg-muted">
            The page you were after is not here. It may have moved, or the link may have
            been wrong to begin with.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/" variant="primary" size="large">
              Back to Diaspora
            </ButtonLink>
            <ButtonLink
              href="/download"
              variant="ghost"
              size="large"
              event="download_cta_click"
              eventPayload={{ context: '404' }}
            >
              Get the app
            </ButtonLink>
          </div>

          <nav aria-label="Site sections" className="mt-16 border-t border-hairline pt-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-fg-faint">
              Or try one of these
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              {PRIMARY_NAV.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.9375rem] font-semibold text-fg-muted transition-colors hover:text-fg"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </div>
  );
}
