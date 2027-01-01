import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SiteNav } from "@/components/site/SiteNav";
import { JoinButton } from "@/components/planner/JoinButton";
import { findInvite } from "@/lib/planner/share";
import { withoutParentage } from "@/lib/slugify";

export const metadata: Metadata = {
  title: "A planner shared with you",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [session, share] = await Promise.all([auth(), findInvite(token)]);
  const me = session?.user?.id ?? null;
  const back = encodeURIComponent(`/join/${token}`);

  return (
    <div className="tone-cream dash-shell">
      <SiteNav signedIn={Boolean(me)} theme="light" />
      <div className="nav-space" aria-hidden="true" />
      <main className="dash-body">
        <div className="t join">
          {!share ? (
            <>
              <h1>This link no longer works</h1>
              <p className="muted">It has been used already, or it is more than 7 days old. Ask the person who sent it for a new one.</p>
              <Link className="btn btn-line" href={me ? "/dashboard" : "/login"}>{me ? "Go to my dashboard" : "Sign in"}</Link>
            </>
          ) : share.event.userId === me ? (
            <>
              <h1>This is your own planner</h1>
              <p className="muted">Send this link to {share.name}. It works once, so do not open it for them.</p>
              <Link className="btn btn-gold" href={`/dashboard/events/${share.event.id}`}>Back to my planner</Link>
            </>
          ) : (
            <>
              <h1>Help plan {withoutParentage(share.event.hostNames)}</h1>
              <p className="muted">
                {share.money
                  ? "You can see and update the guest list, the budget and the checklist."
                  : "You can see and update the guest list and the checklist."}
              </p>
              {me ? (
                <JoinButton token={token} />
              ) : (
                <>
                  <p className="muted">It is free. You only need an account, so that nobody else can see the family&rsquo;s list.</p>
                  <div className="join-do">
                    <Link className="btn btn-gold" href={`/signup?callbackUrl=${back}`}>Create an account</Link>
                    <Link className="btn btn-line" href={`/login?callbackUrl=${back}`}>I have one, sign in</Link>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
