import { z } from "zod";
import { db } from "@/lib/db";
import { handle, parseBody } from "@/lib/api";
import { requireUserId } from "@/lib/auth/ownership";

/** The signed-in host's own email preferences. */
const schema = z.object({ rsvpDigest: z.boolean() });

export async function PATCH(req: Request) {
  return handle(async () => {
    const userId = await requireUserId();
    const { rsvpDigest } = await parseBody(req, schema);
    return db.user.update({ where: { id: userId }, data: { rsvpDigest }, select: { rsvpDigest: true } });
  });
}
