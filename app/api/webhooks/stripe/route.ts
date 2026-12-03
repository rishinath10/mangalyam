import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentGateway } from "@/lib/payments";
import { sendInBackground } from "@/lib/email/send";
import { paymentReceipt } from "@/lib/email/notify";
import { STANDARD_ENTITLEMENT } from "@/lib/pricing";
import { settleRefund } from "@/lib/payments/refund";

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

  const purchase = await db.purchase.findUnique({
    where: { id: event.purchaseId },
    include: { event: { include: { entitlement: true } } },
  });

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
  // A refunded purchase must not be turned back into a paid one by a late
  // redelivery of the original payment event.
  if (purchase.status === "paid" || purchase.status === "refunded") {
    return NextResponse.json({ received: true });
  }

  /**
   * A wrong amount does not buy anything.
   *
   * This used to log the mismatch and then grant the entitlement anyway, which
   * made the check decorative: anyone able to complete a session for one sen
   * would have been given what a full price buys. The signature already proves
   * the callback came from Stripe, so a mismatch here means the session was
   * not the one we created — and the safe answer to that is no.
   *
   * Acknowledged with 200 rather than refused with a 4xx, because Stripe would
   * simply redeliver a payload that is never going to become valid. The
   * purchase stays pending and shows up in the admin list as one to look at.
   */
  if (event.amountSen !== undefined && event.amountSen !== purchase.amountSen) {
    console.error(
      `Refusing to settle purchase ${purchase.id}: charged ${event.amountSen}, expected ${purchase.amountSen}`,
    );
    return NextResponse.json({ received: true, settled: false });
  }

  // How it was paid, for the payments list. Looked up before the write so a
  // slow Stripe answer cannot hold a transaction open; never fails the payment.
  const details = event.reference
    ? await paymentGateway().paymentDetails(event.reference)
    : { paymentId: null, method: null };

  await db.$transaction([
    db.purchase.update({
      where: { id: purchase.id },
      data: {
        status: "paid",
        paidAt: new Date(),
        paymentGatewayRef: event.reference ?? purchase.paymentGatewayRef,
        paymentIntentId: event.paymentId ?? details.paymentId ?? undefined,
        paymentMethod: details.method,
      },
    }),
    // upsert, because a customer who somehow pays twice should end up with the
    // entitlement they bought rather than a unique-constraint crash
    db.entitlement.upsert({
      where: { eventId: purchase.eventId },
      update: STANDARD_ENTITLEMENT,
      create: { eventId: purchase.eventId, ...STANDARD_ENTITLEMENT },
    }),
  ]);

  sendInBackground(paymentReceipt(purchase.id));
  return NextResponse.json({ received: true });
}
