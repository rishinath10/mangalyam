import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { badRequest, handle, parseBody } from "@/lib/api";
import { requirePlanner } from "@/lib/planner/access";
import { guestKey, MAX_GUESTS, MAX_PARTY } from "@/lib/planner/guests";
import { repliesAddSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string }> };

/**
 * Puts everyone behind these replies on the list at once. Someone who replied
 * twice under one name (to two ceremonies, or changing their mind) is one
 * guest. A reply the host has already dealt with is left alone.
 */
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const event = await requirePlanner((await params).eventId);
    const { rsvpIds } = await parseBody(req, repliesAddSchema);
    const rsvps = await db.rsvp.findMany({
      where: { id: { in: rsvpIds }, invitation: { eventId: event.id }, guestId: null, guestChecked: false },
      orderBy: { createdAt: "asc" },
    });
    const people = new Map<string, typeof rsvps>();
    for (const r of rsvps) {
      const k = guestKey({ name: r.guestName, phone: null });
      people.set(k, [...(people.get(k) ?? []), r]);
    }
    if ((await db.guest.count({ where: { eventId: event.id } })) + people.size > MAX_GUESTS) {
      throw badRequest(`A guest list can hold ${MAX_GUESTS} names.`);
    }
    const now = Date.now();
    const rows = [...people.values()].map((rs, i) => ({
      ids: rs.map((r) => r.id),
      guest: {
        id: randomUUID(),
        eventId: event.id,
        name: rs[0].guestName.slice(0, 120),
        party: Math.min(MAX_PARTY, Math.max(1, ...rs.map((r) => r.guestCount))),
        // They have replied, so they have had the link.
        sentAt: rs[0].createdAt,
        createdAt: new Date(now + i),
      },
    }));
    await db.$transaction([
      db.guest.createMany({ data: rows.map((r) => r.guest) }),
      ...rows.map((r) =>
        db.rsvp.updateMany({ where: { id: { in: r.ids } }, data: { guestId: r.guest.id, guestChecked: true } }),
      ),
    ]);
    return { added: rows.length };
  });
}
