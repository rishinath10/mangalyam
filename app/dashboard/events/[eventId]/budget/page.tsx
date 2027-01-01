import type { Metadata } from "next";
import Link from "next/link";
import type { VendorCategory } from "@prisma/client";
import { loadBudget, plannerPage } from "@/lib/planner/access";
import { EVENT_COSTS, WEDDING_COSTS } from "@/lib/planner/budget";
import { todayInMalaysia } from "@/lib/planner/guests";
import { categoryCounts } from "@/lib/vendor-store";
import { Budget } from "@/components/planner/Budget";
import { EventTabs } from "@/components/planner/EventTabs";
import { RemindToggle } from "@/components/planner/RemindToggle";

export const metadata: Metadata = { title: "Budget" };

export default async function BudgetPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await plannerPage(eventId, "budget");
  const wedding = event.eventType === "wedding";
  const [{ total, items }, listed] = await Promise.all([loadBudget(event.id), categoryCounts()]);

  return (
    <>
      <Link href={event.host ? `/dashboard/events/${event.id}` : "/dashboard"} className="crumb">← {event.hostNames}</Link>
      <div className="page-head" style={{ marginTop: "1rem", marginBottom: "1.2rem" }}>
        <h1>Budget</h1>
      </div>
      <EventTabs eventId={event.id} current="budget" wedding={wedding} host={event.host} money={event.money} />
      <Budget
        eventId={event.id}
        total={total}
        items={items}
        ready={wedding ? WEDDING_COSTS : EVENT_COSTS}
        today={todayInMalaysia()}
        vendors={Object.keys(listed) as VendorCategory[]}
      />
      {event.host && items.length > 0 && <RemindToggle eventId={event.id} initial={event.remind} wedding={wedding} />}
    </>
  );
}
