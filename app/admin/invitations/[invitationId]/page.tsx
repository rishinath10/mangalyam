import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { invitationDetail } from "@/lib/admin/queries";
import { humanise, shortDate } from "@/lib/admin/format";
import { allManifests, resolveDesign } from "@/lib/templates/design-store";
import { DeleteRsvp, InvitationActions } from "@/components/admin/InvitationControls";
import { InvitationFrame } from "@/components/admin/InvitationFrame";
import { InvitationDesign } from "@/components/admin/InvitationDesign";

export const dynamic = "force-dynamic";

export default async function AdminInvitation({ params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  if (!z.string().uuid().safeParse(invitationId).success) notFound();
  const inv = await invitationDetail(invitationId);
  if (!inv) notFound();
  const design = await resolveDesign(inv.templateId);
  // Designs no customer can pick (made privately for one host, or hidden):
  // assignable from here only.
  const privateDesigns = (await allManifests())
    .filter((m) => !m.built && m.eventTypes.includes(inv.event.eventType))
    .map((m) => ({ id: m.templateId, name: m.name }));
  const coming = inv.rsvps.filter((r) => r.attending);
  const guests = coming.reduce((n, r) => n + r.guestCount, 0);

  return (
    <div className="wrap">
      <p className="crumb"><Link href="/admin/invitations">← Invitations</Link></p>
      <div className="page-head">
        <div>
          <h1>{inv.event.hostNames}</h1>
          <p className="muted">
            /i/{inv.slug} · {design.name} · {humanise(inv.ceremonyType ?? inv.event.eventType)} ·{" "}
            <Link href={`/admin/customers/${inv.event.user.id}`}>{inv.event.user.name || inv.event.user.email}</Link>
          </p>
        </div>
        <span className={`pill pill-${inv.status}`}>{inv.status === "published" ? "Live" : "Draft"}</span>
      </div>

      {inv.event.user.suspendedAt && (
        <p className="notice notice-bad" style={{ marginBottom: "1.2rem" }}>The owner is suspended, so guests cannot open this invitation even while it is published.</p>
      )}

      <div className="stat-row" style={{ marginBottom: "1.2rem" }}>
        <div className="stat"><span className="stat-k">Guest views</span><b className="stat-v num">{inv.viewCount}</b></div>
        <div className="stat"><span className="stat-k">Replies</span><b className="stat-v num">{inv.rsvps.length}</b></div>
        <div className="stat hi"><span className="stat-k">Guests coming</span><b className="stat-v num">{guests}</b><span className="stat-n">{coming.length} yes · {inv.rsvps.length - coming.length} no</span></div>
        <div className="stat"><span className="stat-k">Event date</span><b className="stat-v num" style={{ fontSize: "1.3rem" }}>{inv.date ? shortDate(inv.date) : "—"}</b><span className="stat-n">{inv.venueName ?? ""}</span></div>
      </div>

      <section className="panel" style={{ marginBottom: "1.4rem" }}>
        <h2 style={{ marginBottom: ".8rem" }}>Actions</h2>
        <InvitationActions id={inv.id} slug={inv.slug} published={inv.status === "published"} />
        <div style={{ marginTop: "1rem" }}>
          <span className="adm-label" style={{ marginTop: 0 }}>Frame artwork</span>
          <InvitationFrame invitationId={inv.id} frameUrl={inv.frameUrl} />
        </div>
        <div style={{ marginTop: "1rem" }}>
          <InvitationDesign id={inv.id} current={inv.templateId} options={privateDesigns} />
        </div>
        <p className="set-help">
          Created {shortDate(inv.createdAt)}{inv.publishedAt ? ` · first published ${shortDate(inv.publishedAt)}` : " · never published"} ·{" "}
          {inv.event.entitlement ? `paid allowance ${inv.event.entitlement.invitationLimit}` : "no paid allowance"}
        </p>
      </section>

      <section className="panel">
        <h2 style={{ marginBottom: ".8rem" }}>Guest replies</h2>
        {inv.rsvps.length === 0 ? (
          <p className="muted">No replies yet.</p>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Coming</th>
                  <th className="r">Guests</th>
                  <th className="hide-sm">Meal</th>
                  <th className="hide-sm">Message</th>
                  <th className="hide-sm">Replied</th>
                  <th className="r"><span className="sr-only">Delete</span></th>
                </tr>
              </thead>
              <tbody>
                {inv.rsvps.map((r) => (
                  <tr key={r.id}>
                    <td>{r.guestName}</td>
                    <td><span className={`pill ${r.attending ? "pill-paid" : "pill-refunded"}`}>{r.attending ? "Yes" : "No"}</span></td>
                    <td className="r num">{r.attending ? r.guestCount : "—"}</td>
                    <td className="hide-sm">{r.mealPreference ?? <span className="dim">—</span>}</td>
                    <td className="hide-sm" style={{ maxWidth: 280 }}>{r.message ?? <span className="dim">—</span>}</td>
                    <td className="num hide-sm">{shortDate(r.createdAt)}</td>
                    <td className="r"><DeleteRsvp id={r.id} name={r.guestName} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
