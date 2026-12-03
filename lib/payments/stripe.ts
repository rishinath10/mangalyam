import Stripe from "stripe";
import type {
  CheckoutRequest,
  CheckoutSession,
  PaymentDetails,
  PaymentEvent,
  PaymentGateway,
  RefundResult,
} from "@/lib/payments/types";
import { COMPANY } from "@/lib/company";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}`);
  return value;
}

let client: Stripe | null = null;

function stripe(): Stripe {
  if (!client) client = new Stripe(required("STRIPE_SECRET_KEY"));
  return client;
}

export const stripeGateway: PaymentGateway = {
  name: "stripe",

  // Both, not just the secret key: a checkout that can take money but cannot
  // hear that it was paid leaves a customer charged and unpublished.
  isConfigured() {
    return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
  },

  async createCheckout(req: CheckoutRequest): Promise<CheckoutSession> {
    const session = await stripe().checkout.sessions.create(
      {
        mode: "payment",
        customer_email: req.customerEmail,
        success_url: req.successUrl,
        cancel_url: req.cancelUrl,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: req.currency,
              unit_amount: req.amountSen,
              product_data: {
                name: `${COMPANY.brand} — one invitation`,
                description: "One occasion, one digital invitation, unlimited RSVPs.",
              },
            },
          },
        ],
        // Everything needed to settle the purchase travels with the session,
        // so the webhook never has to guess which row it belongs to.
        metadata: { purchaseId: req.purchaseId, eventId: req.eventId },
      },
      // Stripe deduplicates on this key, so a double-clicked button or a
      // retried request cannot create two checkouts for one purchase.
      { idempotencyKey: `checkout:${req.purchaseId}` },
    );

    if (!session.url) throw new Error("Stripe returned a session without a URL");
    return { url: session.url, reference: session.id };
  },

  async parseWebhook(rawBody: string, signature: string | null): Promise<PaymentEvent> {
    if (!signature) throw new Error("Missing Stripe signature header");

    // Throws on a bad signature, which is the point: an unverified payload
    // must never be allowed to grant an entitlement.
    const event = stripe().webhooks.constructEvent(
      rawBody,
      signature,
      required("STRIPE_WEBHOOK_SECRET"),
    );

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        // `completed` fires for async methods like FPX before the money has
        // actually settled, so only a paid session counts.
        if (session.payment_status !== "paid") return { kind: "ignored" };
        return {
          kind: "paid",
          purchaseId: session.metadata?.purchaseId,
          reference: session.id,
          amountSen: session.amount_total ?? undefined,
          paymentId: idOf(session.payment_intent),
        };
      }
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        return {
          kind: "paid",
          purchaseId: session.metadata?.purchaseId,
          reference: session.id,
          amountSen: session.amount_total ?? undefined,
          paymentId: idOf(session.payment_intent),
        };
      }
      // A refund made in Stripe's own dashboard. Only a full refund counts:
      // a partial one leaves the purchase paid, and the admin decides.
      case "charge.refunded": {
        const charge = event.data.object;
        if (!charge.refunded) return { kind: "ignored" };
        return { kind: "refunded", paymentId: idOf(charge.payment_intent) };
      }
      case "checkout.session.async_payment_failed":
      case "checkout.session.expired": {
        const session = event.data.object;
        return { kind: "failed", purchaseId: session.metadata?.purchaseId, reference: session.id };
      }
      default:
        return { kind: "ignored" };
    }
  },

  async paymentDetails(reference: string): Promise<PaymentDetails> {
    try {
      const session = await stripe().checkout.sessions.retrieve(reference, {
        expand: ["payment_intent.latest_charge"],
      });
      const intent = session.payment_intent;
      const charge = intent && typeof intent !== "string" ? intent.latest_charge : null;
      const method = charge && typeof charge !== "string" ? charge.payment_method_details?.type ?? null : null;
      return { paymentId: idOf(intent) ?? null, method };
    } catch (err) {
      // The key may not be allowed to read these. The payment still settles;
      // the list just shows the method as unknown.
      console.error("[payments] could not read payment details:", (err as Error).message);
      return { paymentId: null, method: null };
    }
  },

  async refund(paymentId, opts): Promise<RefundResult> {
    const refund = await stripe().refunds.create(
      { payment_intent: paymentId, reason: "requested_by_customer", metadata: opts.metadata },
      { idempotencyKey: opts.idempotencyKey },
    );
    return { refundId: refund.id, status: refund.status ?? "pending" };
  },
};

function idOf(v: string | { id: string } | null | undefined): string | undefined {
  if (!v) return undefined;
  return typeof v === "string" ? v : v.id;
}
