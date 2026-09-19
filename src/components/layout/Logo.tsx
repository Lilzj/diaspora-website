import Image from 'next/image';
import Link from 'next/link';

/**
 * The wordmark: the app's own logo mark, plus the name set in type.
 *
 * The mark is the application's icon artwork with its background keyed out. The
 * name is type rather than part of the image, so it stays crisp, reads to a
 * screen reader, and can invert with the colour scheme.
 */
export function Logo({
  tone = 'default',
  href = '/',
  className = '',
}: {
  tone?: 'default' | 'inverse';
  href?: string | null;
  className?: string;
}) {
  const content = (
    <>
      <Image
        src="/brand/logo-mark.png"
        alt=""
        width={320}
        height={334}
        priority
        sizes="34px"
        className="size-8 w-auto"
      />
      <span
        className={`text-[1.0625rem] font-bold tracking-tight ${
          tone === 'inverse' ? 'text-white' : 'text-fg'
        }`}
      >
        Diaspora
      </span>
    </>
  );

  if (href === null) {
    return <span className={`flex items-center gap-2.5 ${className}`}>{content}</span>;
  }

  return (
    <Link
      href={href}
      // The vertical padding is what takes the tap target past 44px inside a
      // 64px header row; the mark itself is only 32px tall.
      className={`-my-2 flex items-center gap-2.5 py-2 ${className}`}
      aria-label="Diaspora — home"
    >
      {content}
    </Link>
  );
}
