import "server-only";

import { getPageSections, objList, str, type Section } from "@/lib/cms";
import type { Property } from "@/lib/properties";
import { youtubeId } from "@/lib/youtube";

// The admin panel has no apartment records (apartment data comes from
// Lodgify), so the client's YouTube tours live on one admin page,
// "video-tours": a list with one row per apartment, keyed by Lodgify id.

const HOMEPAGE_MAX = 6;

type TourRow = { propertyId: string; youtubeUrl: string; homepage: string };

export type VideoTours = {
  // Lodgify property id -> YouTube video id
  byPropertyId: Map<string, string>;
  // Property ids flagged for the homepage, in admin-list order.
  homepageIds: string[];
  homepageText: Section;
};

export async function getVideoTours(): Promise<VideoTours> {
  const sections = await getPageSections("video-tours");
  const rows: TourRow[] = objList(
    sections.tours ?? {},
    "items",
    ["propertyId", "youtubeUrl", "homepage"],
    [],
  );

  const byPropertyId = new Map<string, string>();
  const homepageIds: string[] = [];
  for (const row of rows) {
    const id = youtubeId(row.youtubeUrl);
    if (!id) continue;
    const propertyId = row.propertyId.trim();
    byPropertyId.set(propertyId, id);
    // "yes" is what the admin help note asks for; accept the obvious
    // variants an editor might type instead.
    if (/^(yes|y|oui|si|sí|true|1)$/i.test(row.homepage.trim())) homepageIds.push(propertyId);
  }

  return { byPropertyId, homepageIds, homepageText: sections.homepage ?? {} };
}

export type HomepageTour = { property: Property; videoId: string };

// Apartments for the homepage "Video tours" section: the ones flagged in the
// admin panel, or — until the client flags any — the first apartments (in
// the site's usual order) that have a video.
export function homepageTours(tours: VideoTours, properties: Property[]): HomepageTour[] {
  const withVideo = (p: Property) => tours.byPropertyId.has(p.lodgifyId);
  const flagged = tours.homepageIds
    .map((id) => properties.find((p) => p.lodgifyId === id))
    .filter((p): p is Property => !!p);
  const chosen = flagged.length ? flagged : properties.filter(withVideo);

  return chosen.slice(0, HOMEPAGE_MAX).map((property) => ({
    property,
    videoId: tours.byPropertyId.get(property.lodgifyId)!,
  }));
}

export function homepageToursText(tours: VideoTours) {
  const t = tours.homepageText;
  return {
    eyebrow: str(t, "eyebrow", "Video tours"),
    heading: str(t, "heading", "Take a look inside"),
    intro: str(t, "intro", "Short video tours of some of our favourite apartments."),
  };
}
