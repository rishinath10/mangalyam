import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { COMPANY } from "@/lib/company";
import { Logo } from "@/components/site/Logo";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata = {
  title: `Admin · ${COMPANY.brand}`,
  // Belt and braces: this surface should never be indexed even if it somehow
  // became reachable without a session.
  robots: { index: false, follow: false },
};

/**
 * Every page under /admin renders inside this layout, so the guard here covers
 * the whole surface. The queries in lib/admin/queries.ts guard again on their
 * own — this layout decides what is *rendered*, and that file decides what is
 * *read*, which is the half that matters if a page is ever added without one.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let email: string;
  try {
    ({ email } = await requireAdmin());
  } catch {
    // requireAdmin throws a 404-shaped ApiError; in a page that becomes a real
    // 404, so a non-admin cannot tell the admin area exists at all.
    notFound();
  }

  return (
    <div className="tone-cream adm-shell">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand">
          <Logo tone="maroon" height={26} />
          <span className="adm-tag">Admin</span>
        </Link>
        <AdminNav />
        <div className="adm-side-foot">
          <Link href="/dashboard" className="adm-btn adm-btn-ghost adm-btn-sm">My dashboard</Link>
          <span className="adm-email" title={email}>{email}</span>
          <SignOutButton />
        </div>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
