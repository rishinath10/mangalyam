import { db } from "@/lib/db";
import { badRequest, handle, parseBody } from "@/lib/api";
import { requirePlanner } from "@/lib/planner/access";
import { MAX_BUDGET_ITEMS } from "@/lib/planner/budget";
import { budgetAddSchema, budgetTotalSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string }> };

/** Sets what the family plans to spend in all, or clears it. */
export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const event = await requirePlanner((await params).eventId, "budget");
    const { totalSen } = await parseBody(req, budgetTotalSchema);
    await db.event.update({ where: { id: event.id }, data: { budgetSen: totalSen } });
    return { ok: true };
  });
}

/** Adds one cost, or the ready-made list of them. */
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const event = await requirePlanner((await params).eventId, "budget");
    const { items } = await parseBody(req, budgetAddSchema);
    if ((await db.budgetItem.count({ where: { eventId: event.id } })) + items.length > MAX_BUDGET_ITEMS) {
      throw badRequest(`A budget holds up to ${MAX_BUDGET_ITEMS} costs.`);
    }
    // A moment apart, so they stay in the order they were given.
    const now = Date.now();
    await db.budgetItem.createMany({
      data: items.map((i, n) => ({ ...i, eventId: event.id, createdAt: new Date(now + n) })),
    });
    return { added: items.length };
  });
}
