import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";

/**
 * The cross-user reads.
 *
 * Every export here calls requireAdmin() itself rather than trusting its
 * caller to have done it. That is one redundant session lookup per query, and
 * worth it: these are the only queries in the codebase with no ownership
 * predicate, so "the page forgot to guard" must not be a way to read them.
 * If you add a function to this file, guard it the same way.
 */

/** Money only ever leaves this module already summed, in sen. */
export type Money = { sen: number };

export async function overview() {
  await requireAdmin();

  const [paid, pending, refunded, users, events, published, rsvps, openQuotes] =
    await Promise.all([
      db.purchase.aggregate({ where: { status: "paid" }, _sum: { amountSen: true }, _count: true }),
      db.purchase.count({ where: { status: "pending" } }),
      db.purchase.aggregate({ where: { status: "refunded" }, _sum: { amountSen: true }, _count: true }),
      db.user.count(),
      db.event.count(),
      db.invitation.count({ where: { status: "published" } }),
      db.rsvp.count(),
      db.quote.count({ where: { status: { in: ["new", "quoted"] } } }),
    ]);

  return {
    revenueSen: paid._sum.amountSen ?? 0,
    paidCount: paid._count,
    pendingCount: pending,
    refundedSen: refunded._sum.amountSen ?? 0,
    refundedCount: refunded._count,
    users,
    events,
    published,
    rsvps,
    openQuotes,
  };
}

/** Paid purchases newest first — the ledger behind the revenue figure. */
export async function recentPurchases(limit = 20) {
  await requireAdmin();
  return db.purchase.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      event: { select: { id: true, hostNames: true, eventType: true, user: { select: { id: true, email: true, name: true } } } },
    },
  });
}

/**
 * Customer list with the numbers the list sorts and filters on.
 *
 * Computed in memory from one query: at this size a few hundred customers is
 * one round trip, and it keeps "paid total" and "published" exact rather
 * than approximated in SQL.
 */
export const CUSTOMER_FILTERS = ["all", "paid", "free", "unpublished", "suspended"] as const;
export const CUSTOMER_SORTS = ["newest", "oldest", "paid", "events", "name"] as const;

export async function customers(q?: string, opts: { filter?: string; sort?: string; limit?: number } = {}) {
  await requireAdmin();
  const term = q?.trim();
  const rows = await db.user.findMany({
    where: term
      ? {
          OR: [
            { email: { contains: term, mode: "insensitive" } },
            { name: { contains: term, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: opts.limit ?? 1000,
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      suspendedAt: true,
      events: {
        select: {
          purchases: { select: { status: true, amountSen: true } },
          invitations: { select: { status: true } },
        },
      },
    },
  });
  const list = rows.map((u) => {
    const purchases = u.events.flatMap((e) => e.purchases);
    const invitations = u.events.flatMap((e) => e.invitations);
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      createdAt: u.createdAt,
      suspended: Boolean(u.suspendedAt),
      events: u.events.length,
      invitations: invitations.length,
      published: invitations.filter((i) => i.status === "published").length,
      paidSen: purchases.filter((p) => p.status === "paid").reduce((n, p) => n + p.amountSen, 0),
    };
  });
  const filtered = list.filter((c) => {
    switch (opts.filter) {
      case "paid": return c.paidSen > 0;
      case "free": return c.paidSen === 0;
      case "unpublished": return c.published === 0;
      case "suspended": return c.suspended;
      default: return true;
    }
  });
  const by: Record<string, (a: (typeof list)[0], b: (typeof list)[0]) => number> = {
    oldest: (a, b) => +a.createdAt - +b.createdAt,
    paid: (a, b) => b.paidSen - a.paidSen,
    events: (a, b) => b.events - a.events,
    name: (a, b) => (a.name || a.email).localeCompare(b.name || b.email),
  };
  return opts.sort && by[opts.sort] ? filtered.sort(by[opts.sort]) : filtered;
}

/** One customer, deep enough to answer a support question without a second trip. */
export async function customerDetail(userId: string) {
  await requireAdmin();
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      suspendedAt: true,
      suspendReason: true,
      adminNotes: { orderBy: { createdAt: "desc" } },
      events: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          hostNames: true,
          eventType: true,
          createdAt: true,
          entitlement: true,
          purchases: { orderBy: { createdAt: "desc" } },
          invitations: {
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              slug: true,
              status: true,
              templateId: true,
              ceremonyType: true,
              createdAt: true,
              // Frame artwork is fitted from this page — self-serve no longer
              // offers it, so the admin table is the only place it is visible.
              frameUrl: true,
              publishedAt: true,
              viewCount: true,
              _count: { select: { rsvps: true } },
            },
          },
        },
      },
    },
  });
}

