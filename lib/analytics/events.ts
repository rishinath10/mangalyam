/**
 * Sends a named event to Google Analytics — only if the visitor accepted the
 * analytics cookies, GA has loaded, and the current page is a public one.
 * Otherwise it does nothing, so callers never need to check.
 */
export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; __mgGaOn?: () => boolean };
  if (!w.gtag || !w.__mgGaOn?.()) return;
  w.gtag("event", name, params);
}

export const CONSENT_KEY = "mg-analytics-consent";
export const CONSENT_EVENT = "mg-consent-reset";
