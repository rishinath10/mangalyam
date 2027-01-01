import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { isUuid, requirePlanner } from "@/lib/planner/access";
import { todayInMalaysia } from "@/lib/planner/guests";
import { paymentEditSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string; itemId: string; paymentId: string }> };

/** The payment, only if it is this cost's, on this event, which the caller owns. */
async function mine(params: Params["params"]) {
  const { eventId, itemId, paymentId } = await params;
  const event = await requirePlanner(eventId, "budget");
  if (!isUuid(itemId) || !isUuid(paymentId)) throw notFound("Payment");
  return { id: paymentId, item: { id: itemId, eventId: event.id } };
}

/** Ticks a payment as made today, or takes the tick back. Its due date stays. */
export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const where = await mine(params);
    const { paid } = await parseBody(req, paymentEditSchema);
    const { count } = await db.budgetPayment.updateMany({
      where,
      data: { paidOn: paid ? new Date(todayInMalaysia()) : null },
    });
    if (!count) throw notFound("Payment");
    return { ok: true };
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const { count } = await db.budgetPayment.deleteMany({ where: await mine(params) });
    if (!count) throw notFound("Payment");
    return { ok: true };
  });
}
