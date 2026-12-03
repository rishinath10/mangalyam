import { handle, notFound, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { refundSchema } from "@/lib/admin/schemas";
import { refundPurchase } from "@/lib/payments/refund";
import { z } from "zod";

/** Full refund of one payment. Stripe first, then our records. */
export async function POST(req: Request, ctx: { params: Promise<{ purchaseId: string }> }) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { purchaseId } = await ctx.params;
    if (!z.string().uuid().safeParse(purchaseId).success) throw notFound("Payment");
    const { reason } = await parseBody(req, refundSchema);
    await refundPurchase(purchaseId, { by: admin.email, reason });
    return { ok: true };
  });
}
