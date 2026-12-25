import "server-only";
import { db } from "@/lib/db";
import { forbidden, notFound } from "@/lib/api";
import { isAdmin } from "@/lib/auth/admin";
import { requireEvent } from "@/lib/auth/ownership";
import type { GuestRow, ReplyRow, Side } from "./guests";

export const PLANNER_LOCKED = "The guest list opens once your invitation is published.";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);

/**
 * The planning tools come with a published invitation: the entitlement row is
 * written by a payment, or by publishing during the free launch.
 */
export async function plannerUnlocked(event: { entitlement: unknown }): Promise<boolean> {
  return Boolean(event.entitlement) || (await isAdmin());
}

/** Owns the event and may use the planning tools, or a clean refusal. */
export async function requirePlanner(eventId: string) {
  if (!isUuid(eventId)) throw notFound("Event");
  const { event } = await requireEvent(eventId);
  if (!(await plannerUnlocked(event))) throw forbidden(PLANNER_LOCKED);
  return event;
}

/** The list and the replies of one event the caller has already been shown to own. */
export async function loadGuests(eventId: string): Promise<{ guests: GuestRow[]; replies: ReplyRow[] }> {
  const [guests, rsvps] = await Promise.all([
    db.guest.findMany({ where: { eventId }, orderBy: [{ createdAt: "asc" }, { name: "asc" }] }),
    db.rsvp.findMany({ where: { invitation: { eventId } }, orderBy: { createdAt: "asc" } }),
  ]);
  return {
    guests: guests.map((g) => ({
      id: g.id,
      name: g.name,
      phone: g.phone,
      side: g.side as Side | null,
      party: g.party,
      note: g.note,
      sentAt: g.sentAt?.toISOString() ?? null,
    })),
    replies: rsvps.map((r) => ({
      id: r.id,
      invitationId: r.invitationId,
      guestName: r.guestName,
      attending: r.attending,
      guestCount: r.guestCount,
      createdAt: r.createdAt.toISOString(),
      guestId: r.guestId,
      guestChecked: r.guestChecked,
    })),
  };
}

