import { Mascot } from "@/components/mascot/Mascot";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth/ownership";
import { freeEventsFor, invitationLimitFor } from "@/lib/entitlements";
import { EVENT_TYPE_LABELS } from "@/lib/events";
import { withFigures } from "@/lib/typography";
import { freeUntilLabel, paidFromLabel } from "@/lib/launch";
import { priceLabel } from "@/lib/pricing";
import { CopyLink } from "@/components/share/CopyLink";
import { sharedWith } from "@/lib/planner/share";
import { InstallApp } from "@/components/dashboard/InstallApp";
import { DigestToggle } from "@/components/dashboard/DigestToggle";

export const metadata = { title: "Your events" };

export default async function DashboardPage() {
  const userId = await requireUserId();

  // An event is the owned, billed unit — this lists events, and invitations
  // live one level down inside each (a wedding may hold several, one per
  // ceremony; every other occasion holds exactly one).
  const events = await db.event.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      entitlement: true,
      _count: { select: { invitations: true } },
      invitations: {
        where: { status: "published" },
        select: { slug: true },
        orderBy: { publishedAt: "asc" },
      },
    },
  });

  const shared = await sharedWith(userId);

  const freeUntil = freeUntilLabel();
  const paidFrom = paidFromLabel();
  const price = priceLabel();
  const mine = await db.invitation.findMany({ where: { event: { userId } }, select: { privateTemplateId: true } });
  const extraEvents = Boolean(freeUntil) && events.length > freeEventsFor(mine);
  const me = await db.user.findUnique({ where: { id: userId }, select: { rsvpDigest: true } });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Your events</h1>
          <p>A wedding holds a separate invitation for every ceremony. Every other occasion holds one.</p>
        </div>
      </div>

      {extraEvents && (
        <p className="notice notice-warn" style={{ marginBottom: "1.4rem", maxWidth: "64ch" }}>
          <b>Our opening offer is one free invitation for each account, for one event.</b> Everything you have already
          published stays live, at no charge.
          {paidFrom && price && <> From {withFigures(paidFrom)}, each further event is {withFigures(price)}.</>}
        </p>
      )}

      {events.length + shared.length > 0 && <InstallApp />}
      {events.length > 0 && <DigestToggle initial={me?.rsvpDigest ?? true} />}

      {shared.length > 0 && (
        <section style={{ marginBottom: "2.4rem" }} aria-labelledby="shared-h">
          <h2 id="shared-h" style={{ fontSize: "var(--t-md)", marginBottom: "1rem" }}>Shared with you</h2>
          <div className="bento">
            {shared.map((s) => (
              <div key={s.id} className="t t--lift c4 ev-card">
                <p className="kick">{EVENT_TYPE_LABELS[s.event.eventType]}</p>
                <h3 style={{ fontSize: "var(--t-xl)", marginTop: ".4rem" }}>
                  <Link href={`/dashboard/events/${s.event.id}/guests`} className="ev-card-link">{s.event.hostNames}</Link>
                </h3>
                <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: ".6rem" }}>
                  {[
                    "Guests",
                    s.money ? "budget" : null,
                    s.event.eventType === "wedding" ? "checklist" : null,
                  ].filter(Boolean).join(", ")}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* There is one way to start an invitation, and it is the same one a
          visitor with no account uses: the wizard at /create. Keeping a second,
          shorter form here would mean two flows to hold in step with each
          other, and the short one always drifts behind. */}
      {events.length === 0 ? (
        <div className="t empty">
          <Mascot pose="sleep" height={140} />
          <h2>Nothing here yet</h2>
          <p>
            Build an e-invitation for any event you are holding — see it working
            on your own phone before you decide anything.
          </p>
          <div style={{ marginTop: "1.6rem" }}>
            <Link className="btn btn-gold" href="/create">
              Create an invitation
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="bento">
            {events.map((event) => {
              const limit = invitationLimitFor(event.entitlement);
              const used = event._count.invitations;
              const live = event.invitations[0];
              return (
                // A card with a link in it, not a card that is a link: the
                // copy button below has to be a button, and a button cannot
                // live inside an anchor.
                <div key={event.id} className="t t--lift c4 ev-card">
                  <p className="kick">{EVENT_TYPE_LABELS[event.eventType]}</p>
                  <h2 style={{ fontSize: "var(--t-xl)", marginTop: ".4rem" }}>
                    <Link href={`/dashboard/events/${event.id}`} className="ev-card-link">
                      {event.hostNames}
                    </Link>
                  </h2>
                  <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: ".6rem" }}>
                    {withFigures(String(used))} of {withFigures(String(limit))} invitation
                    {used === 1 ? "" : "s"}
                  </p>
                  {live ? (
                    <div className="ev-card-live">
                      <span className="pill pill-live">
                        <i className="live-dot" aria-hidden="true" />
                        Live
                      </span>
                      <CopyLink path={`/i/${live.slug}`} />
                    </div>
                  ) : (
                    <span className="pill pill-draft" style={{ marginTop: "1rem" }}>
                      {event.entitlement || freeUntil ? "Draft" : "Not paid yet"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="t" style={{ maxWidth: "30rem", marginTop: "2.4rem" }}>
            <h2 style={{ fontSize: "var(--t-md)" }}>Another occasion</h2>
            <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: ".6rem" }}>
              Each occasion is billed on its own, and starts the same way the
              first one did.
            </p>
            <div style={{ marginTop: "1.2rem" }}>
              <Link className="btn btn-line" href="/create">
                Start another invitation
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
