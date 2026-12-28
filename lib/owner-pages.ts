// The owner landing pages (FR / ES / EN), built from the client's handoff
// pack (Dec 2026). Shared by server pages and client components, so no
// server-only.

export type OwnerLang = "fr" | "es" | "en";

// Addresses suggested in the client's brief, one per language.
export const OWNER_PATHS: Record<OwnerLang, string> = {
  fr: "/fr/gestion-locative-torremolinos",
  es: "/es/gestion-alquiler-vacacional-torremolinos",
  en: "/en/holiday-rental-management-torremolinos",
};

// The pages can be opened by URL for review, but stay out of search
// engines, the sitemap and the site's navigation until this is true. The
// brief says not to publish them before the legal texts are final.
export const OWNER_PAGES_LIVE = false;

// Legal pages the brief asks the page to link to. Null until they exist;
// the page shows the link text without a link until then.
export const OWNER_LEGAL_URLS: {
  legalNotice: string | null;
  privacy: string | null;
  cookies: string | null;
} = {
  legalNotice: null,
  privacy: null,
  cookies: null,
};

export function isOwnerPath(pathname: string): boolean {
  return Object.values(OWNER_PATHS).includes(pathname);
}
