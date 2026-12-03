import { requireAdmin } from "@/lib/auth/admin";
import { payments } from "@/lib/admin/queries";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Quoted, and a leading = + - @ neutralised so a spreadsheet never runs it.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** The filtered payments list as CSV, for the accounts. */
export async function GET(req: Request) {
  try {
    await requireAdmin();
  } catch {
    notFound();
  }
  const u = new URL(req.url);
  const rows = await payments(
    { status: u.searchParams.get("status") ?? undefined, q: u.searchParams.get("q") ?? undefined, from: u.searchParams.get("from") ?? undefined, to: u.searchParams.get("to") ?? undefined },
    10_000,
  );
  const head = ["Date (MYT)", "Receipt", "Status", "Amount (MYR)", "Method", "Customer", "Email", "Event", "Paid at", "Refunded at", "Refund reason", "Refunded by", "Stripe checkout", "Stripe payment"];
  const myt = (d: Date | null) => (d ? new Date(d.getTime() + 8 * 3_600_000).toISOString().replace("T", " ").slice(0, 16) : "");
  const lines = rows.map((p) =>
    [
      myt(p.createdAt),
      `MG-${p.id.slice(0, 8).toUpperCase()}`,
      p.status,
      (p.amountSen / 100).toFixed(2),
      p.paymentMethod,
      p.event.user.name,
      p.event.user.email,
      p.event.hostNames,
      myt(p.paidAt),
      myt(p.refundedAt),
      p.refundReason,
      p.refundedBy,
      p.paymentGatewayRef,
      p.paymentIntentId,
    ].map(cell).join(","),
  );
  const csv = "﻿" + [head.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="mangalyam-payments-${stamp}.csv"`,
      "cache-control": "no-store",
    },
  });
}
