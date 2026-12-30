import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/admin";
import { VendorForm } from "@/components/admin/VendorForm";
import { VendorImages } from "@/components/admin/VendorImages";
import { VendorDelete } from "@/components/admin/VendorDelete";

export const dynamic = "force-dynamic";

export default async function EditVendor({ params }: { params: Promise<{ vendorId: string }> }) {
  await requireAdmin();
  const { vendorId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(vendorId)) notFound();
  const v = await db.vendor.findUnique({ where: { id: vendorId } });
  if (!v) notFound();

  const stats = [
    ["Page views", v.views],
    ["WhatsApp", v.waTaps],
    ["Calls", v.callTaps],
    ["Email", v.mailTaps],
    ["Instagram", v.igTaps],
    ["TikTok", v.ttTaps],
    ["Facebook", v.fbTaps],
    ["Website", v.webTaps],
  ] as const;

  return (
    <div className="wrap">
      <Link href="/admin/vendors" className="crumb">← Vendors</Link>
      <div className="page-head">
        <div>
          <h1>{v.name}</h1>
          <p className="muted">
            {v.published ? (
              <>Live at <Link href={`/vendors/${v.slug}`} target="_blank">mangalyam.my/vendors/{v.slug}</Link></>
            ) : (
              "Hidden — tick “Show on the site” below when the listing is ready."
            )}
          </p>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: "1.4rem" }}>
        <h2 className="kick" style={{ marginBottom: ".9rem" }}>What guests did</h2>
        <div className="vendor-stats">
          {stats.map(([label, n]) => (
            <div key={label}>
              <b className="num">{n}</b>
              <span className="dim">{label}</span>
            </div>
          ))}
        </div>
        <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".8rem" }}>
          Counted once per visitor every half hour, since the listing was added. Your own visits are not counted.
        </p>
      </section>

      <section className="panel" style={{ marginBottom: "1.4rem" }}>
        <h2 className="kick" style={{ marginBottom: ".9rem" }}>Pictures</h2>
        <VendorImages id={v.id} logoUrl={v.logoUrl} coverUrl={v.coverUrl} photos={v.photos} />
      </section>

      <section className="panel" style={{ marginBottom: "1.4rem" }}>
        <h2 className="kick" style={{ marginBottom: ".9rem" }}>Details</h2>
        <VendorForm
          id={v.id}
          initial={{
            name: v.name,
            category: v.category,
            state: v.state ?? "",
            area: v.area ?? "",
            blurb: v.blurb,
            about: v.about ?? "",
            whatsapp: v.whatsapp ?? "",
            phone: v.phone ?? "",
            email: v.email ?? "",
            instagram: v.instagram ?? "",
            tiktok: v.tiktok ?? "",
            facebook: v.facebook ?? "",
            website: v.website ?? "",
            published: v.published,
            featured: v.featured,
            sortOrder: v.sortOrder,
          }}
        />
      </section>

      <VendorDelete id={v.id} name={v.name} />
    </div>
  );
}
