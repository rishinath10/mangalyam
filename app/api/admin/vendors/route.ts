import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { handle, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";
import { vendorInputSchema } from "@/lib/vendors";
import { uniqueVendorSlug } from "@/lib/vendor-store";

/** Adds a vendor. Hidden unless the form ticked "Show on the site". */
export async function POST(req: Request) {
  return handle(async () => {
    const { email } = await requireAdmin();
    const input = await parseBody(req, vendorInputSchema);
    const slug = await uniqueVendorSlug(input.name);
    const vendor = await db.vendor.create({ data: { ...input, slug } });

    await audit({
      actor: email,
      action: "vendor.create",
      summary: `Added vendor ${vendor.name}`,
      targetType: "vendor",
      targetId: vendor.id,
    });
    revalidatePath("/vendors");
    return vendor;
  });
}
