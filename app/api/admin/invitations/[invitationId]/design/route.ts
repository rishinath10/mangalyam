import { z } from "zod";
import { db } from "@/lib/db";
import { badRequest, handle, notFound, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";
import { allManifests } from "@/lib/templates/design-store";

const body = z.object({ templateId: z.string().trim().min(1).max(80) });

/**
 * Put an invitation on any design, including one no customer can pick: a
 * design made privately for this host. Only an admin can do this, which is
 * what keeps a private design to the one invitation it was made for. The
 * colour choice is cleared because palettes differ between designs.
 */
export async function PATCH(req: Request, ctx: { params: Promise<{ invitationId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { invitationId } = await ctx.params;
    if (!z.string().uuid().safeParse(invitationId).success) throw notFound("Invitation");
    const { templateId } = await parseBody(req, body);
    const inv = await db.invitation.findUnique({
      where: { id: invitationId },
      select: { id: true, slug: true, templateId: true, event: { select: { eventType: true } } },
    });
    if (!inv) throw notFound("Invitation");
    const design = (await allManifests()).find((m) => m.templateId === templateId);
    if (!design) throw badRequest("No such design");
    if (!design.eventTypes.includes(inv.event.eventType)) throw badRequest("That design is not made for this occasion");
    // A private design is remembered on the invitation, so the host can try
    // other designs and still come back to it from their own picker.
    await db.invitation.update({
      where: { id: invitationId },
      data: { templateId, accentKey: null, ...(design.built ? {} : { privateTemplateId: templateId }) },
    });
    await audit({
      actor: admin.email,
      action: "invitation.design",
      targetType: "invitation",
      targetId: invitationId,
      summary: `Design of /i/${inv.slug} set to ${design.name}`,
      meta: { from: inv.templateId, to: templateId },
    });
    return { ok: true };
  });
}
