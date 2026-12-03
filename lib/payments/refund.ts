import { db } from "@/lib/db";
import { paymentGateway } from "@/lib/payments";
import { sendInBackground } from "@/lib/email/send";
import { refundNotice } from "@/lib/email/notify";
import { ApiError } from "@/lib/api";

/**
 * What a refund does on our side, wherever it started.
 *
 * The purchase is marked refunded, the event loses the invitation it paid
 * for, and any live invitation on that event is taken offline. All three in
 * one transaction: a refunded customer who keeps a published invitation is
 * the one outcome this must never leave behind.
 *
 * Idempotent: settling a purchase that is already refunded changes nothing,
 * which matters because the admin button and Stripe's webhook both land here
 * for the same refund.
 */
export async function settleRefund(
  purchaseId: string,
  opts: { by: string; reason: string | null },
): Promise<boolean> {
  const purchase = await db.purchase.findUnique({ where: { id: purchaseId }, select: { id: true, status: true, eventId: true } });
  if (!purchase || purchase.status === "refunded") return false;

  // Another paid purchase on the same event keeps the entitlement: the
  // customer still owns what that one bought.
  const otherPaid = await db.purchase.count({
    where: { eventId: purchase.eventId, status: "paid", id: { not: purchase.id } },
  });

  await db.$transaction([
    db.purchase.update({
      where: { id: purchase.id },
      data: { status: "refunded", refundedAt: new Date(), refundedBy: opts.by, refundReason: opts.reason },
    }),
    ...(otherPaid > 0
      ? []
      : [
          db.entitlement.deleteMany({ where: { eventId: purchase.eventId } }),
          db.invitation.updateMany({
            where: { eventId: purchase.eventId, status: "published" },
            data: { status: "draft" },
          }),
        ]),
  ]);

  sendInBackground(refundNotice(purchase.id));
  return true;
}

/**
 * The admin's refund: asks Stripe for the money back, then settles.
 *
 * Stripe first. If Stripe refuses, nothing here changes and the admin sees
 * why; if Stripe agrees and our write then fails, the charge.refunded webhook
 * settles it a moment later, so the two cannot stay out of step.
 */
export async function refundPurchase(purchaseId: string, opts: { by: string; reason: string | null }) {
  const purchase = await db.purchase.findUnique({
    where: { id: purchaseId },
    select: { id: true, status: true, paymentIntentId: true, paymentGatewayRef: true },
  });
  if (!purchase) throw new ApiError(404, "Payment not found");
  if (purchase.status === "refunded") throw new ApiError(409, "This payment has already been refunded.");
  if (purchase.status !== "paid") throw new ApiError(409, "Only a paid payment can be refunded.");

  const gateway = paymentGateway();
  let paymentId = purchase.paymentIntentId;
  if (!paymentId && purchase.paymentGatewayRef) {
    paymentId = (await gateway.paymentDetails(purchase.paymentGatewayRef)).paymentId;
    if (paymentId) {
      await db.purchase.update({ where: { id: purchase.id }, data: { paymentIntentId: paymentId } });
    }
  }
  if (!paymentId) {
    throw new ApiError(409, "Stripe's payment id is missing for this purchase. Refund it in the Stripe dashboard; it will show here as refunded.");
  }

  try {
    await gateway.refund(paymentId, {
      idempotencyKey: `refund:${purchase.id}`,
      metadata: { purchaseId: purchase.id, refundedBy: opts.by },
    });
  } catch (err) {
    const msg = (err as Error).message;
    console.error("[payments] refund refused:", msg);
    throw new ApiError(502, `Stripe did not refund this payment: ${msg}`);
  }

  await settleRefund(purchase.id, opts);
}
