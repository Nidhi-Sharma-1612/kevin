"use client";

import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Cookie } from "lucide-react";
import {
  CONSENT_EVENT,
  GA_MEASUREMENT_ID,
  META_PIXEL_ID,
  OPEN_SETTINGS_EVENT,
  readConsent,
  TRACKING_ENABLED,
  writeConsent,
  type Consent,
} from "@/lib/analytics";

// Set once the cookie policy page exists; the banner links to it then.
const COOKIE_POLICY_URL: string | null = null;

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

// Tracking cookies set by the two scripts, removed when a visitor who had
// accepted changes their mind. Best effort: cookies scoped to a parent
// domain may need the same name cleared at that domain too.
function clearTrackingCookies() {
  const host = window.location.hostname;
  const domains = ["", host, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of document.cookie.split(";").map((c) => c.split("=")[0].trim())) {
    if (name === "_fbp" || name === "_fbc" || name === "_ga" || name.startsWith("_ga_")) {
      for (const domain of domains) {
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC${domain ? `; domain=${domain}` : ""}`;
      }
    }
  }
}

function TrackingScripts() {
  return (
    <>
      {GA_MEASUREMENT_ID && (
        <>
          <Script
            id="ga-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
          </Script>
        </>
      )}
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

// EU rules (GDPR / ePrivacy): analytics and ad pixels may only run after
// the visitor opts in. Until then neither script is even requested.
export default function CookieConsent() {
  const consent = useSyncExternalStore<Consent | null | undefined>(
    subscribe,
    readConsent,
    // undefined on the server, so nothing renders until the client knows
    // the stored choice — no banner flash for visitors who already chose.
    () => undefined,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const open = () => setSettingsOpen(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  if (!TRACKING_ENABLED || consent === undefined) return null;

  function choose(value: Consent) {
    const revoking = consent === "granted" && value === "denied";
    writeConsent(value);
    setSettingsOpen(false);
    if (revoking) {
      // Already-loaded scripts can't be unloaded; a reload drops them.
      clearTrackingCookies();
      window.location.reload();
    }
  }

  const showBanner = consent === null || settingsOpen;

  return (
    <>
      {consent === "granted" && <TrackingScripts />}
      {showBanner && (
        <div
          role="dialog"
          aria-label="Cookie preferences"
          className="fixed inset-x-4 bottom-4 z-[60] rounded-2xl bg-white p-5 shadow-soft ring-1 ring-ink-900/5 sm:right-4 sm:left-auto sm:max-w-md"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600">
              <Cookie size={18} />
            </span>
            <p className="text-sm text-ink-600">
              We use cookies to measure visits and how our ads perform. You can accept or
              decline — the site works the same either way.
              {COOKIE_POLICY_URL && (
                <>
                  {" "}
                  <a href={COOKIE_POLICY_URL} className="font-semibold text-amber-600 underline">
                    Cookie policy
                  </a>
                </>
              )}
            </p>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => choose("denied")}
              className="rounded-full border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-700 transition-colors hover:bg-sand-100"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => choose("granted")}
              className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-ink-900 shadow-soft transition-colors hover:bg-amber-300"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
