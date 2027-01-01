import { db } from "@/lib/db";
import { badRequest, forbidden, handle, parseBody } from "@/lib/api";
import { requirePlanner } from "@/lib/planner/access";
import { guestKey, MAX_GUESTS } from "@/lib/planner/guests";
import { guestsAddSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string }> };

/** Adds one guest or a pasted list; anyone already on it is left out. */
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const event = await requirePlanner((await params).eventId);
    const { guests } = await parseBody(req, guestsAddSchema);
    const have = await db.guest.findMany({ where: { eventId: event.id }, select: { name: true, phone: true } });
    const seen = new Set(have.map(guestKey));
    const fresh = guests.filter((g) => {
      const k = guestKey(g);
      return !seen.has(k) && Boolean(seen.add(k));
    });
    if (have.length + fresh.length > MAX_GUESTS) {
      throw badRequest(`A guest list can hold ${MAX_GUESTS} names. You have ${have.length}.`);
    }
    // One timestamp apart, so the list keeps the order it was pasted in.
    const now = Date.now();
    await db.guest.createMany({
      data: fresh.map((g, i) => ({ ...g, eventId: event.id, createdAt: new Date(now + i) })),
    });
    return { added: fresh.length, skipped: guests.length - fresh.length };
  });
}

/** Clears the whole list, which only the host may do. Replies stay; they only stop pointing at anyone. */
export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const event = await requirePlanner((await params).eventId);
    if (!event.host) throw forbidden("Only the person who made this planner can delete the whole list.");
    const { count } = await db.guest.deleteMany({ where: { eventId: event.id } });
    return { deleted: count };
  });
}
