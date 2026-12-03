import { notFound } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";
import { csvCell, csvResponse } from "@/lib/admin/csv";

export const dynamic = "force-dynamic";

/** Any invitation's guest replies as CSV, for support. */
export async function GET(_req: Request, ctx: { params: Promise<{ invitationId: string }> }) {
  try { await requireAdmin(); } catch { notFound(); }
  const { invitationId } = await ctx.params;
  if (!z.string().uuid().safeParse(invitationId).success) notFound();
  const inv = await db.invitation.findUnique({ where: { id: invitationId }, select: { slug: true, rsvps: { orderBy: { createdAt: "asc" } } } });
  if (!inv) notFound();
  const head = ["Name", "Attending", "Guests", "Meal", "Message", "Replied (MYT)"];
  const myt = (d: Date) => new Date(d.getTime() + 8 * 3_600_000).toISOString().replace("T", " ").slice(0, 16);
  const lines = inv.rsvps.map((r) => [r.guestName, r.attending ? "Yes" : "No", r.guestCount, r.mealPreference, r.message, myt(r.createdAt)].map(csvCell).join(","));
  return csvResponse(`rsvps-${inv.slug}`, [head.map(csvCell).join(","), ...lines]);
}
