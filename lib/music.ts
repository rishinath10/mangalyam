/**
 * Background music: either a sound file (one the host uploaded, or an older
 * direct .mp3 link) or a YouTube video played with its picture hidden.
 *
 * Shared by the browser and the server, so the editor, the save routes and
 * the guest page all agree on what a link is.
 */

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * The 11-character video id from any of the shapes people paste:
 * youtube.com/watch?v=…, youtu.be/…, /shorts/…, /embed/…, /live/…, and
 * music.youtube.com. Null for anything that is not a YouTube video link.
 */
export function youtubeId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "music.youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/);
      if (m) id = m[2];
    }
  }
  return id && YT_ID.test(id) ? id : null;
}

/** A start time carried in the link itself (?t=45, ?t=1m30s, &start=90). */
export function youtubeStartFromUrl(raw: string | null | undefined): number | null {
  if (!raw) return null;
  try {
    const url = new URL(raw.trim());
    const t = url.searchParams.get("t") ?? url.searchParams.get("start");
    return t ? parseClock(t) : null;
  } catch {
    return null;
  }
}

/**
 * Seconds from what people type: "45", "1:30", "01:02:03", "1m30s", "90s".
 * Null when it cannot be read.
 */
export function parseClock(text: string): number | null {
  const s = text.trim().toLowerCase();
  if (!s) return null;
  if (/^\d+$/.test(s)) return Number(s);
  if (/^\d{1,2}(:\d{1,2}){1,2}$/.test(s)) {
    return s.split(":").reduce((acc, part) => acc * 60 + Number(part), 0);
  }
  const m = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (m && (m[1] || m[2] || m[3])) return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
  return null;
}

/** 90 → "1:30", for showing a start time back to the host. */
export function formatClock(seconds: number | null | undefined): string {
  if (seconds == null || seconds <= 0) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export type MusicKind = "youtube" | "file";

export function musicKind(url: string | null | undefined): MusicKind | null {
  if (!url) return null;
  return youtubeId(url) ? "youtube" : "file";
}

/** Sound files the upload route accepts, by MIME type. */
export const ACCEPTED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
] as const;

export const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
