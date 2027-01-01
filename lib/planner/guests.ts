/**
 * The guest list's rules: reading a pasted list, matching a reply to the
 * person who sent it, and where each guest stands. Pure, so the page, the API
 * and the browser all agree.
 */

export const MAX_GUESTS = 2000;
export const MAX_GUESTS_PER_ADD = 500;
export const MAX_PARTY = 50;

export type Side = "one" | "two";
export type Meal = "veg" | "nonveg";
export type GuestStatus = "coming" | "declined" | "sent" | "todo";

export interface GuestRow {
  id: string;
  name: string;
  phone: string | null;
  side: Side | null;
  party: number;
  note: string | null;
  meal: Meal | null;
  sentAt: string | null;
}

export interface ReplyRow {
  id: string;
  invitationId: string;
  guestName: string;
  attending: boolean;
  guestCount: number;
  createdAt: string;
  guestId: string | null;
  guestChecked: boolean;
  meal: Meal | null;
}

export interface NewGuest {
  name: string;
  phone: string | null;
  side: Side | null;
  party: number;
  note: string | null;
  meal: Meal | null;
}

/** "Vegetarian", "non veg", "Non-vegetarian": what a reply or a sheet says about food. */
export function mealOf(raw: string | null | undefined): Meal | null {
  const t = (raw ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (/^(nonveg|nonvegetarian|nv)$/.test(t)) return "nonveg";
  return /^(veg|vegetarian|pureveg)$/.test(t) ? "veg" : null;
}

/** A phone as typed or as Excel mangled it, to the digits wa.me wants. */
export function guestWhatsapp(raw: string | null): string | null {
  if (!raw) return null;
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = `6${d}`;
  // Excel drops the leading zero: "0123456789" arrives as "123456789".
  else if (!raw.trim().startsWith("+") && /^1\d{8,9}$/.test(d)) d = `60${d}`;
  return d.length >= 9 && d.length <= 15 ? d : null;
}

/* ---------- names ---------- */

const plain = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();

/** Titles and "and family", which people add or leave out at random. */
const LOOSE = new Set(
  "mr mrs ms miss mdm madam dr datuk dato datin tan sri uncle aunty auntie aunt anna akka anni thambi thangachi mama mami chitappa chithi periappa periamma athai sir family fam and the with".split(" "),
);
const words = (s: string) => {
  const all = plain(s).split(" ").filter(Boolean);
  const kept = all.filter((w) => !LOOSE.has(w));
  return kept.length ? kept : all;
};

/** How alike two names are: 2 the same once titles go, 1 one inside the other. */
function likeness(a: string, b: string): number {
  const x = words(a), y = words(b);
  if (!x.length || !y.length) return 0;
  if (x.join(" ") === y.join(" ")) return 2;
  const [s, l] = x.length <= y.length ? [x, new Set(y)] : [y, new Set(x)];
  return s.every((w) => w.length > 1 && l.has(w)) ? 1 : 0;
}

/**
 * Who each reply is from. The host's own answer first; otherwise a name that
 * is exactly one person on the list is taken as them, and anything less sure
 * is left as a question with the likeliest people first.
 */
export function matchReplies(guests: GuestRow[], replies: ReplyRow[]) {
  const byName = new Map<string, string[]>();
  for (const g of guests) {
    const k = plain(g.name);
    byName.set(k, [...(byName.get(k) ?? []), g.id]);
  }
  const ids = new Set(guests.map((g) => g.id));
  const linked = new Map<string, ReplyRow[]>();
  const unsure: { reply: ReplyRow; maybe: string[] }[] = [];
  for (const r of replies) {
    let id = r.guestId && ids.has(r.guestId) ? r.guestId : null;
    if (!id && !r.guestChecked) {
      const same = byName.get(plain(r.guestName)) ?? [];
      if (same.length === 1) id = same[0];
    }
    if (id) linked.set(id, [...(linked.get(id) ?? []), r]);
    else if (!r.guestChecked)
      unsure.push({
        reply: r,
        maybe: guests
          .map((g) => ({ id: g.id, s: likeness(g.name, r.guestName) }))
          .filter((m) => m.s > 0)
          .sort((a, b) => b.s - a.s)
          .slice(0, 3)
          .map((m) => m.id),
      });
  }
  return { linked, unsure };
}

/**
 * Where a guest stands. They may reply more than once, and to more than one
 * ceremony: the newest reply to each ceremony counts, they are coming if they
 * are coming to any, and `people` is the most they are bringing to one.
 */
export function standing(guest: Pick<GuestRow, "sentAt">, replies: ReplyRow[]): { status: GuestStatus; people: number } {
  const newest = new Map<string, ReplyRow>();
  for (const r of replies) {
    const had = newest.get(r.invitationId);
    if (!had || r.createdAt > had.createdAt) newest.set(r.invitationId, r);
  }
  const yes = [...newest.values()].filter((r) => r.attending);
  if (yes.length) return { status: "coming", people: Math.max(...yes.map((r) => r.guestCount)) };
  if (newest.size) return { status: "declined", people: 0 };
  return { status: guest.sentAt ? "sent" : "todo", people: 0 };
}

export function guestSummary(guests: GuestRow[], replies: ReplyRow[]) {
  const { linked, unsure } = matchReplies(guests, replies);
  const out = { invited: guests.length, invitedPeople: 0, coming: 0, comingPeople: 0, declined: 0, sent: 0, todo: 0, unsure: unsure.length };
  for (const g of guests) {
    const s = standing(g, linked.get(g.id) ?? []);
    out.invitedPeople += g.party;
    out[s.status] += 1;
    out.comingPeople += s.people;
  }
  return out;
}

/**
 * What to tell the caterer: everyone coming, by what they eat. The newest
 * reply that says so counts, then what the host wrote down. One family gives
 * one answer, so this counts a family of five vegetarians as five.
 */
export function mealSummary(guests: GuestRow[], replies: ReplyRow[]) {
  const { linked } = matchReplies(guests, replies);
  const out = { veg: 0, nonveg: 0, unsaid: 0 };
  for (const g of guests) {
    const mine = linked.get(g.id) ?? [];
    const s = standing(g, mine);
    if (s.status !== "coming") continue;
    const said = mine.filter((r) => r.attending && r.meal).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]?.meal;
    out[said ?? g.meal ?? "unsaid"] += s.people;
  }
  return out;
}

