"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

export interface SharedPerson {
  id: string;
  name: string;
  money: boolean;
  joined: boolean;
}

/** Lets the host bring others into the planner, one link for each person. */
export function SharePlanner({ eventId, hostNames, wedding, people }: { eventId: string; hostNames: string; wedding: boolean; people: SharedPerson[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [money, setMoney] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<{ name: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [sure, setSure] = useState<string | null>(null);

  async function call(path: string, method: string, body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/shares${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "That did not work. Please try again.");
        return null;
      }
      router.refresh();
      return json as { url?: string };
    } catch {
      setError("Could not reach Mangalyam. Check your connection and try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function make(e: FormEvent) {
    e.preventDefault();
    const r = await call("", "POST", { name, money });
    if (!r?.url) return;
    setLink({ name: name.trim(), url: r.url });
    setCopied(false);
    setName("");
    setMoney(false);
    setOpen(false);
  }

  const words = link ? `Help us plan ${hostNames}. Open this to see our planner (it works once, for 7 days):\n${link.url}` : "";

  return (
    <section className="t share" aria-labelledby="share-h">
      <h2 id="share-h" className="ck-h">Plan it together</h2>
      <p className="muted">
        Let your partner or parents see and update the guest list{wedding ? " and the checklist" : ""}. You choose who sees the budget.
      </p>

      {people.length > 0 && (
        <ul className="share-list">
          {people.map((p) => (
            <li key={p.id}>
              <span>
                <b>{p.name}</b>
                <small>{[p.joined ? "Joined" : "Has not opened the link yet", p.money ? "sees the budget" : "no budget"].join(" · ")}</small>
              </span>
              <button
                type="button"
                className="ck-remove"
                disabled={busy}
                aria-label={`Remove ${p.name}`}
                onClick={async () => {
                  if (sure !== p.id) return setSure(p.id);
                  if (await call(`/${p.id}`, "DELETE")) { setSure(null); setLink(null); }
                }}
              >
                {sure === p.id ? "Yes, remove" : "Remove"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="notice notice-bad" role="alert">{error}</p>}

      {link && (
        <div className="share-link" role="status">
          <p><b>The link for {link.name} is ready.</b> It works once, for 7 days.</p>
          <div className="ck-acts">
            <a className="btn btn-gold btn-sm" href={`https://wa.me/?text=${encodeURIComponent(words)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            <Button
              type="button"
              size="sm"
              variant="line"
              onClick={() => navigator.clipboard.writeText(link.url).then(() => setCopied(true), () => setError("Could not copy. Please use the WhatsApp button."))}
            >
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </div>
      )}

      {open ? (
        <form className="ck-form" onSubmit={make}>
          <Input id="share-name" label="Who is it for" placeholder="Amma" maxLength={40} required autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          <label className="gl-tick">
            <input type="checkbox" checked={money} onChange={(e) => setMoney(e.target.checked)} />
            They can see and change the budget too
          </label>
          <div className="ck-acts">
            <Button type="submit" size="sm" disabled={busy}>Make a link</Button>
            <Button type="button" size="sm" variant="line" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button type="button" variant="line" onClick={() => { setOpen(true); setLink(null); }}>+ Share with someone</Button>
      )}
    </section>
  );
}
