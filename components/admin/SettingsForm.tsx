"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Banner = { enabled: boolean; text: string; link: string; tone: "gold" | "wine" | "green" };
type Design = { id: string; name: string; used: number; hidden: boolean; ready: boolean };

async function put(key: string, value: unknown) {
  const res = await fetch("/api/admin/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, value }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? "Could not save");
}

function useSaver() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ key: string; ok: boolean; text: string } | null>(null);
  async function save(key: string, value: unknown, done = "Saved.") {
    setBusy(key);
    setMsg(null);
    try {
      await put(key, value);
      setMsg({ key, ok: true, text: done });
      router.refresh();
      return true;
    } catch (e) {
      setMsg({ key, ok: false, text: e instanceof Error ? e.message : "Could not save" });
      return false;
    } finally {
      setBusy(null);
    }
  }
  const note = (key: string) =>
    msg?.key === key ? <p className={msg.ok ? "adm-ok" : "adm-error"}>{msg.text}</p> : null;
  return { busy, save, note };
}

/** A confirm step for the two settings that change what customers pay. */
function Confirm({ title, body, onYes, onNo, busy }: { title: string; body: string; onYes: () => void; onNo: () => void; busy: boolean }) {
  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="adm-modal-card">
        <h3>{title}</h3>
        <p>{body}</p>
        <div className="adm-modal-actions">
          <button type="button" className="adm-btn adm-btn-ghost" onClick={onNo} disabled={busy}>Cancel</button>
          <button type="button" className="adm-btn adm-btn-primary" onClick={onYes} disabled={busy}>{busy ? "Saving…" : "Yes, change it"}</button>
        </div>
      </div>
    </div>
  );
}

export function PricingSettings({ priceSen, envPriceSen, overridden }: { priceSen: number | null; envPriceSen: number | null; overridden: boolean }) {
  const { busy, save, note } = useSaver();
  const [rm, setRm] = useState(priceSen ? String(priceSen / 100) : "");
  const [ask, setAsk] = useState(false);
  const sen = Math.round(Number(rm) * 100);
  const valid = Number.isFinite(sen) && sen >= 100 && sen <= 1_000_000;
  return (
    <div className="set-block">
      <div className="set-row">
        <label className="adm-label" htmlFor="price">Price per invitation (RM)</label>
        <div className="set-inline">
          <span className="set-prefix">RM</span>
          <input id="price" className="adm-input set-num" inputMode="decimal" value={rm} onChange={(e) => setRm(e.target.value)} />
          <button className="adm-btn adm-btn-primary" type="button" disabled={!valid || sen === priceSen || busy === "price_sen"} onClick={() => setAsk(true)}>Change price</button>
          {overridden && (
            <button className="adm-btn adm-btn-ghost" type="button" disabled={busy === "price_sen"} onClick={() => save("price_sen", null, "Back to the server default.")}>
              Use default{envPriceSen ? ` (RM ${envPriceSen / 100})` : ""}
            </button>
          )}
        </div>
        <p className="set-help">Applies to new checkouts straight away. Anyone already on the Stripe payment page pays the old price.</p>
        {note("price_sen")}
      </div>
      {ask && (
        <Confirm
          title={`Change the price to RM ${(sen / 100).toFixed(2)}?`}
          body="Every new checkout will charge this amount from now on. The change is recorded in the activity log."
          busy={busy === "price_sen"}
          onNo={() => setAsk(false)}
          onYes={async () => { if (await save("price_sen", sen, "Price changed.")) setAsk(false); }}
        />
      )}
    </div>
  );
}

