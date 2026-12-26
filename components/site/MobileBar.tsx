"use client";

import Link from "next/link";

const PATHS = {
  home: "M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.2H9v5.2H5.5A1.5 1.5 0 0 1 4 19z",
  designs: "M4.5 5.5h9v14h-9zM13.5 7.6l5.6 1.5-3 11.2-2.6-.7",
  pricing: "M4 12.4V5.5A1.5 1.5 0 0 1 5.5 4h6.9l7.6 7.6a1.5 1.5 0 0 1 0 2.1l-6.3 6.3a1.5 1.5 0 0 1-2.1 0zM8.4 8.4h.01",
  account: "M12 12.2a3.9 3.9 0 1 0 0-7.8 3.9 3.9 0 0 0 0 7.8zM4.8 20c.7-3.4 3.6-5.2 7.2-5.2s6.5 1.8 7.2 5.2",
};
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export type BarTab = "home" | "designs" | "pricing" | "account" | null;

/**
 * The phone's bottom bar: the five places people go, in reach of a thumb,
 * with Create in gold in the middle. Account opens the full menu, which is
 * where vendors, occasions and help live. Hidden on wide screens by CSS.
 */
export function MobileBar({ current, light, open, onAccount, onGo }: { current: BarTab; light: boolean; open: boolean; onAccount: () => void; onGo: () => void }) {
  const is = (t: BarTab) => (!open && current === t ? "true" : undefined);
  return (
    <nav className={light ? "mbar mbar--light" : "mbar"} aria-label="Quick links" onClick={(e) => (e.target as Element).closest("a") && onGo()}>
      <Link href="/#top" aria-current={is("home")}><Icon d={PATHS.home} />Home</Link>
      <Link href="/#designs" aria-current={is("designs")}><Icon d={PATHS.designs} />Designs</Link>
      <Link href="/create" className="mbar-new">
        <span>
          {/* The star from the logo, in the same drawing as the header's. */}
          <svg className="mbar-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z" />
          </svg>
        </span>
        Create
      </Link>
      <Link href="/#pricing" aria-current={is("pricing")}><Icon d={PATHS.pricing} />Pricing</Link>
      <button type="button" onClick={onAccount} aria-expanded={open} aria-controls="nav-sheet" aria-current={open ? "true" : is("account")}>
        <Icon d={PATHS.account} />Account
      </button>
    </nav>
  );
}
