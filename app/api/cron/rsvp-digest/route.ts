import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { runRsvpDigest } from "@/lib/email/notify";
import { runPlannerReminders } from "@/lib/email/planner";

/**
 * Sends the daily reply summaries, and the planner reminders hosts asked for.
 * Called once a day by a Coolify scheduled
 * task with the shared CRON_SECRET; refused to anyone else, and refused
 * outright while no secret is configured.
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
  const result = await runRsvpDigest();
  console.info("[digest]", JSON.stringify(result));
  // On their own, so trouble with one never holds up the other.
  const reminders = await runPlannerReminders().catch((err) => {
    console.error("[planner-reminders]", err);
    return null;
  });
  console.info("[planner-reminders]", JSON.stringify(reminders));
  return NextResponse.json({ ...result, reminders });
}