export function OfferSettings({ freeUntil, overridden }: { freeUntil: string | null; overridden: boolean }) {
  const { busy, save, note } = useSaver();
  const [day, setDay] = useState(freeUntil ?? "");
  const [ask, setAsk] = useState<null | "date" | "off">(null);
  return (
    <div className="set-block">
      <div className="set-row">
        <label className="adm-label" htmlFor="free">Publishing is free until (Malaysia time, end of day)</label>
        <div className="set-inline">
          <input id="free" type="date" className="adm-input set-date" value={day} onChange={(e) => setDay(e.target.value)} />
          <button className="adm-btn adm-btn-primary" type="button" disabled={!day || day === freeUntil || busy === "free_until"} onClick={() => setAsk("date")}>Change date</button>
          <button className="adm-btn adm-btn-danger-line" type="button" disabled={freeUntil === null || busy === "free_until"} onClick={() => setAsk("off")}>End offer now</button>
          {overridden && (
            <button className="adm-btn adm-btn-ghost" type="button" disabled={busy === "free_until"} onClick={() => save("free_until", null, "Back to the server default.")}>Use default</button>
          )}
        </div>
        <p className="set-help">{freeUntil ? "The home page, wizard and dashboard all show this date." : "The offer is off: customers pay to publish."}</p>
        {note("free_until")}
      </div>
      {ask && (
        <Confirm
          title={ask === "off" ? "End the free offer now?" : `Make publishing free until ${day}?`}
          body={ask === "off" ? "From now on customers must pay to publish. Invitations already live stay live." : "Customers will be able to publish without paying until the end of this day."}
          busy={busy === "free_until"}
          onNo={() => setAsk(null)}
          onYes={async () => { if (await save("free_until", ask === "off" ? "off" : day, ask === "off" ? "Offer ended." : "Date changed.")) setAsk(null); }}
        />
      )}
    </div>
  );
}

export function BannerSettings({ banner }: { banner: Banner }) {
  const { busy, save, note } = useSaver();
  const [b, setB] = useState<Banner>(banner);
  return (
    <div className="set-block">
      <label className="set-switch">
        <input type="checkbox" checked={b.enabled} onChange={(e) => setB({ ...b, enabled: e.target.checked })} />
        <span>Show the banner on the home page and the create page</span>
      </label>
      <label className="adm-label" htmlFor="bt">Message</label>
      <input id="bt" className="adm-input" maxLength={160} value={b.text} placeholder="e.g. Deepavali special: publish free this week ✨" onChange={(e) => setB({ ...b, text: e.target.value })} />
      <label className="adm-label" htmlFor="bl">Link (optional)</label>
      <input id="bl" className="adm-input" value={b.link} placeholder="/create or https://…" onChange={(e) => setB({ ...b, link: e.target.value })} />
      <div className="set-tones" role="radiogroup" aria-label="Colour">
        {(["gold", "wine", "green"] as const).map((t) => (
          <button key={t} type="button" role="radio" aria-checked={b.tone === t} className={`set-tone site-banner-${t}${b.tone === t ? " on" : ""}`} onClick={() => setB({ ...b, tone: t })}>
            {t}
          </button>
        ))}
      </div>
      {b.text && (
        <div className={`site-banner site-banner-${b.tone} set-preview`}><p><span>{b.text}</span>{b.link ? " →" : ""}</p></div>
      )}
      <div className="set-inline" style={{ marginTop: ".9rem" }}>
        <button className="adm-btn adm-btn-primary" type="button" disabled={busy === "banner" || (b.enabled && !b.text.trim())} onClick={() => save("banner", b, b.enabled ? "Banner is live." : "Banner saved (hidden).")}>Save banner</button>
      </div>
      {note("banner")}
    </div>
  );
}

