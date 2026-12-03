import { db } from "@/lib/db";
import { badRequest, handle, notFound, parseBody } from "@/lib/api";
import { isAdminEmail, requireAdmin } from "@/lib/auth/admin";
import { deleteCustomerSchema } from "@/lib/admin/schemas";
import { deleteImage } from "@/lib/storage";
import { z } from "zod";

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
    return { ok: true, filesRemoved: files.length };
  });
}
