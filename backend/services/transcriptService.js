function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

export function getYouTubeVideoId(rawUrl) {
  let url;
  try { url = new URL(rawUrl); } catch { throw createHttpError(400, "Please provide a valid video URL"); }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || null;
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    if (url.pathname === "/watch") return url.searchParams.get("v");
    const parts = url.pathname.split("/").filter(Boolean);
    if (["embed", "shorts", "live"].includes(parts[0])) return parts[1] || null;
  }
  throw createHttpError(400, "This starter currently supports YouTube URLs only");
}

export function getCanonicalYouTubeUrl(rawUrl) {
  const videoId = getYouTubeVideoId(rawUrl);
  if (!videoId) throw createHttpError(400, "Could not identify a YouTube video ID");
  return { videoId, canonicalUrl: `https://www.youtube.com/watch?v=${videoId}` };
}

export async function getTranscriptFromVideoUrl(rawUrl) {
  const { videoId } = getCanonicalYouTubeUrl(rawUrl);

  try {
    const { YoutubeTranscript } = await import("youtube-transcript");
    const rows = await YoutubeTranscript.fetchTranscript(videoId);
    const transcript = rows.map(row => row.text).join(" ").replace(/\s+/g, " ").trim();
    if (!transcript) throw new Error("No transcript text returned");
    return { videoTitle: `YouTube video ${videoId}`, transcript };
  } catch (error) {
    throw createHttpError(
      422,
      `Could not retrieve captions for this video. Captions may be disabled, unavailable, or blocked on the server. ` +
      `Paste the transcript or upload an audio file instead. Details: ${error.message}`
    );
  }
}
