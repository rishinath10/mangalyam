import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";

/**
 * Everything the overview shows for one time range, with the same-length
 * range before it for comparison. Days are Malaysia days.
 */
export const RANGES = { today: 1, "7d": 7, "30d": 30, "90d": 90, all: 0 } as const;
export type RangeKey = keyof typeof RANGES;

const MYT = 8 * 3_600_000;
const DAY = 86_400_000;
const mytDay = (d: Date) => new Date(d.getTime() + MYT).toISOString().slice(0, 10);
const startOfMytDay = (d: Date) => new Date(Date.parse(mytDay(d) + "T00:00:00Z") - MYT);

export type Bucket = { key: string; label: string; revenue: number; signups: number; published: number; rsvps: number };

export async function dashboard(range: RangeKey) {
  await requireAdmin();
  const now = new Date();
  let days: number = RANGES[range];
  if (days === 0) {
    const first = await db.user.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } });
    days = first ? Math.max(1, Math.ceil((now.getTime() - startOfMytDay(first.createdAt).getTime()) / DAY)) : 30;
  }
  const from = new Date(startOfMytDay(now).getTime() - (days - 1) * DAY);
  const prevFrom = new Date(from.getTime() - days * DAY);

  const [users, invites, rsvps, paid, prevUsers, prevInvites, prevRsvps, prevPaid, totals] = await Promise.all([
    db.user.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } }),
    db.invitation.findMany({ where: { publishedAt: { gte: from } }, select: { publishedAt: true, templateId: true } }),
    db.rsvp.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } }),
    db.purchase.findMany({
      where: { status: { in: ["paid", "refunded"] }, OR: [{ paidAt: { gte: from } }, { paidAt: null, createdAt: { gte: from } }] },
      select: { amountSen: true, paidAt: true, createdAt: true, paymentMethod: true, status: true },
    }),
    db.user.count({ where: { createdAt: { gte: prevFrom, lt: from } } }),
    db.invitation.count({ where: { publishedAt: { gte: prevFrom, lt: from } } }),
    db.rsvp.count({ where: { createdAt: { gte: prevFrom, lt: from } } }),
    db.purchase.aggregate({
      where: { status: { in: ["paid", "refunded"] }, OR: [{ paidAt: { gte: prevFrom, lt: from } }, { paidAt: null, createdAt: { gte: prevFrom, lt: from } }] },
      _sum: { amountSen: true },
    }),
    Promise.all([db.user.count(), db.invitation.count({ where: { status: "published" } }), db.rsvp.count()]),
  ]);

  // Weekly buckets past 90 days, so "All time" stays readable.
  const weekly = days > 90;
  const step = weekly ? 7 : 1;
  const buckets: Bucket[] = [];
  const index = new Map<string, Bucket>();
  for (let t = from.getTime(); t <= now.getTime(); t += step * DAY) {
    const d = new Date(t);
    const b: Bucket = {
      key: mytDay(d),
      label: new Intl.DateTimeFormat("en-MY", { day: "numeric", month: "short", timeZone: "Asia/Kuala_Lumpur" }).format(d),
      revenue: 0, signups: 0, published: 0, rsvps: 0,
    };
    buckets.push(b);
  }
  for (const b of buckets) index.set(b.key, b);
  const bucketOf = (d: Date) => {
    if (!weekly) return index.get(mytDay(d));
    const i = Math.floor((d.getTime() - from.getTime()) / (7 * DAY));
    return buckets[Math.min(Math.max(i, 0), buckets.length - 1)];
  };
  for (const u of users) { const b = bucketOf(u.createdAt); if (b) b.signups++; }
  for (const i of invites) { const b = i.publishedAt && bucketOf(i.publishedAt); if (b) b.published++; }
  for (const r of rsvps) { const b = bucketOf(r.createdAt); if (b) b.rsvps++; }
  // Revenue counts money taken in the range; a later refund shows separately.
  for (const p of paid) { const b = bucketOf(p.paidAt ?? p.createdAt); if (b) b.revenue += p.amountSen; }

  const revenue = paid.reduce((n, p) => n + p.amountSen, 0);
  const methods = new Map<string, number>();
  for (const p of paid) methods.set(p.paymentMethod ?? "unknown", (methods.get(p.paymentMethod ?? "unknown") ?? 0) + 1);
  const designs = new Map<string, number>();
  for (const i of invites) designs.set(i.templateId, (designs.get(i.templateId) ?? 0) + 1);

  return {
    days,
    weekly,
    buckets,
    kpis: {
      revenue: { now: revenue, before: prevPaid._sum.amountSen ?? 0 },
      signups: { now: users.length, before: prevUsers },
      published: { now: invites.length, before: prevInvites },
      rsvps: { now: rsvps.length, before: prevRsvps },
    },
    totals: { customers: totals[0], live: totals[1], rsvps: totals[2] },
    methods: [...methods.entries()].map(([method, count]) => ({ method, count })).sort((a, b) => b.count - a.count),
    designs: [...designs.entries()].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count).slice(0, 6),
  };
}

