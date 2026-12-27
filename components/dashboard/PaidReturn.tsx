"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LiveMoment } from "@/components/share/LiveMoment";

/** Seconds between looks: quick at first, then patient. Bank transfers can take minutes. */
const WAITS = [0, 2, 3, 4, 6, 8, 10, 15, 20, 30, 30, 30, 60, 60, 60];

/**
 * What a customer sees on coming back from Stripe. Until the payment is
 * confirmed there is no pay button here: the money may already be on its way,
 * and nobody should be invited to pay twice.
 */
export function PaidReturn({
  eventId,
  paid,
  invitation,
}: {
  eventId: string;
  paid: boolean;
  invitation: { id: string; live: boolean; url: string; title: string; message: string } | null;
}) {
  const router = useRouter();
  const [state, setState] = useState<"checking" | "waiting" | "none">("checking");

  useEffect(() => {
    if (paid) {
      // A reload or a bookmark should show the ordinary page.
      history.replaceState(null, "", location.pathname);
      return;
    }
    let stopped = false;
    let timer: number;
    const look = async (i: number) => {
      const res = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      }).catch(() => null);
      const body = res?.ok ? await res.json().catch(() => null) : null;
      if (stopped) return;
      if (body?.state === "paid") return router.refresh();
      if (body?.state === "none" || body?.state === "open") return setState("none");
      if (i > 2) setState("waiting");
      if (i + 1 < WAITS.length) timer = window.setTimeout(() => look(i + 1), WAITS[i + 1] * 1000);
    };
    look(0);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [eventId, paid, router]);

  if (paid && invitation?.live) {
    return (
      <section style={{ marginBottom: "2.6rem" }}>
        <p className="notice notice-good" style={{ marginBottom: "1rem" }}>
          Payment received, thank you. A receipt is on its way to your email.
        </p>
        <LiveMoment url={invitation.url} title={invitation.title} message={invitation.message}>
          <Link className="btn btn-quiet" href={`/dashboard/invitations/${invitation.id}`}>
            Keep editing
          </Link>
        </LiveMoment>
      </section>
    );
  }

  if (paid) {
    return (
      <p className="notice notice-good" style={{ marginBottom: "1.5rem" }}>
        <b>Payment received, thank you.</b>{" "}
        {invitation
          ? "Your invitation still needs a date and a venue. Add them, then publish it from the Share tab. There is nothing more to pay."
          : "Add your invitation below and publish it from the Share tab. There is nothing more to pay."}{" "}
        {invitation && (
          <Link className="inline-link" href={`/dashboard/invitations/${invitation.id}`}>
            Finish my invitation
          </Link>
        )}
      </p>
    );
  }

  if (state === "none") {
    return (
      <p className="notice notice-warn" style={{ marginBottom: "1.5rem" }}>
        We could not find a finished payment for this event.{" "}
        <a className="inline-link" href={`/dashboard/events/${eventId}`}>
          Go back to pay
        </a>
      </p>
    );
  }

  return (
    <p className="notice notice-good" role="status" style={{ marginBottom: "1.5rem" }}>
      {state === "checking" ? (
        <>
          <b>Confirming your payment…</b> This takes a few seconds. Please keep this page open.
        </>
      ) : (
        <>
          <b>Your bank is still confirming the payment.</b> This can take a few minutes. Please do not pay again: you can
          close this page, and we will email you as soon as it clears.
        </>
      )}
    </p>
  );
}
