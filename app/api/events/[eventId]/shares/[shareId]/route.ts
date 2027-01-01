import { db } from "@/lib/db";
import { handle, notFound } from "@/lib/api";
import { requireUserId } from "@/lib/auth/ownership";
import { isUuid } from "@/lib/planner/access";

/** The host takes someone off, or that person takes themselves off. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ eventId: string; shareId: string }> }) {
  return handle(async () => {
    const { eventId, shareId } = await params;
    if (!isUuid(eventId) || !isUuid(shareId)) throw notFound("Person");
    const userId = await requireUserId();
    const { count } = await db.plannerShare.deleteMany({
      where: { id: shareId, eventId, OR: [{ userId }, { event: { userId } }] },
    });
    if (!count) throw notFound("Person");
    return { ok: true };
  });
}
