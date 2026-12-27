import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentGateway } from "@/lib/payments";
import { settleRefund } from "@/lib/payments/refund";
import { settlePurchase } from "@/lib/payments/settle";

// The signature is computed over the exact bytes Stripe sent, so this route
// must read the raw body and must not run on the edge.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event;
  try {
    event = await paymentGateway().parseWebhook(raw, signature);
  } catch (err) {
    // A payload we cannot verify is not a server error — it is a rejected
    // request, and it must never touch the database.
    console.error("Rejected payment webhook:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // A refund made in Stripe's dashboard: the charge names the payment, not
  // our purchase, so it is found by Stripe's payment id.
  if (event.kind === "refunded") {
    if (event.paymentId) {
      const refunded = await db.purchase.findUnique({ where: { paymentIntentId: event.paymentId }, select: { id: true } });
      if (refunded) await settleRefund(refunded.id, { by: "stripe", reason: "Refunded in Stripe" });
      else console.error("Refund webhook for unknown payment:", event.paymentId);
    }
    return NextResponse.json({ received: true });
  }

  if (event.kind === "ignored" || !event.purchaseId) {
    return NextResponse.json({ received: true });
  }

  const purchase = await db.purchase.findUnique({ where: { id: event.purchaseId } });

  if (!purchase) {
    // Acknowledge anyway: retrying will not make a deleted purchase reappear,
    // and a 4xx here would have Stripe hammering the endpoint for days.
    console.error("Payment webhook for unknown purchase:", event.purchaseId);
    return NextResponse.json({ received: true });
  }

  if (event.kind === "failed") {
    if (purchase.status === "pending") {
      await db.purchase.update({ where: { id: purchase.id }, data: { status: "failed" } });
    }
    return NextResponse.json({ received: true });
  }

  // Webhooks are delivered at least once, so settling has to be idempotent.
  // A wrong amount is acknowledged too: Stripe would only redeliver a payload
  // that is never going to become valid.
  const outcome = await settlePurchase(purchase.id, {
    amountSen: event.amountSen,
    reference: event.reference,
    paymentId: event.paymentId,
  });
  return NextResponse.json({ received: true, ...(outcome === "mismatch" ? { settled: false } : {}) });
}
