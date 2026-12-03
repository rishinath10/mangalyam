import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";
import { humanise, ringgit } from "@/lib/admin/format";
import { RefundButton } from "@/components/admin/RefundButton";

export const dynamic = "force-dynamic";

const when = (d: Date) => d.toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" });
const METHOD: Record<string, string> = { card: "Card", fpx: "FPX", grabpay: "GrabPay", link: "Link" };

export default async function PaymentDetail({ params }: { params: Promise<{ purchaseId: string }> }) {
  await requireAdmin();
  const { purchaseId } = await params;
  if (!z.string().uuid().safeParse(purchaseId).success) notFound();
  const [p, log] = await Promise.all([
    db.purchase.findUnique({
      where: { id: purchaseId },
      include: { event: { select: { id: true, hostNames: true, eventType: true, user: { select: { id: true, name: true, email: true } }, invitations: { select: { id: true, slug: true, status: true } } } } },
    }),
    db.adminAudit.findMany({ where: { targetType: "purchase", targetId: purchaseId }, orderBy: { createdAt: "asc" } }),
  ]);
  if (!p) notFound();
  const who = p.event.user.name || p.event.user.email;
  const steps = [
    { at: p.createdAt, text: "Checkout started", kind: "pending" },
    ...(p.paidAt ? [{ at: p.paidAt, text: `Paid ${ringgit(p.amountSen)}${p.paymentMethod ? ` by ${METHOD[p.paymentMethod] ?? humanise(p.paymentMethod)}` : ""}`, kind: "paid" }] : []),
    ...(p.status === "failed" ? [{ at: p.createdAt, text: "Payment failed or the checkout expired", kind: "failed" }] : []),
    ...(p.refundedAt ? [{ at: p.refundedAt, text: `Refunded ${p.refundedBy === "stripe" ? "in the Stripe dashboard" : `by ${p.refundedBy}`}${p.refundReason ? ` — “${p.refundReason}”` : ""}`, kind: "refund" }] : []),
    ...log.filter((l) => l.action !== "payment.refund").map((l) => ({ at: l.createdAt, text: `${l.summary} — ${l.actor}`, kind: "admin" })),
  ].sort((a, b) => +a.at - +b.at);
  const stripeRef = p.paymentIntentId ?? p.paymentGatewayRef;

  return (
    <div className="wrap">
      <p className="crumb"><Link href="/admin/payments">← Payments</Link></p>
      <div className="page-head">
        <div>
          <h1>{ringgit(p.amountSen)} <span className={`pill pill-${p.status}`} style={{ verticalAlign: "middle" }}>{humanise(p.status)}</span></h1>
          <p className="muted">Receipt MG-{p.id.slice(0, 8).toUpperCase()} · <Link href={`/admin/customers/${p.event.user.id}`}>{who}</Link> · {p.event.hostNames}</p>
        </div>
        <div className="set-inline">
          {stripeRef && (
            <a className="adm-btn adm-btn-ghost" target="_blank" rel="noopener noreferrer"
              href={stripeRef.startsWith("pi_") ? `https://dashboard.stripe.com/payments/${stripeRef}` : `https://dashboard.stripe.com/checkout/sessions/${stripeRef}`}>Open in Stripe ↗</a>
          )}
          {p.status === "paid" && <RefundButton purchaseId={p.id} amount={ringgit(p.amountSen)} customer={who} />}
        </div>
      </div>

      <div className="adm-two" style={{ marginTop: 0 }}>
        <section className="panel">
          <h2 style={{ marginBottom: ".8rem" }}>History</h2>
          <ol className="timeline">
            {steps.map((s, i) => (
              <li key={i} className={`tl-${s.kind}`}><span className="tl-dot" aria-hidden="true" /><div><p>{s.text}</p><time>{when(s.at)}</time></div></li>
            ))}
          </ol>
        </section>
        <section className="panel">
          <h2 style={{ marginBottom: ".8rem" }}>Details</h2>
          <dl className="kv">
            <dt>Customer</dt><dd><Link href={`/admin/customers/${p.event.user.id}`}>{who}</Link><br /><span className="dim">{p.event.user.email}</span></dd>
            <dt>Event</dt><dd>{p.event.hostNames} · {humanise(p.event.eventType)}</dd>
            <dt>Invitations</dt><dd>{p.event.invitations.length ? p.event.invitations.map((i) => <div key={i.id}><Link href={`/admin/invitations/${i.id}`}>/i/{i.slug}</Link> <span className="dim">({i.status === "published" ? "live" : "draft"})</span></div>) : "None"}</dd>
            <dt>Method</dt><dd>{p.paymentMethod ? METHOD[p.paymentMethod] ?? humanise(p.paymentMethod) : "—"}</dd>
            <dt>Stripe checkout</dt><dd className="mono">{p.paymentGatewayRef ?? "—"}</dd>
            <dt>Stripe payment</dt><dd className="mono">{p.paymentIntentId ?? "—"}</dd>
          </dl>
        </section>
      </div>
    </div>
  );
}
