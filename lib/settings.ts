import { z } from "zod";
import { db } from "@/lib/db";

/**
 * Settings the owner changes from the admin, without a deploy.
 *
 * Each key has a schema here; a stored value that fails it is ignored, so one
 * bad row falls back to the environment rather than breaking checkout. A key
 * with no row also falls back — the environment stays the default, the admin
 * is an override on top of it.
 *
 * Read synchronously from an in-process cache, because the price and the
 * launch offer are read by synchronous helpers all over the app. The cache is
 * loaded at boot (instrumentation.ts), replaced immediately by a write from
 * this process, and refreshed in the background every half minute as a
 * backstop. The site runs as one container, so a write here is seen at once.
 */

export const BANNER_TONES = ["gold", "wine", "green"] as const;

const SCHEMAS = {
  /** Sen. Null clears the override and the environment's price applies. */
  price_sen: z.number().int().min(100).max(1_000_000),
  /** YYYY-MM-DD (last free day, Malaysia time) or "off". */
  free_until: z.union([z.literal("off"), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  banner: z.object({
    enabled: z.boolean(),
    text: z.string().trim().max(160),
    link: z.string().trim().max(300).optional().default(""),
    tone: z.enum(BANNER_TONES).default("gold"),
  }),
  hidden_designs: z.array(z.string().max(80)).max(200),
  rsvp_digest_enabled: z.boolean(),
  /** A GA4 Measurement ID, or "off" to switch Google Analytics off. */
  ga_id: z.union([z.literal("off"), z.string().trim().toUpperCase().regex(/^G-[A-Z0-9]{4,16}$/)]),
} as const;

export type SettingKey = keyof typeof SCHEMAS;
export type SettingValue<K extends SettingKey> = z.infer<(typeof SCHEMAS)[K]>;
type Cache = { [K in SettingKey]?: SettingValue<K> };

const STALE_MS = 30_000;
let cache: Cache = {};
let loadedAt = 0;
let refreshing: Promise<void> | null = null;

export function settingSchema<K extends SettingKey>(key: K) {
  return SCHEMAS[key];
}

/** Reads every row into the cache. Safe to call often; concurrent calls share one query. */
export function loadSettings(): Promise<void> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const rows = await db.siteSetting.findMany();
      const next: Cache = {};
      for (const row of rows) {
        const key = row.key as SettingKey;
        const schema = SCHEMAS[key];
        if (!schema) continue;
        const parsed = schema.safeParse(row.value);
        if (parsed.success) (next as Record<string, unknown>)[key] = parsed.data;
        else console.error(`[settings] ignoring invalid value for ${key}`);
      }
      cache = next;
      loadedAt = Date.now();
    } catch (err) {
      // Database unreachable: keep the last good values, try again next read.
      console.error("[settings] could not load:", (err as Error).message);
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/** The current override, or undefined when none is set. Never blocks. */
export function setting<K extends SettingKey>(key: K): SettingValue<K> | undefined {
  if (Date.now() - loadedAt > STALE_MS) void loadSettings();
  return cache[key] as SettingValue<K> | undefined;
}

/** For server components that can wait: fresh values, then the same read. */
export async function settingFresh<K extends SettingKey>(key: K): Promise<SettingValue<K> | undefined> {
  if (Date.now() - loadedAt > STALE_MS) await loadSettings();
  return cache[key] as SettingValue<K> | undefined;
}

/** Saves (or with null, clears) one setting and updates the cache at once. */
export async function saveSetting<K extends SettingKey>(key: K, value: SettingValue<K> | null, by: string) {
  if (value === null) {
    await db.siteSetting.deleteMany({ where: { key } });
    const next = { ...cache };
    delete next[key];
    cache = next;
    return;
  }
  const parsed = SCHEMAS[key].parse(value);
  await db.siteSetting.upsert({
    where: { key },
    create: { key, value: parsed as object, updatedBy: by },
    update: { value: parsed as object, updatedBy: by },
  });
  cache = { ...cache, [key]: parsed };
}

/** Every override with who set it, for the settings page. */
export async function settingRows() {
  return db.siteSetting.findMany({ orderBy: { key: "asc" } });
}
