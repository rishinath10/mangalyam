"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

async function call(url: string, method: string, body: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "That did not work.");
  return data;
}

/** Suspend or reactivate, edit name and email, send a password reset. */
export function CustomerActions({ userId, name, email, suspended, isAdmin }: { userId: string; name: string | null; email: string; suspended: boolean; isAdmin: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState<null | "suspend" | "edit" | "reset">(null);
  const [reason, setReason] = useState("");
  const [form, setForm] = useState({ name: name ?? "", email });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(body: unknown, done: string) {
    setBusy(true);
    setMsg(null);
    try {
      await call(`/api/admin/customers/${userId}`, "PATCH", body);
      setMsg({ ok: true, text: done });
      setOpen(null);
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "That did not work." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="set-inline">
        <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setOpen("edit")}>Edit details</button>
        <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setOpen("reset")}>Send password reset</button>
        {suspended ? (
          <button className="adm-btn adm-btn-primary" type="button" disabled={busy} onClick={() => run({ action: "reactivate" }, "Reactivated. They can sign in and their invitations are back.")}>
            Reactivate
          </button>
        ) : (
          !isAdmin && <button className="adm-btn adm-btn-danger-line" type="button" onClick={() => setOpen("suspend")}>Suspend</button>
        )}
      </div>
      {msg && <p className={msg.ok ? "adm-ok" : "adm-error"}>{msg.text}</p>}

      {open === "suspend" && (
        <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="sus-t">
          <div className="adm-modal-card">
            <h3 id="sus-t">Suspend {name || email}?</h3>
            <p>They will not be able to sign in, and guests will not be able to open their invitations. Nothing is deleted; reactivating brings everything back.</p>
            <label className="adm-label" htmlFor="sus-r">Reason (kept on record)</label>
            <textarea id="sus-r" className="adm-input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Reported for misuse" />
            <div className="adm-modal-actions">
              <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setOpen(null)} disabled={busy}>Cancel</button>
              <button className="adm-btn adm-btn-danger" type="button" disabled={busy || reason.trim().length < 3} onClick={() => run({ action: "suspend", reason }, "Suspended.")}>
                {busy ? "Suspending…" : "Suspend"}
              </button>
            </div>
          </div>
        </div>
      )}

      {open === "edit" && (
        <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="ed-t">
          <div className="adm-modal-card">
            <h3 id="ed-t">Edit details</h3>
            <label className="adm-label" htmlFor="ed-n">Name</label>
            <input id="ed-n" className="adm-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <label className="adm-label" htmlFor="ed-e">Email (they sign in with this)</label>
            <input id="ed-e" className="adm-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {msg && !msg.ok && <p className="adm-error">{msg.text}</p>}
            <div className="adm-modal-actions">
              <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setOpen(null)} disabled={busy}>Cancel</button>
              <button className="adm-btn adm-btn-primary" type="button" disabled={busy || !form.email.includes("@")} onClick={() => run({ action: "edit", name: form.name || null, email: form.email }, "Details saved.")}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {open === "reset" && (
        <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="rs-t">
          <div className="adm-modal-card">
            <h3 id="rs-t">Send a password reset?</h3>
            <p>{email} gets an email with a link to choose a new password. It works once, for one hour. Their current password keeps working until they use it.</p>
            <div className="adm-modal-actions">
              <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setOpen(null)} disabled={busy}>Cancel</button>
              <button className="adm-btn adm-btn-primary" type="button" disabled={busy} onClick={() => run({ action: "reset-password" }, `Reset link sent to ${email}.`)}>
                {busy ? "Sending…" : "Send reset link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type Note = { id: string; body: string; author: string; at: string };

/** Private notes, newest first. Only admins ever see these. */
export function CustomerNotes({ userId, notes }: { userId: string; notes: Note[] }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function add() {
    setBusy(true);
    setErr(null);
    try {
      await call(`/api/admin/customers/${userId}/notes`, "POST", { body });
      setBody("");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save the note.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(noteId: string) {
    if (!confirm("Delete this note?")) return;
    await call(`/api/admin/customers/${userId}/notes`, "DELETE", { noteId }).catch(() => {});
    router.refresh();
  }

  return (
    <div>
      <textarea className="adm-input" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="e.g. Called on 3 Dec, wants the Thanjavur design" aria-label="New note" />
      <div className="set-inline" style={{ marginTop: ".6rem" }}>
        <button className="adm-btn adm-btn-primary adm-btn-sm" type="button" disabled={busy || !body.trim()} onClick={add}>{busy ? "Saving…" : "Add note"}</button>
      </div>
      {err && <p className="adm-error">{err}</p>}
      {notes.length === 0 ? (
        <p className="dim" style={{ marginTop: ".9rem", fontSize: ".9rem" }}>No notes yet.</p>
      ) : (
        <ul className="notes">
          {notes.map((n) => (
            <li key={n.id}>
              <p>{n.body}</p>
              <div className="notes-meta">
                <span>{new Date(n.at).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" })} · {n.author}</span>
                <button type="button" className="notes-del" onClick={() => remove(n.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
