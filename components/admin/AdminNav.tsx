"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview", icon: "◈" },
  { href: "/admin/visitors", label: "Visitors", icon: "◐" },
  { href: "/admin/customers", label: "Customers", icon: "◉" },
  { href: "/admin/invitations", label: "Invitations", icon: "✉" },
  { href: "/admin/payments", label: "Payments", icon: "◎" },
  { href: "/admin/designs", label: "Designs", icon: "◇" },
  { href: "/admin/quotes", label: "Quotes", icon: "✎" },
  { href: "/admin/vendors", label: "Vendors", icon: "✦" },
  { href: "/admin/activity", label: "Activity log", icon: "☰" },
  { href: "/admin/settings", label: "Settings", icon: "⚙" },
];

/** The admin sections. Active by path prefix, so a customer page lights "Customers". */
export function AdminNav() {
  const path = usePathname() ?? "/admin";
  return (
    <nav className="adm-nav" aria-label="Admin sections">
      {LINKS.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? "on" : undefined} aria-current={active ? "page" : undefined}>
            <span className="ic" aria-hidden="true">{l.icon}</span>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
