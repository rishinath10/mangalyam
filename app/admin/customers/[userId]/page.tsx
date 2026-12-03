import Link from "next/link";
import { notFound } from "next/navigation";
import { customerDetail, customerHistory } from "@/lib/admin/queries";
import { CustomerActions, CustomerNotes } from "@/components/admin/CustomerControls";
import { humanise, ringgit, shortDate } from "@/lib/admin/format";
import { EventActions } from "@/components/admin/EventActions";
import { InvitationFrame } from "@/components/admin/InvitationFrame";
import { RefundButton } from "@/components/admin/RefundButton";
import { DeleteCustomer } from "@/components/admin/DeleteCustomer";
import { isAdminEmail } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminCustomer({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const [user, history] = await Promise.all([customerDetail(userId), customerHistory(userId)]);
  if (!user) notFound();
  const paidSen = user.events.flatMap((e) => e.purchases).filter((p) => p.status === "paid").reduce((n, p) => n + p.amountSen, 0);
  const published = user.events.flatMap((e) => e.invitations).filter((i) => i.status === "published").length;

  return (
    <div className="wrap">
      <p className="crumb">
        <Link href="/admin/customers">← Customers</Link>
      </p>

      <div className="page-head">
        <div>
          <h1>
            {user.name || user.email}
            {user.suspendedAt && <span className="pill pill-failed" style={{ marginLeft: ".7rem", verticalAlign: "middle" }}>Suspended</span>}
            {isAdminEmail(user.email) && <span className="pill pill-new" style={{ marginLeft: ".7rem", verticalAlign: "middle" }}>Admin</span>}
          </h1>
          <p className="muted">{user.email} · joined {shortDate(user.createdAt)}</p>
        </div>
      </div>

      {user.suspendedAt && (
        <p className="notice notice-bad" style={{ marginBottom: "1.2rem" }}>
          <b>Suspended {shortDate(user.suspendedAt)}.</b> They cannot sign in and guests cannot open their invitations.
          {user.suspendReason ? ` Reason: ${user.suspendReason}` : ""}
        </p>
      )}

      <div className="stat-row" style={{ marginBottom: "1.2rem" }}>
        <div className="stat"><span className="stat-k">Events</span><b className="stat-v num">{user.events.length}</b></div>
        <div className="stat"><span className="stat-k">Published</span><b className="stat-v num">{published}</b></div>
        <div className="stat hi"><span className="stat-k">Paid</span><b className="stat-v num">{ringgit(paidSen)}</b></div>
        <div className="stat"><span className="stat-k">Notes</span><b className="stat-v num">{user.adminNotes.length}</b></div>
      </div>

      <section className="panel" style={{ marginBottom: "1.6rem" }}>
        <h2 style={{ marginBottom: ".8rem" }}>Actions</h2>
        <CustomerActions
          userId={user.id}
          name={user.name}
          email={user.email}
          suspended={Boolean(user.suspendedAt)}
          isAdmin={isAdminEmail(user.email)}
        />
      </section>

      {user.events.length === 0 && (
        <p className="muted">This customer has not created an event yet.</p>
      )}

      {user.events.map((event) => {
        const paid = event.purchases.filter((p) => p.status === "paid");
        const limit = event.entitlement?.invitationLimit ?? 0;

        return (
          <section className="panel" key={event.id} style={{ marginBottom: "1.6rem" }}>
            <div className="panel-head">
              <div>
                <h2>{event.hostNames}</h2>
                <p className="muted">
                  {humanise(event.eventType)} · created {shortDate(event.createdAt)}
                </p>
              </div>
              <div className="r">
                <span className="dim" style={{ fontSize: "var(--t-sm)" }}>
                  {event.invitations.length} of {limit || "0"} invitation
                  {limit === 1 ? "" : "s"} used
                </span>
              </div>
            </div>

            {/* Entitlement is the thing support actually has to fix: a payment
                that succeeded at the gateway but never created a row leaves a
                paying customer unable to publish. */}
            <EventActions
              eventId={event.id}
              invitationLimit={limit}
              hasEntitlement={Boolean(event.entitlement)}
            />

            <h3 className="sub">Purchases</h3>
            {event.purchases.length === 0 ? (
              <p className="muted">None. This event has never reached checkout.</p>
            ) : (
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th className="hide-sm">Gateway ref</th>
                      <th className="r">Amount</th>
                      <th className="r"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.purchases.map((p) => (
                      <tr key={p.id}>
                        <td className="num">{shortDate(p.createdAt)}</td>
                        <td><span className={`pill pill-${p.status}`}>{p.status}</span></td>
                        <td className="dim mono hide-sm">{p.paymentGatewayRef || "—"}</td>
                        <td className="r num">{ringgit(p.amountSen)}</td>
                        <td className="r">
                          {p.status === "paid" && (
                            <RefundButton purchaseId={p.id} amount={ringgit(p.amountSen)} customer={user.name || user.email} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {paid.length > 0 && (
              <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".5rem" }}>
                Paid total {ringgit(paid.reduce((n, p) => n + p.amountSen, 0))}
              </p>
            )}

            <h3 className="sub">Invitations</h3>
            {event.invitations.length === 0 ? (
              <p className="muted">None yet.</p>
            ) : (
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Link</th>
                      <th>Status</th>
                      <th className="hide-sm">Design</th>
                      <th className="hide-sm">Frame</th>
                      <th className="r hide-sm">Views</th>
                      <th className="r">RSVPs</th>
                      <th className="r"><span className="sr-only">Manage</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.invitations.map((inv) => (
                      <tr key={inv.id}>
                        <td className="mono" style={{ wordBreak: "break-all" }}>
                          {inv.status === "published" ? (
                            <a href={`/i/${inv.slug}`} target="_blank" rel="noreferrer">
                              /i/{inv.slug}
                            </a>
                          ) : (
                            /* A draft has no public page, and the builder is
                               ownership-scoped — an admin opening it would get
                               a 404, so there is deliberately no link here. */
                            <span className="dim">/i/{inv.slug}</span>
                          )}
                        </td>
                        <td><span className={`pill pill-${inv.status}`}>{inv.status}</span></td>
                        <td className="dim hide-sm">
                          {inv.templateId}
                          {inv.ceremonyType ? ` · ${humanise(inv.ceremonyType)}` : ""}
                        </td>
                        <td className="hide-sm">
                          <InvitationFrame invitationId={inv.id} frameUrl={inv.frameUrl} />
                        </td>
                        <td className="r num hide-sm">{inv.viewCount}</td>
                        <td className="r num">{inv._count.rsvps}</td>
                        <td className="r"><Link className="adm-btn adm-btn-ghost adm-btn-sm" href={`/admin/invitations/${inv.id}`}>Manage</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
      <div className="adm-two">
        <section className="panel">
          <h2 style={{ marginBottom: ".8rem" }}>Private notes</h2>
          <CustomerNotes userId={user.id} notes={user.adminNotes.map((n) => ({ id: n.id, body: n.body, author: n.author, at: n.createdAt.toISOString() }))} />
        </section>
        <section className="panel">
          <h2 style={{ marginBottom: ".8rem" }}>History</h2>
          <ol className="timeline">
            {history.map((h, i) => (
              <li key={i} className={`tl-${h.kind}`}>
                <span className="tl-dot" aria-hidden="true" />
                <div>
                  <p>{h.text}</p>
                  <time dateTime={h.at.toISOString()}>{shortDate(h.at)}</time>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="adm-danger-zone">
        <h2>Delete customer</h2>
        <p>Removes this account and everything in it, including live invitations and guest replies.</p>
        <DeleteCustomer
          userId={user.id}
          email={user.email}
          blocked={
            isAdminEmail(user.email)
              ? "This is an admin account, so it cannot be deleted here."
              : user.events.some((e) => e.purchases.some((p) => p.status === "paid"))
                ? "This customer has a paid payment. Refund it first, then you can delete them."
                : null
          }
        />
      </section>
    </div>
  );
}
