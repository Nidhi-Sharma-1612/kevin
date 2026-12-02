// Editors paste YouTube links in whatever form they copied them in, so this
// accepts the common shapes and returns just the 11-character video id.
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export function youtubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (VIDEO_ID.test(trimmed)) return trimmed;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^(www\.|m\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = parsed.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    // watch?v=ID, /embed/ID, /shorts/ID, /live/ID
    id =
      parsed.searchParams.get("v") ??
      parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/)?.[1] ??
      null;
  }
  return id && VIDEO_ID.test(id) ? id : null;
}

// youtube-nocookie.com and rel=0 at the client's request: no tracking
// cookies until the visitor plays, and related videos stay on the channel.
export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`;
}
