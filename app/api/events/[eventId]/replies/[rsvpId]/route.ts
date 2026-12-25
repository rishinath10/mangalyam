import { db } from "@/lib/db";
import { badRequest, handle, notFound, parseBody } from "@/lib/api";
import { isUuid, requirePlanner } from "@/lib/planner/access";
import { MAX_GUESTS, MAX_PARTY } from "@/lib/planner/guests";
import { replyMatchSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string; rsvpId: string }> };

/** The host says who a reply is from. The reply itself is never changed. */
export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, rsvpId } = await params;
    const event = await requirePlanner(eventId);
    const body = await parseBody(req, replyMatchSchema);
    const rsvp = isUuid(rsvpId)
      ? await db.rsvp.findFirst({ where: { id: rsvpId, invitation: { eventId: event.id } } })
      : null;
    if (!rsvp) throw notFound("Reply");

    let guestId: string | null;
    if ("add" in body) {
      if ((await db.guest.count({ where: { eventId: event.id } })) >= MAX_GUESTS) {
        throw badRequest(`A guest list can hold ${MAX_GUESTS} names.`);
      }
      const guest = await db.guest.create({
        data: {
          eventId: event.id,
          name: rsvp.guestName.slice(0, 120),
          party: Math.min(MAX_PARTY, Math.max(1, rsvp.guestCount)),
          // They have replied, so they have had the link.
          sentAt: rsvp.createdAt,
        },
      });
      guestId = guest.id;
    } else {
      guestId = body.guestId;
      if (guestId && !(await db.guest.findFirst({ where: { id: guestId, eventId: event.id }, select: { id: true } }))) {
        throw notFound("Guest");
      }
    }
    await db.rsvp.update({ where: { id: rsvp.id }, data: { guestId, guestChecked: true } });
    return { ok: true };
  });
}