export async function quotes(status?: string) {
  await requireAdmin();
  const valid = ["new", "quoted", "accepted", "declined", "delivered"] as const;
  const filter = valid.find((s) => s === status);
  return db.quote.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

/** Signups and published invitations per day, for the platform-health strip. */
export async function activity(days = 30) {
  await requireAdmin();
  const since = new Date(Date.now() - days * 86_400_000);

  const [users, invitations, rsvps] = await Promise.all([
    db.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    db.invitation.findMany({
      where: { publishedAt: { gte: since } },
      select: { publishedAt: true },
    }),
    db.rsvp.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
  ]);

  // Bucket by UTC day. The series is short and this keeps the query portable
  // rather than pushing date_trunc through $queryRaw.
  const key = (d: Date) => d.toISOString().slice(0, 10);
  const buckets = new Map<string, { day: string; signups: number; published: number; rsvps: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const day = key(new Date(Date.now() - i * 86_400_000));
    buckets.set(day, { day, signups: 0, published: 0, rsvps: 0 });
  }
  // A row can sit just outside the window (the `since` cutoff is a timestamp,
  // the buckets are whole days), so a miss is expected and simply skipped.
  const bump = (d: Date | null, field: "signups" | "published" | "rsvps") => {
    if (!d) return;
    const bucket = buckets.get(key(d));
    if (bucket) bucket[field]++;
  };
  for (const u of users) bump(u.createdAt, "signups");
  for (const i of invitations) bump(i.publishedAt, "published");
  for (const r of rsvps) bump(r.createdAt, "rsvps");

  return [...buckets.values()];
}

/* -------------------------------------------------------------- payments */

export const PAYMENT_STATUSES = ["paid", "pending", "failed", "refunded"] as const;
export type PaymentFilter = { status?: string; q?: string; from?: string; to?: string };

function paymentWhere(f: PaymentFilter) {
  const status = PAYMENT_STATUSES.find((s) => s === f.status);
  const term = f.q?.trim();
  const from = f.from && !Number.isNaN(Date.parse(f.from)) ? new Date(`${f.from}T00:00:00+08:00`) : undefined;
  const to = f.to && !Number.isNaN(Date.parse(f.to)) ? new Date(`${f.to}T23:59:59.999+08:00`) : undefined;
  return {
    ...(status ? { status } : {}),
    ...(from || to ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
    ...(term
      ? {
          event: {
            OR: [
              { hostNames: { contains: term, mode: "insensitive" as const } },
              { user: { email: { contains: term, mode: "insensitive" as const } } },
              { user: { name: { contains: term, mode: "insensitive" as const } } },
            ],
          },
        }
      : {}),
  };
}

/** Every payment matching the filter, newest first. */
export async function payments(f: PaymentFilter, limit = 200) {
  await requireAdmin();
  return db.purchase.findMany({
    where: paymentWhere(f),
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      event: { select: { id: true, hostNames: true, eventType: true, user: { select: { id: true, email: true, name: true } } } },
    },
  });
}

/** The money at the top of the payments page. Malaysia time for "this month". */
export async function paymentTotals() {
  await requireAdmin();
  const now = new Date(Date.now() + 8 * 3_600_000);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 8 * 3_600_000);
  const [month, all, refunded, pending] = await Promise.all([
    db.purchase.aggregate({ where: { status: "paid", OR: [{ paidAt: { gte: monthStart } }, { paidAt: null, createdAt: { gte: monthStart } }] }, _sum: { amountSen: true }, _count: true }),
    db.purchase.aggregate({ where: { status: "paid" }, _sum: { amountSen: true }, _count: true }),
    db.purchase.aggregate({ where: { status: "refunded" }, _sum: { amountSen: true }, _count: true }),
    db.purchase.count({ where: { status: "pending" } }),
  ]);
  return {
    monthSen: month._sum.amountSen ?? 0,
    monthCount: month._count,
    allSen: all._sum.amountSen ?? 0,
    allCount: all._count,
    refundedSen: refunded._sum.amountSen ?? 0,
    refundedCount: refunded._count,
    pending,
  };
}

