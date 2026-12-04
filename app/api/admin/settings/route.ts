import { revalidateTag } from "next/cache";
import { z } from "zod";
import { badRequest, handle, parseBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { audit } from "@/lib/admin/audit";
import { saveSetting, setting, settingSchema, type SettingKey } from "@/lib/settings";
import { DESIGNS_TAG } from "@/lib/templates/design-store";

const KEYS = ["price_sen", "free_until", "banner", "hidden_designs", "rsvp_digest_enabled", "ga_id"] as const;
const body = z.object({ key: z.enum(KEYS), value: z.unknown() });

const LABEL: Record<SettingKey, string> = {
  price_sen: "Price",
  free_until: "Free-until date",
  banner: "Site banner",
  hidden_designs: "Hidden designs",
  rsvp_digest_enabled: "Evening reply summary",
  ga_id: "Google Analytics ID",
};

/** Saves one setting (or clears it with value: null) and records who did it. */
export async function PUT(req: Request) {
  return handle(async () => {
    const admin = await requireAdmin();
    const { key, value } = await parseBody(req, body);
    const before = setting(key) ?? null;
    let next: unknown = null;
    if (value !== null) {
      const parsed = settingSchema(key).safeParse(value);
      if (!parsed.success) throw badRequest(`That ${LABEL[key].toLowerCase()} is not valid.`, parsed.error.flatten());
      next = parsed.data;
    }
    await saveSetting(key, next as never, admin.email);
    if (key === "hidden_designs") revalidateTag(DESIGNS_TAG);
    await audit({
      actor: admin.email,
      action: "setting.change",
      targetType: "setting",
      targetId: key,
      summary: next === null ? `${LABEL[key]} reset to default` : `${LABEL[key]} changed`,
      meta: { before: before as never, after: next as never },
    });
    return { ok: true, value: next };
  });
}
