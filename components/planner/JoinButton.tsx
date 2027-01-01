"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export function JoinButton({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function join() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) return router.replace(`/dashboard/events/${json.eventId}/guests`);
      setError(json.error ?? "That did not work. Please try again.");
    } catch {
      setError("Could not reach Mangalyam. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <>
      {error && <p className="notice notice-bad" role="alert">{error}</p>}
      <Button type="button" disabled={busy} onClick={join}>{busy ? "Opening…" : "Open the planner"}</Button>
    </>
  );
}
