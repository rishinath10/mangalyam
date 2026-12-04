import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth/admin";
import { isTrackedPath } from "@/lib/analytics/paths";
import { BOT, classifySource, deviceOf } from "@/lib/analytics/source";
import { gaId } from "@/lib/analytics/ga";

/**
 * Counts one page view for the admin's Visitors page, and tells the browser
 * which Google Analytics ID (if any) to offer the consent bar for.
 *
 * No cookie is read or set. The visitor key is a hash of address + browser
 * with a salt made from the server secret and today's Malaysia date, so it
 * changes at midnight and cannot be reversed or joined across days. Bots,
 * private pages and the owner's own visits are not recorded — the response
 * is the same either way, so none of that is observable from outside.
 */
export const dynamic = "force-dynamic";

const body = z.object({
  path: z.string().max(200),
  referrer: z.string().max(500).optional().nullable(),
  utm: z.string().max(80).optional().nullable(),
  first: z.boolean().optional(),
});

const MYT = 8 * 3_600_000;
const RETAIN_MS = 400 * 86_400_000;

function salt() {
  const day = new Date(Date.now() + MYT).toISOString().slice(0, 10);
  return `${process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "mangalyam"}:${day}`;
}

export async function POST(req: Request) {
  const reply = NextResponse.json({ ga: gaId() }, { headers: { "Cache-Control": "no-store" } });
  try {
    const parsed = body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return reply;
    const { path, referrer, utm, first } = parsed.data;
    const ua = req.headers.get("user-agent") ?? "";
    if (!ua || BOT.test(ua) || !isTrackedPath(path)) return reply;
    if (await isAdmin()) return reply;

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
    const visitor = createHash("sha256").update(`${salt()}|${ip}|${ua}`).digest("base64url").slice(0, 22);
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
    const { source, referrer: refHost } = classifySource({ utm, referrer, host, first: Boolean(first) });
    const country = (req.headers.get("cf-ipcountry") ?? req.headers.get("x-vercel-ip-country") ?? "").toUpperCase().slice(0, 2) || null;

    await db.pageView.create({
      data: { path, visitor, source, referrer: refHost, device: deviceOf(ua), country: country === "XX" ? null : country },
    });
    // Housekeeping, now and then rather than on a schedule.
    if (Math.random() < 0.002) {
      void db.pageView.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - RETAIN_MS) } } }).catch(() => {});
    }
  } catch (err) {
    console.error("[track]", (err as Error).message);
  }
  return reply;
}
