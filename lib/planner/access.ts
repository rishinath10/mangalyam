import "server-only";
import { db } from "@/lib/db";
import { forbidden, notFound } from "@/lib/api";
import { isAdmin } from "@/lib/auth/admin";
import { requireEvent } from "@/lib/auth/ownership";
import { buildChecklist, type Task } from "./checklist";
import { todayInMalaysia } from "./guests";
import type { GuestRow, ReplyRow, Side } from "./guests";

export const PLANNER_LOCKED = "Your planning tools open once your invitation is published.";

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

/** As above, for the checklist, which is written for weddings only. */
export async function requireChecklist(eventId: string) {
  const event = await requirePlanner(eventId);
  if (event.eventType !== "wedding") throw notFound("Checklist");
  return event;
}

/**
 * The day the checklist counts back from: the muhurtham if there is one,
 * otherwise the latest ceremony that is not the reception, otherwise the last.
 */
export function weddingDate(invitations: { ceremonyType: string | null; date: Date | null }[]): string | null {
  const dated = invitations.filter((i) => i.date).sort((a, b) => +a.date! - +b.date!);
  const day =
    dated.find((i) => i.ceremonyType === "muhurtham") ??
    dated.filter((i) => i.ceremonyType !== "reception").at(-1) ??
    dated.at(-1);
  return day?.date?.toISOString().slice(0, 10) ?? null;
}

/** The checklist of one wedding the caller has already been shown to own. */
export async function loadChecklist(eventId: string): Promise<{ tasks: Task[]; wedding: string | null }> {
  const [rows, invitations] = await Promise.all([
    db.planTask.findMany({ where: { eventId }, orderBy: { createdAt: "asc" } }),
    db.invitation.findMany({ where: { eventId }, select: { ceremonyType: true, date: true, status: true } }),
  ]);
  const wedding = weddingDate(invitations);
  const already = new Set<string>();
  if (wedding) already.add("fix-date");
  if (invitations.some((i) => i.status === "published")) already.add("invitation");
  return {
    wedding,
    tasks: buildChecklist(
      rows.map((r) => ({
        id: r.id,
        key: r.key,
        title: r.title,
        due: r.due?.toISOString().slice(0, 10) ?? null,
        who: r.who,
        note: r.note,
        hidden: r.hidden,
        done: Boolean(r.doneAt),
      })),
      wedding,
      todayInMalaysia(),
      already,
    ),
  };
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

