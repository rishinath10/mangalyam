"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

/** Deleting asks twice: it takes the listing and every picture with it. */
export function VendorDelete({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/vendors/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/admin/vendors");
      router.refresh();
      return;
    }
    setError("Could not delete — try again.");
    setBusy(false);
  }

  return (
    <section className="panel">
      <h2 className="kick" style={{ marginBottom: ".6rem" }}>Remove</h2>
      <p className="dim" style={{ fontSize: "var(--t-sm)", marginBottom: ".9rem" }}>
        To take {name} off the site for now, untick “Show on the site” instead. Deleting removes the
        listing, its pictures and its numbers for good.
      </p>
      {error && <p className="notice notice-bad" role="alert">{error}</p>}
      {confirming ? (
        <div style={{ display: "flex", gap: ".6rem", alignItems: "center", flexWrap: "wrap" }}>
          <Button type="button" variant="danger" size="sm" disabled={busy} onClick={remove}>
            {busy ? "Deleting…" : `Yes, delete ${name}`}
          </Button>
          <Button type="button" variant="line" size="sm" disabled={busy} onClick={() => setConfirming(false)}>
            Keep it
          </Button>
        </div>
      ) : (
        <Button type="button" variant="danger" size="sm" onClick={() => setConfirming(true)}>
          Delete vendor
        </Button>
      )}
    </section>
  );
}
