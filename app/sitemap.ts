import type { MetadataRoute } from "next";
import { getAllProperties } from "@/lib/properties";
import { OWNER_PAGES_LIVE, OWNER_PATHS } from "@/lib/owner-pages";
import { PARTNER_PATHS } from "@/lib/partner-pages";
import { absoluteUrl } from "@/lib/site-url";

// Regenerated at most hourly, so new or renamed Lodgify listings show up
// without a deploy.
export const revalidate = 3600;

// Booking pages and API routes are deliberately left out: they're not
// meant to be landed on from search.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // A Lodgify outage shouldn't take the whole sitemap down with it; the
  // static pages are still worth listing.
  const properties = await getAllProperties().catch((error) => {
    console.error("Sitemap: could not load properties", error);
    return [];
  });

  const partnerLanguages = {
    fr: absoluteUrl(PARTNER_PATHS.fr),
    es: absoluteUrl(PARTNER_PATHS.es),
    en: absoluteUrl(PARTNER_PATHS.en),
  };
  const ownerLanguages = {
    fr: absoluteUrl(OWNER_PATHS.fr),
    es: absoluteUrl(OWNER_PATHS.es),
    en: absoluteUrl(OWNER_PATHS.en),
  };

  return [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/properties"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    ...properties.map((p) => ({
      url: absoluteUrl(`/properties/${p.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...Object.values(partnerLanguages).map((url) => ({
      url,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.4,
      alternates: { languages: partnerLanguages },
    })),
    // Listed only once the owner pages are launched (see OWNER_PAGES_LIVE).
    ...(OWNER_PAGES_LIVE
      ? Object.values(ownerLanguages).map((url) => ({
          url,
          lastModified: now,
          changeFrequency: "monthly" as const,
          priority: 0.6,
          alternates: { languages: ownerLanguages },
        }))
      : []),
  ];
}
