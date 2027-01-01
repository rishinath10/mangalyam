import { createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import type { CeremonyType } from "@prisma/client";
import { occasionLabel } from "@/lib/ceremonies";
import { EVENT_TYPE_LABELS } from "@/lib/events";
import { freeEventsFor } from "@/lib/entitlements";
import { isAdminEmail } from "@/lib/auth/admin";
import { freeUntilLabel, paidFromLabel } from "@/lib/launch";
import { CURRENCY, priceLabel } from "@/lib/pricing";
import { emailConfigured, sendMail, siteUrl, type Mail } from "@/lib/email/send";
import { settingFresh } from "@/lib/settings";
import {
  extraEventsEmail,
  offerReminderEmail,
  invitationLiveEmail,
  paymentReceiptEmail,
  refundEmail,
  rsvpDigestEmail,
  welcomeEmail,
  type DigestInvitation,
} from "@/lib/email/templates";

/**
 * What each email says about the data it is about. Every function here takes
 * an id the caller has already authorised, and reads only what the email
 * needs — the recipient is always the owner of the event, never a guest.
 */

function label(inv: { ceremonyType: CeremonyType | null; customCeremonyName: string | null; event: { eventType: keyof typeof EVENT_TYPE_LABELS } }) {
  return occasionLabel(inv.ceremonyType, inv.customCeremonyName, inv.event.eventType);
}

export async function welcome(userId: string): Promise<Mail | null> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
  return user ? welcomeEmail(user.email, user.name) : null;
}

export async function invitationLive(invitationId: string): Promise<Mail | null> {
  const inv = await db.invitation.findUnique({
    where: { id: invitationId },
    select: {
      id: true, slug: true, ceremonyType: true, customCeremonyName: true,
      event: { select: { hostNames: true, eventType: true, user: { select: { email: true } } } },
    },
  });
  if (!inv) return null;
  return invitationLiveEmail(inv.event.user.email, {
    hostNames: inv.event.hostNames,
    label: label(inv),
    url: siteUrl(`/i/${inv.slug}`),
    dashboardUrl: siteUrl(`/dashboard/invitations/${inv.id}`),
  });
}

export async function paymentReceipt(purchaseId: string): Promise<Mail | null> {
  const p = await db.purchase.findUnique({
    where: { id: purchaseId },
    select: {
      id: true, amountSen: true, paymentGatewayRef: true, createdAt: true,
      event: { select: { id: true, hostNames: true, user: { select: { email: true, name: true } } } },
    },
  });
  if (!p) return null;
  const amount = new Intl.NumberFormat("en-MY", { style: "currency", currency: CURRENCY.toUpperCase() }).format(p.amountSen / 100);
  const date = new Intl.DateTimeFormat("en-MY", { dateStyle: "long", timeZone: "Asia/Kuala_Lumpur" }).format(new Date());
  return paymentReceiptEmail(p.event.user.email, {
    name: p.event.user.name,
    hostNames: p.event.hostNames,
    amount,
    date,
    reference: p.paymentGatewayRef,
    receiptNo: `MG-${p.id.slice(0, 8).toUpperCase()}`,
    dashboardUrl: siteUrl(`/dashboard/events/${p.event.id}`),
  });
}

export async function refundNotice(purchaseId: string): Promise<Mail | null> {
  const p = await db.purchase.findUnique({
    where: { id: purchaseId },
    select: { id: true, amountSen: true, event: { select: { id: true, hostNames: true, user: { select: { email: true, name: true } } } } },
  });
  if (!p) return null;
  const amount = new Intl.NumberFormat("en-MY", { style: "currency", currency: CURRENCY.toUpperCase() }).format(p.amountSen / 100);
  return refundEmail(p.event.user.email, {
    name: p.event.user.name,
    hostNames: p.event.hostNames,
    amount,
    receiptNo: `MG-${p.id.slice(0, 8).toUpperCase()}`,
    dashboardUrl: siteUrl(`/dashboard/events/${p.event.id}`),
  });
}

/* --------------------------------------------------------- unsubscribing */

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

/** A link that turns the summary off without signing in, for one user only. */
export function unsubscribeUrl(userId: string): string {
  return siteUrl(`/api/account/unsubscribe?u=${userId}&s=${signLink("digest-off", userId)}`);
}

/** What a signed link may do: stop one person's summaries, or one event's reminders. */
type LinkFor = "digest-off" | "remind-off";

