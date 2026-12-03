import Link from "next/link";
import { CUSTOMER_FILTERS, CUSTOMER_SORTS, customers } from "@/lib/admin/queries";
import { humanise, ringgit, shortDate } from "@/lib/admin/format";

export const dynamic = "force-dynamic";

const FILTER_LABEL: Record<string, string> = { all: "All", paid: "Paid", free: "Free", unpublished: "Never published", suspended: "Suspended" };

export default async function AdminCustomers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const filter = CUSTOMER_FILTERS.find((f) => f === sp.filter) ?? "all";
  const sort = CUSTOMER_SORTS.find((s) => s === sp.sort) ?? "newest";
  const rows = await customers(sp.q, { filter, sort });
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: sp.q, filter, sort, ...extra })) if (v && !(k === "filter" && v === "all") && !(k === "sort" && v === "newest")) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Customers</h1>
          <p className="muted">{rows.length} {rows.length === 1 ? "customer" : "customers"}{filter !== "all" ? ` · ${FILTER_LABEL[filter].toLowerCase()}` : ""}</p>
        </div>
        <a className="adm-btn adm-btn-ghost" href={`/api/admin/customers/export${qs({})}`}>Export CSV</a>
      </div>

      <nav className="adm-tabs" aria-label="Filter customers">
        {CUSTOMER_FILTERS.map((f) => (
          <Link key={f} href={`/admin/customers${qs({ filter: f })}`} className={filter === f ? "on" : undefined}>{FILTER_LABEL[f]}</Link>
        ))}
      </nav>

      <form className="adm-filters" method="get">
        {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
        <label className="grow">
          Search
          <input className="adm-input" type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Name or email" />
        </label>
        <label>
          Sort
          <select className="adm-input" name="sort" defaultValue={sort}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="paid">Most paid</option>
            <option value="events">Most events</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
        <button className="adm-btn adm-btn-primary" type="submit">Apply</button>
        {(sp.q || sort !== "newest") && <Link className="adm-btn adm-btn-ghost" href={`/admin/customers${filter !== "all" ? `?filter=${filter}` : ""}`}>Clear</Link>}
      </form>

      {rows.length === 0 ? (
        <div className="panel"><p className="muted">{sp.q ? `Nobody matches “${sp.q}”.` : "No customers here yet."}</p></div>
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Customer</th>
                <th className="r hide-sm">Events</th>
                <th className="r hide-sm">Published</th>
                <th className="r">Paid</th>
                <th className="hide-sm">Joined</th>
                <th className="r"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td>
                    <Link href={`/admin/customers/${u.id}`}>{u.name || u.email}</Link>
                    {u.suspended && <span className="pill pill-failed" style={{ marginLeft: ".5rem" }}>{humanise("suspended")}</span>}
                    {u.name && <span className="sub-line">{u.email}</span>}
                  </td>
                  <td className="r num hide-sm">{u.events}</td>
                  <td className="r num hide-sm">{u.published}</td>
                  <td className="r num">{u.paidSen ? ringgit(u.paidSen) : <span className="dim">—</span>}</td>
                  <td className="num hide-sm">{shortDate(u.createdAt)}</td>
                  <td className="r"><Link className="adm-btn adm-btn-ghost adm-btn-sm" href={`/admin/customers/${u.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
