import type { Entitlement } from "@prisma/client";
import { db } from "@/lib/db";
import { forbidden } from "@/lib/api";
import { isAdmin } from "@/lib/auth/admin";
import { isFreePeriod } from "@/lib/launch";
import { STANDARD_ENTITLEMENT } from "@/lib/pricing";

/**
 * Self-serve is always exactly one invitation (CLAUDE.md Section 8) — there
 * are no tiers to size this differently. An event with no entitlement row has
 * not been paid for yet; it gets a single draft invitation so the customer can
 * build and preview the whole thing, and publishing is blocked until checkout
 * creates a real entitlement.
 *
 * The two halves of that sentence are separate checks on purpose, because
 * they answer different questions: `assertCanAddInvitation` asks how many
 * invitations may exist, and `assertCanPublish` asks whether any of them may
 * be public. Reading the draft allowance as a publish allowance is what let an
 * unpaid event publish once — the whole free half of the product is the
 * building, never the publishing.
 */
export const UNPAID_DRAFT_ALLOWANCE = 1;

/**
 * The launch offer is one free event for each account, and two for a customer
 * we made a private design for. It is told, not enforced: publishing a further
 * event is never refused while the offer runs.
 */
export function freeEventsFor(invitations: { privateTemplateId: string | null }[]): number {
  return invitations.some((i) => i.privateTemplateId) ? 2 : 1;
}

/** Where to send someone who has used their one self-serve invitation. */
export const CONTACT_MESSAGE =
  "Need another ceremony, or something custom? Contact us and we'll quote it directly.";

export function invitationLimitFor(entitlement: Entitlement | null): number {
  return entitlement?.invitationLimit ?? UNPAID_DRAFT_ALLOWANCE;
}

export async function assertCanAddInvitation(
  eventId: string,
  entitlement: Entitlement | null,
): Promise<void> {
  const limit = invitationLimitFor(entitlement);
  const used = await db.invitation.count({ where: { eventId } });
  if (used >= limit) {
    throw forbidden(entitlement ? CONTACT_MESSAGE : "Complete your purchase to add an invitation.");
  }
}

/**
 * During the launch offer, publishing is what grants the entitlement that
 * payment grants afterwards.
 *
 * It is written as a real row rather than waved through at check time, so an
 * invitation published for free stays published when the offer ends — a
 * family's link must not go dark on New Year's Day because a date passed. No
 * purchase row is written, which is how a free event is told from a paid one.
 */
export async function claimLaunchEntitlement(
  eventId: string,
  entitlement: Entitlement | null,
): Promise<Entitlement | null> {
  if (entitlement || !isFreePeriod()) return entitlement;
  return db.entitlement.upsert({
    where: { eventId },
    update: {},
    create: { eventId, invitationLimit: STANDARD_ENTITLEMENT.invitationLimit },
  });
}

/**
 * The paywall, and the only place it lives.
 *
 * An event with no entitlement can publish nothing at all, whatever its draft
 * allowance. With one, the limit is what was actually bought, counted against
 * invitations that are already live.
 */
export async function assertCanPublish(
  eventId: string,
  entitlement: Entitlement | null,
): Promise<void> {
  // The owner's own account publishes without paying, so the whole flow can be
  // walked end to end — including the published page and a real RSVP — without
  // putting a live charge through the gateway to do it. The allowlist is an
  // environment variable and no row in the database grants it, so this cannot
  // be reached by anyone who is not already deploying the app.
  if (await isAdmin()) return;

  if (!entitlement) {
    throw forbidden("Complete your purchase to publish this invitation.");
  }
  const live = await db.invitation.count({
    where: { eventId, status: "published" },
  });
  if (live >= entitlement.invitationLimit) throw forbidden(CONTACT_MESSAGE);
}

export async function invitationUsage(eventId: string, entitlement: Entitlement | null) {
  const limit = invitationLimitFor(entitlement);
  const used = await db.invitation.count({ where: { eventId } });
  return { used, limit, remaining: Math.max(0, limit - used) };
}
