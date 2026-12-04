import Link from "next/link";
import { RANGES, type RangeKey } from "@/lib/admin/dashboard";
import { pageLabel, visitorStats } from "@/lib/admin/visitors";
import { gaId } from "@/lib/analytics/ga";
import { RankBars } from "@/components/admin/TimeChart";
import { VisitorChart } from "@/components/admin/VisitorChart";

export const dynamic = "force-dynamic";
export const metadata = { title: "Visitors" };

const RANGE_LABEL: Record<RangeKey, string> = { today: "Today", "7d": "7 days", "30d": "30 days", "90d": "90 days", all: "All time" };
const DEVICE: Record<string, string> = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };
const COUNTRY = new Intl.DisplayNames(["en"], { type: "region" });

function Delta({ now, before, range }: { now: number; before: number; range: RangeKey }) {
  if (range === "all") return null;
  if (before === 0) return <span className="kpi-d">{now > 0 ? "new this period" : "—"}</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const dir = pct > 0 ? "up" : pct < 0 ? "down" : "flat";
  return (
    <span className={`kpi-d kpi-${dir}`}>
      {dir === "up" ? "▲" : dir === "down" ? "▼" : "•"} {Math.abs(pct) > 999 ? "999%+" : `${Math.abs(pct)}%`} <span className="dim">vs previous {RANGE_LABEL[range].toLowerCase()}</span>
    </span>
  );
}

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const sp = await searchParams;
  const range = (Object.keys(RANGES) as RangeKey[]).find((r) => r === sp.range) ?? "30d";
  const v = await visitorStats(range);
  const ga = gaId();

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Visitors</h1>
          <p className="muted">
            People on the public pages, counted without cookies. Invitations, dashboards and your own visits are not counted.
          </p>
        </div>
        <nav className="adm-tabs" aria-label="Time range" style={{ margin: 0 }}>
          {(Object.keys(RANGES) as RangeKey[]).map((r) => (
            <Link key={r} href={r === "30d" ? "/admin/visitors" : `/admin/visitors?range=${r}`} className={range === r ? "on" : undefined}>{RANGE_LABEL[r]}</Link>
          ))}
        </nav>
      </div>

      <div className="stat-row kpis">
        <div className="stat hi">
          <span className="stat-k">Visitors</span>
          <b className="stat-v num">{v.kpis.visitors.now.toLocaleString("en-MY")}</b>
          <Delta now={v.kpis.visitors.now} before={v.kpis.visitors.before} range={range} />
        </div>
        <div className="stat">
          <span className="stat-k">Page views</span>
          <b className="stat-v num">{v.kpis.views.now.toLocaleString("en-MY")}</b>
          <Delta now={v.kpis.views.now} before={v.kpis.views.before} range={range} />
        </div>
        <div className="stat">
          <span className="stat-k">Pages per visitor</span>
          <b className="stat-v num">{v.kpis.perVisit ? v.kpis.perVisit.toFixed(1) : "—"}</b>
        </div>
        <div className="stat">
          <span className="stat-k">On the site now</span>
          <b className="stat-v num">{v.live}</b>
          <span className="kpi-d dim">last 30 minutes</span>
        </div>
      </div>

      <div className="dash-grid">
        <section className="panel dash-wide">
          <div className="panel-head"><h2>Visitors over time</h2><span className="dim">{v.weekly ? "per week" : "per day"}</span></div>
          <VisitorChart buckets={v.buckets} />
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Where they came from</h2></div>
          <RankBars rows={v.sources} />
          <p className="dim" style={{ fontSize: ".8rem", marginTop: ".8rem" }}>
            Tip: add <code>?utm_source=tiktok</code> (or instagram, whatsapp…) to the link in each bio, so app visits are named instead of “Direct”.
          </p>
        </section>

        <section className="panel dash-wide">
          <div className="panel-head"><h2>Top pages</h2></div>
          {v.pages.length === 0 ? (
            <p className="dim" style={{ fontSize: ".9rem" }}>Nothing in this range yet.</p>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Page</th><th className="r">Visitors</th><th className="r">Views</th></tr></thead>
                <tbody>
                  {v.pages.map((p) => (
                    <tr key={p.path}>
                      <td><span title={p.path}>{pageLabel(p.path)}</span>{pageLabel(p.path) !== p.path && <span className="dim" style={{ marginLeft: ".5rem", fontSize: ".8rem" }}>{p.path}</span>}</td>
                      <td className="r num">{p.visitors}</td>
                      <td className="r num">{p.views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Devices</h2></div>
          <RankBars rows={v.devices.map((d) => ({ label: DEVICE[d.label] ?? d.label, value: d.value }))} />
          {v.countries.length > 0 && (
            <>
              <div className="panel-head" style={{ marginTop: "1.2rem" }}><h2>Countries</h2></div>
              <RankBars rows={v.countries.map((c) => ({ label: COUNTRY.of(c.label) ?? c.label, value: c.value }))} />
            </>
          )}
        </section>

        <section className="panel dash-wide">
          <div className="panel-head"><h2>Google Analytics</h2></div>
          {ga ? (
            <p style={{ fontSize: ".92rem" }}>
              Connected as <b>{ga}</b>. It runs on the public pages for visitors who tap <i>Accept</i> on the cookie bar, so
              its numbers will be lower than the ones here. Open{" "}
              <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">analytics.google.com</a> for
              deeper reports. Change or switch it off in <Link href="/admin/settings">Settings</Link>.
            </p>
          ) : (
            <p style={{ fontSize: ".92rem" }}>Google Analytics is switched off. Turn it on in <Link href="/admin/settings">Settings</Link>.</p>
          )}
        </section>
      </div>
    </div>
  );
}
