"use client";

import { DESIGN_KINDS, kindOf, type DesignKind } from "@/lib/templates/kinds";
import type { TemplateManifest } from "@/lib/templates/types";

/** Flat or 3D, with how many of each. Nothing at all when there is only one kind. */
export function KindTabs({
  designs,
  kind,
  onKind,
}: {
  designs: TemplateManifest[];
  kind: DesignKind;
  onKind: (kind: DesignKind) => void;
}) {
  const count = (k: DesignKind) => designs.filter((d) => kindOf(d) === k).length;
  if (DESIGN_KINDS.some((k) => count(k.kind) === 0)) return null;
  return (
    <div className="kind">
      <div className="kind-tabs" role="group" aria-label="Kind of card">
        {DESIGN_KINDS.map((k) => (
          <button key={k.kind} type="button" aria-pressed={kind === k.kind} onClick={() => onKind(k.kind)}>
            {k.label} <small>{count(k.kind)}</small>
          </button>
        ))}
      </div>
      <p className="kind-note">{DESIGN_KINDS.find((k) => k.kind === kind)?.note}</p>
    </div>
  );
}
