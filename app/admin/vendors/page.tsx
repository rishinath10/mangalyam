/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";
import { ButtonLink } from "@/components/ui/Button";
import { CATEGORY_LABEL, CATEGORY_SINGULAR, CATEGORY_SLUG, VENDOR_CATEGORIES, categoryFromSlug } from "@/lib/vendors";

export const dynamic = "force-dynamic";

/**
 * Featured vendors: every listing, hidden ones included, with the numbers a
 * partner will ask about. Only the owner adds vendors; there is no public form.
 */
export default async function AdminVendors({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  await requireAdmin();
  const { c } = await searchParams;
  const category = categoryFromSlug(c);
  const rows = await db.vendor.findMany({
    where: category ? { category } : undefined,
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Vendors</h1>
          <p className="muted">
            The businesses on <Link href="/vendors">mangalyam.my/vendors</Link>. A vendor is
            hidden until you tick “Show on the site”; “Featured” also puts them on the home page.
          </p>
        </div>
        <ButtonLink href="/admin/vendors/new">Add a vendor</ButtonLink>
      </div>

      <div className="chiprow" style={{ marginBottom: "1.4rem" }}>
        <Link className="chip" aria-pressed={!category} href="/admin/vendors">All</Link>
        {VENDOR_CATEGORIES.map((k) => (
          <Link key={k} className="chip" aria-pressed={category === k} href={`/admin/vendors?c=${CATEGORY_SLUG[k]}`}>
            {CATEGORY_LABEL[k]}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="panel">
          <p className="muted" style={{ margin: 0 }}>
            No vendors {category ? "in this category " : ""}yet. Add your first partner and it
            appears on the site once you tick “Show on the site”.
          </p>
        </div>
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Vendor</th>
                <th className="hide-sm">Category</th>
                <th>Status</th>
                <th className="r hide-sm">Order</th>
                <th className="r" title="Page views">Views</th>
                <th className="r" title="WhatsApp taps">WhatsApp</th>
                <th className="r hide-sm" title="Call, email, Instagram, TikTok, Facebook and website taps">Other taps</th>
                <th className="r"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id}>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: ".6rem" }}>
                      {v.logoUrl ? (
                        <img src={v.logoUrl} alt="" width={28} height={28} style={{ borderRadius: "50%", objectFit: "cover", background: "#fff" }} />
                      ) : null}
                      <Link href={`/admin/vendors/${v.id}`}>{v.name}</Link>
                    </span>
                    <span className="sub-line">{[v.area, v.state].filter(Boolean).join(", ") || "Nationwide"}</span>
                  </td>
                  <td className="hide-sm">{CATEGORY_SINGULAR[v.category]}</td>
                  <td>
                    <span className={`pill ${v.published ? "pill-live" : "pill-draft"}`}>{v.published ? "Live" : "Hidden"}</span>
                    {v.featured && <span className="pill" style={{ marginLeft: ".35rem" }}>Featured</span>}
                  </td>
                  <td className="r num hide-sm">{v.sortOrder}</td>
                  <td className="r num">{v.views}</td>
                  <td className="r num">{v.waTaps}</td>
                  <td className="r num hide-sm">{v.igTaps + v.ttTaps + v.fbTaps + v.webTaps + v.callTaps + v.mailTaps}</td>
                  <td className="r"><Link className="adm-btn adm-btn-ghost adm-btn-sm" href={`/admin/vendors/${v.id}`}>Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
