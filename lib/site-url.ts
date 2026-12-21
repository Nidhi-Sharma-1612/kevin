// The live site's base URL, for absolute links in metadata, the sitemap and
// robots.txt. NEXT_PUBLIC_SITE_URL is set per deployment; the fallback is
// production so a missing variable never produces localhost links.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lcdsol.com";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
