"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { VendorCategory } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { CATEGORY_SINGULAR, STATES, VENDOR_CATEGORIES } from "@/lib/vendors";

export interface VendorFormValues {
  name: string;
  category: VendorCategory;
  state: string;
  area: string;
  blurb: string;
  about: string;
  whatsapp: string;
  phone: string;
  email: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  website: string;
  published: boolean;
  featured: boolean;
  sortOrder: number;
}

const BLANK: VendorFormValues = {
  name: "",
  category: "planner",
  state: "",
  area: "",
  blurb: "",
  about: "",
  whatsapp: "",
  phone: "",
  email: "",
  instagram: "",
  tiktok: "",
  facebook: "",
  website: "",
  published: false,
  featured: false,
  sortOrder: 0,
};

export function VendorForm({ id, initial }: { id?: string; initial?: VendorFormValues }) {
  const router = useRouter();
  const [v, setV] = useState<VendorFormValues>(initial ?? BLANK);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const set = (patch: Partial<VendorFormValues>) => {
    setV((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  };

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(id ? `/api/admin/vendors/${id}` : "/api/admin/vendors", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, state: v.state || null, sortOrder: Number(v.sortOrder) || 0 }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = payload.details
          ? Object.values(payload.details as Record<string, string[]>).flat().join(" ")
          : null;
        setError(detail || payload.error || "That could not be saved.");
        return;
      }
      if (id) {
        setSaved(true);
        router.refresh();
      } else {
        // Straight on to the pictures: a listing without them is not finished.
        router.push(`/admin/vendors/${payload.id}`);
      }
    } catch {
      setError("Your changes did not reach us — check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.3rem" }}>
      {error && <p className="notice notice-bad" role="alert">{error}</p>}

      <div className="form-grid two">
        <Input
          id="vName"
          label="Business name"
          placeholder="Studio Lensa"
          maxLength={80}
          value={v.name}
          onChange={(e) => set({ name: e.target.value })}
        />
        <div className="field">
          <label htmlFor="vState">State</label>
          <select id="vState" value={v.state} onChange={(e) => set({ state: e.target.value })}>
            <option value="">Nationwide / not set</option>
            {STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="field-label">Category</span>
        <div className="chiprow">
          {VENDOR_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              aria-pressed={v.category === c}
              onClick={() => set({ category: c })}
            >
              {CATEGORY_SINGULAR[c]}
            </button>
          ))}
        </div>
      </div>

      <div className="form-grid two">
        <Input
          id="vArea"
          label="Area"
          placeholder="Klang"
          maxLength={60}
          hint="Shown under the name, next to the state."
          value={v.area}
          onChange={(e) => set({ area: e.target.value })}
        />
        <Input
          id="vOrder"
          label="Order"
          type="number"
          min={-999}
          max={999}
          hint="Lower shows first. Leave at 0 to sort by name."
          value={String(v.sortOrder)}
          onChange={(e) => set({ sortOrder: Number(e.target.value) })}
        />
      </div>

      <Input
        id="vBlurb"
        label="One-line description"
        placeholder="Candid wedding photography across the Klang Valley"
        maxLength={160}
        hint="On the card. Keep it to one line."
        value={v.blurb}
        onChange={(e) => set({ blurb: e.target.value })}
      />
      <Textarea
        id="vAbout"
        label="About (optional)"
        rows={5}
        maxLength={2000}
        hint="On their own page: what they do, packages, languages, how far they travel."
        value={v.about}
        onChange={(e) => set({ about: e.target.value })}
      />

      <div className="form-grid two">
        <Input
          id="vWa"
          label="WhatsApp number"
          placeholder="012-345 6789"
          inputMode="tel"
          maxLength={30}
          value={v.whatsapp}
          onChange={(e) => set({ whatsapp: e.target.value })}
        />
        <Input
          id="vPhone"
          label="Phone for calls"
          placeholder="012-345 6789"
          inputMode="tel"
          maxLength={30}
          value={v.phone}
          onChange={(e) => set({ phone: e.target.value })}
        />
        <Input
          id="vEmail"
          label="Email"
          placeholder="hello@studiolensa.my"
          inputMode="email"
          maxLength={120}
          value={v.email}
          onChange={(e) => set({ email: e.target.value })}
        />
        <Input
          id="vWeb"
          label="Website"
          placeholder="studiolensa.my"
          maxLength={300}
          value={v.website}
          onChange={(e) => set({ website: e.target.value })}
        />
        <Input
          id="vIg"
          label="Instagram"
          placeholder="@studiolensa"
          maxLength={200}
          value={v.instagram}
          onChange={(e) => set({ instagram: e.target.value })}
        />
        <Input
          id="vTt"
          label="TikTok"
          placeholder="@studiolensa"
          maxLength={200}
          value={v.tiktok}
          onChange={(e) => set({ tiktok: e.target.value })}
        />
        <Input
          id="vFb"
          label="Facebook"
          placeholder="facebook.com/studiolensa"
          maxLength={200}
          value={v.facebook}
          onChange={(e) => set({ facebook: e.target.value })}
        />
      </div>

      <div className="chiprow">
        <label className="check">
          <input type="checkbox" checked={v.published} onChange={(e) => set({ published: e.target.checked })} />
          <span>Show on the site</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={v.featured} onChange={(e) => set({ featured: e.target.checked })} />
          <span>Featured on the home page</span>
        </label>
      </div>

      <div style={{ display: "flex", gap: ".8rem", alignItems: "center" }}>
        <Button type="button" disabled={busy} onClick={save}>
          {busy ? "Saving…" : id ? "Save changes" : "Add vendor"}
        </Button>
        {saved && <span className="dim">Saved.</span>}
      </div>
    </div>
  );
}
