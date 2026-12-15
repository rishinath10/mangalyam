import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth/admin";
import { BOT } from "@/lib/analytics/source";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { TAP_CHANNELS, TAP_COLUMN, type TapChannel } from "@/lib/vendors";

type Params = { params: Promise<{ slug: string }> };

/**
 * Counts one tap on a vendor's contact button, or one view of their page.
 *
 * Public and anonymous, so it is built to be boring: it only ever adds one to
 * a counter on a published vendor, it never says whether that worked, and the
 * same visitor counts once per vendor and button every half hour, so reloading
 * the page cannot pump a partner's numbers. Bots and the owner are skipped.
 */
export async function POST(req: Request, { params }: Params) {
  const ok = new NextResponse(null, { status: 204 });
  try {
    const { slug } = await params;
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) return ok;

    const channel = new URL(req.url).searchParams.get("c") ?? "";
    const isView = channel === "view";
    if (!isView && !TAP_CHANNELS.includes(channel as TapChannel)) return ok;

    const ua = req.headers.get("user-agent") ?? "";
    if (!ua || BOT.test(ua)) return ok;
    if (!rateLimit(clientKey(req, `vendor:${slug}:${channel}`), { limit: 1, windowMs: 30 * 60_000 }).ok) return ok;
    if (await isAdmin()) return ok;

    const column = isView ? "views" : TAP_COLUMN[channel as TapChannel];
    await db.vendor.updateMany({
      where: { slug, published: true },
      data: { [column]: { increment: 1 } },
    });
  } catch (err) {
    console.error("[vendors] tap not counted", (err as Error).message);
  }
  return ok;
}
