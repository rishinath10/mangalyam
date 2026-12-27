import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { runOfferReminder } from "@/lib/email/notify";

/**
 * The one reminder before the free offer ends. Counts who it would go to;
 * sends only when asked with `?send=1`. Needs the shared CRON_SECRET, like the
 * daily summary.
 */
export const dynamic = "force-dynamic";

function authorised(req: Request): boolean {
  const want = process.env.CRON_SECRET;
  const got = req.headers.get("x-cron-secret") ?? "";
  if (!want || want.length < 16) return false;
  const a = Buffer.from(got), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!authorised(req)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const result = await runOfferReminder(new URL(req.url).searchParams.get("send") === "1");
  console.info("[offer-reminder]", JSON.stringify(result));
  return NextResponse.json(result);
}
