import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { VendorCategory } from "@prisma/client";
import { ApiError } from "@/lib/api";
import { requireEvent } from "@/lib/auth/ownership";
import { isUuid, loadBudget } from "@/lib/planner/access";
import { EVENT_COSTS, WEDDING_COSTS } from "@/lib/planner/budget";
import { todayInMalaysia } from "@/lib/planner/guests";
import { categoryCounts } from "@/lib/vendor-store";
import { Budget } from "@/components/planner/Budget";
import { EventTabs } from "@/components/planner/EventTabs";

export const metadata: Metadata = { title: "Budget" };

export default async function BudgetPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  if (!isUuid(eventId)) notFound();
  let event;
  try {
    ({ event } = await requireEvent(eventId));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
  const wedding = event.eventType === "wedding";
  const [{ total, items }, listed] = await Promise.all([loadBudget(event.id), categoryCounts()]);

  return (
    <>
      <Link href={`/dashboard/events/${event.id}`} className="crumb">← {event.hostNames}</Link>
      <div className="page-head" style={{ marginTop: "1rem", marginBottom: "1.2rem" }}>
        <h1>Budget</h1>
      </div>
      <EventTabs eventId={event.id} current="budget" wedding={wedding} />
      <Budget
        eventId={event.id}
        total={total}
        items={items}
        ready={wedding ? WEDDING_COSTS : EVENT_COSTS}
        today={todayInMalaysia()}
        vendors={Object.keys(listed) as VendorCategory[]}
      />
    </>
  );
}
