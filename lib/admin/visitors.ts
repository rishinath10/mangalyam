import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";
import { RANGES, type RangeKey } from "@/lib/admin/dashboard";

/**
 * The Visitors page: counts from our own page_views table, all in Malaysia
 * days. A "visitor" is one person on one day (the key resets at midnight),
 * so a range's visitor count is the sum of each day's unique visitors.
 */
const MYT = 8 * 3_600_000;
const DAY = 86_400_000;
const mytDay = (d: Date) => new Date(d.getTime() + MYT).toISOString().slice(0, 10);
const startOfMytDay = (d: Date) => new Date(Date.parse(mytDay(d) + "T00:00:00Z") - MYT);
const n = (v: unknown) => Number(v ?? 0);

export type VisitBucket = { key: string; label: string; visitors: number; views: number };

/** Pages are stored as paths; these read better in a list. */
export function pageLabel(path: string): string {
  const named: Record<string, string> = {
    "/": "Home",
    "/create": "Create wizard",
    "/login": "Sign in",
    "/signup": "Sign up",
    "/forgot-password": "Forgot password",
    "/privacy": "Privacy",
    "/terms": "Terms",
  };
  return named[path] ?? path;
}

async function totals(from: Date, to?: Date) {
  const rows = to
    ? await db.$queryRaw<{ views: bigint; visitors: bigint }[]>`
        SELECT count(*) AS views, count(DISTINCT visitor) AS visitors FROM page_views WHERE created_at >= ${from} AND created_at < ${to}`
    : await db.$queryRaw<{ views: bigint; visitors: bigint }[]>`
        SELECT count(*) AS views, count(DISTINCT visitor) AS visitors FROM page_views WHERE created_at >= ${from}`;
  return { views: n(rows[0]?.views), visitors: n(rows[0]?.visitors) };
}

export async function visitorStats(range: RangeKey) {
  await requireAdmin();
  const now = new Date();
  let days: number = RANGES[range];
  if (days === 0) {
    const first = await db.pageView.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } });
    days = first ? Math.max(1, Math.ceil((now.getTime() - startOfMytDay(first.createdAt).getTime()) / DAY)) : 30;
  }
  const from = new Date(startOfMytDay(now).getTime() - (days - 1) * DAY);
  const prevFrom = new Date(from.getTime() - days * DAY);
  const liveFrom = new Date(now.getTime() - 30 * 60_000);

  const [cur, prev, daily, pages, sources, devices, countries, live] = await Promise.all([
    totals(from),
    totals(prevFrom, from),
    db.$queryRaw<{ d: string; views: bigint; visitors: bigint }[]>`
      SELECT to_char((created_at + interval '8 hours')::date, 'YYYY-MM-DD') AS d, count(*) AS views, count(DISTINCT visitor) AS visitors
      FROM page_views WHERE created_at >= ${from} GROUP BY 1`,
    db.$queryRaw<{ path: string; views: bigint; visitors: bigint }[]>`
      SELECT path, count(*) AS views, count(DISTINCT visitor) AS visitors
      FROM page_views WHERE created_at >= ${from} GROUP BY path ORDER BY views DESC LIMIT 10`,
    db.$queryRaw<{ source: string; visitors: bigint }[]>`
      SELECT source, count(DISTINCT visitor) AS visitors
      FROM page_views WHERE created_at >= ${from} AND source IS NOT NULL GROUP BY source ORDER BY visitors DESC LIMIT 10`,
    db.$queryRaw<{ device: string; visitors: bigint }[]>`
      SELECT device, count(DISTINCT visitor) AS visitors FROM page_views WHERE created_at >= ${from} GROUP BY device ORDER BY visitors DESC`,
    db.$queryRaw<{ country: string; visitors: bigint }[]>`
      SELECT country, count(DISTINCT visitor) AS visitors
      FROM page_views WHERE created_at >= ${from} AND country IS NOT NULL GROUP BY country ORDER BY visitors DESC LIMIT 8`,
    db.$queryRaw<{ visitors: bigint }[]>`SELECT count(DISTINCT visitor) AS visitors FROM page_views WHERE created_at >= ${liveFrom}`,
  ]);

  // Daily, or weekly past 90 days so "All time" stays readable.
  const weekly = days > 90;
  const step = weekly ? 7 : 1;
  const byDay = new Map(daily.map((r) => [r.d, { views: n(r.views), visitors: n(r.visitors) }]));
  const fmt = new Intl.DateTimeFormat("en-MY", { day: "numeric", month: "short", timeZone: "Asia/Kuala_Lumpur" });
  const buckets: VisitBucket[] = [];
  for (let t = from.getTime(); t <= now.getTime(); t += step * DAY) {
    const b: VisitBucket = { key: mytDay(new Date(t)), label: fmt.format(new Date(t)), visitors: 0, views: 0 };
    for (let k = 0; k < step; k++) {
      const v = byDay.get(mytDay(new Date(t + k * DAY)));
      if (v) { b.visitors += v.visitors; b.views += v.views; }
    }
    buckets.push(b);
  }
  const visitors = buckets.reduce((s, b) => s + b.visitors, 0);
  const prevVisitors = range === "today" || days === 1 ? prev.visitors : await sumDaily(prevFrom, from);

  return {
    days,
    weekly,
    buckets,
    live: n(live[0]?.visitors),
    kpis: {
      visitors: { now: visitors, before: prevVisitors },
      views: { now: cur.views, before: prev.views },
      perVisit: visitors ? cur.views / visitors : 0,
    },
    pages: pages.map((p) => ({ path: p.path, views: n(p.views), visitors: n(p.visitors) })),
    sources: sources.map((s) => ({ label: s.source, value: n(s.visitors) })),
    devices: devices.map((d) => ({ label: d.device, value: n(d.visitors) })),
    countries: countries.map((c) => ({ label: c.country, value: n(c.visitors) })),
  };
}

async function sumDaily(from: Date, to: Date) {
  const rows = await db.$queryRaw<{ visitors: bigint }[]>`
    SELECT coalesce(sum(v), 0) AS visitors FROM (
      SELECT count(DISTINCT visitor) AS v FROM page_views WHERE created_at >= ${from} AND created_at < ${to}
      GROUP BY (created_at + interval '8 hours')::date) t`;
  return n(rows[0]?.visitors);
}

/** For the overview card: today and the last 7 days. */
export async function visitorSummary() {
  await requireAdmin();
  const now = new Date();
  const today = startOfMytDay(now);
  const week = new Date(today.getTime() - 6 * DAY);
  const [t, w] = await Promise.all([totals(today), sumDaily(week, new Date(now.getTime() + 1000))]);
  return { today: t.visitors, todayViews: t.views, week: w };
}