/**
 * Everything that happened to one customer, newest first: what they did and
 * what an admin did to them. Built from the rows that already exist, so there
 * is no separate event table to keep in step.
 */
export async function customerHistory(userId: string) {
  await requireAdmin();
  const [user, rsvps, audits] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: {
        createdAt: true,
        events: {
          select: {
            hostNames: true,
            createdAt: true,
            purchases: { select: { status: true, amountSen: true, createdAt: true, paidAt: true, refundedAt: true } },
            invitations: { select: { slug: true, createdAt: true, publishedAt: true } },
          },
        },
      },
    }),
    db.rsvp.groupBy({
      by: ["invitationId"],
      where: { invitation: { event: { userId } } },
      _count: true,
      _max: { createdAt: true },
    }),
    db.adminAudit.findMany({ where: { targetType: "user", targetId: userId }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  if (!user) return [];
  type Item = { at: Date; kind: string; text: string };
  const items: Item[] = [{ at: user.createdAt, kind: "signup", text: "Signed up" }];
  for (const e of user.events) {
    items.push({ at: e.createdAt, kind: "event", text: `Created event “${e.hostNames}”` });
    for (const i of e.invitations) {
      items.push({ at: i.createdAt, kind: "draft", text: `Started invitation /i/${i.slug}` });
      if (i.publishedAt) items.push({ at: i.publishedAt, kind: "publish", text: `Published /i/${i.slug}` });
    }
    for (const p of e.purchases) {
      if (p.status === "paid" || p.paidAt) items.push({ at: p.paidAt ?? p.createdAt, kind: "paid", text: `Paid RM ${(p.amountSen / 100).toFixed(2)} for “${e.hostNames}”` });
      else if (p.status === "pending") items.push({ at: p.createdAt, kind: "pending", text: `Started checkout for “${e.hostNames}”` });
      else if (p.status === "failed") items.push({ at: p.createdAt, kind: "failed", text: `Payment failed for “${e.hostNames}”` });
      if (p.refundedAt) items.push({ at: p.refundedAt, kind: "refund", text: `Refunded RM ${(p.amountSen / 100).toFixed(2)}` });
    }
  }
  const totalRsvps = rsvps.reduce((n, r) => n + r._count, 0);
  const lastRsvp = rsvps.reduce<Date | null>((d, r) => (r._max.createdAt && (!d || r._max.createdAt > d) ? r._max.createdAt : d), null);
  if (lastRsvp) items.push({ at: lastRsvp, kind: "rsvp", text: `${totalRsvps} guest ${totalRsvps === 1 ? "reply" : "replies"} so far (latest)` });
  for (const a of audits) items.push({ at: a.createdAt, kind: "admin", text: `${a.summary} — by ${a.actor}` });
  return items.sort((a, b) => +b.at - +a.at);
}

/* ----------------------------------------------------------- invitations */

export type InvitationFilter = { status?: string; design?: string; q?: string };

/** Every invitation across every customer, newest first. */
export async function allInvitations(f: InvitationFilter, limit = 300) {
  await requireAdmin();
  const status = (["draft", "published"] as const).find((s) => s === f.status);
  const term = f.q?.trim();
  return db.invitation.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(f.design ? { templateId: f.design } : {}),
      ...(term
        ? {
            OR: [
              { slug: { contains: term, mode: "insensitive" as const } },
              { venueName: { contains: term, mode: "insensitive" as const } },
              { event: { hostNames: { contains: term, mode: "insensitive" as const } } },
              { event: { user: { email: { contains: term, mode: "insensitive" as const } } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true, slug: true, status: true, templateId: true, ceremonyType: true, customCeremonyName: true,
      date: true, viewCount: true, publishedAt: true, createdAt: true,
      event: { select: { hostNames: true, eventType: true, user: { select: { id: true, email: true, name: true, suspendedAt: true } } } },
      _count: { select: { rsvps: true } },
    },
  });
}

/** One invitation with its replies, for the admin's manage page. */
export async function invitationDetail(id: string) {
  await requireAdmin();
  return db.invitation.findUnique({
    where: { id },
    select: {
      id: true, slug: true, status: true, templateId: true, ceremonyType: true, customCeremonyName: true,
      date: true, startTime: true, venueName: true, address: true, viewCount: true, publishedAt: true, createdAt: true, frameUrl: true,
      event: { select: { id: true, hostNames: true, eventType: true, entitlement: true, user: { select: { id: true, email: true, name: true, suspendedAt: true } } } },
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });
}
