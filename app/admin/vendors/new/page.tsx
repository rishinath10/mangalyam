import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { VendorForm } from "@/components/admin/VendorForm";

export const dynamic = "force-dynamic";

export default async function NewVendor() {
  await requireAdmin();
  return (
    <div className="wrap">
      <Link href="/admin/vendors" className="crumb">← Vendors</Link>
      <div className="page-head">
        <div>
          <h1>Add a vendor</h1>
          <p className="muted">
            Their details first. Logo, cover and photos go up on the next screen.
          </p>
        </div>
      </div>
      <section className="panel">
        <VendorForm />
      </section>
    </div>
  );
}
