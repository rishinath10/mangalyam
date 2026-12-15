import type { MetadataRoute } from "next";
import { COMPANY } from "@/lib/company";
import { db } from "@/lib/db";

// Rebuilt hourly at runtime, so vendors added from the admin are listed
// without a deploy. At build time there is no database, and the vendor part
// is simply left out (see below).
export const revalidate = 3600;

const origin = process.env.NEXT_PUBLIC_APP_URL ?? `https://${COMPANY.site}`;

/**
 * Only the pages that should rank.
 *
 * Invitations are deliberately absent — they are unlisted by design, and a
 * sitemap listing every customer's is the fastest possible way to undo that.
 * Signed-in pages are absent for the obvious reason: a crawler reaching one
 * gets a redirect to the login form.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const updated = new Date();
  let vendors: { slug: string; updatedAt: Date }[] = [];
  try {
    if (process.env.DATABASE_URL) vendors = await db.vendor.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  } catch {
    // No database during the Docker build; the hourly rebuild fills it in.
  }
  return [
    { url: origin, lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/create`, lastModified: updated, changeFrequency: "monthly", priority: 0.9 },
    { url: `${origin}/signup`, lastModified: updated, changeFrequency: "yearly", priority: 0.5 },
    { url: `${origin}/terms`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/privacy`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/refunds`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/vendors`, lastModified: updated, changeFrequency: "weekly", priority: 0.7 },
    ...vendors.map((v) => ({
      url: `${origin}/vendors/${v.slug}`,
      lastModified: v.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
