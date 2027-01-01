"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import {
  guestSummary,
  guestWhatsapp,
  matchReplies,
  mealSummary,
  MAX_GUESTS_PER_ADD,
  MAX_PARTY,
  parseGuestList,
  standing,
  type GuestRow,
  type GuestStatus,
  type Meal,
  type NewGuest,
  type ReplyRow,
  type Side,
} from "@/lib/planner/guests";

export interface SendableInvitation {
  id: string;
  label: string;
  slug: string;
  dateLabel: string;
}

type Filter = "all" | GuestStatus;
const PAGE = 100;
const EMPTY: NewGuest = { name: "", phone: null, side: null, party: 1, note: null, meal: null };

export function GuestList({
  eventId,
  hostNames,
  sides,
  guests,
  replies,
  invitations,
  host,
  mealAsked,
  mealHref,
}: {
  eventId: string;
  hostNames: string;
  /** The two names, when there are two: who invited each guest. */
  sides: [string, string] | null;
  guests: GuestRow[];
  replies: ReplyRow[];
  invitations: SendableInvitation[];
  /** False for someone the planner is shared with. */
  host: boolean;
  /** Whether any invitation asks its guests what they eat, and where to turn that on. */
  mealAsked: boolean;
  mealHref: string | null;
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [adding, setAdding] = useState<null | "one" | "list">(guests.length ? null : "list");
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [side, setSide] = useState<"" | Side>("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [clearing, setClearing] = useState(false);
  const [inviteId, setInviteId] = useState(invitations[0]?.id ?? "");
  const invite = invitations.find((i) => i.id === inviteId) ?? invitations[0] ?? null;
  const [words, setWords] = useState<string | null>(null);

  const base = `/api/events/${eventId}`;
  const locked = busy || refreshing;

  const { linked, unsure } = useMemo(() => matchReplies(guests, replies), [guests, replies]);
  const sum = useMemo(() => guestSummary(guests, replies), [guests, replies]);
  const food = useMemo(() => mealSummary(guests, replies), [guests, replies]);
  const rows = useMemo(
    () => guests.map((g) => ({ ...g, ...standing(g, linked.get(g.id) ?? []) })),
    [guests, linked],
  );
  const q = query.trim().toLowerCase();
  const list = rows.filter(
    (g) =>
      (filter === "all" || g.status === filter) &&
      (!side || g.side === side) &&
      (!q || g.name.toLowerCase().includes(q) || (g.phone ?? "").replace(/\D/g, "").includes(q.replace(/\D/g, "") || "~") || (g.note ?? "").toLowerCase().includes(q)),
  );
  const likely = unsure.filter((u) => u.maybe.length > 0);
  const strangers = unsure.filter((u) => u.maybe.length === 0);

  const text =
    words ??
    (invite
      ? `Dear {name},\n\n${hostNames} invite you and your family to our ${invite.label}${invite.dateLabel ? ` on ${invite.dateLabel}` : ""}. Please open the invitation and let us know if you can come:`
      : "");

  async function call(path: string, method: string, body?: unknown): Promise<Record<string, number> | null> {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const res = await fetch(base + path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        // Opening WhatsApp can put this page in the background mid-request.
        keepalive: true,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "That did not save. Please try again.");
        return null;
      }
      startRefresh(() => router.refresh());
      return json;
    } catch {
      setError("Could not reach Mangalyam. Check your connection and try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function add(list: NewGuest[]) {
    const r = await call("/guests", "POST", { guests: list });
    if (!r) return false;
    setDone(
      `${r.added} ${r.added === 1 ? "guest" : "guests"} added.${r.skipped ? ` ${r.skipped} already on the list, so left out.` : ""}`,
    );
    return true;
  }

  function whatsapp(g: GuestRow) {
    if (!invite) return "";
    const digits = guestWhatsapp(g.phone);
    const link = `${window.location.origin}/i/${invite.slug}`;
    const msg = `${text.replaceAll("{name}", g.name)}\n\n${link}`;
    return `https://wa.me/${digits ?? ""}?text=${encodeURIComponent(msg)}`;
  }

  const chips: { key: Filter; label: string; n: number }[] = [
    { key: "all", label: "All", n: sum.invited },
    { key: "todo", label: "Not sent", n: sum.todo },
    { key: "sent", label: "No reply", n: sum.sent },
    { key: "coming", label: "Coming", n: sum.coming },
    { key: "declined", label: "Not coming", n: sum.declined },
  ];

  return (
    <div className="gl">
      {guests.length > 0 && (
        <dl className="gl-sum">
          <div><dt>Invited</dt><dd>{sum.invited}</dd><small>{sum.invitedPeople} people</small></div>
          <div><dt>Coming</dt><dd>{sum.coming}</dd><small>{sum.comingPeople} people</small></div>
          <div><dt>No reply yet</dt><dd>{sum.sent}</dd><small>{sum.todo} not sent</small></div>
        </dl>
      )}

      {guests.length > 0 && (sum.comingPeople > 0 || !mealAsked) && (
        <section className="t gl-food" aria-label="Food for the caterer">
          <b>Food for the caterer</b>
          {sum.comingPeople > 0 && (
            <p>
              <span><i data-veg="" />{food.veg} vegetarian</span>
              <span><i />{food.nonveg} non-vegetarian</span>
              {food.unsaid > 0 && <span className="muted">{food.unsaid} not said yet</span>}
            </p>
          )}
          {!mealAsked && (
            <p className="muted">
              Your invitation does not ask guests what they eat.
              {mealHref && <> <Link href={mealHref}>Turn it on</Link> in its Settings tab, under “Ask for meal preference”.</>}
            </p>
          )}
        </section>
      )}

      {likely.length > 0 && (
        <section className="t gl-ask">
          <h2>Is this the same person?</h2>
          <ul>
            {likely.slice(0, 5).map((u) => <Ask key={u.reply.id} {...u} guests={guests} busy={locked} call={call} />)}
          </ul>
          {likely.length > 5 && <p className="muted">And {likely.length - 5} more after these.</p>}
        </section>
      )}

      {strangers.length > 0 && (
        <section className="t gl-new">
          <p>
            <b>
              {strangers.length} {strangers.length === 1 ? "reply is" : "replies are"} from people not on your list
            </b>
            <span>{strangers.slice(0, 4).map((u) => u.reply.guestName).join(", ")}{strangers.length > 4 ? ` and ${strangers.length - 4} more` : ""}</span>
          </p>
          <Button
            type="button"
            size="sm"
            disabled={locked}
            onClick={async () => {
              const r = await call("/replies", "POST", { rsvpIds: strangers.slice(0, MAX_GUESTS_PER_ADD).map((u) => u.reply.id) });
              if (r) setDone(`${r.added} added to your list, with their replies.`);
            }}
          >
            Add all to my list
          </Button>
          {guests.length > 0 && (
            <details>
              <summary>Go through them one by one</summary>
              <ul>
                {strangers.slice(0, PAGE).map((u) => <Ask key={u.reply.id} {...u} guests={guests} busy={locked} call={call} />)}
              </ul>
            </details>
          )}
        </section>
      )}

      <div className="gl-bar">
        <Button type="button" variant={adding === "one" ? "line" : "gold"} onClick={() => setAdding(adding === "one" ? null : "one")}>
          Add a guest
        </Button>
        <Button type="button" variant="line" onClick={() => setAdding(adding === "list" ? null : "list")}>
          Paste a list
        </Button>
      </div>

      {adding === "one" && (
        <section className="t">
          <GuestForm
            key={guests.length}
            start={EMPTY}
            sides={sides}
            busy={locked}
            save="Add guest"
            onSave={async (g) => void (await add([g]))}
            onCancel={() => setAdding(null)}
          />
        </section>
      )}
      {adding === "list" && (
        <PasteList sides={sides} busy={locked} onAdd={async (l) => { if (await add(l)) setAdding(null); }} />
      )}

      <div aria-live="polite">
        {error && <p className="notice notice-bad">{error}</p>}
        {done && <p className="notice notice-good">{done}</p>}
      </div>

      {guests.length > 0 && (
        <>
          {invite ? (
            <details className="t gl-msg">
              <summary>WhatsApp message{invitations.length > 1 ? `: ${invite.label}` : ""}</summary>
              <div className="gl-form">
                {invitations.length > 1 && (
                  <Field label="Which invitation" htmlFor="gl-inv">
                    <select id="gl-inv" value={invite.id} onChange={(e) => { setInviteId(e.target.value); setWords(null); }}>
                      {invitations.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
                    </select>
                  </Field>
                )}
                <Textarea
                  id="gl-words"
                  label="What it says"
                  rows={6}
                  maxLength={800}
                  value={text}
                  onChange={(e) => setWords(e.target.value)}
                  hint="{name} becomes each guest’s name. Your invitation link is added at the end."
                />
              </div>
            </details>
          ) : (
            <p className="notice notice-warn">Publish your invitation to send it from here.</p>
          )}

          <div className="chiprow gl-filter" role="group" aria-label="Show guests">
            {chips.map((c) => (
              <button key={c.key} type="button" className="chip" aria-pressed={filter === c.key} onClick={() => { setFilter(c.key); setShown(PAGE); }}>
                {c.label} <span className="rsvp-n">{c.n}</span>
              </button>
            ))}
          </div>
          {guests.length > 8 && (
            <div className="gl-find">
              <Input id="gl-q" type="search" aria-label="Search guests" placeholder="Search a name, phone or note" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} />
              {sides && (
                <Field>
                  <select aria-label="Side" value={side} onChange={(e) => setSide(e.target.value as "" | Side)}>
                    <option value="">Both sides</option>
                    <option value="one">{sides[0]}’s side</option>
                    <option value="two">{sides[1]}’s side</option>
                  </select>
                </Field>
              )}
            </div>
          )}

          {list.length === 0 && <p className="dim">Nobody here.</p>}
          <ul className="gl-list">
            {list.slice(0, shown).map((g) => (
              <li key={g.id} className="t">
                {editing === g.id ? (
                  <GuestForm
                    start={g}
                    sides={sides}
                    busy={locked}
                    save="Save"
                    onSave={async (v) => { if (await call(`/guests/${g.id}`, "PATCH", v)) setEditing(null); }}
                    onCancel={() => setEditing(null)}
                    onDelete={async () => { if (await call(`/guests/${g.id}`, "DELETE")) setEditing(null); }}
                    sent={Boolean(g.sentAt)}
                    onSent={(sent) => void call(`/guests/${g.id}`, "PATCH", { sent })}
                  />
                ) : (
                  <>
                    <button type="button" className="gl-who" onClick={() => setEditing(g.id)} aria-label={`Edit ${g.name}`}>
                      <b>{g.name}</b>
                      <span>
                        {[sides && g.side ? `${sides[g.side === "one" ? 0 : 1]}’s side` : null, `${g.party} invited`, g.phone?.replace(/[ -]/g, "\u2011"), g.meal === "veg" ? "Vegetarian" : null, g.note].filter(Boolean).join(" · ")}
                      </span>
                      {g.status === "coming" && g.people > g.party && (
                        <span className="gl-more">Bringing {g.people - g.party} more than invited</span>
                      )}
                    </button>
                    <div className="gl-do">
                      <span className={`rsvp-pill ${g.status === "coming" ? "yes" : g.status === "declined" ? "no" : "wait"}`}>
                        {g.status === "coming" ? `✓ Coming · ${g.people}` : g.status === "declined" ? "✗ Not coming" : g.status === "sent" ? "No reply yet" : "Not sent"}
                      </span>
                      {invite && (g.status === "todo" || g.status === "sent") && (
                        <a
                          className={`btn btn-sm ${g.status === "todo" ? "btn-gold" : "btn-line"}`}
                          href="https://wa.me/"
                          target="_blank"
                          rel="noopener noreferrer"
                          // Built on the tap: the link needs this browser's own address.
                          onClick={(e) => {
                            e.currentTarget.href = whatsapp(g);
                            if (!g.sentAt) void call(`/guests/${g.id}`, "PATCH", { sent: true });
                          }}
                        >
                          {g.status === "todo" ? "Send" : "Remind"}
                          <span className="sr-only"> {g.name} on WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
          {list.length > shown && (
            <Button type="button" variant="line" onClick={() => setShown(shown + PAGE)}>
              Show {Math.min(PAGE, list.length - shown)} more
            </Button>
          )}

          <div className="gl-foot">
            <a className="btn btn-line btn-sm" href={`${base}/guests/export`}>Download for Excel</a>
            {!host ? null : clearing ? (
              <span className="gl-sure">
                Delete all {guests.length}? This can’t be undone.
                <Button type="button" size="sm" variant="danger" disabled={locked} onClick={async () => { await call("/guests", "DELETE"); setClearing(false); }}>
                  Yes, delete
                </Button>
                <Button type="button" size="sm" variant="line" onClick={() => setClearing(false)}>Keep</Button>
              </span>
            ) : (
              <Button type="button" size="sm" variant="quiet" onClick={() => setClearing(true)}>Delete the whole list</Button>
            )}
          </div>
        </>
      )}
      <p className="dim gl-private">Only you, and anyone you share the planner with, can see this list. It is never shown on your invitation.</p>
    </div>
  );
}

/** One reply, and the ways to say who it is from. */
function Ask({
  reply,
  maybe,
  guests,
  busy,
  call,
}: {
  reply: ReplyRow;
  maybe: string[];
  guests: GuestRow[];
  busy: boolean;
  call: (path: string, method: string, body?: unknown) => Promise<unknown>;
}) {
  const say = (body: unknown) => void call(`/replies/${reply.id}`, "PATCH", body);
  return (
    <li>
      <p>
        <b>{reply.guestName}</b>{" "}
        {reply.attending ? `is coming, ${reply.guestCount} ${reply.guestCount === 1 ? "person" : "people"}` : "can’t make it"}
      </p>
      <div className="chiprow">
        {maybe.map((id) => {
          const g = guests.find((x) => x.id === id);
          return (
            <button key={id} type="button" className="chip gl-yes" disabled={busy} onClick={() => say({ guestId: id })}>
              Yes, this is {g?.name}{g?.note ? ` (${g.note})` : ""}
            </button>
          );
        })}
        <button type="button" className="chip" disabled={busy} onClick={() => say({ add: true })}>Add as a new guest</button>
        <label className="gl-pick">
          <span className="sr-only">Someone else on the list</span>
          <select value="" disabled={busy} onChange={(e) => e.target.value && say({ guestId: e.target.value })}>
            <option value="">Someone else…</option>
            {[...guests].sort((a, b) => a.name.localeCompare(b.name)).map((g) => (
              <option key={g.id} value={g.id}>{g.name}{g.phone ? ` · ${g.phone}` : ""}</option>
            ))}
          </select>
        </label>
        <button type="button" className="chip" disabled={busy} onClick={() => say({ guestId: null })}>Ignore</button>
      </div>
    </li>
  );
}

function GuestForm({
  start,
  sides,
  busy,
  save,
  onSave,
  onCancel,
  onDelete,
  sent,
  onSent,
}: {
  start: NewGuest;
  sides: [string, string] | null;
  busy: boolean;
  save: string;
  onSave: (g: NewGuest) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => void;
  sent?: boolean;
  onSent?: (sent: boolean) => void;
}) {
  const [name, setName] = useState(start.name);
  const [phone, setPhone] = useState(start.phone ?? "");
  const [side, setSide] = useState(start.side ?? "");
  const [party, setParty] = useState(String(start.party));
  const [note, setNote] = useState(start.note ?? "");
  const [meal, setMeal] = useState(start.meal ?? "");
  const [sure, setSure] = useState(false);
  const badPhone = phone.trim() !== "" && !guestWhatsapp(phone);
  return (
    <form
      className="gl-form"
      onSubmit={(e) => {
        e.preventDefault();
        void onSave({
          name: name.trim(),
          phone: phone.trim() || null,
          side: (side || null) as Side | null,
          party: Math.min(MAX_PARTY, Math.max(1, Math.round(Number(party)) || 1)),
          note: note.trim() || null,
          meal: (meal || null) as Meal | null,
        });
      }}
    >
      <Input id="g-name" label="Name" required maxLength={120} autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ravi Uncle & family" />
      <div className="form-grid two">
        <Input id="g-phone" label="WhatsApp number" type="tel" maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="012-345 6789" error={badPhone ? "This number looks incomplete." : undefined} />
        <Input id="g-party" label="People invited" type="number" min={1} max={MAX_PARTY} value={party} onChange={(e) => setParty(e.target.value)} />
      </div>
      {sides && (
        <Field label="Side" htmlFor="g-side">
          <select id="g-side" value={side} onChange={(e) => setSide(e.target.value as Side | "")}>
            <option value="">Not said</option>
            <option value="one">{sides[0]}’s side</option>
            <option value="two">{sides[1]}’s side</option>
          </select>
        </Field>
      )}
      <Field label="Food" htmlFor="g-meal">
        <select id="g-meal" value={meal} onChange={(e) => setMeal(e.target.value as Meal | "")}>
          <option value="">Not said</option>
          <option value="veg">Vegetarian</option>
          <option value="nonveg">Non-vegetarian</option>
        </select>
      </Field>
      <Input id="g-note" label="Note" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Klang, Appa’s old friend" />
      {onSent && (
        <label className="gl-tick">
          <input type="checkbox" checked={Boolean(sent)} disabled={busy} onChange={(e) => onSent(e.target.checked)} />
          Invitation sent
        </label>
      )}
      <div className="gl-bar">
        <Button type="submit" size="sm" disabled={busy || !name.trim()}>{save}</Button>
        <Button type="button" size="sm" variant="line" onClick={onCancel}>Cancel</Button>
        {onDelete && (
          <Button type="button" size="sm" variant="danger" disabled={busy} onClick={() => (sure ? onDelete() : setSure(true))}>
            {sure ? "Tap again to delete" : "Delete"}
          </Button>
        )}
      </div>
    </form>
  );
}

function PasteList({ sides, busy, onAdd }: { sides: [string, string] | null; busy: boolean; onAdd: (g: NewGuest[]) => Promise<void> }) {
  const [text, setText] = useState("");
  const found = useMemo(() => parseGuestList(text, sides), [text, sides]);
  const tooMany = found.length > MAX_GUESTS_PER_ADD;
  return (
    <section className="t">
      <div className="gl-form">
        <Textarea
          id="gl-paste"
          label="Paste your guest list"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Ravi Uncle, 012-345 6789, 4\nMeena Aunty, 2\nSuresh"}
          hint="One guest or family on each line, like “Mr & Mrs Raj 012-345 6789 2 pax”. Copying the rows from Excel or Google Sheets works too: name, phone, how many people, bride or groom."
        />
        {found.length > 0 && (
          <div className="gl-preview">
            <p>We read {found.length} {found.length === 1 ? "guest" : "guests"}. Check the first few:</p>
            <ul>
              {found.slice(0, 5).map((g, i) => (
                <li key={i}>
                  <b>{g.name}</b> {[g.phone ?? "no phone", `${g.party} invited`, sides && g.side ? `${sides[g.side === "one" ? 0 : 1]}’s side` : null, g.meal === "veg" ? "vegetarian" : null, g.note].filter(Boolean).join(" · ")}
                </li>
              ))}
            </ul>
          </div>
        )}
        {tooMany && <p className="notice notice-warn">Please paste up to {MAX_GUESTS_PER_ADD} at a time.</p>}
        <div>
          <Button type="button" disabled={busy || !found.length || tooMany} onClick={() => void onAdd(found)}>
            {found.length ? `Add ${found.length} ${found.length === 1 ? "guest" : "guests"}` : "Add guests"}
          </Button>
        </div>
      </div>
    </section>
  );
}
