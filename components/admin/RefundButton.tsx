"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Full refund of one payment, behind a confirm step that names the amount
 * and the customer and asks why. Stripe refunds first; the page then shows
 * the payment as refunded and the invitation as offline.
 */
export function RefundButton({ purchaseId, amount, customer }: { purchaseId: string; amount: string; customer: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function refund() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/purchases/${purchaseId}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "The refund did not go through.");
      setOpen(false);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The refund did not go through.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setOpen(true)}>
        Refund
      </button>
      {open && (
        <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby={`rf-${purchaseId}`}>
          <div className="adm-modal-card">
            <h3 id={`rf-${purchaseId}`}>Refund {amount}?</h3>
            <p>
              <b>{customer}</b> gets the full amount back through Stripe. Their invitation is taken offline, and they get
              an email saying so. This cannot be undone.
            </p>
            <label className="adm-label" htmlFor={`rr-${purchaseId}`}>Reason (kept on record)</label>
            <textarea
              id={`rr-${purchaseId}`}
              className="adm-input"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Customer changed their plans"
            />
            {err && <p className="adm-error">{err}</p>}
            <div className="adm-modal-actions">
              <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setOpen(false)} disabled={busy}>
                Cancel
              </button>
              <button type="button" className="adm-btn adm-btn-danger" onClick={refund} disabled={busy || reason.trim().length < 3}>
                {busy ? "Refunding…" : `Refund ${amount}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
