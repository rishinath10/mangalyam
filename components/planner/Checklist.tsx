"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { formatShortDate } from "@/lib/format";
import { checklistSummary, STAGES, type Task } from "@/lib/planner/checklist";
import { withFigures } from "@/lib/typography";

const NEXT = 5;
const upNext = (tasks: Task[]) => checklistSummary(tasks).next.slice(0, NEXT).map((t) => t.id);

/** The date an item is best done by, as people write it. */
const when = (t: Task) => formatShortDate(t.due);

export function Checklist({ eventId, tasks: saved, wedding }: { eventId: string; tasks: Task[]; wedding: string | null }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  // Both decided once, not on every tick: a ticked item stays under the finger
  // that ticked it, and a section never folds away while someone is in it.
  const [nextIds, setNextIds] = useState(() => upNext(saved));
  const [firstOpen] = useState(() => checklistSummary(saved).next[0]?.stage);

  // A tick shows at once; the saved answer replaces it when it arrives.
  const tasks = saved.map((t) => (t.id in ticks ? { ...t, done: ticks[t.id] } : t));
  const sum = checklistSummary(tasks);
  const hidden = tasks.filter((t) => t.hidden);
  const next = nextIds.map((id) => tasks.find((t) => t.id === id)).filter((t): t is Task => Boolean(t && !t.hidden));
  const more = next.every((t) => t.done) && sum.next.length > 0;

  async function call(path: string, method: string, body?: unknown): Promise<boolean> {
    setError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/tasks${path}`, {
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

  async function tick(t: Task) {
    setTicks((m) => ({ ...m, [t.id]: !t.done }));
    if (!(await call(`/${t.id}`, "PATCH", { done: !t.done }))) setTicks((m) => ({ ...m, [t.id]: t.done }));
  }

  /** Saves and closes the form that asked, or leaves it open with the reason. */
  async function save(path: string, method: string, body?: unknown) {
    setBusy(true);
    const ok = await call(path, method, body);
    setBusy(false);
    if (ok) {
      setEditing(null);
      setAdding(false);
    }
  }

  const row = (t: Task, place: string) => {
    const at = `${place}:${t.id}`;
    return (
      <li key={t.id} className="ck-row" data-done={t.done ? "" : undefined}>
        <label className="ck-box">
          <input type="checkbox" checked={t.done} onChange={() => tick(t)} />
          <span className="sr-only">{t.title}</span>
        </label>
        {editing === at ? (
          <TaskForm
            task={t}
            busy={busy}
            onCancel={() => setEditing(null)}
            onSave={(v) => save(`/${t.id}`, "PATCH", v)}
            onRemove={() => (t.own ? save(`/${t.id}`, "DELETE") : save(`/${t.id}`, "PATCH", { hidden: true }))}
          />
        ) : (
          <button type="button" className="ck-what" onClick={() => setEditing(at)} aria-label={`Edit: ${t.title}`}>
            <b>
              {t.title}
              {t.optional && <i>if your family does this</i>}
            </b>
            {t.hint && <span>{t.hint}</span>}
            {t.note && <span className="ck-note">{t.note}</span>}
            {(t.due || t.who) && (
              <span className="ck-meta">
                {t.due && !t.done && (
                  <span>{!t.past ? `By ${when(t)}` : t.dueSet ? `Was due ${when(t)}` : "Usually done by now"}</span>
                )}
                {t.who && <span className="ck-who">{t.who}</span>}
              </span>
            )}
          </button>
        )}
      </li>
    );
  };

  const groups = [...STAGES.map((s) => ({ id: s.id as string, label: s.label as string })), { id: "own", label: "Added by you" }]
    .map((s) => ({ ...s, list: tasks.filter((t) => t.stage === s.id && !t.hidden) }))
    .filter((s) => s.list.length);

  return (
    <div className="stack" aria-busy={refreshing || undefined}>
      <div className="t ck-top">
        <p className="plan-line">
          <b>
            {withFigures(String(sum.done))} of {withFigures(String(sum.total))}
          </b>{" "}
          done
        </p>
        <span className="plan-bar" aria-hidden="true">
          <i className="yes" style={{ width: `${sum.total ? (100 * sum.done) / sum.total : 0}%` }} />
        </span>
        <p className="muted">
          {wedding ? (
            <>Dates count back from your wedding on {withFigures(formatShortDate(wedding))}. Tap an item to change its date, give it to someone or hide it.</>
          ) : (
            <>Add the wedding date to your invitation and every item gets its own date. Tap an item to give it to someone or hide it.</>
          )}
        </p>
      </div>

      {error && <p className="notice notice-bad" role="alert">{error}</p>}

      {sum.earlier.length > 0 && (
        <section className="t ck-early" aria-labelledby="ck-early">
          <div>
            <h2 id="ck-early" className="ck-h">Already past these?</h2>
            <p className="muted">
              {withFigures(String(sum.earlier.length))} step{sum.earlier.length === 1 ? " is" : "s are"} usually finished by now,
              like &ldquo;{sum.earlier[0].title}&rdquo;. They are in the whole list below if you want to go through them.
            </p>
          </div>
          <Button
            variant="line"
            disabled={busy || refreshing}
            onClick={() => save("", "PATCH", { done: sum.earlier.map((t) => t.id) })}
          >
            Mark {sum.earlier.length === 1 ? "it" : "them all"} done
          </Button>
        </section>
      )}

      {next.length > 0 ? (
        <section className="t" aria-labelledby="ck-next">
          <h2 id="ck-next" className="ck-h">Do these next</h2>
          <ul className="ck-list">{next.map((t) => row(t, "next"))}</ul>
          {more && (
            <Button size="sm" className="ck-more" onClick={() => setNextIds(upNext(tasks))}>
              Show the next ones
            </Button>
          )}
        </section>
      ) : (
        sum.open === 0 && <p className="t">Everything on your list is done. Enjoy the day.</p>
      )}

      <div>
        {adding ? (
          <div className="t">
            <h2 className="ck-h">Add your own item</h2>
            <TaskForm busy={busy} onCancel={() => setAdding(false)} onSave={(v) => save("", "POST", v)} />
          </div>
        ) : (
          <Button variant="line" onClick={() => setAdding(true)}>+ Add your own item</Button>
        )}
      </div>

      <h2 className="ck-h ck-all">The whole list</h2>
      {groups.map((s) => {
        const done = s.list.filter((t) => t.done).length;
        return (
          <details key={s.id} className="t ck-stage" open={s.id === firstOpen || undefined}>
            <summary>
              <b>{s.label}</b>
              <span>{done === s.list.length ? "All done" : `${done} of ${s.list.length}`}</span>
            </summary>
            <ul className="ck-list">{s.list.map((t) => row(t, s.id))}</ul>
          </details>
        );
      })}

      {hidden.length > 0 && (
        <details className="t ck-stage">
          <summary>
            <b>Hidden</b>
            <span>{hidden.length}</span>
          </summary>
          <ul className="ck-list">
            {hidden.map((t) => (
              <li key={t.id} className="ck-row ck-hid">
                <span>{t.title}</span>
                <Button variant="line" size="sm" onClick={() => call(`/${t.id}`, "PATCH", { hidden: false })}>Bring back</Button>
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="dim gl-private">Only you, and anyone you share the planner with, can see this list. It is never shown on your invitation.</p>
    </div>
  );
}

function TaskForm({
  task,
  busy,
  onSave,
  onCancel,
  onRemove,
}: {
  task?: Task;
  busy: boolean;
  onSave: (v: Record<string, string | null>) => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [due, setDue] = useState(task?.due ?? "");
  const [who, setWho] = useState(task?.who ?? "");
  const [note, setNote] = useState(task?.note ?? "");
  const named = !task || task.own;
  const id = task?.id ?? "new";

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave({
      ...(named ? { title } : {}),
      // An untouched date keeps following the wedding day if that moves.
      ...(!task || due !== (task.due ?? "") ? { due: due || null } : {}),
      who: who || null,
      ...(task ? { note: note || null } : {}),
    });
  }

  return (
    <form className="ck-form" onSubmit={submit}>
      {named ? (
        <Input id={`ck-t-${id}`} label="What needs doing" value={title} maxLength={160} required autoFocus onChange={(e) => setTitle(e.target.value)} />
      ) : (
        <b>{task.title}</b>
      )}
      <div className="ck-two">
        <Input id={`ck-d-${id}`} label="Do it by" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        <Input id={`ck-w-${id}`} label="Who" placeholder="Amma, Suresh…" value={who} maxLength={60} onChange={(e) => setWho(e.target.value)} />
      </div>
      {task && <Textarea id={`ck-n-${id}`} label="Note" rows={2} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />}
      <div className="ck-acts">
        <Button type="submit" size="sm" disabled={busy}>{task ? "Save" : "Add"}</Button>
        <Button type="button" variant="line" size="sm" onClick={onCancel}>Cancel</Button>
        {onRemove && (
          <button type="button" className="ck-remove" disabled={busy} onClick={onRemove}>
            {task?.own ? "Delete" : "Hide this"}
          </button>
        )}
      </div>
    </form>
  );
}
