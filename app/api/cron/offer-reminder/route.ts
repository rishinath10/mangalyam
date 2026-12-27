import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { runExtraEventsNote, runOfferReminder } from "@/lib/email/notify";

/**
 * The one reminder before the free offer ends. Counts who it would go to;
 * sends only when asked with `?send=1`. Needs the shared CRON_SECRET, like the
 * daily summary. `?which=extra` is the note to customers with several events.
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
  const query = new URL(req.url).searchParams;
  const run = query.get("which") === "extra" ? runExtraEventsNote : runOfferReminder;
  const result = await run(query.get("send") === "1");
  console.info("[offer-reminder]", JSON.stringify(result));
  return NextResponse.json(result);
}
