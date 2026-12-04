import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { loadSettings, setting } from "@/lib/settings";
import { freeUntil as freeUntilDate } from "@/lib/launch";
import { systemHealth } from "@/lib/admin/health";
import { TEMPLATE_MANIFESTS } from "@/lib/templates/registry";
import { allCustomDesigns } from "@/lib/templates/design-store";
import { AnalyticsSettings, BannerSettings, DesignSettings, EmailSettings, OfferSettings, PricingSettings } from "@/components/admin/SettingsForm";
import { gaId } from "@/lib/analytics/ga";
import { COMPANY } from "@/lib/company";

export const dynamic = "force-dynamic";

function envPrice(): number | null {
  const v = Number(process.env.PRICE_STANDARD_SEN);
  return Number.isInteger(v) && v > 0 ? v : null;
}

export default async function AdminSettings() {
  const admin = await requireAdmin();
  await loadSettings();
  const [health, custom, usage] = await Promise.all([
    systemHealth(),
    allCustomDesigns(),
    db.invitation.groupBy({ by: ["templateId"], _count: true }),
  ]);
  const used = new Map(usage.map((u) => [u.templateId, u._count]));
  const hidden = new Set(setting("hidden_designs") ?? []);
  const designs = [...TEMPLATE_MANIFESTS, ...custom].map((m) => ({
    id: m.templateId,
    name: m.name,
    used: used.get(m.templateId) ?? 0,
    hidden: hidden.has(m.templateId),
    ready: Boolean(m.built),
  }));
  const until = freeUntilDate();
  const untilDay = until ? new Date(until.getTime() + 8 * 3_600_000).toISOString().slice(0, 10) : null;
  const priceOverride = setting("price_sen");
  const banner = setting("banner") ?? { enabled: false, text: "", link: "", tone: "gold" as const };

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="muted">Changes take effect immediately, no redeploy. Every change is recorded in the activity log.</p>
        </div>
      </div>

      <section className="panel set-panel">
        <h2>System health</h2>
        <ul className="health">
          {health.map((c) => (
            <li key={c.name} className={c.ok ? (c.warn ? "warn" : "ok") : "bad"}>
              <span className="dot" aria-hidden="true" />
              <b>{c.name}</b>
              <span>{c.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel set-panel">
        <h2>Price</h2>
        <PricingSettings priceSen={priceOverride ?? envPrice()} envPriceSen={envPrice()} overridden={priceOverride !== undefined} />
      </section>

      <section className="panel set-panel">
        <h2>Launch offer</h2>
        <OfferSettings freeUntil={untilDay} overridden={setting("free_until") !== undefined} />
      </section>

      <section className="panel set-panel">
        <h2>Site banner</h2>
        <BannerSettings banner={{ ...banner, link: banner.link ?? "" }} />
      </section>

      <section className="panel set-panel">
        <h2>Designs offered to customers</h2>
        <DesignSettings designs={designs} />
      </section>

      <section className="panel set-panel">
        <h2>Email</h2>
        <EmailSettings digestOn={setting("rsvp_digest_enabled") !== false} adminEmail={admin.email} />
      </section>

      <section className="panel set-panel">
        <h2>Google Analytics</h2>
        <AnalyticsSettings current={gaId()} builtIn={COMPANY.gaMeasurementId} overridden={setting("ga_id") !== undefined} />
      </section>
    </div>
  );
}
