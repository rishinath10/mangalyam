import { z } from "zod";
import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";

const add = z.object({ body: z.string().trim().min(1).max(2000) });
const remove = z.object({ noteId: z.string().uuid() });

/** Add a private note to a customer. */
export async function POST(req: Request, ctx: { params: Promise<{ userId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { userId } = await ctx.params;
    if (!z.string().uuid().safeParse(userId).success) throw notFound("Customer");
    const { body } = await parseBody(req, add);
    const user = await db.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw notFound("Customer");
    const note = await db.adminNote.create({ data: { userId, body, author: admin.email } });
    await audit({ actor: admin.email, action: "customer.note", targetType: "user", targetId: userId, summary: "Added a note" });
    return note;
  });
}

/** Delete one note. */
export async function DELETE(req: Request, ctx: { params: Promise<{ userId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { userId } = await ctx.params;
    const { noteId } = await parseBody(req, remove);
    const { count } = await db.adminNote.deleteMany({ where: { id: noteId, userId } });
    if (!count) throw notFound("Note");
    await audit({ actor: admin.email, action: "customer.note.delete", targetType: "user", targetId: userId, summary: "Deleted a note" });
    return { ok: true };
  });
}
