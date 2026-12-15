"use client";

import { useRouter } from "next/navigation";
import { STATES } from "@/lib/vendors";

/** Picking a state reloads the list for it, keeping the category tab. */
export function VendorStateFilter({ category, state }: { category: string | null; state: string | null }) {
  const router = useRouter();
  return (
    <label className="vnd-state">
      <span className="sr-only">State</span>
      <select
        value={state ?? ""}
        onChange={(e) => {
          const q = new URLSearchParams();
          if (category) q.set("c", category);
          if (e.target.value) q.set("s", e.target.value);
          const qs = q.toString();
          router.push(qs ? `/vendors?${qs}` : "/vendors", { scroll: false });
        }}
      >
        <option value="">All of Malaysia</option>
        {STATES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}
