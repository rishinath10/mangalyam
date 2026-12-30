import type { Prisma, VendorCategory } from "@prisma/client";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";

/**
 * Reads for the public vendor pages. Only published vendors ever leave here;
 * the admin reads its own way (lib/admin/queries.ts style, behind
 * requireAdmin) and sees hidden ones too.
 */

/** What a public page may know about a vendor: no counters, no timestamps. */
const PUBLIC_FIELDS = {
  id: true,
  slug: true,
  name: true,
  category: true,
  state: true,
  area: true,
  blurb: true,
  about: true,
  logoUrl: true,
  coverUrl: true,
  photos: true,
  whatsapp: true,
  phone: true,
  email: true,
  instagram: true,
  tiktok: true,
  facebook: true,
  website: true,
  featured: true,
} satisfies Prisma.VendorSelect;

export type PublicVendor = Prisma.VendorGetPayload<{ select: typeof PUBLIC_FIELDS }>;

const ORDER: Prisma.VendorOrderByWithRelationInput[] = [
  { featured: "desc" },
  { sortOrder: "asc" },
  { name: "asc" },
];

export async function publicVendors(filter: {
  category?: VendorCategory | null;
  state?: string | null;
}): Promise<PublicVendor[]> {
  return db.vendor.findMany({
    where: {
      published: true,
      ...(filter.category ? { category: filter.category } : {}),
      // A vendor with no state serves the whole country, so it stays in
      // every state's list.
      ...(filter.state ? { OR: [{ state: filter.state }, { state: null }] } : {}),
    },
    select: PUBLIC_FIELDS,
    orderBy: ORDER,
    take: 200,
  });
}

/**
 * The home page strip. Never throws: the home page must not go down because
 * this table is unreachable, it just shows no strip.
 */
export async function featuredVendors(limit = 8): Promise<PublicVendor[]> {
  try {
    return await db.vendor.findMany({
      where: { published: true, featured: true },
      select: PUBLIC_FIELDS,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      take: limit,
    });
  } catch (err) {
    console.error("[vendors] featured read failed", (err as Error).message);
    return [];
  }
}

export async function vendorBySlug(slug: string): Promise<PublicVendor | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  return db.vendor.findFirst({ where: { slug, published: true }, select: PUBLIC_FIELDS });
}

/** Which categories have at least one published vendor, for the tabs. */
export async function categoryCounts(): Promise<Partial<Record<VendorCategory, number>>> {
  const rows = await db.vendor.groupBy({
    by: ["category"],
    where: { published: true },
    _count: { _all: true },
  });
  return Object.fromEntries(rows.map((r) => [r.category, r._count._all]));
}

/** "Studio Lensa" → "studio-lensa", or "studio-lensa-2" when that is taken. */
export async function uniqueVendorSlug(name: string, exceptId?: string): Promise<string> {
  const base = slugify(name).slice(0, 60) || "vendor";
  for (let n = 1; n < 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const hit = await db.vendor.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!hit || hit.id === exceptId) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