/* ---------- a pasted list ---------- */

/** One line of a sheet: tabs from Excel or Sheets, else commas with quotes. */
function cells(line: string): string[] {
  if (line.includes("\t")) return line.split("\t").map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
  const out: string[] = [];
  let cur = "", quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if ((ch === "," || ch === ";") && !quoted) { out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  return [...out, cur.trim()];
}

const isPhone = (c: string) => /^[+()\d\s.-]+$/.test(c) && c.replace(/\D/g, "").length >= 8;

/**
 * People write everything in one breath: "Mr & Mrs Raj 0163334444 2pax",
 * "Lakshmi Chithi - 2 pax", "Siva (Klang) x4". Takes the phone and the head
 * count out of such a line and leaves the name. A bare number is only a head
 * count when a dash or an x sets it apart, so "Block 5" keeps its 5.
 */
function unpack(cell: string): { text: string; phone: string | null; party: number | null } {
  let text = cell, phone: string | null = null, party: number | null = null;
  const take = (re: RegExp) => {
    const m = re.exec(text);
    if (m) text = `${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)}`;
    return m?.[1] ?? null;
  };
  const many = take(/\(?\b(\d{1,3})\s*(?:pax|ppl|people|persons?|orang|heads?)\b\.?\)?/i);
  phone = take(/(\+?\d[\d\s-]{7,}\d)/)?.trim() ?? null;
  const set = many ?? take(/(?:\s[-–]\s*|\s[x×]\s?)(\d{1,2})\s*$/i);
  if (set && Number(set) >= 1) party = Number(set);
  return { text: text.replace(/\s{2,}/g, " ").replace(/^[\s,:;/|–-]+|[\s,:;/|–-]+$/g, "").trim(), phone, party };
}

/**
 * A list pasted from Excel, Sheets, WhatsApp or typed: one guest a line, the
 * columns in any order. Phones, head counts and sides are recognised by what
 * they look like, the first other words are the name, the rest is a note.
 */
export function parseGuestList(text: string, sides: [string, string] | null): NewGuest[] {
  const out: NewGuest[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^\s*(?:\d{1,4}[.)]\s+|[-•*]\s+)/, "").trim();
    if (!line) continue;
    const g: NewGuest = { name: "", phone: null, side: null, party: 1, note: null, meal: null };
    let counted = false;
    const notes: string[] = [];
    let row = cells(line);
    // "Dr Anand / 019 222 3333 / 3": slashes as the separators. Only when one of
    // the parts is a number, and never the slash inside "s/o".
    if (row.length === 1) {
      const parts = row[0].split(/\s+[/|]\s+/);
      if (parts.length > 1 && parts.slice(1).some((c) => isPhone(c) || /^\d{1,3}(\s*pax)?$/i.test(c))) row = parts;
    }
    // The heading row of a sheet is not a guest.
    if (!out.length && /^(no\.?|s\/?n|#|guest( name)?|names?)$/i.test(row[0]) && row.length > 1) continue;
    row.forEach((cell, i) => {
      let c = cell.trim();
      if (!c) return;
      if (!isPhone(c) && !/^\d{1,4}$/.test(c)) {
        const u = unpack(c);
        if (u.phone && !g.phone) g.phone = u.phone.slice(0, 30);
        if (u.party && !counted) { g.party = Math.min(MAX_PARTY, u.party); counted = true; }
        c = u.text;
        if (!c) return;
      }
      const low = plain(c);
      if (!g.phone && isPhone(c)) g.phone = c.slice(0, 30);
      else if (/^\d{1,4}$/.test(c)) {
        // A number before the name is the row's own number, not a head count.
        if (!g.name && i === 0 && row.length > 1) return;
        if (!counted && Number(c) >= 1) { g.party = Math.min(MAX_PARTY, Number(c)); counted = true; }
      } else if (g.name && sides && !g.side && (low === "bride" || low === "bride side" || low === "bride s side" || low.startsWith(plain(sides[0])))) g.side = sideFor("bride", low, sides);
      else if (g.name && sides && !g.side && (low === "groom" || low === "groom side" || low === "groom s side" || low.startsWith(plain(sides[1])))) g.side = sideFor("groom", low, sides);
      else if (g.name && !g.meal && mealOf(c)) g.meal = mealOf(c);
      else if (!g.name) g.name = c.slice(0, 120);
      else notes.push(c);
    });
    if (!g.name) continue;
    g.note = notes.join(", ").slice(0, 200) || null;
    out.push(g);
  }
  return out;
}

/** The maker writes the groom first ("Vikram & Kavitha"); a name says it outright. */
function sideFor(role: "bride" | "groom", low: string, sides: [string, string]): Side {
  if (low.startsWith(plain(sides[0]))) return "one";
  if (low.startsWith(plain(sides[1]))) return "two";
  return role === "groom" ? "one" : "two";
}

/** The same person twice: same name and same phone (or neither has one). */
export const guestKey = (g: { name: string; phone: string | null }) => `${plain(g.name)}|${guestWhatsapp(g.phone) ?? ""}`;

/* ---------- the date ---------- */

export const todayInMalaysia = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur" }).format(now);

/** Whole days from today in Malaysia to a YYYY-MM-DD; negative once past. */
export function daysUntil(date: string, now: Date = new Date()): number {
  return Math.round((Date.parse(date) - Date.parse(todayInMalaysia(now))) / 86_400_000);
}
