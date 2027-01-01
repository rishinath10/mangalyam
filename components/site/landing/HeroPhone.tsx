import { DesignCard } from "@/components/site/DesignCard";
import type { TemplateManifest } from "@/lib/templates/types";

const cardOf = (d: TemplateManifest) =>
  d.eventTypes.includes("wedding")
    ? { coupleLine: "Ashwin & Kalyani", ceremonyLabel: "Muhurtham" }
    : { coupleLine: "The Kumar Family", ceremonyLabel: "Housewarming" };

/**
 * A phone in which an invitation opens by itself: the temple doors swing, the
 * painted cover is behind them, and after a while they close and it plays
 * again. All CSS, so it costs the first screen no script. Decorative: the
 * designs further down are where one can really be opened.
 */
export function HeroPhone({ main, sides }: { main: TemplateManifest; sides: TemplateManifest[] }) {
  return (
    <div className="lp-stage" aria-hidden="true">
      {sides.map((d, i) => (
        <span key={d.templateId} className="lp-side" data-pos={i}>
          <DesignCard design={d} {...cardOf(d)} />
        </span>
      ))}
      <div className="ph lp-phone">
        <div className="ph-screen">
          <DesignCard design={main} {...cardOf(main)} />
          <span className="lp-door" data-leaf="l" />
          <span className="lp-door" data-leaf="r" />
          <span className="lp-seal">
            <b>
              Ashwin <i>&amp;</i> Kalyani
            </b>
            <small>Tap to open</small>
          </span>
        </div>
      </div>
    </div>
  );
}
