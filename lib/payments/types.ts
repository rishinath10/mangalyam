/**
 * The gateway seam (CLAUDE.md Section 8). Stripe is the chosen provider, but
 * the app only ever talks to this interface — Billplz or ToyyibPay would be a
 * new implementation of these three methods, not a rewrite of the app.
 *
 * That matters here specifically: most Malaysian families pay by FPX, and if
 * Stripe's FPX terms don't work out, switching should cost a file.
 */
export interface CheckoutRequest {
  eventId: string;
  purchaseId: string;
  /** Minor units — sen. Nothing in this codebase decides the number. */
  amountSen: number;
  currency: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSession {
  /** Where to send the customer to pay. */
  url: string;
  /** The gateway's own id, stored on the purchase for reconciliation. */
  reference: string;
}

/** What a verified gateway callback tells us, normalised. */
export interface PaymentEvent {
  kind: "paid" | "failed" | "refunded" | "ignored";
  purchaseId?: string;
  reference?: string;
  amountSen?: number;
  /** The gateway's id for the money itself, which is what a refund names. */
  paymentId?: string;
}

/** Card, FPX, GrabPay… Best effort: null when the gateway would not say. */
export interface PaymentDetails {
  paymentId: string | null;
  method: string | null;
}

/** Where a checkout has got to, for asking directly instead of waiting to be told. */
export interface CheckoutStatus {
  /** `processing` is finished by the customer but not yet settled by the bank. */
  state: "paid" | "processing" | "open" | "closed";
  /** Where to carry on paying, while it is open. */
  url: string | null;
  purchaseId: string | null;
  amountSen: number | null;
  paymentId: string | null;
  method: string | null;
}

export interface RefundResult {
  refundId: string;
  status: string;
}

export interface PaymentGateway {
  readonly name: string;
  /**
   * Whether the provider's credentials are present. Says nothing about
   * whether they are valid — only that a checkout would get as far as asking.
   */
  isConfigured(): boolean;
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /**
   * Verifies the callback signature and normalises it. Throws if the payload
   * cannot be trusted — an unverified callback must never move money state.
   */
  parseWebhook(rawBody: string, signature: string | null): Promise<PaymentEvent>;
  /** Looks up how a settled checkout was paid. Never throws. */
  paymentDetails(reference: string): Promise<PaymentDetails>;
  /** Asks the provider how a checkout stands. Null when it would not say. */
  checkoutStatus(reference: string): Promise<CheckoutStatus | null>;
  /**
   * Refunds a payment in full. Idempotent on `idempotencyKey`, so a repeated
   * click cannot refund twice.
   */
  refund(paymentId: string, opts: { idempotencyKey: string; metadata: Record<string, string> }): Promise<RefundResult>;
}
