import type { Metadata, Viewport } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { auth } from "@/lib/auth";
import { COMPANY } from "@/lib/company";
import { db } from "@/lib/db";

/**
 * What makes Mangalyam installable. It is set here and not for the whole site,
 * so a guest opening an invitation is never offered an app to install.
 */
export const metadata: Metadata = {
  manifest: "/app.webmanifest",
  appleWebApp: { capable: true, title: COMPANY.brand.replace(/\.my$/, ""), statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#FAF5EA" };

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const suspended = session?.user?.id
    ? (await db.user.findUnique({ where: { id: session.user.id }, select: { suspendedAt: true } }))?.suspendedAt
    : null;

  return (
    <div className="tone-cream dash-shell">

      <SiteNav signedIn theme="light" place="dashboard" />
      <div className="nav-space" aria-hidden="true" />

      <div className="dash-body">
        {suspended ? (
          <div className="wrap" style={{ maxWidth: 560 }}>
            <h1>Your account is paused</h1>
            <p className="muted" style={{ marginTop: ".8rem" }}>
              We have paused this account, so your invitations are not showing to guests right now. Nothing has been
              deleted. Please reply to any Mangalyam email or write to {COMPANY.email} and we will help.
            </p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
