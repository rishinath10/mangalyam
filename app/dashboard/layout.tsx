import Link from "next/link";
import { auth } from "@/lib/auth";
import { Particles } from "@/components/site/Particles";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { COMPANY } from "@/lib/company";
import { db } from "@/lib/db";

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
    <div className="tone-dark dash-shell">
      <Particles />

      <header className="dash-bar">
        <div className="dash-bar-in">
          <Link href="/dashboard" className="nav-brand">
            <span className="wm">{COMPANY.wordmark}</span>
            <span className="tg">Celebrations that last a lifetime</span>
          </Link>
          <span className="dim dash-email">{session?.user?.email}</span>
          <SignOutButton />
        </div>
      </header>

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
