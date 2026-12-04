"use client";

import { ScrollReveal } from "@/components/motion/primitives";
import { alignClasses, type SectionProps } from "@/components/templates/sections/types";
import { isWeddingEvent } from "@/lib/events";
import { splitHostNames } from "@/lib/format";

/**
 * "With the blessings of" — both families' parents, on every ceremony of a
 * wedding. Each side is labelled with the person it belongs to rather than
 * "bride" and "groom", because the order the names were typed in says
 * nothing about which is which. A side with no names is left out; with none
 * at all, the whole section is.
 */
export function Parents({ invitation, Mark, align }: SectionProps) {
  if (!isWeddingEvent(invitation.eventType)) return null;
  const [one, two] = splitHostNames(invitation.couple.hostNames);
  const names = [one, two];
  const sides = (invitation.couple.parents ?? [])
    .map((p, i) => ({ who: names[i], father: p.father?.trim() || null, mother: p.mother?.trim() || null }))
    .filter((p) => p.father || p.mother);
  if (sides.length === 0) return null;
  const a = alignClasses(align);

  return (
    <section className={`px-6 py-14 ${a.text}`} aria-labelledby="parents-heading">
      <ScrollReveal>
        <Mark className={`h-8 w-8 text-[var(--ds-accent)] opacity-70 ${a.block}`} />
        <h2 id="parents-heading" className="mt-5 text-[11px] uppercase tracking-[0.36em] text-[var(--ds-ink-muted)]">
          With the blessings of
        </h2>
      </ScrollReveal>
      <div className={`mt-7 grid max-w-xl gap-8 ${sides.length === 2 ? "sm:grid-cols-2" : ""} ${a.block}`}>
        {sides.map((s, i) => (
          <ScrollReveal key={i} delay={0.1 + i * 0.1}>
            <div>
              {s.who && (
                <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--ds-accent)]">{s.who}&rsquo;s parents</p>
              )}
              <p className="mt-2 font-[family-name:var(--ds-font-display)] text-xl leading-snug text-[var(--ds-ink)]">
                {s.father}
                {s.father && s.mother && <span className="block text-base italic text-[var(--ds-ink-muted)]">&amp;</span>}
                {s.mother && <span className="block">{s.mother}</span>}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
