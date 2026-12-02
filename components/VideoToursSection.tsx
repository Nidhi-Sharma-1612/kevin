"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { useState } from "react";
import Reveal from "./Reveal";
import { RevealGroup, RevealItem } from "./RevealGroup";
import VideoLightbox from "./VideoLightbox";

export type VideoTourCard = {
  videoId: string;
  slug: string;
  title: string;
  neighborhood: string;
  image: string;
};

// Cards use the apartment's own Lodgify photo rather than a YouTube
// thumbnail, so nothing is requested from YouTube until a visitor clicks.
export default function VideoToursSection({
  eyebrow,
  heading,
  intro,
  tours,
}: {
  eyebrow: string;
  heading: string;
  intro: string;
  tours: VideoTourCard[];
}) {
  const [playing, setPlaying] = useState<VideoTourCard | null>(null);

  return (
    <section className="bg-sand-100 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.2em] text-cyan-600 uppercase">{eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-ink-800 sm:text-4xl">
            {heading}
          </h2>
          <p className="mt-4 text-ink-500">{intro}</p>
        </Reveal>

        <RevealGroup className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <RevealItem key={tour.videoId}>
              <button
                type="button"
                onClick={() => setPlaying(tour)}
                aria-label={`Watch the video tour of ${tour.title}`}
                className="group relative block aspect-video w-full overflow-hidden rounded-2xl shadow-card"
              >
                <Image
                  src={tour.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-ink-950/25 transition-colors group-hover:bg-ink-950/35" />
                <span className="absolute top-1/2 left-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-amber-400 text-ink-900 shadow-soft transition-transform duration-300 group-hover:scale-110">
                  <Play size={22} className="ml-0.5 fill-current" />
                </span>
              </button>
              <Link
                href={`/properties/${tour.slug}`}
                className="group mt-3 flex items-start justify-between gap-3"
              >
                <span>
                  <span className="block font-display font-semibold text-ink-800 group-hover:text-amber-600">
                    {tour.title}
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-500">{tour.neighborhood}</span>
                </span>
                <ArrowRight
                  size={16}
                  className="mt-1 shrink-0 text-amber-500 transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      {playing && (
        <VideoLightbox
          videoId={playing.videoId}
          title={`${playing.title} — video tour`}
          onClose={() => setPlaying(null)}
        />
      )}
    </section>
  );
}
