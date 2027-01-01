import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { isUuid, requirePlanner } from "@/lib/planner/access";
import { budgetEditSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string; itemId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, itemId } = await params;
    const event = await requirePlanner(eventId, "budget");
    if (!isUuid(itemId)) throw notFound("Cost");
    const data = await parseBody(req, budgetEditSchema);
    // The event in the where clause is the ownership check.
    const { count } = await db.budgetItem.updateMany({ where: { id: itemId, eventId: event.id }, data });
    if (!count) throw notFound("Cost");
    return { ok: true };
  });
}

/** Removes a cost and the payments written down for it. */
export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, itemId } = await params;
    const event = await requirePlanner(eventId, "budget");
    if (!isUuid(itemId)) throw notFound("Cost");
    const { count } = await db.budgetItem.deleteMany({ where: { id: itemId, eventId: event.id } });
    if (!count) throw notFound("Cost");
    return { ok: true };
  });
}
