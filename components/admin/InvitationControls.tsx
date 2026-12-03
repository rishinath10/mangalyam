"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "That did not work.");
  return data;
}

/** Publish / take offline, and change the link. */
export function InvitationActions({ id, slug, published }: { id: string; slug: string; published: boolean }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [newSlug, setNewSlug] = useState(slug);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(fn: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: done });
      setAsk(false);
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
        {published && <a className="adm-btn adm-btn-ghost" href={`/i/${slug}`} target="_blank" rel="noreferrer">Open live ↗</a>}
        <a className="adm-btn adm-btn-ghost" href={`/api/admin/invitations/${id}/rsvps`}>Download replies (CSV)</a>
        {published ? (
          <button className="adm-btn adm-btn-danger-line" type="button" onClick={() => setAsk(true)}>Take offline</button>
        ) : (
          <button className="adm-btn adm-btn-primary" type="button" disabled={busy} onClick={() => run(() => send(`/api/admin/invitations/${id}`, "PATCH", { action: "publish" }), "Published. The link works for guests again.")}>Publish</button>
        )}
      </div>
      <label className="adm-label" htmlFor="slug">Link</label>
      <div className="set-inline">
        <span className="set-prefix">mangalyam.my/i/</span>
        <input id="slug" className="adm-input" style={{ maxWidth: 260 }} value={newSlug} onChange={(e) => setNewSlug(e.target.value)} />
        <button className="adm-btn adm-btn-ghost" type="button" disabled={busy || newSlug === slug || newSlug.length < 3}
          onClick={() => run(() => send(`/api/admin/invitations/${id}/slug`, "PATCH", { slug: newSlug }), "Link changed. The old link no longer works.")}>Change link</button>
      </div>
      {msg && <p className={msg.ok ? "adm-ok" : "adm-error"}>{msg.text}</p>}
      {ask && (
        <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="off-t">
          <div className="adm-modal-card">
            <h3 id="off-t">Take this invitation offline?</h3>
            <p>Guests opening /i/{slug} will see “not found” until it is published again. The customer can still edit it, and nothing is deleted.</p>
            <div className="adm-modal-actions">
              <button className="adm-btn adm-btn-ghost" type="button" onClick={() => setAsk(false)} disabled={busy}>Cancel</button>
              <button className="adm-btn adm-btn-danger" type="button" disabled={busy} onClick={() => run(() => send(`/api/admin/invitations/${id}`, "PATCH", { action: "unpublish" }), "Taken offline.")}>{busy ? "Working…" : "Take offline"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** One reply's delete button. */
export function DeleteRsvp({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button className="adm-btn adm-btn-ghost adm-btn-sm" type="button" disabled={busy}
      onClick={async () => {
        if (!confirm(`Delete the reply from ${name}? This cannot be undone.`)) return;
        setBusy(true);
        await send(`/api/admin/rsvps/${id}`, "DELETE").catch((e) => alert(e.message));
        setBusy(false);
        router.refresh();
      }}>
      Delete
    </button>
  );
}
