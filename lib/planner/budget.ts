/**
 * The budget's rules, with no database behind them, so the page, the overview
 * and the spreadsheet all add up the same way. Money is whole sen throughout.
 */

export const MAX_BUDGET_ITEMS = 150;
export const MAX_PAYMENTS = 40;
/** RM 10 million: room for any wedding, and safely inside the column. */
export const MAX_SEN = 1_000_000_000;

/** The costs most families have, offered as a start. Names only: prices are theirs. */
export const WEDDING_COSTS = [
  "Hall or temple",
  "Caterer",
  "Decorator and mandapam",
  "Photographer and videographer",
  "Bridal make-up and hair",
  "Mehendi artist",
  "Sarees, veshti and outfits",
  "Thali and jewellery",
  "Priest and pooja items",
  "Nadaswaram and melam",
  "Garlands and flowers",
  "Invitations",
  "Door gifts and thamboolam",
  "Transport and rooms for guests",
  "Honeymoon",
];
export const EVENT_COSTS = [
  "Hall or canopy",
  "Caterer",
  "Decorator",
  "Photographer",
  "Priest and pooja items",
  "Flowers and garlands",
  "Invitations",
  "Door gifts",
];

export interface Payment {
  id: string;
  amountSen: number;
  due: string | null;
  paidOn: string | null;
}

export interface BudgetRow {
  id: string;
  title: string;
  costSen: number | null;
  vendor: string | null;
  phone: string | null;
  note: string | null;
  payments: Payment[];
}

/**
 * One cost added up. Payments can come to more than the agreed price (an extra
 * hour, a few more plates), and then the payments are what it really costs.
 */
export function itemMoney(item: Pick<BudgetRow, "costSen" | "payments">) {
  const paid = item.payments.reduce((n, p) => n + (p.paidOn ? p.amountSen : 0), 0);
  const planned = item.payments.reduce((n, p) => n + (p.paidOn ? 0 : p.amountSen), 0);
  const total = Math.max(item.costSen ?? 0, paid + planned);
  return {
    total,
    paid,
    owing: total - paid,
    /** Still to pay, with no payment written down for it. */
    unplanned: total - paid - planned,
    priced: item.costSen !== null || item.payments.length > 0,
  };
}

export interface NextPayment extends Payment {
  itemId: string;
  title: string;
  vendor: string | null;
  late: boolean;
}

export function budgetSummary(totalSen: number | null, items: BudgetRow[], today: string) {
  const sums = items.map(itemMoney);
  const add = (k: "total" | "paid" | "owing") => sums.reduce((n, s) => n + s[k], 0);
  const costs = add("total");
  const next: NextPayment[] = items
    .flatMap((i) =>
      i.payments
        .filter((p) => !p.paidOn)
        .map((p) => ({ ...p, itemId: i.id, title: i.title, vendor: i.vendor, late: p.due !== null && p.due < today })),
    )
    // Undated ones last; the order is otherwise simply by date.
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  return {
    budget: totalSen,
    costs,
    paid: add("paid"),
    owing: add("owing"),
    /** What is not spoken for yet; negative when over. Null with no budget set. */
    left: totalSen === null ? null : totalSen - costs,
    unpriced: sums.filter((s) => !s.priced).length,
    next,
  };
}
export type BudgetSummary = ReturnType<typeof budgetSummary>;

/** "RM 1,200" and "RM 1,200.50": sen are shown only when there are some. */
export function rm(sen: number): string {
  const abs = Math.abs(sen);
  const text = (abs / 100).toLocaleString("en-MY", { minimumFractionDigits: abs % 100 ? 2 : 0, maximumFractionDigits: 2 });
  return `${sen < 0 ? "−" : ""}RM\u00a0${text}`;
}

/**
 * What a person typed, as sen: "1200", "1,200.50", "RM 1 200", "12k", and the
 * way a caterer quotes, "35 x 300".
 * Null for nothing typed, undefined for something that is not an amount.
 */
export function parseRinggit(raw: string): number | null | undefined {
  const t = raw.trim().replace(/^rm/i, "").replace(/[\s,]/g, "");
  if (!t) return null;
  const each = /^(\d+(?:\.\d{1,2})?)[x×*](\d{1,5})(?:pax)?$/i.exec(t);
  if (each) {
    const sen = Math.round(Number(each[1]) * 100) * Number(each[2]);
    return sen <= MAX_SEN ? sen : undefined;
  }
  const m = /^(\d+(?:\.\d{1,2})?)(k?)$/i.exec(t);
  if (!m) return undefined;
  const sen = Math.round(Number(m[1]) * 100 * (m[2] ? 1000 : 1));
  return sen <= MAX_SEN ? sen : undefined;
}

/** Which page of vendors helps with a cost, going by its name. */
export function vendorCategoryFor(title: string) {
  const t = title.toLowerCase();
  if (/photo|video/.test(t)) return "photography" as const;
  if (/cater|food/.test(t)) return "catering" as const;
  if (/decor|mandapam|manavarai/.test(t)) return "decor" as const;
  if (/make-?\s?up|mehendi|henna|hair/.test(t)) return "makeup" as const;
  if (/hall|temple|canopy|venue/.test(t)) return "venue" as const;
  if (/nadaswaram|melam|music|band|\bdj\b/.test(t)) return "music" as const;
  return null;
}
