import { db } from "@/lib/db";
import { badRequest, handle, parseBody } from "@/lib/api";
import { requireUserId } from "@/lib/auth/ownership";
import { findInvite } from "@/lib/planner/share";
import { joinSchema } from "@/lib/validation";

/**
 * Accepts a shared planner. A POST, never the link itself: WhatsApp opens
 * links to draw their previews, and would otherwise use each one up.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const userId = await requireUserId();
    const { token } = await parseBody(req, joinSchema);
    const share = await findInvite(token);
    if (!share) throw badRequest("This link has been used already, or is more than 7 days old. Please ask for a new one.");
    if (share.event.userId === userId) throw badRequest("This is your own planner. Send the link to the person it is for.");

    await db.$transaction(async (tx) => {
      // Someone invited twice keeps one place, with the newer choice about the budget.
      await tx.plannerShare.deleteMany({ where: { eventId: share.event.id, userId } });
      // The conditions again, so two people with one link cannot both get in.
      const { count } = await tx.plannerShare.updateMany({
        where: { id: share.id, userId: null, tokenHash: share.tokenHash },
        data: { userId, tokenHash: null, acceptedAt: new Date() },
      });
      if (!count) throw badRequest("This link has just been used. Please ask for a new one.");
    });
    return { eventId: share.event.id };
  });
}
