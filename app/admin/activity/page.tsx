import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

const when = (d: Date) => d.toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" });
const AREAS: Record<string, string> = { customer: "Customers", payment: "Payments", invitation: "Invitations", rsvp: "Replies", setting: "Settings", event: "Allowances", email: "Email" };

function targetHref(t: string | null, id: string | null) {
  if (!t || !id) return null;
  if (t === "user") return `/admin/customers/${id}`;
  if (t === "purchase") return `/admin/payments/${id}`;
  if (t === "invitation") return `/admin/invitations/${id}`;
  if (t === "setting") return "/admin/settings";
  return null;
}

/** Every admin action, newest first. Read only: nothing here can be edited. */
export default async function AdminActivity({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  await requireAdmin();
  const { area } = await searchParams;
  const valid = Object.keys(AREAS).find((a) => a === area);
  const rows = await db.adminAudit.findMany({
    where: valid ? { action: { startsWith: `${valid}.` } } : undefined,
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Activity log</h1>
          <p className="muted">Every change made in the admin: who, what and when. It cannot be edited.</p>
        </div>
      </div>
      <nav className="adm-tabs" aria-label="Filter by area">
        <Link href="/admin/activity" className={!valid ? "on" : undefined}>All</Link>
        {Object.entries(AREAS).map(([k, v]) => <Link key={k} href={`/admin/activity?area=${k}`} className={valid === k ? "on" : undefined}>{v}</Link>)}
      </nav>
      {rows.length === 0 ? (
        <div className="panel"><p className="muted">Nothing recorded yet.</p></div>
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>When</th><th>What</th><th className="hide-sm">Who</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const href = targetHref(r.targetType, r.targetId);
                return (
                  <tr key={r.id}>
                    <td className="num" style={{ whiteSpace: "nowrap" }}>{when(r.createdAt)}</td>
                    <td>{href ? <Link href={href}>{r.summary}</Link> : r.summary}<span className="sub-line">{r.action}</span></td>
                    <td className="hide-sm dim">{r.actor}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
