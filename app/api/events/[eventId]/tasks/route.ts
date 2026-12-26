import { db } from "@/lib/db";
import { badRequest, handle, parseBody } from "@/lib/api";
import { requireChecklist } from "@/lib/planner/access";
import { MAX_OWN_TASKS } from "@/lib/planner/checklist";
import { taskAddSchema, tasksDoneSchema } from "@/lib/validation";

/** Adds an item of the family's own. */
export async function POST(req: Request, { params }: { params: Promise<{ eventId: string }> }) {
  return handle(async () => {
    const event = await requireChecklist((await params).eventId);
    const body = await parseBody(req, taskAddSchema);
    if ((await db.planTask.count({ where: { eventId: event.id, key: null } })) >= MAX_OWN_TASKS) {
      throw badRequest(`You can add up to ${MAX_OWN_TASKS} items of your own.`);
    }
    const { id } = await db.planTask.create({
      data: { eventId: event.id, title: body.title, who: body.who, due: body.due ? new Date(body.due) : null },
      select: { id: true },
    });
    return { id };
  });
}

/** Ticks several standard items at once. Items already ticked keep their day. */
export async function PATCH(req: Request, { params }: { params: Promise<{ eventId: string }> }) {
  return handle(async () => {
    const event = await requireChecklist((await params).eventId);
    const { done } = await parseBody(req, tasksDoneSchema);
    const doneAt = new Date();
    await db.$transaction([
      db.planTask.updateMany({ where: { eventId: event.id, key: { in: done }, doneAt: null }, data: { doneAt } }),
      db.planTask.createMany({ data: done.map((key) => ({ eventId: event.id, key, doneAt })), skipDuplicates: true }),
    ]);
    return { ok: true };
  });
}
