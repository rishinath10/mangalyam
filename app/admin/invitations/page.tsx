import Link from "next/link";
import { allInvitations } from "@/lib/admin/queries";
import { humanise, shortDate } from "@/lib/admin/format";
import { allManifests } from "@/lib/templates/design-store";

export const dynamic = "force-dynamic";

export default async function AdminInvitations({ searchParams }: { searchParams: Promise<{ status?: string; design?: string; q?: string }> }) {
  const f = await searchParams;
  const [rows, designs] = await Promise.all([allInvitations(f), allManifests()]);
  const designName = new Map(designs.map((d) => [d.templateId, d.name]));
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : "";
  };
  const totals = { views: rows.reduce((n, r) => n + r.viewCount, 0), rsvps: rows.reduce((n, r) => n + r._count.rsvps, 0) };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Invitations</h1>
          <p className="muted">{rows.length} shown · {totals.views} guest views · {totals.rsvps} replies</p>
        </div>
      </div>

      <nav className="adm-tabs" aria-label="Filter by status">
        <Link href={`/admin/invitations${qs({ status: undefined })}`} className={!f.status ? "on" : undefined}>All</Link>
        <Link href={`/admin/invitations${qs({ status: "published" })}`} className={f.status === "published" ? "on" : undefined}>Live</Link>
        <Link href={`/admin/invitations${qs({ status: "draft" })}`} className={f.status === "draft" ? "on" : undefined}>Drafts</Link>
      </nav>

      <form className="adm-filters" method="get">
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <label className="grow">
          Search
          <input className="adm-input" type="search" name="q" defaultValue={f.q ?? ""} placeholder="Names, link, venue or customer email" />
        </label>
        <label>
          Design
          <select className="adm-input" name="design" defaultValue={f.design ?? ""}>
            <option value="">All designs</option>
            {designs.map((d) => <option key={d.templateId} value={d.templateId}>{d.name}</option>)}
          </select>
        </label>
        <button className="adm-btn adm-btn-primary" type="submit">Apply</button>
        {(f.q || f.design) && <Link className="adm-btn adm-btn-ghost" href={`/admin/invitations${f.status ? `?status=${f.status}` : ""}`}>Clear</Link>}
      </form>

      {rows.length === 0 ? (
        <div className="panel"><p className="muted">No invitations match.</p></div>
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Invitation</th>
                <th className="hide-sm">Design</th>
                <th className="hide-sm">Event date</th>
                <th>Status</th>
                <th className="r hide-sm">Views</th>
                <th className="r">RSVPs</th>
                <th className="r"><span className="sr-only">Manage</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Link href={`/admin/invitations/${i.id}`}>{i.event.hostNames}</Link>
                    <span className="sub-line">/i/{i.slug} · <Link href={`/admin/customers/${i.event.user.id}`}>{i.event.user.name || i.event.user.email}</Link></span>
                  </td>
                  <td className="hide-sm">{designName.get(i.templateId) ?? i.templateId}<span className="sub-line">{humanise(i.ceremonyType ?? i.event.eventType)}</span></td>
                  <td className="num hide-sm">{i.date ? shortDate(i.date) : <span className="dim">—</span>}</td>
                  <td>
                    <span className={`pill pill-${i.status}`}>{i.status === "published" ? "Live" : "Draft"}</span>
                    {i.event.user.suspendedAt && <span className="sub-line">owner suspended</span>}
                  </td>
                  <td className="r num hide-sm">{i.viewCount}</td>
                  <td className="r num">{i._count.rsvps}</td>
                  <td className="r"><Link className="adm-btn adm-btn-ghost adm-btn-sm" href={`/admin/invitations/${i.id}`}>Manage</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
