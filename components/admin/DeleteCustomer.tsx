"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Permanently delete a customer and everything they made. Confirmed by
 * typing their email, because there is no undo.
 */
export function DeleteCustomer({ userId, email, blocked }: { userId: string; email: string; blocked: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/customers/${userId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: typed }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Could not delete this customer.");
      router.push("/admin/customers");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not delete this customer.");
      setBusy(false);
    }
  }

  if (blocked) {
    return <p className="adm-note">{blocked}</p>;
  }

  return (
    <>
      <button type="button" className="adm-btn adm-btn-danger-line" onClick={() => setOpen(true)}>
        Delete customer
      </button>
      {open && (
        <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="del-title">
          <div className="adm-modal-card">
            <h3 id="del-title">Delete this customer permanently?</h3>
            <p>
              Their account, events, invitations, guest replies, payment records and uploaded photos are all removed.
              Live invitation links stop working. <b>This cannot be undone.</b>
            </p>
            <label className="adm-label" htmlFor="del-confirm">Type <b>{email}</b> to confirm</label>
            <input
              id="del-confirm"
              className="adm-input"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            {err && <p className="adm-error">{err}</p>}
            <div className="adm-modal-actions">
              <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setOpen(false)} disabled={busy}>
                Cancel
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-danger"
                onClick={remove}
                disabled={busy || typed.trim().toLowerCase() !== email.toLowerCase()}
              >
                {busy ? "Deleting…" : "Delete forever"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