export function signLink(what: LinkFor, id: string): string {
  return createHmac("sha256", secret()).update(`${what}:${id}`).digest("base64url");
}

export function verifyLink(what: LinkFor, id: string, sig: string): boolean {
  const want = createHmac("sha256", secret()).update(`${what}:${id}`).digest();
  let got: Buffer;
  try {
    got = Buffer.from(sig, "base64url");
  } catch {
    return false;
  }
  return got.length === want.length && timingSafeEqual(got, want);
}

/* ------------------------------------------------------ the daily summary */

/**
 * Sends each host one email covering every reply they have not yet been told
 * about, then marks those replies as told. Run once a day.
 *
 * A reply is marked only after its host's email was accepted, so a failure
 * carries it into tomorrow's summary rather than losing it. Replies to hosts
 * who turned summaries off are marked without sending, so switching them back
 * on later does not replay months of guests.
 */
export async function runRsvpDigest(): Promise<{ hosts: number; sent: number; replies: number; skipped: string | null }> {
  if (!emailConfigured()) return { hosts: 0, sent: 0, replies: 0, skipped: "email is not configured" };
  // Switched off in the admin: replies wait, and go out in the first summary
  // after it is switched back on.
  if ((await settingFresh("rsvp_digest_enabled")) === false) {
    return { hosts: 0, sent: 0, replies: 0, skipped: "turned off in the admin" };
  }

  const cutoff = new Date();
  const pending = await db.rsvp.findMany({
    where: { digestedAt: null, createdAt: { lte: cutoff } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true, guestName: true, attending: true, guestCount: true, mealPreference: true, message: true,
      invitation: {
        select: {
          id: true, ceremonyType: true, customCeremonyName: true,
          event: { select: { hostNames: true, eventType: true, user: { select: { id: true, email: true, name: true, rsvpDigest: true } } } },
        },
      },
    },
  });

  const byUser = new Map<string, typeof pending>();
  for (const r of pending) {
    const uid = r.invitation.event.user.id;
    byUser.set(uid, [...(byUser.get(uid) ?? []), r]);
  }

  let sent = 0;
  for (const [, rows] of byUser) {
    const user = rows[0].invitation.event.user;
    const ids = rows.map((r) => r.id);
    if (!user.rsvpDigest) {
      await db.rsvp.updateMany({ where: { id: { in: ids } }, data: { digestedAt: cutoff } });
      continue;
    }

    const byInv = new Map<string, typeof rows>();
    for (const r of rows) byInv.set(r.invitation.id, [...(byInv.get(r.invitation.id) ?? []), r]);

    const totals = await db.rsvp.groupBy({
      by: ["invitationId"],
      where: { invitationId: { in: [...byInv.keys()] }, attending: true },
      _sum: { guestCount: true },
    });
    const coming = new Map(totals.map((t) => [t.invitationId, t._sum.guestCount ?? 0]));

    const items: DigestInvitation[] = [...byInv.entries()].map(([invId, rs]) => ({
      hostNames: rs[0].invitation.event.hostNames,
      label: label(rs[0].invitation),
      dashboardUrl: siteUrl(`/dashboard/invitations/${invId}`),
      totalComing: coming.get(invId) ?? 0,
      replies: rs.map((r) => ({
        guestName: r.guestName, attending: r.attending, guestCount: r.guestCount, meal: r.mealPreference, message: r.message,
      })),
    }));

    const ok = await sendMail(rsvpDigestEmail(user.email, user.name, items, unsubscribeUrl(user.id)));
    if (ok) {
      sent++;
      await db.rsvp.updateMany({ where: { id: { in: ids } }, data: { digestedAt: cutoff } });
    }
  }
  return { hosts: byUser.size, sent, replies: pending.length, skipped: null };
}

/* ------------------------------------------- before the free offer ends */

const OFFER_REMINDER = "email.offer_reminder";

/**
 * Tells each host with an unfinished invitation that publishing is still free.
 * Without `send` it only counts.
 *
 * One email to a person, ever: each one sent is written to the activity log,
 * and anyone already there is passed over, so running this twice is harmless.
 * Left out: hosts who already have their one free invitation (the offer is one
 * for each account), hosts who turned our emails off, suspended accounts, the owner's
 * own accounts, and invitations whose day has already gone.
 */