/** Things worth a look today. Each item links to where it is fixed. */
export async function attention() {
  await requireAdmin();
  const hourAgo = new Date(Date.now() - 3_600_000);
  const weekAgo = new Date(Date.now() - 7 * DAY);
  const [stalePending, failed, quotes, quiet, suspended] = await Promise.all([
    db.purchase.count({ where: { status: "pending", createdAt: { lt: hourAgo } } }),
    db.purchase.count({ where: { status: "failed", createdAt: { gte: weekAgo } } }),
    db.quote.count({ where: { status: "new" } }),
    db.invitation.count({ where: { status: "published", publishedAt: { lt: weekAgo }, rsvps: { none: {} } } }),
    db.user.count({ where: { suspendedAt: { not: null } } }),
  ]);
  const items: { tone: "bad" | "warn" | "info"; text: string; href: string }[] = [];
  if (failed) items.push({ tone: "bad", text: `${failed} failed ${failed === 1 ? "payment" : "payments"} this week`, href: "/admin/payments?status=failed" });
  if (stalePending) items.push({ tone: "warn", text: `${stalePending} ${stalePending === 1 ? "checkout" : "checkouts"} started over an hour ago and not paid`, href: "/admin/payments?status=pending" });
  if (quotes) items.push({ tone: "warn", text: `${quotes} new custom ${quotes === 1 ? "request" : "requests"} to answer`, href: "/admin/quotes" });
  if (quiet) items.push({ tone: "info", text: `${quiet} live ${quiet === 1 ? "invitation has" : "invitations have"} no replies after a week`, href: "/admin/invitations?status=published" });
  if (suspended) items.push({ tone: "info", text: `${suspended} suspended ${suspended === 1 ? "customer" : "customers"}`, href: "/admin/customers?filter=suspended" });
  return items;
}

/** The latest things that happened, across everyone. */
export async function activityFeed(limit = 14) {
  await requireAdmin();
  const [users, published, payments, rsvps] = await Promise.all([
    db.user.findMany({ orderBy: { createdAt: "desc" }, take: limit, select: { id: true, name: true, email: true, createdAt: true } }),
    db.invitation.findMany({ where: { publishedAt: { not: null } }, orderBy: { publishedAt: "desc" }, take: limit, select: { id: true, slug: true, publishedAt: true, event: { select: { hostNames: true } } } }),
    db.purchase.findMany({ where: { status: { in: ["paid", "refunded"] } }, orderBy: { createdAt: "desc" }, take: limit, select: { id: true, amountSen: true, status: true, paidAt: true, refundedAt: true, createdAt: true, event: { select: { hostNames: true } } } }),
    db.rsvp.findMany({ orderBy: { createdAt: "desc" }, take: limit, select: { id: true, guestName: true, attending: true, createdAt: true, invitation: { select: { id: true, event: { select: { hostNames: true } } } } } }),
  ]);
  type Item = { at: Date; kind: string; text: string; href: string };
  const items: Item[] = [
    ...users.map((u) => ({ at: u.createdAt, kind: "signup", text: `${u.name || u.email} signed up`, href: `/admin/customers/${u.id}` })),
    ...published.map((i) => ({ at: i.publishedAt!, kind: "publish", text: `${i.event.hostNames} published /i/${i.slug}`, href: `/admin/invitations/${i.id}` })),
    ...payments.map((p) => ({
      at: p.refundedAt ?? p.paidAt ?? p.createdAt,
      kind: p.status === "refunded" ? "refund" : "paid",
      text: `${p.status === "refunded" ? "Refunded" : "Payment"} RM ${(p.amountSen / 100).toFixed(2)} · ${p.event.hostNames}`,
      href: `/admin/payments/${p.id}`,
    })),
    ...rsvps.map((r) => ({ at: r.createdAt, kind: "rsvp", text: `${r.guestName} replied ${r.attending ? "yes" : "no"} to ${r.invitation.event.hostNames}`, href: `/admin/invitations/${r.invitation.id}` })),
  ];
  return items.sort((a, b) => +b.at - +a.at).slice(0, limit);
}
