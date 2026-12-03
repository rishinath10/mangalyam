import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { customers } from "@/lib/admin/queries";
import { csvCell, csvResponse } from "@/lib/admin/csv";

export const dynamic = "force-dynamic";

/** The customer list as CSV, with the same search, filter and sort as the page. */
export async function GET(req: Request) {
  try { await requireAdmin(); } catch { notFound(); }
  const u = new URL(req.url);
  const rows = await customers(u.searchParams.get("q") ?? undefined, {
    filter: u.searchParams.get("filter") ?? undefined,
    sort: u.searchParams.get("sort") ?? undefined,
    limit: 100_000,
  });
  const head = ["Name", "Email", "Joined (MYT)", "Events", "Invitations", "Published", "Paid (MYR)", "Suspended"];
  const myt = (d: Date) => new Date(d.getTime() + 8 * 3_600_000).toISOString().slice(0, 10);
  const lines = rows.map((c) => [c.name, c.email, myt(c.createdAt), c.events, c.invitations, c.published, (c.paidSen / 100).toFixed(2), c.suspended ? "yes" : ""].map(csvCell).join(","));
  return csvResponse("customers", [head.map(csvCell).join(","), ...lines]);
}
