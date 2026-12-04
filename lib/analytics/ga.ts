import { COMPANY } from "@/lib/company";
import { setting } from "@/lib/settings";

/** The Google Analytics ID to load, or null when the owner has switched GA off. */
export function gaId(): string | null {
  const v = setting("ga_id");
  if (v === "off") return null;
  return v ?? COMPANY.gaMeasurementId ?? null;
}
