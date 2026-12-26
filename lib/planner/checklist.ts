/**
 * The wedding checklist's rules. The standard list is written here, not saved
 * per family: a family's row exists only for what they changed (a tick, a
 * date, a name, a hidden item) or added. So a correction to the wording below
 * reaches everyone, and nobody's ticks are touched.
 *
 * A `key` is permanent: it is what a saved tick points at. Reword a title
 * freely, but never reuse or rename a key.
 */

export const MAX_OWN_TASKS = 200;

export interface StandardTask {
  key: string;
  title: string;
  hint?: string;
  /** Days before the wedding it is best done by; negative is after it. */
  before: number;
  /** Not every family does this one. */
  optional?: true;
}

export const STAGES = [
  { id: "early", label: "6 to 12 months before", from: 181 },
  { id: "book", label: "3 to 6 months before", from: 91 },
  { id: "invite", label: "1 to 3 months before", from: 29 },
  { id: "confirm", label: "2 to 4 weeks before", from: 8 },
  { id: "week", label: "The week before", from: 1 },
  { id: "day", label: "The wedding day", from: 0 },
  { id: "after", label: "After the wedding", from: -Infinity },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export const STANDARD: StandardTask[] = [
  { key: "families-meet", title: "Both families meet and agree on the match", before: 330 },
  { key: "porutham", title: "Horoscope matching (jathagam porutham)", before: 320, optional: true },
  { key: "fix-date", title: "Fix the muhurtham date and time", hint: "With your priest or astrologer. Many families avoid Aadi and Margazhi.", before: 300 },
  { key: "agree-budget", title: "Agree the budget, and who pays for what", before: 290 },
  { key: "book-hall", title: "Book the hall or temple", before: 270 },
  { key: "book-priest", title: "Book the priest", before: 260 },
  { key: "start-guests", title: "Start the guest list for both sides", hint: "Keep it under Guests.", before: 250 },
  { key: "book-photo", title: "Book the photographer and videographer", before: 230 },
  { key: "book-caterer", title: "Book the caterer", before: 200 },

  { key: "engagement", title: "Engagement (nichayathartham) and exchange of trays", before: 170 },
  { key: "book-nadaswaram", title: "Book the nadaswaram and melam", before: 160 },
  { key: "book-decor", title: "Book the decorator", hint: "Mandapam (manavarai), stage and entrance.", before: 150 },
  { key: "book-makeup", title: "Book the bridal make-up, hair and mehendi artist", before: 140 },
  { key: "buy-koorai", title: "Buy the koorai pudavai and the other sarees", before: 120 },
  { key: "buy-groom", title: "Buy the groom’s veshti, jippa and reception outfit", before: 115 },
  { key: "order-thali", title: "Order the thali to the family’s own design", before: 105 },
  { key: "buy-jewellery", title: "Buy the other jewellery, rings and metti", before: 100 },
  { key: "register-jpn", title: "Remember to register the marriage with JPN", hint: "A reminder only. Ask JPN early about the steps and how long they take.", before: 95 },

  { key: "ponnurukku", title: "Melt the gold for the thali on a good day (ponnurukku)", before: 80, optional: true },
  { key: "invitation", title: "Make the invitation on Mangalyam", before: 75 },
  { key: "first-invite", title: "Offer the first invitation to the kula deivam or family temple", before: 65 },
  { key: "invite-elders", title: "Invite close elders in person, with vetrilai paaku", before: 60 },
  { key: "send-invites", title: "Send the WhatsApp invitation to everyone else", before: 50 },
  { key: "pooja-list", title: "Get the priest’s list of pooja items", before: 45 },
  { key: "thozhi-thozhan", title: "Choose the thozhi and thozhan", before: 44 },
  { key: "order-garlands", title: "Order the garlands (maalai) and jasmine", before: 40 },
  { key: "door-gifts", title: "Order door gifts or thamboolam bags", before: 38 },
  { key: "outstation", title: "Arrange transport and rooms for outstation guests", before: 35 },
  { key: "fittings", title: "Saree blouse and outfit fittings", before: 30 },

  { key: "chase-replies", title: "Follow up with guests who have not replied", hint: "Guests shows you who they are.", before: 21 },
  { key: "head-count", title: "Give the caterer the final head count", hint: "Vegetarian and non-vegetarian.", before: 14 },
  { key: "taste-menu", title: "Taste and confirm the banana leaf menu", before: 20 },
  { key: "confirm-vendors", title: "Confirm times with every vendor", before: 12 },
  { key: "buy-pooja", title: "Buy the pooja items", before: 11 },
  { key: "seer-trays", title: "Pack the seer varisai trays", before: 10 },
  { key: "moi-person", title: "Decide who looks after the moi table", before: 10 },
  { key: "day-schedule", title: "Write the schedule for the day and share it with both families", before: 8 },

  { key: "pandakkaal", title: "Plant the pandakkaal (mugurtha kaal)", before: 5, optional: true },
  { key: "nalangu", title: "Nalangu at each home", before: 2 },
  { key: "mehendi-night", title: "Mehendi night", before: 2 },
  { key: "home-thoranam", title: "Mango leaves, banana trees and a kolam at the entrance", before: 1 },
  { key: "envelopes", title: "Prepare envelopes for the priest, musicians and helpers", before: 2 },
  { key: "emergency-bag", title: "Pack an emergency bag", hint: "Safety pins, medicine, chargers and some cash.", before: 1 },

  { key: "thali-safe", title: "Thali, koorai, garlands and rings with one trusted person", before: 0 },
  { key: "mandapam-check", title: "Pooja items, akshathai and lamps checked at the mandapam", before: 0 },
  { key: "welcome-guests", title: "Someone to welcome guests with sandalwood, kumkum and rose water", before: 0 },
  { key: "moi-ready", title: "Moi table, book and pen ready", before: 0 },
  { key: "family-meals", title: "Meals packed for the family and vendors", before: 0 },

  { key: "bride-welcome", title: "Welcome the bride to the groom’s home (aarathi, paal pazham)", before: -1 },
  { key: "maruveedu", title: "First visit back to the bride’s home (maruveedu)", before: -3 },
  { key: "reception", title: "Reception, if it is on another day", before: -7, optional: true },
  { key: "final-payments", title: "Return rented items and pay the final balances", before: -7 },
  { key: "certificate", title: "Collect the marriage certificate", before: -14 },
  { key: "thank-you", title: "Send thank-you messages", before: -14 },
  { key: "thali-chain", title: "Change the thali thread to a gold chain (thaali pirichu korpathu)", before: -90, optional: true },
];

const KEYS = new Set(STANDARD.map((t) => t.key));
export const isStandardKey = (k: string) => KEYS.has(k);

/** One saved row, as the page receives it. */
export interface TaskRow {
  id: string;
  key: string | null;
  title: string | null;
  due: string | null;
  who: string | null;
  note: string | null;
  hidden: boolean;
  done: boolean;
}

export interface Task {
  /** What the API is called with: the standard key, or the row's id. */
  id: string;
  own: boolean;
  title: string;
  hint: string | null;
  optional: boolean;
  stage: StageId | "own";
  due: string | null;
  /** True when the family picked the date themselves. */
  dueSet: boolean;
  /** Its day has gone by. */
  past: boolean;
  who: string | null;
  note: string | null;
  hidden: boolean;
  done: boolean;
}

const DAY = 86_400_000;
const shift = (date: string, days: number) => new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
export const stageFor = (before: number): StageId => STAGES.find((s) => before >= s.from)!.id;

/**
 * The standard list with the family's changes laid over it, then their own
 * items. `already` holds keys Mangalyam can see are finished (the invitation
 * is published, the date is set) until the family says otherwise.
 */
export function buildChecklist(
  rows: TaskRow[],
  wedding: string | null,
  today: string,
  already: ReadonlySet<string> = new Set(),
): Task[] {
  const saved = new Map(rows.filter((r) => r.key).map((r) => [r.key!, r]));
  const standard = STANDARD.map((t): Task => {
    const r = saved.get(t.key);
    const due = r?.due ?? (wedding ? shift(wedding, -t.before) : null);
    return {
      id: t.key,
      own: false,
      title: t.title,
      hint: t.hint ?? null,
      optional: Boolean(t.optional),
      stage: stageFor(t.before),
      due,
      dueSet: Boolean(r?.due),
      past: due !== null && due < today,
      who: r?.who ?? null,
      note: r?.note ?? null,
      hidden: r?.hidden ?? false,
      done: r?.done ?? already.has(t.key),
    };
  });
  const own = rows
    .filter((r) => !r.key)
    .map((r): Task => ({
      id: r.id,
      own: true,
      title: r.title ?? "",
      hint: null,
      optional: false,
      stage: r.due && wedding ? stageFor(Math.round((Date.parse(wedding) - Date.parse(r.due)) / DAY)) : "own",
      due: r.due,
      dueSet: Boolean(r.due),
      past: r.due !== null && r.due < today,
      who: r.who,
      note: r.note,
      hidden: false,
      done: r.done,
    }));
  return [...standard, ...own];
}

const byDue = (a: Task, b: Task) => (a.due ?? "9999").localeCompare(b.due ?? "9999");

/**
 * Where a family stands. Most arrive with the wedding weeks away and the
 * early steps long finished, so an old step whose date we worked out is not
 * "next" and not "late": it is set aside in `earlier` to be ticked off
 * together. A date they chose themselves is always theirs to be reminded of.
 */
export function checklistSummary(tasks: Task[]) {
  const live = tasks.filter((t) => !t.hidden);
  const open = live.filter((t) => !t.done);
  // Optional items never push in front of what every wedding needs.
  const needed = open.filter((t) => !t.optional || t.dueSet);
  const old = (t: Task) => t.past && !t.dueSet;
  return {
    total: live.length,
    done: live.length - open.length,
    open: open.length,
    earlier: needed.filter(old),
    next: needed.filter((t) => !old(t)).sort(byDue),
  };
}
