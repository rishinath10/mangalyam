import type { VendorCategory } from "@prisma/client";
import { z } from "zod";

/**
 * Featured vendors: the businesses around a celebration (planners, decor,
 * photographers and so on) listed on /vendors.
 *
 * This file is shared by the public pages, the admin and the API, and holds
 * no database access, so a client component can import the labels without
 * pulling Prisma into the browser.
 */

export const VENDOR_CATEGORIES = [
  "planner",
  "decor",
  "photography",
  "catering",
  "makeup",
  "venue",
  "music",
] as const satisfies readonly VendorCategory[];

export const CATEGORY_LABEL: Record<VendorCategory, string> = {
  planner: "Event planners",
  decor: "Décor",
  photography: "Photographers",
  catering: "Caterers",
  makeup: "Mehendi & makeup",
  venue: "Venues & halls",
  music: "Music & entertainment",
};

/** One of them, for a single card: "Photographer", not "Photographers". */
export const CATEGORY_SINGULAR: Record<VendorCategory, string> = {
  planner: "Event planner",
  decor: "Décor",
  photography: "Photographer",
  catering: "Caterer",
  makeup: "Mehendi & makeup",
  venue: "Venue & hall",
  music: "Music & entertainment",
};

/** The URL word for each category, so links read /vendors?c=photographers. */
export const CATEGORY_SLUG: Record<VendorCategory, string> = {
  planner: "planners",
  decor: "decor",
  photography: "photographers",
  catering: "caterers",
  makeup: "makeup",
  venue: "venues",
  music: "music",
};

export function categoryFromSlug(slug: string | undefined): VendorCategory | null {
  if (!slug) return null;
  const hit = VENDOR_CATEGORIES.find((c) => CATEGORY_SLUG[c] === slug);
  return hit ?? null;
}

/** Malaysia's states and federal territories, in the order people expect. */
export const STATES = [
  "Kuala Lumpur",
  "Selangor",
  "Putrajaya",
  "Penang",
  "Perak",
  "Kedah",
  "Perlis",
  "Negeri Sembilan",
  "Melaka",
  "Johor",
  "Pahang",
  "Terengganu",
  "Kelantan",
  "Sabah",
  "Sarawak",
  "Labuan",
] as const;

/** Tap channels counted per vendor. */
export const TAP_CHANNELS = ["wa", "call", "ig", "tt", "fb", "web", "mail"] as const;
export type TapChannel = (typeof TAP_CHANNELS)[number];

export const TAP_COLUMN = {
  wa: "waTaps",
  call: "callTaps",
  ig: "igTaps",
  tt: "ttTaps",
  fb: "fbTaps",
  web: "webTaps",
  mail: "mailTaps",
} as const satisfies Record<TapChannel, string>;

export const MAX_VENDOR_PHOTOS = 12;

/* ---------- links ---------- */

/** Malaysian numbers in any common spelling to wa.me's digits-only form. */
export function whatsappDigits(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("0")) d = `6${d}`;
  d = d.replace(/\D/g, "");
  return d.length >= 9 && d.length <= 15 ? d : null;
}

export function whatsappUrl(raw: string, vendorName: string): string | null {
  const digits = whatsappDigits(raw);
  if (!digits) return null;
  const text = `Hi ${vendorName}, I found you on Mangalyam.my and would like to ask about your services.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** A number to dial: "011-3709 5231" → "tel:+601137095231". */
export function telUrl(raw: string): string | null {
  const digits = whatsappDigits(raw);
  return digits ? `tel:+${digits}` : null;
}

export function mailUrl(raw: string): string | null {
  const v = raw.trim();
  return /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(v) ? `mailto:${v}?subject=${encodeURIComponent("Enquiry from Mangalyam.my")}` : null;
}

/** A handle ("@name", "name") or a full link, to the profile's URL. */
function profileUrl(raw: string, host: string, prefix = ""): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return safeUrl(v);
  const handle = v.replace(/^@/, "").replace(/[^\w.\-]/g, "");
  return handle ? `https://${host}/${prefix}${handle}` : null;
}

export const instagramUrl = (raw: string) => profileUrl(raw, "www.instagram.com");
export const tiktokUrl = (raw: string) => profileUrl(raw, "www.tiktok.com", "@");
export const facebookUrl = (raw: string) => profileUrl(raw, "www.facebook.com");

/** Only http(s) links, so a stored value can never become a javascript: URL. */
export function safeUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** The handle to show on a button: "@studio.name". */
export function handleLabel(raw: string): string {
  const v = raw.trim();
  if (/^https?:\/\//i.test(v)) {
    try {
      const path = new URL(v).pathname.split("/").filter(Boolean)[0] ?? "";
      return path ? `@${path.replace(/^@/, "")}` : new URL(v).hostname;
    } catch {
      return v;
    }
  }
  return `@${v.replace(/^@/, "")}`;
}

/* ---------- admin input ---------- */

/** Blank, null or missing all mean "not given", stored as null. */
const optionalText = (max: number) =>
  z.string().trim().max(max).nullish().transform((v) => v || null);

export const vendorInputSchema = z.object({
  name: z.string().trim().min(1, "Give the business a name").max(80),
  category: z.enum(VENDOR_CATEGORIES),
  state: z.enum(STATES).nullable().optional().transform((v) => v ?? null),
  area: optionalText(60),
  blurb: z.string().trim().min(1, "Add a one-line description").max(160),
  about: optionalText(2000),
  whatsapp: optionalText(30).refine((v) => !v || whatsappDigits(v), "That WhatsApp number does not look right"),
  phone: optionalText(30).refine((v) => !v || telUrl(v), "That phone number does not look right"),
  email: optionalText(120).refine((v) => !v || mailUrl(v), "That email address does not look right"),
  instagram: optionalText(200),
  tiktok: optionalText(200),
  facebook: optionalText(200),
  website: optionalText(300).refine((v) => !v || safeUrl(v), "That website address does not look right"),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(-999).max(999).default(0),
});

export type VendorInput = z.infer<typeof vendorInputSchema>;

export const vendorUpdateSchema = vendorInputSchema.partial();
