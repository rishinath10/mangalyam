"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { VendorCategory } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { formatShortDate } from "@/lib/format";
import { budgetSummary, itemMoney, parseRinggit, rm, vendorCategoryFor, type BudgetRow, type Payment } from "@/lib/planner/budget";
import { withFigures } from "@/lib/typography";
import { CATEGORY_LABEL, CATEGORY_SLUG, telUrl, whatsappDigits } from "@/lib/vendors";

const BAD_AMOUNT = "Please enter an amount in ringgit, like 1500, or 35 x 300.";
const day = (d: string) => withFigures(formatShortDate(d));

export function Budget({
  eventId,
  total,
  items: saved,
  ready,
  today,
  vendors,
}: {
  eventId: string;
  total: number | null;
  items: BudgetRow[];
  /** Names of the usual costs, offered while the list is empty. */
  ready: string[];
  today: string;
  /** Which kinds of vendor the site lists, so a link is never to an empty page. */
  vendors: VendorCategory[];
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [settingTotal, setSettingTotal] = useState(false);
  const [adding, setAdding] = useState(false);

  // A tick shows at once; the saved answer replaces it when it arrives.
  const items = saved.map((i) => ({
    ...i,
    payments: i.payments.map((p) => (p.id in ticks ? { ...p, paidOn: ticks[p.id] ? (p.paidOn ?? today) : null } : p)),
  }));
  const sum = budgetSummary(total, items, today);
  const whole = Math.max(sum.budget ?? 0, sum.costs, 1);

  async function call(path: string, method: string, body?: unknown): Promise<boolean> {
    setError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/budget${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
        keepalive: true,
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? "That did not save. Please try again.");
        return false;
      }
      startRefresh(() => router.refresh());
      return true;
    } catch {
      setError("Could not reach Mangalyam. Check your connection and try again.");
      return false;
    }
  }

  async function save(path: string, method: string, body?: unknown) {
    setBusy(true);
    const ok = await call(path, method, body);
    setBusy(false);
    return ok;
  }

  async function tick(itemId: string, p: Payment) {
    const paid = !p.paidOn;
    setTicks((m) => ({ ...m, [p.id]: paid }));
    if (!(await call(`/${itemId}/payments/${p.id}`, "PATCH", { paid }))) setTicks((m) => ({ ...m, [p.id]: !paid }));
  }

  if (!items.length && total === null) {
    return (
      <div className="stack">
        {error && <p className="notice notice-bad" role="alert">{error}</p>}
        <section className="t bg-start">
          <h2 className="ck-h">What do you plan to spend in all?</h2>
          <p className="muted">A rough figure is fine. You can change it any time, and it stays private.</p>
          <TotalForm busy={busy || refreshing} onSave={(totalSen) => save("", "PATCH", { totalSen })} />
          <button
            type="button"
            className="ck-remove bg-skip"
            disabled={busy}
            onClick={() => save("", "POST", { items: ready.map((title) => ({ title, costSen: null })) })}
          >
            Skip this, show me the usual costs
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="stack" aria-busy={refreshing || undefined}>
      <section className="t bg-top" aria-label="Your budget">
        <dl className="bg-sum">
          <div><dt>Paid</dt><dd>{withFigures(rm(sum.paid))}</dd></div>
          <div><dt>Still to pay</dt><dd>{withFigures(rm(sum.owing))}</dd></div>
          {sum.left !== null && (
            <div data-over={sum.left < 0 ? "" : undefined}>
              <dt>{sum.left < 0 ? "Over budget" : "Left"}</dt>
              <dd>{withFigures(rm(Math.abs(sum.left)))}</dd>
            </div>
          )}
        </dl>
        <span className="plan-bar bg-bar" aria-hidden="true">
          <i className="yes" style={{ width: `${(100 * sum.paid) / whole}%` }} />
          <i className="owe" style={{ width: `${(100 * sum.owing) / whole}%` }} />
        </span>
        {settingTotal ? (
          <TotalForm
            busy={busy || refreshing}
            start={total}
            onCancel={() => setSettingTotal(false)}
            onSave={async (totalSen) => {
              if (await save("", "PATCH", { totalSen })) setSettingTotal(false);
            }}
          />
        ) : (
          <p className="muted bg-line">
            {total === null ? (
              <>Your costs come to {withFigures(rm(sum.costs))}.</>
            ) : (
              <>Your costs come to {withFigures(rm(sum.costs))} of a {withFigures(rm(total))} budget.</>
            )}{" "}
            <button type="button" className="bg-change" onClick={() => setSettingTotal(true)}>
              {total === null ? "Set a budget" : "Change"}
            </button>
          </p>
        )}
      </section>

      {error && <p className="notice notice-bad" role="alert">{error}</p>}

      {sum.next.length > 0 && (
        <section className="t" aria-labelledby="bg-next">
          <h2 id="bg-next" className="ck-h">Pay these next</h2>
          <ul className="ck-list">
            {sum.next.slice(0, 5).map((p) => (
              <li key={p.id} className="ck-row">
                <label className="ck-box">
                  <input type="checkbox" checked={false} onChange={() => tick(p.itemId, p)} />
                  <span className="sr-only">Mark as paid: {p.title}, {rm(p.amountSen)}</span>
                </label>
                <button type="button" className="ck-what bg-pay" onClick={() => setOpen(p.itemId)}>
                  <b>{p.title}</b>
                  <b className="bg-amt">{withFigures(rm(p.amountSen))}</b>
                  <span data-late={p.late ? "" : undefined}>
                    {p.due ? <>{p.late ? "Was due" : "By"} {day(p.due)}</> : "No date yet"}
                    {p.vendor && <> · {p.vendor}</>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="dim bg-tip">Tick one when it is paid.</p>
        </section>
      )}

      <section className="t" aria-labelledby="bg-all">
        <h2 id="bg-all" className="ck-h">Your costs</h2>
        {items.length === 0 ? (
          <div className="bg-empty">
            <p className="muted">
              Start with the usual ones, like {ready.slice(0, 3).join(", ").toLowerCase()}. Then fill in the prices as you get them, and delete what you do not need.
            </p>
            <Button disabled={busy || refreshing} onClick={() => save("", "POST", { items: ready.map((title) => ({ title, costSen: null })) })}>
              Add the usual {ready.length} costs
            </Button>
          </div>
        ) : (
          <ul className="bg-list">
            {items.map((i) => (
              <li key={i.id}>
                {open === i.id ? (
                  <ItemForm
                    item={i}
                    busy={busy || refreshing}
                    vendors={vendors}
                    onClose={() => setOpen(null)}
                    onSave={(body) => save(`/${i.id}`, "PATCH", body)}
                    onDelete={async () => {
                      if (await save(`/${i.id}`, "DELETE")) setOpen(null);
                    }}
                    onPay={(body) => save(`/${i.id}/payments`, "POST", body)}
                    onTick={(p) => tick(i.id, p)}
                    onUnpay={(p) => save(`/${i.id}/payments/${p.id}`, "DELETE")}
                  />
                ) : (
                  <ItemRow item={i} onOpen={() => setOpen(i.id)} />
                )}
              </li>
            ))}
          </ul>
        )}
        {adding ? (
          <AddForm
            busy={busy || refreshing}
            onCancel={() => setAdding(false)}
            onAdd={async (title, costSen) => {
              const ok = await save("", "POST", { items: [{ title, costSen }] });
              if (ok) setAdding(false);
            }}
          />
        ) : (
          <Button variant="line" className="bg-add" onClick={() => setAdding(true)}>+ Add a cost</Button>
        )}
      </section>

      <div className="gl-foot">
        <p className="dim gl-private">Only you, and anyone you share the budget with, can see this. It is never shown on your invitation.</p>
        {items.length > 0 && (
          <a className="btn btn-line btn-sm" href={`/api/events/${eventId}/budget/export`}>Download for Excel</a>
        )}
      </div>
    </div>
  );
}

function ItemRow({ item, onOpen }: { item: BudgetRow; onOpen: () => void }) {
  const m = itemMoney(item);
  return (
    <button type="button" className="bg-row" onClick={onOpen} aria-label={`Open: ${item.title}`}>
      <b>{item.title}</b>
      <b className="bg-amt" data-blank={m.priced ? undefined : ""}>{m.priced ? withFigures(rm(m.total)) : "Add a price"}</b>
      <span>
        {[
          item.vendor,
          m.priced ? (m.owing === 0 && m.total > 0 ? "Paid in full" : m.paid > 0 ? `${rm(m.paid)} paid` : "Nothing paid yet") : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
      {m.total > 0 && (
        <span className="plan-bar" aria-hidden="true">
          <i className="yes" style={{ width: `${(100 * m.paid) / m.total}%` }} />
        </span>
      )}
    </button>
  );
}

function TotalForm({
  busy,
  start = null,
  onSave,
  onCancel,
}: {
  busy: boolean;
  start?: number | null;
  onSave: (sen: number | null) => void;
  onCancel?: () => void;
}) {
  const [text, setText] = useState(start === null ? "" : String(start / 100));
  const [error, setError] = useState<string>();
  function submit(e: FormEvent) {
    e.preventDefault();
    const sen = parseRinggit(text);
    // Clearing the box is only an answer once there is a budget to clear.
    if (sen === undefined || sen === 0 || (sen === null && start === null)) return setError(BAD_AMOUNT);
    onSave(sen);
  }
  return (
    <form className="ck-form" onSubmit={submit}>
      <Input id="bg-total" label="Total budget (RM)" inputMode="decimal" placeholder="40000" value={text} error={error} autoFocus={Boolean(onCancel)}
        onChange={(e) => { setText(e.target.value); setError(undefined); }} />
      <div className="ck-acts">
        <Button type="submit" disabled={busy}>Save</Button>
        {onCancel && <Button type="button" variant="line" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

function AddForm({ busy, onAdd, onCancel }: { busy: boolean; onAdd: (title: string, costSen: number | null) => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("");
  const [error, setError] = useState<string>();
  function submit(e: FormEvent) {
    e.preventDefault();
    const sen = parseRinggit(cost);
    if (sen === undefined) return setError(BAD_AMOUNT);
    onAdd(title, sen);
  }
  return (
    <form className="ck-form bg-add" onSubmit={submit}>
      <div className="ck-two">
        <Input id="bg-new" label="What is it for" maxLength={80} required autoFocus value={title} onChange={(e) => setTitle(e.target.value)} />
        <Input id="bg-new-cost" label="Price (RM)" inputMode="decimal" placeholder="If you know it" value={cost} error={error}
          onChange={(e) => { setCost(e.target.value); setError(undefined); }} />
      </div>
      <div className="ck-acts">
        <Button type="submit" size="sm" disabled={busy}>Add</Button>
        <Button type="button" variant="line" size="sm" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

function ItemForm({
  item,
  busy,
  vendors,
  onClose,
  onSave,
  onDelete,
  onPay,
  onTick,
  onUnpay,
}: {
  item: BudgetRow;
  busy: boolean;
  vendors: VendorCategory[];
  onClose: () => void;
  onSave: (body: Record<string, string | number | null>) => Promise<boolean>;
  onDelete: () => void;
  onPay: (body: { amountSen: number; date: string | null; paid: boolean }) => Promise<boolean>;
  onTick: (p: Payment) => void;
  onUnpay: (p: Payment) => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [cost, setCost] = useState(item.costSen === null ? "" : String(item.costSen / 100));
  const [vendor, setVendor] = useState(item.vendor ?? "");
  const [phone, setPhone] = useState(item.phone ?? "");
  const [note, setNote] = useState(item.note ?? "");
  const [costError, setCostError] = useState<string>();
  const [paying, setPaying] = useState(false);
  const [sure, setSure] = useState(false);
  const m = itemMoney(item);
  const kind = vendorCategoryFor(item.title);
  const id = item.id;
  const call = item.phone ? telUrl(item.phone) : null;
  const wa = item.phone ? whatsappDigits(item.phone) : null;

  const now = { title: title.trim() || item.title, costSen: parseRinggit(cost), vendor: vendor.trim() || null, phone: phone.trim() || null, note: note.trim() || null };
  const changed = (Object.keys(now) as (keyof typeof now)[]).some((k) => now[k] !== item[k]);

  /** Saves what has been typed, if anything has. False when it could not be. */
  async function keep() {
    if (now.costSen === undefined) {
      setCostError(BAD_AMOUNT);
      return false;
    }
    return !changed || onSave({ ...now, costSen: now.costSen });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (await keep()) onClose();
  }

  return (
    <div className="bg-open">
      <form className="ck-form" onSubmit={submit}>
        <div className="ck-two">
          <Input id={`bg-t-${id}`} label="What is it for" value={title} maxLength={80} required onChange={(e) => setTitle(e.target.value)} />
          <Input id={`bg-c-${id}`} label="Price agreed (RM)" inputMode="decimal" value={cost} error={costError}
            onChange={(e) => { setCost(e.target.value); setCostError(undefined); }} />
        </div>
        <div className="ck-two">
          <Input id={`bg-v-${id}`} label="Vendor" value={vendor} maxLength={80} onChange={(e) => setVendor(e.target.value)} />
          <Input id={`bg-p-${id}`} label="Their phone" type="tel" value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} />
        </div>
        {(call || (!item.vendor && kind && vendors.includes(kind))) && (
          <p className="bg-links">
            {call && <a href={call}>Call</a>}
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            {!item.vendor && kind && vendors.includes(kind) && (
              <Link href={`/vendors?c=${CATEGORY_SLUG[kind]}`}>See {CATEGORY_LABEL[kind].toLowerCase()} on Mangalyam</Link>
            )}
          </p>
        )}
        <Textarea id={`bg-n-${id}`} label="Note" rows={2} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
        <div className="ck-acts">
          <Button type="submit" size="sm" disabled={busy}>Save</Button>
          <Button type="button" variant="line" size="sm" onClick={onClose}>{changed ? "Cancel" : "Close"}</Button>
          {sure ? (
            <button type="button" className="ck-remove" disabled={busy} onClick={onDelete}>
              Yes, delete{item.payments.length ? " it and its payments" : ""}
            </button>
          ) : (
            <button type="button" className="ck-remove" onClick={() => setSure(true)}>Delete</button>
          )}
        </div>
      </form>

      <div className="bg-pays">
        <h3>Payments</h3>
        {item.payments.length > 0 && (
          <ul className="ck-list">
            {item.payments.map((p) => (
              <li key={p.id} className="ck-row" data-paid={p.paidOn ? "" : undefined}>
                <label className="ck-box">
                  <input type="checkbox" checked={Boolean(p.paidOn)} onChange={() => onTick(p)} />
                  <span className="sr-only">{rm(p.amountSen)} paid</span>
                </label>
                <p className="bg-p">
                  <b>{withFigures(rm(p.amountSen))}</b>
                  <span>{p.paidOn ? <>Paid {day(p.paidOn)}</> : p.due ? <>To pay by {day(p.due)}</> : "To pay, no date yet"}</span>
                </p>
                <button type="button" className="ck-remove" disabled={busy} onClick={() => onUnpay(p)} aria-label={`Delete payment of ${rm(p.amountSen)}`}>Delete</button>
              </li>
            ))}
          </ul>
        )}
        {m.unplanned > 0 && item.payments.length > 0 && (
          <p className="muted bg-tip">{withFigures(rm(m.unplanned))} more to pay, with no date written down yet.</p>
        )}
        {paying ? (
          <PayForm
            id={id}
            busy={busy}
            left={Math.max(0, (now.costSen ?? 0) - m.paid - (m.total - m.paid - m.unplanned))}
            onCancel={() => setPaying(false)}
            onPay={async (b) => {
              // A price typed above and not yet saved would leave the sums wrong.
              if ((await keep()) && (await onPay(b))) setPaying(false);
            }}
          />
        ) : (
          <Button type="button" variant="line" size="sm" onClick={() => setPaying(true)}>+ Add a deposit or payment</Button>
        )}
      </div>
    </div>
  );
}

function PayForm({
  id,
  busy,
  left,
  onPay,
  onCancel,
}: {
  id: string;
  busy: boolean;
  /** What is still unaccounted for, offered as the amount. */
  left: number;
  onPay: (body: { amountSen: number; date: string | null; paid: boolean }) => void;
  onCancel: () => void;
}) {
  const [paid, setPaid] = useState(true);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string>();
  function submit(e: FormEvent) {
    e.preventDefault();
    const sen = parseRinggit(amount);
    if (!sen) return setError(BAD_AMOUNT);
    onPay({ amountSen: sen, date: date || null, paid });
  }
  return (
    <form className="ck-form" onSubmit={submit}>
      <div className="chiprow" role="group" aria-label="Is it paid">
        <button type="button" className="chip" aria-pressed={paid} onClick={() => setPaid(true)}>Already paid</button>
        <button type="button" className="chip" aria-pressed={!paid} onClick={() => setPaid(false)}>To pay later</button>
      </div>
      <div className="ck-two">
        <Input id={`bg-a-${id}`} label="Amount (RM)" inputMode="decimal" value={amount} error={error} autoFocus
          onChange={(e) => { setAmount(e.target.value); setError(undefined); }} />
        <Input id={`bg-d-${id}`} label={paid ? "Paid on" : "Pay by"} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      {left > 0 && !amount && (
        <button type="button" className="bg-change" onClick={() => setAmount(String(left / 100))}>Use the balance, {withFigures(rm(left))}</button>
      )}
      <div className="ck-acts">
        <Button type="submit" size="sm" disabled={busy}>Add</Button>
        <Button type="button" variant="line" size="sm" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
