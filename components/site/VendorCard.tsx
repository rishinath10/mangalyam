/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { PublicVendor } from "@/lib/vendor-store";
import { CATEGORY_SINGULAR } from "@/lib/vendors";
import { PinIcon } from "@/components/site/VendorIcons";

/** Initials for a vendor with no logo: "Studio Lensa" → "SL". */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function VendorLogo({ vendor, size = 52 }: { vendor: Pick<PublicVendor, "name" | "logoUrl">; size?: number }) {
  return (
    <span className="vnd-logo" style={{ width: size, height: size }}>
      {vendor.logoUrl ? <img src={vendor.logoUrl} alt="" loading="lazy" /> : <b>{initials(vendor.name)}</b>}
    </span>
  );
}

/** One vendor in a grid or the home strip: their best picture, then who and where. */
export function VendorCard({ vendor }: { vendor: PublicVendor }) {
  const where = [vendor.area, vendor.state].filter(Boolean).join(", ") || "Across Malaysia";
  return (
    <Link href={`/vendors/${vendor.slug}`} className="vnd-card">
      <span className="vnd-cover">
        {vendor.coverUrl ? (
          <img src={vendor.coverUrl} alt={`${vendor.name}, ${CATEGORY_SINGULAR[vendor.category]}`} loading="lazy" decoding="async" />
        ) : (
          <span className="vnd-cover-blank" aria-hidden="true" />
        )}
        <span className="vnd-cat">{CATEGORY_SINGULAR[vendor.category]}</span>
      </span>
      <span className="vnd-body">
        <VendorLogo vendor={vendor} />
        <span className="vnd-name">{vendor.name}</span>
        <span className="vnd-where">
          <PinIcon width={14} height={14} />
          {where}
        </span>
        <span className="vnd-blurb">{vendor.blurb}</span>
      </span>
    </Link>
  );
}
