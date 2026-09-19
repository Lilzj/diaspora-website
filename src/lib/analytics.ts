/**
 * Diaspora public website — conversion events.
 *
 * The brief asks for the important conversion moments to be instrumented, and
 * asks equally clearly that no external analytics service be introduced unless
 * the project already has one. It does not. So this module names the events and
 * dispatches them, and connects them to nothing.
 *
 * ── What this actually does ──────────────────────────────────────────────────
 *
 * Each call dispatches a `CustomEvent` on `window` and, if a consent-gated
 * collector has registered itself on `window.diasporaAnalytics`, forwards to it.
 * Nothing is sent anywhere, no cookie is set, no identifier is generated and no
 * personal data is collected. Wiring a provider in later is one function; until
 * somebody does that deliberately, this site tracks nobody.
 *
 * That is also why there is no cookie banner: there is nothing to consent to.
 * Adding a collector means adding consent at the same time.
 */

export type AnalyticsEvent =
  | 'page_view'
  | 'feature_explored'
  | 'feature_cta_click'
  | 'download_cta_click'
  | 'store_click_google_play'
  | 'store_click_app_store'
  | 'faq_opened'
  | 'audience_card_click'
  | 'nav_open_mobile';

export interface AnalyticsPayload {
  [key: string]: string | number | boolean | undefined;
}

declare global {
  interface Window {
    diasporaAnalytics?: (event: AnalyticsEvent, payload?: AnalyticsPayload) => void;
  }
}

export function track(event: AnalyticsEvent, payload: AnalyticsPayload = {}): void {
  if (typeof window === 'undefined') return;

  try {
    window.dispatchEvent(
      new CustomEvent(`diaspora:${event}`, { detail: payload })
    );
    window.diasporaAnalytics?.(event, payload);
  } catch {
    // Instrumentation must never be able to break a page.
  }
}

/** The store-click event for a platform, so callers do not build the name. */
export function storeClickEvent(platform: 'android' | 'ios'): AnalyticsEvent {
  return platform === 'android' ? 'store_click_google_play' : 'store_click_app_store';
}
