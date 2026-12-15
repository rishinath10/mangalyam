/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { VendorLogo } from "@/components/site/VendorCard";
import { VendorContact, VendorViewCount } from "@/components/site/VendorContact";
import { PinIcon } from "@/components/site/VendorIcons";
import { COMPANY } from "@/lib/company";
import { vendorBySlug } from "@/lib/vendor-store";
import { CATEGORY_LABEL, CATEGORY_SINGULAR, CATEGORY_SLUG, facebookUrl, instagramUrl, safeUrl, tiktokUrl } from "@/lib/vendors";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

const origin = process.env.NEXT_PUBLIC_APP_URL ?? `https://${COMPANY.site}`;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const v = await vendorBySlug(slug);
  if (!v) return { title: `Vendor not found · ${COMPANY.brand}` };
  const where = [v.area, v.state].filter(Boolean).join(", ");
  const title = `${v.name} · ${CATEGORY_SINGULAR[v.category]}${where ? ` in ${where}` : ""}`;
  return {
    title: `${title} · ${COMPANY.brand}`,
    description: v.blurb,
    alternates: { canonical: `/vendors/${v.slug}` },
    openGraph: { title, description: v.blurb, images: v.coverUrl ? [v.coverUrl] : undefined },
  };
}

export default async function VendorPage({ params }: Params) {
  const { slug } = await params;
  const [v, session] = await Promise.all([vendorBySlug(slug), auth()]);
  if (!v) notFound();

  const where = [v.area, v.state].filter(Boolean).join(", ") || "Across Malaysia";
  const sameAs = [
    v.instagram && instagramUrl(v.instagram),
    v.tiktok && tiktokUrl(v.tiktok),
    v.facebook && facebookUrl(v.facebook),
    v.website && safeUrl(v.website),
  ].filter(Boolean);
  const ld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: v.name,
    description: v.blurb,
    url: `${origin}/vendors/${v.slug}`,
    ...(v.coverUrl || v.logoUrl ? { image: v.coverUrl ?? v.logoUrl } : {}),
    ...(v.state ? { address: { "@type": "PostalAddress", addressLocality: v.area ?? undefined, addressRegion: v.state, addressCountry: "MY" } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  return (
    <div className="tone-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
      />
      <VendorViewCount slug={v.slug} />
      <SiteNav signedIn={Boolean(session?.user)} theme="light" />
      <div className="nav-space" aria-hidden="true" />

      <main className="vnd-page">
        <div className="wrap">
          <nav className="vnd-crumb" aria-label="Breadcrumb">
            <Link href="/vendors">Vendors</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/vendors?c=${CATEGORY_SLUG[v.category]}`}>{CATEGORY_LABEL[v.category]}</Link>
          </nav>

          <article className="vnd-profile">
            <div className="vnd-profile-cover">
              {v.coverUrl ? <img src={v.coverUrl} alt={`${v.name}'s work`} /> : <span className="vnd-cover-blank" aria-hidden="true" />}
            </div>

            <div className="vnd-profile-main">
              <header className="vnd-profile-head">
                <VendorLogo vendor={v} size={72} />
                <div>
                  <p className="kick">{CATEGORY_SINGULAR[v.category]}</p>
                  <h1>{v.name}</h1>
                  <p className="vnd-where">
                    <PinIcon width={15} height={15} />
                    {where}
                  </p>
                </div>
              </header>

              <p className="vnd-lede">{v.blurb}</p>
              {v.about && (
                <div className="vnd-about">
                  {v.about.split(/\n{2,}/).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}
            </div>

            <aside className="vnd-profile-side">
              <VendorContact v={v} />
              <p className="vnd-note">
                Say you found them on {COMPANY.brand}. {COMPANY.brand} lists vendors to help families
                find them; bookings and payments are between you and the vendor.
              </p>
            </aside>
          </article>

          {v.photos.length > 0 && (
            <section className="vnd-gallery" aria-label={`${v.name}'s work`}>
              {v.photos.map((url, i) => (
                <img key={url} src={url} alt={`${v.name}, photo ${i + 1}`} loading="lazy" decoding="async" />
              ))}
            </section>
          )}

          <p className="vnd-back">
            <Link href={`/vendors?c=${CATEGORY_SLUG[v.category]}`}>← More {CATEGORY_LABEL[v.category].toLowerCase()}</Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
