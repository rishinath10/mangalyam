import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { requireEvent } from "@/lib/auth/ownership";
import { occasionLabel } from "@/lib/ceremonies";
import { db } from "@/lib/db";
import { formatEventDate, splitHostNames } from "@/lib/format";
import { isUuid, loadGuests } from "@/lib/planner/access";
import { EventTabs } from "@/components/planner/EventTabs";
import { GuestList } from "@/components/planner/GuestList";

export const metadata: Metadata = { title: "Guests" };

export default async function GuestsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  if (!isUuid(eventId)) notFound();
  let event;
  try {
    ({ event } = await requireEvent(eventId));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  const [data, invitations] = await Promise.all([
    loadGuests(event.id),
    db.invitation.findMany({
      where: { eventId: event.id, status: "published" },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
  ]);
  const [one, two] = splitHostNames(event.hostNames);

  return (
    <>
      <Link href={`/dashboard/events/${event.id}`} className="crumb">← {event.hostNames}</Link>
      <div className="page-head" style={{ marginTop: "1rem", marginBottom: "1.2rem" }}>
        <h1>Guests</h1>
      </div>
      <EventTabs eventId={event.id} current="guests" wedding={event.eventType === "wedding"} />
      <GuestList
        eventId={event.id}
        hostNames={event.hostNames}
        sides={two ? [one, two] : null}
        guests={data.guests}
        replies={data.replies}
        invitations={invitations.map((i) => ({
          id: i.id,
          label: occasionLabel(i.ceremonyType, i.customCeremonyName, event.eventType),
          slug: i.slug,
          dateLabel: formatEventDate(i.date ? i.date.toISOString().slice(0, 10) : null),
        }))}
      />
    </>
  );
}
