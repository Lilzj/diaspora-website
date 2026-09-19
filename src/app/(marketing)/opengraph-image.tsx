import { ImageResponse } from 'next/og';
import { BRAND } from '@/content/brand';

/**
 * The social preview card.
 *
 * Generated rather than shipped as a PNG so it stays in step with the brand
 * copy, and so there is one image to maintain rather than one per page. It
 * carries the name, the tagline and the one-line explanation — enough that
 * somebody who sees only the card in a chat knows what the link is.
 */
export const alt = `${BRAND.name} — ${BRAND.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #0f1117 0%, #0b1a1c 55%, #073933 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(140deg, #f59300 0%, #0d7c66 100%)',
            }}
          />
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.01em' }}>
            Diaspora
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.035em',
              maxWidth: 940,
            }}
          >
            Find your people. Find opportunities. Feel at home.
          </div>
          <div
            style={{
              marginTop: 30,
              fontSize: 28,
              lineHeight: 1.4,
              color: '#b0b5cc',
              maxWidth: 860,
            }}
          >
            Housing, jobs, marketplace, events and community knowledge — in one app,
            built around the place you actually live.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ height: 4, width: 80, background: '#f59300', borderRadius: 2 }} />
          <div style={{ fontSize: 24, color: '#8a8fa8' }}>For people living away from home</div>
        </div>
      </div>
    ),
    size
  );
}
