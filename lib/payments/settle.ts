import { db } from "@/lib/db";
import { paymentGateway } from "@/lib/payments";
import { sendInBackground } from "@/lib/email/send";
import { invitationLive, paymentReceipt } from "@/lib/email/notify";
import { STANDARD_ENTITLEMENT } from "@/lib/pricing";

/**
 * What a payment does on our side, wherever we hear of it first: Stripe's
 * webhook, or the customer coming back from paying. Safe to call any number
 * of times and from both at once; only the first one does anything.
 *
 * The button said "Pay and publish", so it also publishes, when the
 * invitation has the date and venue a guest needs. Otherwise it stays a draft
 * and the event page says what is missing.
 */
export async function settlePurchase(
  purchaseId: string,
  paid: { amountSen?: number; reference?: string; paymentId?: string | null; method?: string | null },
): Promise<"settled" | "already" | "mismatch" | "unknown"> {
  const purchase = await db.purchase.findUnique({ where: { id: purchaseId } });
  if (!purchase) return "unknown";
  // A refunded purchase must not be turned back into a paid one by a late
  // redelivery of the original payment event.
  if (purchase.status === "paid" || purchase.status === "refunded") return "already";

  /**
   * A wrong amount does not buy anything. It is known to come from Stripe, so
   * a mismatch means the session was not the one we created, and the safe
   * answer to that is no. The purchase stays pending and shows up in the
   * admin list as one to look at.
   */
  if (paid.amountSen !== undefined && paid.amountSen !== purchase.amountSen) {
    console.error(`Refusing to settle purchase ${purchase.id}: charged ${paid.amountSen}, expected ${purchase.amountSen}`);
    return "mismatch";
  }

  // How it was paid, for the payments list. Looked up before the write so a
  // slow Stripe answer cannot hold a transaction open; never fails the payment.
  const reference = paid.reference ?? purchase.paymentGatewayRef;
  const details =
    paid.method === undefined && reference
      ? await paymentGateway().paymentDetails(reference)
      : { paymentId: paid.paymentId ?? null, method: paid.method ?? null };

  const outcome = await db.$transaction(async (tx) => {
    const first = await tx.purchase.updateMany({
      where: { id: purchase.id, status: { in: ["pending", "failed"] } },
      data: {
        status: "paid",
        paidAt: new Date(),
        paymentGatewayRef: reference,
        paymentIntentId: paid.paymentId ?? details.paymentId ?? undefined,
        paymentMethod: details.method,
      },
    });
    if (first.count === 0) return null;

    // upsert, because a customer who somehow pays twice should end up with the
    // entitlement they bought rather than a unique-constraint crash
    await tx.entitlement.upsert({
      where: { eventId: purchase.eventId },
      update: STANDARD_ENTITLEMENT,
      create: { eventId: purchase.eventId, ...STANDARD_ENTITLEMENT },
    });

    const invitations = await tx.invitation.findMany({
      where: { eventId: purchase.eventId },
      select: { id: true, status: true, date: true, venueName: true, publishedAt: true },
    });
    const only = invitations.length === 1 ? invitations[0] : null;
    if (!only || only.status !== "draft" || !only.date || !only.venueName?.trim()) return { launched: null };
    await tx.invitation.update({
      where: { id: only.id },
      data: { status: "published", publishedAt: only.publishedAt ?? new Date() },
    });
    return { launched: only.publishedAt ? null : only.id };
  });
  if (!outcome) return "already";

  sendInBackground(paymentReceipt(purchase.id));
  if (outcome.launched) sendInBackground(invitationLive(outcome.launched));
  return "settled";
}

/**
 * Where an event's latest checkout has got to, asked of Stripe directly. A
 * payment found here is settled on the spot, so a webhook that is late or
 * lost never leaves someone charged and unpublished.
 */
export async function checkoutState(
  eventId: string,
): Promise<{ state: "paid" | "processing" | "unknown" | "none" } | { state: "open"; url: string; amountSen: number | null }> {
  const pending = await db.purchase.findMany({
    where: { eventId, status: "pending", paymentGatewayRef: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  let open: { state: "open"; url: string; amountSen: number | null } | null = null;
  let rest: "processing" | "unknown" | "none" = "none";
  for (const purchase of pending) {
    const status = await paymentGateway().checkoutStatus(purchase.paymentGatewayRef!);
    if (!status) {
      if (rest === "none") rest = "unknown";
      continue;
    }
    if (status.purchaseId !== purchase.id) continue;
    if (status.state === "paid") {
      const done = await settlePurchase(purchase.id, {
        amountSen: status.amountSen ?? undefined,
        reference: purchase.paymentGatewayRef!,
        paymentId: status.paymentId,
        method: status.method,
      });
      if (done === "settled" || done === "already") return { state: "paid" };
    }
    // Paid but not settled is one for the admin, and no reason to charge again.
    if (status.state === "paid" || status.state === "processing") rest = "processing";
    if (status.state === "open" && status.url) open ??= { state: "open", url: status.url, amountSen: status.amountSen };
  }
  if (rest === "processing") return { state: rest };
  return open ?? { state: rest };
}
