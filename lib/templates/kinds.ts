import { OPENING_STYLES } from "@/lib/validation";
import type { TemplateManifest } from "@/lib/templates/types";

/**
 * The two kinds of card a family chooses between. Decided by the design
 * itself, never stored: a pop-up card is one that carries `art.popup`, so a
 * new one lands in the right place on every screen by itself. The covers that
 * only move with depth are flat cards: they do not stand up.
 */
export type DesignKind = "flat" | "popup";

export const DESIGN_KINDS: { kind: DesignKind; label: string; note: string }[] = [
  { kind: "flat", label: "Flat cards", note: "Painted covers that open like a printed invitation." },
  { kind: "popup", label: "3D pop-up cards", note: "Paper cards that stand up as they open. Drag to look around." },
];

export const kindOf = (design: TemplateManifest): DesignKind => (design.art?.popup ? "popup" : "flat");

/** How many ways this design can open. A pop-up card brings its own. */
export function openingCount(design: TemplateManifest): number {
  if (design.art?.popup) return 1;
  // The glide and the kolam need a cover with depth to move through.
  return design.art?.depth ? OPENING_STYLES.length : OPENING_STYLES.length - 2;
}
