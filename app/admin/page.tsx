import Link from "next/link";
import { activityFeed, attention, dashboard, RANGES, type RangeKey } from "@/lib/admin/dashboard";
import { ringgit, shortDate } from "@/lib/admin/format";
import { saleBlocker } from "@/lib/pricing";
import { paidFromLabel } from "@/lib/launch";
import { allManifests } from "@/lib/templates/design-store";
import { RankBars, TimeChart } from "@/components/admin/TimeChart";
import { visitorSummary } from "@/lib/admin/visitors";

// Money and signups must never be served from a cached render.
export const dynamic = "force-dynamic";

const RANGE_LABEL: Record<RangeKey, string> = { today: "Today", "7d": "7 days", "30d": "30 days", "90d": "90 days", all: "All time" };
const METHOD: Record<string, string> = { card: "Card", fpx: "FPX", grabpay: "GrabPay", link: "Link", unknown: "Not recorded" };

function Delta({ now, before, range }: { now: number; before: number; range: RangeKey }) {
  if (range === "all") return null;
  if (before === 0) return <span className="kpi-d">{now > 0 ? "new this period" : "—"}</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const dir = pct > 0 ? "up" : pct < 0 ? "down" : "flat";
  return (
    <span className={`kpi-d kpi-${dir}`}>
      {dir === "up" ? "▲" : dir === "down" ? "▼" : "•"} {Math.abs(pct)}% <span className="dim">vs previous {RANGE_LABEL[range].toLowerCase()}</span>
    </span>
  );
}

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const sp = await searchParams;
  const range = (Object.keys(RANGES) as RangeKey[]).find((r) => r === sp.range) ?? "30d";
  const blocker = saleBlocker();
  const paidFrom = paidFromLabel();
  const [d, todo, feed, manifests, vis] = await Promise.all([dashboard(range), attention(), activityFeed(), allManifests(), visitorSummary()]);
  const designName = new Map(manifests.map((m) => [m.templateId, m.name]));

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="muted">{d.totals.customers} customers · {d.totals.live} live invitations · {d.totals.rsvps} replies all time</p>
        </div>
        <nav className="adm-tabs" aria-label="Time range" style={{ margin: 0 }}>
          {(Object.keys(RANGES) as RangeKey[]).map((r) => (
            <Link key={r} href={r === "30d" ? "/admin" : `/admin?range=${r}`} className={range === r ? "on" : undefined}>{RANGE_LABEL[r]}</Link>
          ))}
        </nav>
      </div>

      {blocker === "price" && (
        <p className="notice notice-bad" style={{ marginBottom: "1.2rem" }}><b>No price is set.</b> Checkout is off until one is. Set it in <Link href="/admin/settings">Settings</Link>.</p>
      )}
      {blocker === "gateway" && (
        <p className={`notice ${paidFrom ? "notice-warn" : "notice-bad"}`} style={{ marginBottom: "1.2rem" }}>
          <b>Stripe is not connected.</b> {paidFrom ? `Publishing is free for now, but from ${paidFrom} nobody will be able to pay.` : "Nobody can pay."} See <Link href="/admin/settings">Settings → System health</Link>.
        </p>
      )}

      <div className="stat-row kpis">
        <div className="stat hi">
          <span className="stat-k">Revenue</span>
          <b className="stat-v num">{ringgit(d.kpis.revenue.now)}</b>
          <Delta now={d.kpis.revenue.now} before={d.kpis.revenue.before} range={range} />
        </div>
        <div className="stat">
          <span className="stat-k">New customers</span>
          <b className="stat-v num">{d.kpis.signups.now}</b>
          <Delta now={d.kpis.signups.now} before={d.kpis.signups.before} range={range} />
        </div>
        <div className="stat">
          <span className="stat-k">Published</span>
          <b className="stat-v num">{d.kpis.published.now}</b>
          <Delta now={d.kpis.published.now} before={d.kpis.published.before} range={range} />
        </div>
        <div className="stat">
          <span className="stat-k">RSVPs</span>
          <b className="stat-v num">{d.kpis.rsvps.now}</b>
          <Delta now={d.kpis.rsvps.now} before={d.kpis.rsvps.before} range={range} />
        </div>
      </div>

      <div className="dash-grid">
        <section className="panel dash-wide">
          <div className="panel-head"><h2>Revenue</h2><span className="dim">{d.weekly ? "per week" : "per day"}</span></div>
          <TimeChart buckets={d.buckets} mode="revenue" />
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Needs attention</h2></div>
          {todo.length === 0 ? (
            <p className="all-clear">✓ All clear. Nothing needs you right now.</p>
          ) : (
            <ul className="todo">
              {todo.map((t) => (
                <li key={t.href} className={`todo-${t.tone}`}><Link href={t.href}>{t.text} <span aria-hidden="true">→</span></Link></li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel dash-wide">
          <div className="panel-head"><h2>Activity</h2><span className="dim">{d.weekly ? "per week" : "per day"}</span></div>
          <TimeChart buckets={d.buckets} mode="activity" />
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Latest</h2></div>
          <ol className="feed">
            {feed.map((f, i) => (
              <li key={i} className={`tl-${f.kind}`}>
                <span className="tl-dot" aria-hidden="true" />
                <Link href={f.href}>{f.text}</Link>
                <time dateTime={f.at.toISOString()}>{shortDate(f.at)}</time>
              </li>
            ))}
            {feed.length === 0 && <li className="dim">Nothing yet.</li>}
          </ol>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Visitors</h2><Link href="/admin/visitors" className="dim">See all →</Link></div>
          <div className="vis-mini">
            <div><b className="num">{vis.today}</b><span>today</span></div>
            <div><b className="num">{vis.todayViews}</b><span>page views today</span></div>
            <div><b className="num">{vis.week}</b><span>last 7 days</span></div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Payment methods</h2></div>
          <RankBars rows={d.methods.map((m) => ({ label: METHOD[m.method] ?? m.method, value: m.count }))} />
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Designs published</h2></div>
          <RankBars rows={d.designs.map((x) => ({ label: designName.get(x.id) ?? x.id, value: x.count }))} />
        </section>
      </div>
    </div>
  );
}
