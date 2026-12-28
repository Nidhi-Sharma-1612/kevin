import { OWNER_PATHS } from "@/lib/owner-pages";
import { PARTNER_PATHS } from "@/lib/partner-pages";

// Pages that exist as separate hand-translated versions instead of being run
// through Google Translate. On these, the language switcher sends the
// visitor to the matching version rather than translating in place.
const PAGE_GROUPS: Record<string, string>[] = [PARTNER_PATHS, OWNER_PATHS];

// The same page in `language`, or null when `pathname` isn't one of these
// pages (or has no version in that language).
export function localizedPath(pathname: string, language: string): string | null {
  const group = PAGE_GROUPS.find((paths) => Object.values(paths).includes(pathname));
  return group?.[language] ?? null;
}