export async function runOfferReminder(
  send: boolean,
): Promise<{ people: number; invitations: number; sent: number; failed: number; already: number; skipped: string | null }> {
  const none = { people: 0, invitations: 0, sent: 0, failed: 0, already: 0 };
  const freeUntil = freeUntilLabel();
  const paidFrom = paidFromLabel();
  if (!freeUntil || !paidFrom) return { ...none, skipped: "the free offer is not running" };
  if (send && !emailConfigured()) return { ...none, skipped: "email is not configured" };

  const today = new Date(new Date().toISOString().slice(0, 10));
  const drafts = await db.invitation.findMany({
    where: {
      status: "draft",
      publishedAt: null,
      OR: [{ date: null }, { date: { gte: today } }],
      event: { entitlement: null, user: { suspendedAt: null, rsvpDigest: true, events: { none: { entitlement: { isNot: null } } } } },
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true, date: true, venueName: true, ceremonyType: true, customCeremonyName: true,
      event: { select: { hostNames: true, eventType: true, user: { select: { id: true, email: true, name: true } } } },
    },
  });
  const byUser = new Map<string, typeof drafts>();
  for (const d of drafts) {
    if (isAdminEmail(d.event.user.email)) continue;
    byUser.set(d.event.user.id, [...(byUser.get(d.event.user.id) ?? []), d]);
  }
  const told = new Set(
    (await db.adminAudit.findMany({ where: { action: OFFER_REMINDER }, select: { targetId: true } })).map((a) => a.targetId),
  );

  const result = { ...none, skipped: null };
  for (const [userId, rows] of byUser) {
    if (told.has(userId)) {
      result.already++;
      continue;
    }
    result.people++;
    result.invitations += rows.length;
    if (!send) continue;
    const { user } = rows[0].event;
    // Written down before it is sent: if anything stops halfway, the worst is
    // a reminder not sent, never the same one sent twice.
    const record = await db.adminAudit.create({
      data: { actor: "system", action: OFFER_REMINDER, targetType: "user", targetId: userId, summary: `Reminded that publishing is free until ${freeUntil}` },
    });
    const ok = await sendMail(
      offerReminderEmail(user.email, {
        name: user.name,
        freeUntil,
        paidFrom,
        price: priceLabel(),
        invitations: rows.map((r) => ({
          hostNames: r.event.hostNames,
          label: label(r),
          editUrl: siteUrl(`/dashboard/invitations/${r.id}`),
          missing: [...(r.date ? [] : ["a date"]), ...(r.venueName?.trim() ? [] : ["a venue"])],
        })),
      }),
    );
    if (!ok) {
      result.failed++;
      await db.adminAudit.delete({ where: { id: record.id } });
      continue;
    }
    result.sent++;
  }
  return result;
}

const EXTRA_EVENTS = "email.extra_events";

/**
 * Tells customers with more events than the free offer covers how it works.
 * Counts only, unless asked to send; once to a person; and not to anyone whose
 * reminder already said it.
 */
export async function runExtraEventsNote(
  send: boolean,
): Promise<{ people: number; sent: number; failed: number; already: number; skipped: string | null }> {
  const none = { people: 0, sent: 0, failed: 0, already: 0 };
  const freeUntil = freeUntilLabel();
  const paidFrom = paidFromLabel();
  if (!freeUntil || !paidFrom) return { ...none, skipped: "the free offer is not running" };
  if (send && !emailConfigured()) return { ...none, skipped: "email is not configured" };

  const users = await db.user.findMany({
    where: { suspendedAt: null, rsvpDigest: true },
    select: { id: true, email: true, name: true, events: { select: { invitations: { select: { privateTemplateId: true } } } } },
  });
  const told = new Set(
    (await db.adminAudit.findMany({ where: { action: { in: [OFFER_REMINDER, EXTRA_EVENTS] } }, select: { targetId: true } })).map((a) => a.targetId),
  );
  const result = { ...none, skipped: null };
  for (const user of users) {
    if (isAdminEmail(user.email) || user.events.length <= freeEventsFor(user.events.flatMap((e) => e.invitations))) continue;
    if (told.has(user.id)) {
      result.already++;
      continue;
    }
    result.people++;
    if (!send) continue;
    const record = await db.adminAudit.create({
      data: { actor: "system", action: EXTRA_EVENTS, targetType: "user", targetId: user.id, summary: "Explained the offer of one free invitation for each account" },
    });
    if (await sendMail(extraEventsEmail(user.email, { name: user.name, events: user.events.length, freeUntil, paidFrom, price: priceLabel() }))) {
      result.sent++;
    } else {
      result.failed++;
      await db.adminAudit.delete({ where: { id: record.id } });
    }
  }
  return result;
}
