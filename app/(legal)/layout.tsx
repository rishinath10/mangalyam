import { auth } from "@/lib/auth";
import { SiteNav } from "@/components/site/SiteNav";
import type { ReactNode } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/site/SiteFooter";

/**
 * The legal pages share a plain reading layout: one column, generous measure,
 * no ornament. Somebody reaches these because they want an answer about their
 * money or their data, and decoration between them and it is an obstacle.
 */
export default async function LegalLayout({ children }: { children: ReactNode }) {
  const signedIn = Boolean((await auth())?.user);
  return (
    <div className="tone-dark">
      <SiteNav signedIn={signedIn} />
      <div className="nav-space" aria-hidden="true" />

      <main className="legal">
        {children}

        <nav className="legal-more" aria-label="Other policies">
          <Link href="/terms">Terms of Service</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/refunds">Refund Policy</Link>
        </nav>
      </main>

      <SiteFooter />
    </div>
  );
}
