import { z } from "zod";
import { db } from "@/lib/db";
import { handle, notFound } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";

/** Delete one guest reply — spam, a duplicate, or a guest who asked. */
export async function DELETE(_req: Request, ctx: { params: Promise<{ rsvpId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { rsvpId } = await ctx.params;
    if (!z.string().uuid().safeParse(rsvpId).success) throw notFound("Reply");
    const r = await db.rsvp.findUnique({ where: { id: rsvpId }, select: { id: true, guestName: true, invitationId: true } });
    if (!r) throw notFound("Reply");
    await db.rsvp.delete({ where: { id: rsvpId } });
    await audit({ actor: admin.email, action: "rsvp.delete", targetType: "invitation", targetId: r.invitationId, summary: `Deleted the reply from “${r.guestName}”` });
    return { ok: true };
  });
}
