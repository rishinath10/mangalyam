import Link from "next/link";
import { PAYMENT_STATUSES, paymentTotals, payments } from "@/lib/admin/queries";
import { humanise, ringgit, shortDate } from "@/lib/admin/format";
import { RefundButton } from "@/components/admin/RefundButton";

// Money must never be served from a cached render.
export const dynamic = "force-dynamic";

const METHOD: Record<string, string> = { card: "Card", fpx: "FPX", grabpay: "GrabPay", link: "Link" };
const stripeUrl = (ref: string) =>
  ref.startsWith("pi_") ? `https://dashboard.stripe.com/payments/${ref}` : `https://dashboard.stripe.com/checkout/sessions/${ref}`;

export default async function AdminPayments({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; from?: string; to?: string }>;
}) {
  const f = await searchParams;
  const [rows, t] = await Promise.all([payments(f), paymentTotals()]);
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : "";
  };
  const shownSen = rows.filter((r) => r.status === "paid").reduce((n, r) => n + r.amountSen, 0);

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Payments</h1>
          <p className="muted">Every checkout, newest first. Refunds go back through Stripe.</p>
        </div>
        <a className="adm-btn adm-btn-ghost" href={`/api/admin/payments/export${qs({})}`}>Export CSV</a>
      </div>

      <div className="stat-row" style={{ marginBottom: "1.6rem" }}>
        <div className="stat hi">
          <span className="stat-k">This month</span>
          <b className="stat-v num">{ringgit(t.monthSen)}</b>
          <span className="stat-n">{t.monthCount} paid</span>
        </div>
        <div className="stat">
          <span className="stat-k">All time</span>
          <b className="stat-v num">{ringgit(t.allSen)}</b>
          <span className="stat-n">{t.allCount} paid</span>
        </div>
        <div className="stat">
          <span className="stat-k">Refunded</span>
          <b className="stat-v num">{ringgit(t.refundedSen)}</b>
          <span className="stat-n">{t.refundedCount} refunds</span>
        </div>
        <div className="stat">
          <span className="stat-k">Pending</span>
          <b className="stat-v num">{t.pending}</b>
          <span className="stat-n">checkout started, not paid</span>
        </div>
      </div>

      <nav className="adm-tabs" aria-label="Filter by status">
        <Link href={`/admin/payments${qs({ status: undefined })}`} className={!f.status ? "on" : undefined}>All</Link>
        {PAYMENT_STATUSES.map((s) => (
          <Link key={s} href={`/admin/payments${qs({ status: s })}`} className={f.status === s ? "on" : undefined}>
            {humanise(s)}
          </Link>
        ))}
      </nav>

      <form className="adm-filters" method="get">
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <label className="grow">
          Search
          <input className="adm-input" type="search" name="q" defaultValue={f.q ?? ""} placeholder="Customer, email or event" />
        </label>
        <label>
          From
          <input className="adm-input" type="date" name="from" defaultValue={f.from ?? ""} />
        </label>
        <label>
          To
          <input className="adm-input" type="date" name="to" defaultValue={f.to ?? ""} />
        </label>
        <button className="adm-btn adm-btn-primary" type="submit">Apply</button>
        {(f.q || f.from || f.to) && (
          <Link className="adm-btn adm-btn-ghost" href={`/admin/payments${f.status ? `?status=${f.status}` : ""}`}>Clear</Link>
        )}
      </form>

      {rows.length === 0 ? (
        <div className="panel"><p className="muted">No payments match.</p></div>
      ) : (
        <>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Customer</th>
                  <th className="hide-sm">Event</th>
                  <th className="hide-sm">Method</th>
                  <th>Status</th>
                  <th className="r">Amount</th>
                  <th className="r"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const who = p.event.user.name || p.event.user.email;
                  const ref = p.paymentIntentId ?? p.paymentGatewayRef;
                  return (
                    <tr key={p.id}>
                      <td className="num">
                        <Link href={`/admin/payments/${p.id}`}>{shortDate(p.paidAt ?? p.createdAt)}</Link>
                        <span className="sub-line">MG-{p.id.slice(0, 8).toUpperCase()}</span>
                      </td>
                      <td>
                        <Link href={`/admin/customers/${p.event.user.id}`}>{who}</Link>
                        {p.event.user.name && <span className="sub-line hide-sm">{p.event.user.email}</span>}
                        <span className="sub-line show-sm">{p.event.hostNames}</span>
                      </td>
                      <td className="hide-sm">
                        {p.event.hostNames}
                        <span className="sub-line">{humanise(p.event.eventType)}</span>
                      </td>
                      <td className="hide-sm">{p.paymentMethod ? METHOD[p.paymentMethod] ?? humanise(p.paymentMethod) : <span className="dim">—</span>}</td>
                      <td>
                        <span className={`pill pill-${p.status}`}>{humanise(p.status)}</span>
                        {p.status === "refunded" && p.refundedAt && (
                          <span className="sub-line" title={p.refundReason ?? undefined}>
                            {shortDate(p.refundedAt)}{p.refundedBy === "stripe" ? " · in Stripe" : ""}
                          </span>
                        )}
                      </td>
                      <td className="r num">{ringgit(p.amountSen)}</td>
                      <td className="r">
                        <div style={{ display: "inline-flex", gap: ".4rem", alignItems: "center" }}>
                          {ref && (
                            <a className="adm-btn adm-btn-ghost adm-btn-sm" href={stripeUrl(ref)} target="_blank" rel="noopener noreferrer">
                              Stripe ↗
                            </a>
                          )}
                          {p.status === "paid" && (
                            <RefundButton purchaseId={p.id} amount={ringgit(p.amountSen)} customer={who} />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="dim" style={{ fontSize: ".85rem", marginTop: ".7rem" }}>
            {rows.length} shown{rows.length === 200 ? " (the latest 200; narrow the filters or export for more)" : ""} · paid in view {ringgit(shownSen)}
          </p>
        </>
      )}
    </div>
  );
}
