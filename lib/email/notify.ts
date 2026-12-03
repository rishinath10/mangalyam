import { createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { ceremonyLabel } from "@/lib/ceremonies";
import { EVENT_TYPE_LABELS } from "@/lib/events";
import { CURRENCY } from "@/lib/pricing";
import { emailConfigured, sendMail, siteUrl, type Mail } from "@/lib/email/send";
import { settingFresh } from "@/lib/settings";
import {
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

function label(inv: { ceremonyType: Parameters<typeof ceremonyLabel>[0] | null; customCeremonyName: string | null; event: { eventType: keyof typeof EVENT_TYPE_LABELS } }) {
  return inv.ceremonyType ? ceremonyLabel(inv.ceremonyType, inv.customCeremonyName) : EVENT_TYPE_LABELS[inv.event.eventType];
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
  const sig = createHmac("sha256", secret()).update(`digest-off:${userId}`).digest("base64url");
  return siteUrl(`/api/account/unsubscribe?u=${userId}&s=${sig}`);
}

export function verifyUnsubscribe(userId: string, sig: string): boolean {
  const want = createHmac("sha256", secret()).update(`digest-off:${userId}`).digest();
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
