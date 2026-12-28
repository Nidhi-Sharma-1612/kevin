"use client";

import { useEffect, useRef } from "react";

// React doesn't render `muted` as an HTML attribute, and iOS Safari only
// autoplays video it can see is muted. Setting it on the element and
// calling play() — as the client's own page does — makes autoplay reliable.
export default function OwnerHeroVideo({
  src,
  poster,
  label,
}: {
  src: string;
  poster: string;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {
      // Autoplay refused (e.g. low-power mode): the poster stays visible.
    });
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-label={label}
      className="block aspect-video w-full bg-owner-ink object-cover"
    />
  );
}
