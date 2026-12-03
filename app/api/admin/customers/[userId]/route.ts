import { db } from "@/lib/db";
import { badRequest, handle, notFound, parseBody } from "@/lib/api";
import { isAdminEmail, requireAdmin } from "@/lib/auth/admin";
import { deleteCustomerSchema } from "@/lib/admin/schemas";
import { deleteImage } from "@/lib/storage";
import { z } from "zod";
import { audit } from "@/lib/admin/audit";
import { issuePasswordReset } from "@/lib/auth/reset";
import { ApiError } from "@/lib/api";

const patchSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("suspend"), reason: z.string().trim().min(3).max(300) }),
  z.object({ action: z.literal("reactivate") }),
  z.object({ action: z.literal("edit"), name: z.string().trim().max(120).nullable(), email: z.string().trim().toLowerCase().email().max(200) }),
  z.object({ action: z.literal("reset-password") }),
]);

/** Suspend, reactivate, edit, or send a password reset. Each is recorded. */
export async function PATCH(req: Request, ctx: { params: Promise<{ userId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { userId } = await ctx.params;
    if (!z.string().uuid().safeParse(userId).success) throw notFound("Customer");
    const input = await parseBody(req, patchSchema);
    const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, suspendedAt: true } });
    if (!user) throw notFound("Customer");
    const who = user.name || user.email;

    switch (input.action) {
      case "suspend":
        if (isAdminEmail(user.email)) throw badRequest("Admin accounts cannot be suspended.");
        await db.user.update({ where: { id: userId }, data: { suspendedAt: new Date(), suspendReason: input.reason } });
        await audit({ actor: admin.email, action: "customer.suspend", targetType: "user", targetId: userId, summary: `Suspended ${who}`, meta: { reason: input.reason } });
        break;
      case "reactivate":
        await db.user.update({ where: { id: userId }, data: { suspendedAt: null, suspendReason: null } });
        await audit({ actor: admin.email, action: "customer.reactivate", targetType: "user", targetId: userId, summary: `Reactivated ${who}` });
        break;
      case "edit": {
        if (input.email !== user.email) {
          const taken = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
          if (taken) throw new ApiError(409, "Another account already uses that email.");
        }
        await db.user.update({ where: { id: userId }, data: { name: input.name || null, email: input.email } });
        await audit({
          actor: admin.email, action: "customer.edit", targetType: "user", targetId: userId,
          summary: `Edited ${who}`,
          meta: { before: { name: user.name, email: user.email }, after: { name: input.name, email: input.email } },
        });
        break;
      }
      case "reset-password":
        await issuePasswordReset(user);
        await audit({ actor: admin.email, action: "customer.reset", targetType: "user", targetId: userId, summary: `Sent a password reset to ${who}` });
        break;
    }
    return { ok: true };
  });
}

/**
 * Permanently delete a customer: their account, events, invitations, RSVPs
 * and purchase records (the database cascades from the user), then their
 * uploaded images from storage.
 *
 * Refused for admin accounts, and refused while the customer has a paid
 * payment that has not been refunded — deleting it would erase the record of
 * money we hold. Confirmed by typing the customer's email back.
 */
export async function DELETE(req: Request, ctx: { params: Promise<{ userId: string }> }) {
  return handle(async () => {
    await requireAdmin();
    const { userId } = await ctx.params;
    if (!z.string().uuid().safeParse(userId).success) throw notFound("Customer");
    const { confirmEmail } = await parseBody(req, deleteCustomerSchema);

    const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, email: true } });
    if (!user) throw notFound("Customer");
    if (isAdminEmail(user.email)) throw badRequest("Admin accounts cannot be deleted here.");
    if (confirmEmail.toLowerCase() !== user.email.toLowerCase()) {
      throw badRequest("The email you typed does not match this customer.");
    }
    const unrefunded = await db.purchase.count({ where: { status: "paid", event: { userId } } });
    if (unrefunded > 0) {
      throw badRequest("This customer has a paid payment. Refund it first, then delete the customer.");
    }

    // Collected before the delete, removed after it: a storage hiccup must
    // not leave a half-deleted account behind.
    const invitations = await db.invitation.findMany({
      where: { event: { userId } },
      select: {
        coverPhotoUrl: true,
        frameUrl: true,
        photos: { select: { url: true } },
        settings: { select: { musicUrl: true, giftQrUrl: true } },
      },
    });
    const files = invitations.flatMap((i) => [
      i.coverPhotoUrl,
      i.frameUrl,
      ...i.photos.map((p) => p.url),
      i.settings?.musicUrl,
      i.settings?.giftQrUrl,
    ]).filter((u): u is string => Boolean(u));

    await db.user.delete({ where: { id: userId } });
    await Promise.all(files.map((u) => deleteImage(u)));
    await audit({ actor: (await requireAdmin()).email, action: "customer.delete", targetType: "user", targetId: userId, summary: `Deleted ${user.email}`, meta: { files: files.length } });
    return { ok: true, filesRemoved: files.length };
  });
}
