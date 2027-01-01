import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { isAdmin } from "@/lib/auth/admin";
import { requireEvent } from "@/lib/auth/ownership";
import { invitationUsage } from "@/lib/entitlements";
import { occasionLabel } from "@/lib/ceremonies";
import { EVENT_TYPE_LABELS } from "@/lib/events";
import { formatShortDate, formatTimeRange } from "@/lib/format";
import { whatsappLink } from "@/lib/company";
import { isPurchasable, priceLabel } from "@/lib/pricing";
import { siteUrl } from "@/lib/email/send";
import { freeUntilLabel } from "@/lib/launch";
import { resolveAccentColor } from "@/lib/templates/registry";
import { withFigures } from "@/lib/typography";
import { AddInvitationForm } from "@/components/dashboard/AddInvitationForm";
import { PaidReturn } from "@/components/dashboard/PaidReturn";
import { PurchasePanel } from "@/components/dashboard/PurchasePanel";
import { CopyLink } from "@/components/share/CopyLink";
import { EventTabs } from "@/components/planner/EventTabs";
import { SharePlanner } from "@/components/planner/SharePlanner";
import { PlannerHome } from "@/components/planner/PlannerHome";
import { loadBudget, loadChecklist, loadGuests } from "@/lib/planner/access";
import { budgetSummary } from "@/lib/planner/budget";
import { checklistSummary } from "@/lib/planner/checklist";
import { daysUntil, guestSummary, todayInMalaysia } from "@/lib/planner/guests";

type Params = {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ paid?: string; cancelled?: string }>;
};

