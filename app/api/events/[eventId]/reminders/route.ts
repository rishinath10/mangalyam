import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { requireEvent } from "@/lib/auth/ownership";
import { isUuid } from "@/lib/planner/access";
import { remindSchema } from "@/lib/validation";

/** Turns the emails about payments and steps on or off. They go to the host. */
export async function PATCH(req: Request, { params }: { params: Promise<{ eventId: string }> }) {
  return handle(async () => {
    const { eventId } = await params;
    if (!isUuid(eventId)) throw notFound("Event");
    const { event } = await requireEvent(eventId);
    const { remind } = await parseBody(req, remindSchema);
    await db.event.update({ where: { id: event.id }, data: { remind } });
    return { remind };
  });
}
