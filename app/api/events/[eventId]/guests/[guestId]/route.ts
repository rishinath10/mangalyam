import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { isUuid, requirePlanner } from "@/lib/planner/access";
import { guestEditSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string; guestId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, guestId } = await params;
    const event = await requirePlanner(eventId);
    const body = await parseBody(req, guestEditSchema);
    if (!isUuid(guestId)) throw notFound("Guest");
    // The event in the where clause is the ownership check.
    const { count } = await db.guest.updateMany({
      where: { id: guestId, eventId: event.id },
      data: "sent" in body ? { sentAt: body.sent ? new Date() : null } : body,
    });
    if (!count) throw notFound("Guest");
    return { ok: true };
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, guestId } = await params;
    const event = await requirePlanner(eventId);
    if (!isUuid(guestId)) throw notFound("Guest");
    const { count } = await db.guest.deleteMany({ where: { id: guestId, eventId: event.id } });
    if (!count) throw notFound("Guest");
    return { ok: true };
  });
}
