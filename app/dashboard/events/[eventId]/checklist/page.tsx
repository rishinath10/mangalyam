import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { requireEvent } from "@/lib/auth/ownership";
import { isUuid, loadChecklist } from "@/lib/planner/access";
import { Checklist } from "@/components/planner/Checklist";
import { EventTabs } from "@/components/planner/EventTabs";

export const metadata: Metadata = { title: "Checklist" };

export default async function ChecklistPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  if (!isUuid(eventId)) notFound();
  let event;
  try {
    ({ event } = await requireEvent(eventId));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
  if (event.eventType !== "wedding") notFound();
  const list = await loadChecklist(event.id);

  return (
    <>
      <Link href={`/dashboard/events/${event.id}`} className="crumb">← {event.hostNames}</Link>
      <div className="page-head" style={{ marginTop: "1rem", marginBottom: "1.2rem" }}>
        <h1>Checklist</h1>
      </div>
      <EventTabs eventId={event.id} current="checklist" wedding />
      <Checklist eventId={event.id} tasks={list.tasks} wedding={list.wedding} />
    </>
  );
}
