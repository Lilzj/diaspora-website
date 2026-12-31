/**
 * One uploaded file, shown large enough to read a passport's data page.
 *
 * <p>
 * Opens in a new tab at full size. Rendered as an image whatever the file is:
 * the app only uploads photographs, and a file that is not one shows its
 * alternative text with the link still working, which says what happened.
 * </p>
 */
export function MediaPreview({ url, label }: { url: string | null; label: string }) {
  if (!url) {
    return (
      <p className="rounded-lg border border-dashed border-stone-300 px-3 py-4 text-xs text-stone-500">
        The file cannot be shown: the platform did not return a link for it.
      </p>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" className="block">
      {/* eslint-disable-next-line @next/next/no-img-element -- a signed, short-lived link; next/image would cache it */}
      <img
        src={url}
        alt={label}
        className="max-h-96 w-full rounded-lg border border-stone-200 bg-stone-50 object-contain"
      />
      <span className="mt-1 block text-xs font-semibold text-amber-700">Open full size</span>
    </a>
  );
}
