import { NextResponse } from "next/server";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { youtubeId, youtubeStartFromUrl } from "@/lib/music";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Check =
  | { ok: true; id: string; title: string; thumbnail: string; start: number | null }
  | { ok: false; reason: "not_youtube" | "not_embeddable" | "not_found" | "unavailable"; message: string };

/** Answers are the same for everyone, so they are remembered for a while. */
const cache = new Map<string, { at: number; body: Omit<Check, "start"> & { start?: number | null } }>();
const TTL = 6 * 60 * 60_000;

/**
 * Checks a YouTube link before it is saved as background music: that it is a
 * real video, what it is called, and whether its owner lets it be played on
 * other sites — the one thing that would otherwise fail silently on the guest
 * page.
 *
 * Only the video id is taken from the caller; the URL fetched is built here,
 * so this cannot be pointed at any other host. Public because the create
 * wizard runs before there is an account, and rate-limited for that reason.
 */
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("url") ?? "";
  const id = youtubeId(raw);
  const start = youtubeStartFromUrl(raw);
  const reply = (body: Check, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

  if (!id) return reply({ ok: false, reason: "not_youtube", message: "That doesn’t look like a YouTube video link." });

  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < TTL) return reply({ ...hit.body, start } as Check);

  const limited = rateLimit(clientKey(req, "youtube-check"), { limit: 40, windowMs: 10 * 60_000 });
  if (!limited.ok) return reply({ ok: false, reason: "unavailable", message: "Too many checks — try again in a few minutes." }, 429);

  let body: Check;
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
      { signal: AbortSignal.timeout(6000), headers: { "User-Agent": "Mozilla/5.0 (compatible; MangalyamLinkCheck/1.0)" } },
    );
    if (res.ok) {
      const j = (await res.json()) as { title?: string; thumbnail_url?: string };
      body = { ok: true, id, title: (j.title ?? "YouTube video").slice(0, 120), thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, start };
    } else if (res.status === 401 || res.status === 403) {
      body = { ok: false, reason: "not_embeddable", message: "This video doesn’t allow playing on other sites. Try another upload of the same song." };
    } else if (res.status === 404 || res.status === 400) {
      body = { ok: false, reason: "not_found", message: "That video can’t be found — it may be private or removed." };
    } else {
      return reply({ ok: false, reason: "unavailable", message: "Couldn’t reach YouTube to check the link. You can still save it." });
    }
  } catch {
    return reply({ ok: false, reason: "unavailable", message: "Couldn’t reach YouTube to check the link. You can still save it." });
  }

  cache.set(id, { at: Date.now(), body });
  if (cache.size > 2000) cache.delete(cache.keys().next().value as string);
  return reply(body);
}
