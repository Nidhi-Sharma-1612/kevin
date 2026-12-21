// Meta pixel + Google Analytics, loaded only after the visitor accepts
// cookies (see components/CookieConsent.tsx). Both IDs come from env vars;
// with neither set, tracking and the consent banner are off entirely.
// Client-safe: no server-only imports.

function sanitize(value: string | undefined, pattern: RegExp): string | null {
  const trimmed = value?.trim();
  return trimmed && pattern.test(trimmed) ? trimmed : null;
}

// Validated because the ids are interpolated into inline <script> tags.
export const META_PIXEL_ID = sanitize(process.env.NEXT_PUBLIC_META_PIXEL_ID, /^\d{5,20}$/);
export const GA_MEASUREMENT_ID = sanitize(process.env.NEXT_PUBLIC_GA_ID, /^G-[A-Z0-9]{4,20}$/i);
export const TRACKING_ENABLED = Boolean(META_PIXEL_ID || GA_MEASUREMENT_ID);

export type Consent = "granted" | "denied";

const CONSENT_KEY = "cookie-consent";
export const CONSENT_EVENT = "cookie-consent-change";
export const OPEN_SETTINGS_EVENT = "cookie-settings-open";

// localStorage can throw (private mode, blocked storage); treat that as
// "no choice made" rather than crashing.
export function readConsent(): Consent | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function writeConsent(value: Consent) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Choice then only lasts for this page view; nothing else to do.
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

type TrackingWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
};

// Conversion for the owner landing pages' estimate form. A no-op when
// tracking is off or the visitor declined (the scripts never loaded).
export function trackLead(params: { page: string }) {
  const w = window as TrackingWindow;
  w.fbq?.("track", "Lead", { content_name: params.page });
  w.gtag?.("event", "generate_lead", { page: params.page });
}
