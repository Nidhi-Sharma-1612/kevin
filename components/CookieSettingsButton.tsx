"use client";

import { OPEN_SETTINGS_EVENT, TRACKING_ENABLED } from "@/lib/analytics";

// Lets visitors change their cookie choice later (a GDPR requirement once
// tracking is on). Hidden while no tracking ids are configured.
export default function CookieSettingsButton({ className = "" }: { className?: string }) {
  if (!TRACKING_ENABLED) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
