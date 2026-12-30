import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { badRequest, handle, notFound } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  UnreadableImageError,
  deleteImage,
  storeImage,
} from "@/lib/storage";
import { MAX_VENDOR_PHOTOS } from "@/lib/vendors";

type Params = { params: Promise<{ vendorId: string }> };

export const runtime = "nodejs";

const KINDS = ["logo", "cover", "photo"] as const;
type Kind = (typeof KINDS)[number];

async function target(req: Request, params: Params["params"]) {
  await requireAdmin();
  const { vendorId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(vendorId)) throw notFound("Vendor");
  const kind = new URL(req.url).searchParams.get("kind");
  if (!KINDS.includes(kind as Kind)) throw badRequest("Say which picture: logo, cover or photo");
  const vendor = await db.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) throw notFound("Vendor");
  return { vendor, kind: kind as Kind };
}

function refresh(slug: string) {
  revalidatePath("/vendors");
  revalidatePath(`/vendors/${slug}`);
}

/** Uploads a logo, the cover, or one more gallery photo. */
export async function POST(req: Request, { params }: Params) {
  return handle(async () => {
    const { vendor, kind } = await target(req, params);
    if (kind === "photo" && vendor.photos.length >= MAX_VENDOR_PHOTOS) {
      throw badRequest(`Up to ${MAX_VENDOR_PHOTOS} photos — remove one first`);
    }

    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) throw badRequest("Attach an image as `file`");
    if (file.size > MAX_UPLOAD_BYTES) {
      throw badRequest(`Pictures must be under ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)}MB`);
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
      throw badRequest("Upload a JPEG, PNG or WebP picture");
    }

    let stored;
    try {
      stored = await storeImage(
        Buffer.from(await file.arrayBuffer()),
        kind === "logo" ? "logo" : kind === "photo" ? "flyer" : "gallery",
        `vendors/${vendor.id}`,
      );
    } catch (err) {
      if (!(err instanceof UnreadableImageError)) throw err;
      throw badRequest("That file could not be read as a picture");
    }

    const updated = await db.vendor.update({
      where: { id: vendor.id },
      data:
        kind === "logo"
          ? { logoUrl: stored.url }
          : kind === "cover"
            ? { coverUrl: stored.url }
            : { photos: { push: stored.url } },
    });

    // Replaced pictures go only once the new one is recorded.
    const previous = kind === "logo" ? vendor.logoUrl : kind === "cover" ? vendor.coverUrl : null;
    if (previous) await deleteImage(previous);

    refresh(vendor.slug);
    return updated;
  });
}

/** Removes the logo, the cover, or one gallery photo (`url` names which). */
export async function DELETE(req: Request, { params }: Params) {
  return handle(async () => {
    const { vendor, kind } = await target(req, params);
    let gone: string | null = null;
    let data;
    if (kind === "photo") {
      const url = new URL(req.url).searchParams.get("url") ?? "";
      if (!vendor.photos.includes(url)) throw notFound("Photo");
      gone = url;
      data = { photos: vendor.photos.filter((p) => p !== url) };
    } else {
      gone = kind === "logo" ? vendor.logoUrl : vendor.coverUrl;
      data = kind === "logo" ? { logoUrl: null } : { coverUrl: null };
    }
    const updated = await db.vendor.update({ where: { id: vendor.id }, data });
    if (gone) await deleteImage(gone);
    refresh(vendor.slug);
    return updated;
  });
}
