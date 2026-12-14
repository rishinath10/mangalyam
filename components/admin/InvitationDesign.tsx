"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Assign a design no customer can pick — one made privately for this host —
 * to this invitation. Choosing it here is the only way an invitation gets it.
 */
export function InvitationDesign({ id, current, options }: { id: string; current: string; options: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pick, setPick] = useState(options.find((o) => o.id !== current)?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!options.length) return null;

  async function assign() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/invitations/${id}/design`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: pick }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "That did not work.");
      setMsg({ ok: true, text: "Design assigned. The customer sees it in their editor now." });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "That did not work." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label className="adm-label" htmlFor="pdesign">Private design</label>
      <div className="set-inline">
        <select id="pdesign" className="adm-input" style={{ maxWidth: 320 }} value={pick} onChange={(e) => setPick(e.target.value)}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.name}{o.id === current ? " (assigned)" : ""}</option>
          ))}
        </select>
        <button className="adm-btn adm-btn-ghost" type="button" disabled={busy || !pick || pick === current} onClick={assign}>
          Assign to this invitation
        </button>
      </div>
      <p className="muted" style={{ fontSize: ".8rem", marginTop: ".3rem" }}>Only invitations you assign here can use a private design.</p>
      {msg && <p className={msg.ok ? "adm-ok" : "adm-error"}>{msg.text}</p>}
    </div>
  );
}
