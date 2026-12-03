import { z } from "zod";
import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";

const body = z.object({ action: z.enum(["unpublish", "publish"]), reason: z.string().trim().max(300).optional() });

/**
 * Take any invitation offline, or put it back. The admin's override: no
 * entitlement check on publish, because this is how support fixes a case
 * where a customer was charged but stuck.
 */
export async function PATCH(req: Request, ctx: { params: Promise<{ invitationId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { invitationId } = await ctx.params;
    if (!z.string().uuid().safeParse(invitationId).success) throw notFound("Invitation");
    const { action, reason } = await parseBody(req, body);
    const inv = await db.invitation.findUnique({ where: { id: invitationId }, select: { id: true, slug: true, publishedAt: true } });
    if (!inv) throw notFound("Invitation");
    await db.invitation.update({
      where: { id: invitationId },
      data: action === "unpublish" ? { status: "draft" } : { status: "published", publishedAt: inv.publishedAt ?? new Date() },
    });
    await audit({
      actor: admin.email,
      action: `invitation.${action}`,
      targetType: "invitation",
      targetId: invitationId,
      summary: `${action === "unpublish" ? "Took offline" : "Published"} /i/${inv.slug}`,
      meta: reason ? { reason } : undefined,
    });
    return { ok: true };
  });
}