export default async function EventPage({ params, searchParams }: Params) {
  const { eventId } = await params;
  const query = await searchParams;

  // requireEvent throws a 404 ApiError for an event the caller does not own;
  // in a page that has to become Next's notFound(), not a JSON body.
  let event;
  try {
    ({ event } = await requireEvent(eventId));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  const usage = await invitationUsage(event.id, event.entitlement);
  const admin = await isAdmin();
  const invitations = await db.invitation.findMany({
    where: { eventId: event.id },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { rsvps: true } } },
  });

  // The countdown is to the next ceremony, or the last once all have passed.
  const dated = invitations
    .filter((i) => i.date)
    .map((i) => ({
      label: occasionLabel(i.ceremonyType, i.customCeremonyName, event.eventType),
      date: i.date!.toISOString().slice(0, 10),
    }));
  const next = dated.find((d) => daysUntil(d.date) >= 0) ?? dated.at(-1) ?? null;
  const wedding = event.eventType === "wedding";
  const [list, budget, checklist, shares] = await Promise.all([
    loadGuests(event.id),
    loadBudget(event.id),
    wedding ? loadChecklist(event.id) : null,
    db.plannerShare.findMany({
      where: { eventId: event.id, OR: [{ acceptedAt: { not: null } }, { expiresAt: { gt: new Date() } }] },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const canAdd = usage.remaining > 0;
  const freeUntil = freeUntilLabel();
  const only = invitations.length === 1 ? invitations[0] : null;

  return (
    <>
      <Link href="/dashboard" className="crumb">
        ← All events
      </Link>

      <div className="page-head" style={{ marginTop: "1rem" }}>
        <div>
          <p className="kick">{EVENT_TYPE_LABELS[event.eventType]}</p>
          <h1 style={{ marginTop: ".3rem" }}>{event.hostNames}</h1>
          <p>
            {withFigures(String(usage.used))} of {withFigures(String(usage.limit))} invitation
            {usage.used === 1 ? "" : "s"} used
            {!event.entitlement && (freeUntil ? " · not published yet" : " · not paid yet")}
          </p>
        </div>
      </div>

      <EventTabs eventId={event.id} current="home" wedding={wedding} />
      <PlannerHome
        eventId={event.id}
        next={next}
        summary={guestSummary(list.guests, list.replies)}
        budget={budgetSummary(budget.total, budget.items, todayInMalaysia())}
        checklist={checklist && checklistSummary(checklist.tasks)}
      />
      <SharePlanner
        eventId={event.id}
        hostNames={event.hostNames}
        wedding={wedding}
        people={shares.map((s) => ({ id: s.id, name: s.name, money: s.money, joined: Boolean(s.acceptedAt) }))}
      />

      {query.paid && !freeUntil && (
        <PaidReturn
          eventId={event.id}
          paid={Boolean(event.entitlement)}
          invitation={
            only && {
              id: only.id,
              live: only.status === "published",
              url: siteUrl(`/i/${only.slug}`),
              title: event.hostNames,
              message: `You are invited: ${occasionLabel(only.ceremonyType, only.customCeremonyName, event.eventType)}.`,
            }
          }
        />
      )}
      {query.cancelled && (
        <p className="notice notice-bad" style={{ marginBottom: "1.5rem" }}>
          Checkout was cancelled. Nothing has been charged.
        </p>
      )}

      {!event.entitlement && freeUntil && (
        <section style={{ marginBottom: "2.6rem" }}>
          <p className="notice notice-good" style={{ maxWidth: "60ch" }}>
            <b>Publishing is free until {withFigures(freeUntil)}.</b> Open your invitation
            below and publish it from the Share tab — nothing to pay, and it stays live
            after the offer ends. The offer is one free invitation for each account.
          </p>
        </section>
      )}

      {!event.entitlement && !freeUntil && !query.paid && (
        <section style={{ marginBottom: "2.6rem" }}>
          <h2 style={{ fontSize: "var(--t-md)", marginBottom: "1rem" }}>Pay to publish</h2>
          <p className="muted" style={{ fontSize: "var(--t-sm)", marginBottom: "1.2rem", maxWidth: "56ch" }}>
            You can build and preview without paying. Payment is what lets you publish and
            share — one payment for this event, no subscription.
          </p>
          {/* An admin can publish this already. The checkout stays on the page
              rather than being hidden, because testing it is the other half of
              why the account exists. */}
          {admin && (
            <p className="notice notice-good" style={{ marginBottom: "1.2rem" }}>
              Publishing is unlocked on this account, so you can go live without paying.
              Checkout below still works if you want to test it end to end.
            </p>
          )}
          <PurchasePanel eventId={event.id} purchasable={isPurchasable()} priceLabel={priceLabel()} />
        </section>
      )}

      <h2 style={{ fontSize: "var(--t-md)", marginBottom: "1rem" }}>Invitations</h2>

      {invitations.length === 0 ? (
        <p className="t dim" style={{ fontSize: "var(--t-sm)" }}>
          No invitation yet. Add it below.
        </p>
      ) : (
        <div className="stack">
          {invitations.map((invitation) => {
            const accent = resolveAccentColor(
              invitation.templateId,
              invitation.ceremonyType,
              invitation.accentKey,
            );
            const label = occasionLabel(invitation.ceremonyType, invitation.customCeremonyName, event.eventType);
            const when = [
              formatShortDate(invitation.date ? invitation.date.toISOString().slice(0, 10) : null),
              formatTimeRange(invitation.startTime, invitation.endTime),
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div key={invitation.id} className="row-wrap">
                <Link href={`/dashboard/invitations/${invitation.id}`} className="t t--lift row-card">
                  <span className="swatch" style={{ background: accent }} aria-hidden="true" />
                  <span className="body">
                    <b>{label}</b>
                    <span>{when || "No date set yet"}</span>
                  </span>
                  {invitation._count.rsvps > 0 && (
                    <span className="dim" style={{ fontSize: "var(--t-sm)", whiteSpace: "nowrap" }}>
                      {withFigures(String(invitation._count.rsvps))} repl
                      {invitation._count.rsvps === 1 ? "y" : "ies"}
                    </span>
                  )}
                  {invitation.status === "published" ? (
                    <span className="pill pill-live">
                      <i className="live-dot" aria-hidden="true" />
                      Live
                    </span>
                  ) : (
                    <span className="pill pill-draft">Draft</span>
                  )}
                </Link>
                {invitation.status === "published" && <CopyLink path={`/i/${invitation.slug}`} />}
              </div>
            );
          })}
        </div>
      )}

      <div className="t" style={{ marginTop: "2.4rem" }}>
        <h2 style={{ fontSize: "var(--t-md)" }}>Add an invitation</h2>
        {canAdd ? (
          <div style={{ marginTop: "1.2rem" }}>
            <AddInvitationForm eventId={event.id} eventType={event.eventType} />
          </div>
        ) : (
          <>
            <p className="muted" style={{ marginTop: ".6rem", maxWidth: "56ch" }}>
              {event.entitlement
                ? "Another ceremony, or something made for you? Tell us on WhatsApp and we will set it up with a price."
                : freeUntil
                  ? "Your invitation is listed above. Tap it to edit. Publish it first, and more can be added to this event after that."
                  : "Once your first invitation is published, you can add one for another ceremony."}
            </p>
            {event.entitlement && (
              <a
                className="btn btn-line"
                style={{ marginTop: "1.1rem" }}
                href={whatsappLink(`Hi Mangalyam, I would like another invitation for ${event.hostNames}.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ask on WhatsApp
              </a>
            )}
          </>
        )}
      </div>
    </>
  );
}
