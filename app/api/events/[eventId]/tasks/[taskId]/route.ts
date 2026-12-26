import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { isUuid, requireChecklist } from "@/lib/planner/access";
import { isStandardKey } from "@/lib/planner/checklist";
import { taskEditSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string; taskId: string }> };

/** Ticks, hides or edits one item. A standard item's row is made on its first change. */
export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, taskId } = await params;
    const event = await requireChecklist(eventId);
    const { done, due, title, ...rest } = await parseBody(req, taskEditSchema);
    const data = {
      ...rest,
      ...(done === undefined ? {} : { doneAt: done ? new Date() : null }),
      ...(due === undefined ? {} : { due: due ? new Date(due) : null }),
    };
    if (isStandardKey(taskId)) {
      await db.planTask.upsert({
        where: { eventId_key: { eventId: event.id, key: taskId } },
        create: { ...data, eventId: event.id, key: taskId },
        update: data,
      });
      return { ok: true };
    }
    if (!isUuid(taskId)) throw notFound("Item");
    // The event in the where clause is the ownership check.
    const { count } = await db.planTask.updateMany({
      where: { id: taskId, eventId: event.id, key: null },
      data: { ...data, ...(title ? { title } : {}) },
    });
    if (!count) throw notFound("Item");
    return { ok: true };
  });
}

/** Only the family's own items can be deleted; a standard one is hidden. */
export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, taskId } = await params;
    const event = await requireChecklist(eventId);
    if (!isUuid(taskId)) throw notFound("Item");
    const { count } = await db.planTask.deleteMany({ where: { id: taskId, eventId: event.id, key: null } });
    if (!count) throw notFound("Item");
    return { ok: true };
  });
}
