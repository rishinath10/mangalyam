import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { VendorCard } from "@/components/site/VendorCard";
import { VendorStateFilter } from "@/components/site/VendorStateFilter";
import { COMPANY, whatsappLink } from "@/lib/company";
import { categoryCounts, publicVendors } from "@/lib/vendor-store";
import { CATEGORY_LABEL, CATEGORY_SLUG, STATES, VENDOR_CATEGORIES, categoryFromSlug } from "@/lib/vendors";

export const dynamic = "force-dynamic";

type Search = { searchParams: Promise<{ c?: string; s?: string }> };

const stateFrom = (s?: string) => STATES.find((x) => x === s) ?? null;

export async function generateMetadata({ searchParams }: Search): Promise<Metadata> {
  const { c, s } = await searchParams;
  const category = categoryFromSlug(c);
  const state = stateFrom(s);
  const what = category ? CATEGORY_LABEL[category] : "Wedding & event vendors";
  const where = state ? ` in ${state}` : " in Malaysia";
  return {
    title: `${what}${where} · ${COMPANY.brand}`,
    description: `${what}${where} for Indian weddings and celebrations: planners, décor, photographers, caterers, mehendi and makeup, venues and music.`,
    alternates: { canonical: category ? `/vendors?c=${CATEGORY_SLUG[category]}` : "/vendors" },
  };
}

export default async function VendorsPage({ searchParams }: Search) {
  const { c, s } = await searchParams;
  const category = categoryFromSlug(c);
  const state = stateFrom(s);
  const [session, vendors, counts] = await Promise.all([
    auth(),
    publicVendors({ category, state }),
    categoryCounts(),
  ]);
  const total = Object.values(counts).reduce((a, n) => a + (n ?? 0), 0);

  const tab = (slug: string | null) => {
    const q = new URLSearchParams();
    if (slug) q.set("c", slug);
    if (state) q.set("s", state);
    const qs = q.toString();
    return qs ? `/vendors?${qs}` : "/vendors";
  };

  return (
    <div className="tone-cream">
      <SiteNav signedIn={Boolean(session?.user)} theme="light" />
      <div className="nav-space" aria-hidden="true" />

      <main className="vnd-page">
        <header className="wrap vnd-hero">
          <p className="kick">Featured vendors</p>
          <h1>The people who make the day</h1>
          <p>
            Planners, decorators, photographers, caterers and more, who know how our families
            celebrate. Message them directly — no middleman, no booking fee.
          </p>
        </header>

        <div className="wrap vnd-filters">
          <nav className="vnd-tabs" aria-label="Vendor categories">
            <Link href={tab(null)} aria-current={!category ? "page" : undefined}>
              All <span>{total}</span>
            </Link>
            {VENDOR_CATEGORIES.map((k) => (
              <Link key={k} href={tab(CATEGORY_SLUG[k])} aria-current={category === k ? "page" : undefined}>
                {CATEGORY_LABEL[k]} {counts[k] ? <span>{counts[k]}</span> : null}
              </Link>
            ))}
          </nav>
          <VendorStateFilter category={category ? CATEGORY_SLUG[category] : null} state={state} />
        </div>

        <section className="wrap vnd-grid-wrap">
          {vendors.length ? (
            <div className="vnd-grid">
              {vendors.map((v) => (
                <VendorCard key={v.id} vendor={v} />
              ))}
            </div>
          ) : (
            <div className="t vnd-empty">
              <h2>{category ? `${CATEGORY_LABEL[category]} coming soon` : "Vendors coming soon"}</h2>
              <p>
                We are adding trusted {category ? CATEGORY_LABEL[category].toLowerCase() : "vendors"}
                {state ? ` in ${state}` : ""} now.
                {(category || state) && (
                  <>
                    {" "}<Link href="/vendors">See every vendor</Link>.
                  </>
                )}
              </p>
            </div>
          )}
        </section>

        <section className="wrap vnd-join">
          <div className="t t--lit">
            <p className="kick">For vendors</p>
            <h2>Do you plan, decorate, photograph or cater?</h2>
            <p>
              Families come to {COMPANY.brand} to make their invitations. Be the name they find
              when they need the rest of the day.
            </p>
            <a
              className="btn btn-gold"
              href={whatsappLink(`Hi ${COMPANY.brand}, I run a wedding/events business and would like to be listed on the vendors page.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ask to be listed
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
