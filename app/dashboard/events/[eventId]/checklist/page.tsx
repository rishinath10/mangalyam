import type { Metadata } from "next";
import Link from "next/link";
import { loadChecklist, plannerPage } from "@/lib/planner/access";
import { Checklist } from "@/components/planner/Checklist";
import { EventTabs } from "@/components/planner/EventTabs";
import { RemindToggle } from "@/components/planner/RemindToggle";

export const metadata: Metadata = { title: "Checklist" };

export default async function ChecklistPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await plannerPage(eventId, "checklist");
  const list = await loadChecklist(event.id);

  return (
    <>
      <Link href={event.host ? `/dashboard/events/${event.id}` : "/dashboard"} className="crumb">← {event.hostNames}</Link>
      <div className="page-head" style={{ marginTop: "1rem", marginBottom: "1.2rem" }}>
        <h1>Checklist</h1>
      </div>
      <EventTabs eventId={event.id} current="checklist" wedding host={event.host} money={event.money} />
      <Checklist eventId={event.id} tasks={list.tasks} wedding={list.wedding} />
      {event.host && <RemindToggle eventId={event.id} initial={event.remind} wedding />}
    </>
  );
}
