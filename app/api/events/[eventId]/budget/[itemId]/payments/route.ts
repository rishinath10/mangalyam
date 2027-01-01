import { db } from "@/lib/db";
import { badRequest, handle, notFound, parseBody } from "@/lib/api";
import { isUuid, requirePlanner } from "@/lib/planner/access";
import { MAX_PAYMENTS } from "@/lib/planner/budget";
import { todayInMalaysia } from "@/lib/planner/guests";
import { paymentAddSchema } from "@/lib/validation";

type Params = { params: Promise<{ eventId: string; itemId: string }> };

/** Writes down a payment: one already made, or one still to come. */
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const { eventId, itemId } = await params;
    const event = await requirePlanner(eventId, "budget");
    if (!isUuid(itemId)) throw notFound("Cost");
    const { amountSen, date, paid } = await parseBody(req, paymentAddSchema);
    const item = await db.budgetItem.findFirst({
      where: { id: itemId, eventId: event.id },
      select: { id: true, _count: { select: { payments: true } } },
    });
    if (!item) throw notFound("Cost");
    if (item._count.payments >= MAX_PAYMENTS) throw badRequest(`One cost holds up to ${MAX_PAYMENTS} payments.`);
    const { id } = await db.budgetPayment.create({
      data: {
        itemId: item.id,
        amountSen,
        due: !paid && date ? new Date(date) : null,
        paidOn: paid ? new Date(date ?? todayInMalaysia()) : null,
      },
      select: { id: true },
    });
    return { id };
  });
}
