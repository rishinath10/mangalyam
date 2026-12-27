import { z } from "zod";
import { handle, parseBody } from "@/lib/api";
import { requireEvent } from "@/lib/auth/ownership";
import { checkoutState } from "@/lib/payments/settle";

export const runtime = "nodejs";

const confirmSchema = z.object({ eventId: z.string().uuid() });

/** Asked by the event page when a customer comes back from paying. */
export async function POST(req: Request) {
  return handle(async () => {
    const { eventId } = await parseBody(req, confirmSchema);
    const { event } = await requireEvent(eventId);
    if (event.entitlement) return { state: "paid" };
    return { state: (await checkoutState(event.id)).state };
  });
}
