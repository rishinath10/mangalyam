import { paymentGateway } from "@/lib/payments";
import { setting } from "@/lib/settings";

/**
 * One flat price for one invitation, full stop (CLAUDE.md Section 8 pivot) —
 * no public tiers or bundles. Anything beyond the standard single invitation
 * (a second ceremony, bespoke design work) is a conversation, not a checkout.
 */
export const STANDARD_ENTITLEMENT = { invitationLimit: 1 } as const;

export const CURRENCY = process.env.PAYMENT_CURRENCY ?? "myr";

/**
 * The price lives in the environment, never in the codebase — the brief
 * leaves the ringgit figure open, and an unset price must stop checkout
 * loudly rather than quietly charging the wrong amount or zero.
 */
export function priceSen(): number {
  // The admin's price, when one is set, wins over the environment's.
  const override = setting("price_sen");
  if (override) return override;
  const raw = process.env.PRICE_STANDARD_SEN;
  const value = Number(raw);
  if (!raw || !Number.isInteger(value) || value <= 0) {
    throw new Error(
      "PRICE_STANDARD_SEN is not set to a positive integer number of sen. " +
        "Set it before selling invitations.",
    );
  }
  return value;
}

/**
 * The price as a customer reads it, or null when none is configured.
 *
 * Returns null rather than throwing so the landing page can render honestly
 * before a price is set — a marketing page must not 500 because an
 * environment variable is missing, and it must not invent a figure either.
 * Whole ringgit drop the decimals: "RM 49" is what a price reads like on a
 * page, "RM 49.00" is what it reads like on a receipt.
 */
export function priceLabel(): string | null {
  let sen: number;
  try {
    sen = priceSen();
  } catch {
    return null;
  }
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: sen % 100 === 0 ? 0 : 2,
  }).format(sen / 100);
}

/** Why a sale cannot happen right now, or null when it can. */
export function saleBlocker(): "price" | "gateway" | null {
  try {
    priceSen();
  } catch {
    return "price";
  }
  return paymentGateway().isConfigured() ? null : "gateway";
}

/**
 * True once an invitation can actually be bought — a price is set *and* the
 * gateway has its credentials. Checking only the price left "Pay and publish"
 * enabled on a site that then answered every click with a 500.
 */
export function isPurchasable(): boolean {
  return saleBlocker() === null;
}