export function DesignSettings({ designs }: { designs: Design[] }) {
  const { busy, save, note } = useSaver();
  const [hidden, setHidden] = useState(new Set(designs.filter((d) => d.hidden).map((d) => d.id)));
  async function toggle(id: string) {
    const next = new Set(hidden);
    if (next.has(id)) next.delete(id); else next.add(id);
    if (await save("hidden_designs", [...next], next.has(id) ? "Design hidden from customers." : "Design offered again.")) setHidden(next);
  }
  return (
    <div className="set-block">
      <ul className="set-designs">
        {designs.map((d) => {
          const on = !hidden.has(d.id);
          return (
            <li key={d.id}>
              <div>
                <b>{d.name}</b>
                <span className="dim"> · {d.used} {d.used === 1 ? "invitation" : "invitations"}{!d.ready ? " · not ready (no artwork or unpublished)" : ""}</span>
              </div>
              <button type="button" role="switch" aria-checked={on} aria-label={`${d.name} offered to customers`} className={`set-toggle${on ? " on" : ""}`} disabled={busy === "hidden_designs"} onClick={() => toggle(d.id)}>
                <span />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="set-help">A hidden design disappears from the home page and the wizard. Invitations already using it keep working.</p>
      {note("hidden_designs")}
    </div>
  );
}

export function EmailSettings({ digestOn, adminEmail }: { digestOn: boolean; adminEmail: string }) {
  const { busy, save, note } = useSaver();
  const [on, setOn] = useState(digestOn);
  const [test, setTest] = useState<{ ok: boolean; text: string } | null>(null);
  const [testing, setTesting] = useState(false);
  async function sendTest() {
    setTesting(true);
    setTest(null);
    try {
      const res = await fetch("/api/admin/email-test", { method: "POST" });
      const body = await res.json().catch(() => ({}));
      setTest(body.ok ? { ok: true, text: `Sent to ${body.to}. Check the inbox (and spam).` } : { ok: false, text: body.error ?? "The mail server refused it. See System health below." });
    } finally {
      setTesting(false);
    }
  }
  return (
    <div className="set-block">
      <div className="set-designs-row">
        <div>
          <b>Evening reply summary</b>
          <p className="set-help" style={{ marginTop: ".2rem" }}>One email per host at 9 pm with the day&apos;s RSVPs. When off, replies wait and go out in the next summary after it is turned back on.</p>
        </div>
        <button type="button" role="switch" aria-checked={on} aria-label="Evening reply summary" className={`set-toggle${on ? " on" : ""}`} disabled={busy === "rsvp_digest_enabled"}
          onClick={async () => { if (await save("rsvp_digest_enabled", !on, !on ? "Summary turned on." : "Summary turned off.")) setOn(!on); }}>
          <span />
        </button>
      </div>
      {note("rsvp_digest_enabled")}
      <div className="set-inline" style={{ marginTop: "1rem" }}>
        <button className="adm-btn adm-btn-ghost" type="button" onClick={sendTest} disabled={testing}>{testing ? "Sending…" : `Send a test email to ${adminEmail}`}</button>
      </div>
      {test && <p className={test.ok ? "adm-ok" : "adm-error"}>{test.text}</p>}
    </div>
  );
}

export function AnalyticsSettings({ current, builtIn, overridden }: { current: string | null; builtIn: string; overridden: boolean }) {
  const { busy, save, note } = useSaver();
  const [id, setId] = useState(current ?? "");
  const valid = /^G-[A-Z0-9]{4,16}$/i.test(id.trim());
  return (
    <div className="set-block">
      <div className="set-row">
        <label className="adm-label" htmlFor="ga">Google Analytics Measurement ID</label>
        <div className="set-inline">
          <input id="ga" className="adm-input" style={{ maxWidth: 220 }} value={id} placeholder="G-XXXXXXXXXX" onChange={(e) => setId(e.target.value)} />
          <button className="adm-btn adm-btn-primary" type="button" disabled={!valid || id.trim().toUpperCase() === current || busy === "ga_id"} onClick={() => save("ga_id", id.trim().toUpperCase(), "Saved. Google Analytics uses the new ID.")}>Save</button>
          <button className="adm-btn adm-btn-danger-line" type="button" disabled={current === null || busy === "ga_id"} onClick={async () => { if (await save("ga_id", "off", "Google Analytics switched off.")) setId(""); }}>Switch off</button>
          {overridden && (
            <button className="adm-btn adm-btn-ghost" type="button" disabled={busy === "ga_id"} onClick={async () => { if (await save("ga_id", null, `Back to ${builtIn}.`)) setId(builtIn); }}>Use {builtIn}</button>
          )}
        </div>
        <p className="set-help">
          {current
            ? "Loads on the public pages only, and only for visitors who tap Accept on the cookie bar. Your Visitors page counts everyone either way."
            : "Off: no cookie bar is shown and nothing is sent to Google. Your Visitors page still counts."}
        </p>
        {note("ga_id")}
      </div>
    </div>
  );
}
