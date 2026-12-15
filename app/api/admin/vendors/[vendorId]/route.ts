import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { handle, notFound, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";
import { deleteImage } from "@/lib/storage";
import { vendorUpdateSchema } from "@/lib/vendors";
import { uniqueVendorSlug } from "@/lib/vendor-store";

type Params = { params: Promise<{ vendorId: string }> };

const UUID = /^[0-9a-f-]{36}$/i;

async function find(params: Params["params"]) {
  const { vendorId } = await params;
  if (!UUID.test(vendorId)) throw notFound("Vendor");
  const vendor = await db.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) throw notFound("Vendor");
  return vendor;
}

export async function PATCH(req: Request, { params }: Params) {
  return handle(async () => {
    const { email } = await requireAdmin();
    const vendor = await find(params);
    const input = await parseBody(req, vendorUpdateSchema);

    // A renamed business gets a matching address. The old one simply stops
    // resolving, which is fine for a listing nobody has bookmarked for long.
    const slug =
      input.name && input.name !== vendor.name ? await uniqueVendorSlug(input.name, vendor.id) : undefined;

    const updated = await db.vendor.update({
      where: { id: vendor.id },
      data: { ...input, ...(slug ? { slug } : {}) },
    });

    await audit({
      actor: email,
      action: "vendor.update",
      summary: `Updated vendor ${updated.name}`,
      targetType: "vendor",
      targetId: vendor.id,
      meta: { fields: Object.keys(input) },
    });
    revalidatePath("/vendors");
    revalidatePath(`/vendors/${vendor.slug}`);
    return updated;
  });
}

export async function DELETE(_req: Request, { params }: Params) {
  return handle(async () => {
    const { email } = await requireAdmin();
    const vendor = await find(params);
    await db.vendor.delete({ where: { id: vendor.id } });

    // The row first, then its pictures: a failed delete in storage leaves an
    // orphan file, never a listing pointing at a missing image.
    for (const url of [vendor.logoUrl, vendor.coverUrl, ...vendor.photos]) {
      if (url) await deleteImage(url);
    }

    await audit({
      actor: email,
      action: "vendor.delete",
      summary: `Deleted vendor ${vendor.name}`,
      targetType: "vendor",
      targetId: vendor.id,
    });
    revalidatePath("/vendors");
    return { ok: true };
  });
}
