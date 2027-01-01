import type { Metadata } from "next";
import Link from "next/link";
import { occasionLabel } from "@/lib/ceremonies";
import { db } from "@/lib/db";
import { withoutParentage } from "@/lib/slugify";
import { formatEventDate, splitHostNames } from "@/lib/format";
import { loadGuests, plannerPage } from "@/lib/planner/access";
import { EventTabs } from "@/components/planner/EventTabs";
import { GuestList } from "@/components/planner/GuestList";

export const metadata: Metadata = { title: "Guests" };

export default async function GuestsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await plannerPage(eventId, "guests");

  const [data, invitations] = await Promise.all([
    loadGuests(event.id),
    db.invitation.findMany({
      where: { eventId: event.id },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
      include: { settings: { select: { askMealPreference: true } } },
    }),
  ]);
  const [one, two] = splitHostNames(event.hostNames).map((n) => n && withoutParentage(n));
  const live = invitations.filter((i) => i.status === "published");

  return (
    <>
      <Link href={event.host ? `/dashboard/events/${event.id}` : "/dashboard"} className="crumb">← {event.hostNames}</Link>
      <div className="page-head" style={{ marginTop: "1rem", marginBottom: "1.2rem" }}>
        <h1>Guests</h1>
      </div>
      <EventTabs eventId={event.id} current="guests" wedding={event.eventType === "wedding"} host={event.host} money={event.money} />
      <GuestList
        eventId={event.id}
        hostNames={event.hostNames}
        host={event.host}
        sides={one && two ? [one, two] : null}
        mealAsked={invitations.some((i) => i.settings?.askMealPreference)}
        mealHref={event.host && invitations[0] ? `/dashboard/invitations/${invitations[0].id}` : null}
        guests={data.guests}
        replies={data.replies}
        invitations={live.map((i) => ({
          id: i.id,
          label: occasionLabel(i.ceremonyType, i.customCeremonyName, event.eventType),
          slug: i.slug,
          dateLabel: formatEventDate(i.date ? i.date.toISOString().slice(0, 10) : null),
        }))}
      />
    </>
  );
}
