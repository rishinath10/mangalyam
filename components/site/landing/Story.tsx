"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { DesignCard } from "@/components/site/DesignCard";
import { Tick } from "@/components/site/Icons";
import type { TemplateManifest } from "@/lib/templates/types";

/** What is said beside the phone, in the order its screen changes. */
const STEPS = [
  { h: "Send one link on WhatsApp", p: "It arrives with a picture of your card. Nobody has to download anything." },
  { h: "See who is coming", p: "Guests reply in one tap, and your guest list counts itself." },
  { h: "Know what is paid, and what is next", p: "Your budget, every balance due, and a checklist dated from your muhurtham." },
];

/** Made-up guests. The four add up to the figures above them. */
const GUESTS = [
  { n: "Ravi Uncle", c: 4, yes: true },
  { n: "Meena Aunty", c: 3, yes: true },
  { n: "Suresh & family", c: 5, yes: true },
  { n: "Mr. Subramaniam", c: 2, yes: false },
];

const COUPLE = { coupleLine: "Ashwin & Kalyani", ceremonyLabel: "Muhurtham" };
const nth = (i: number) => ({ "--i": i }) as CSSProperties;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * The top of the home page and the story after it, as one scene.
 *
 * A phone rises from under the headline, settles in the middle of the screen
 * and stays there while its screen goes from the invitation, to the message on
 * WhatsApp, to the replies, to the budget. Only the scroll position is read
 * here; the stylesheet does the rest, on two values: --p, how far the phone has
 * travelled from the headline to its place, and data-step, what it is showing.
 *
 * Everything said is in the page from the start, so search engines, screen
 * readers and a browser without script all get the whole of it.
 */
export function Story({ designs, children }: { designs: TemplateManifest[]; children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = track.current, stage = pin.current, ph = phone.current;
    if (!t || !stage || !ph) return;
    let frame = 0;
    let steps = 1;

    const measure = () => {
      // Where the phone lies under the headline, and where it is going.
      const to = parseFloat(getComputedStyle(ph).getPropertyValue("--rest")) || 0;
      const rest = to > 0 ? to : (stage.offsetHeight - ph.offsetHeight) / 2 + 24;
      stage.style.setProperty("--travel", `${Math.round(rest - ph.offsetTop)}px`);
      steps = (t.offsetHeight - stage.offsetHeight) / (STEPS.length + 0.25);
      read();
    };
    const read = () => {
      frame = 0;
      const y = clamp(-t.getBoundingClientRect().top / steps, 0, STEPS.length);
      stage.style.setProperty("--p", clamp(y / 0.62, 0, 1).toFixed(3));
      stage.dataset.step = String(Math.round(y));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    measure();
    // Fonts arriving change the headline's height, and so where the phone starts.
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(stage.firstElementChild!);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, []);

  const [first, ...others] = designs;
  return (
    <header className="tone-cream lp story" id="top" ref={track}>
      {/* The header's links to these land on their own part of the scene. */}
      <span className="story-at" id="how" style={nth(1)} />
      <span className="story-at" id="planner" style={nth(2)} />
      <div className="story-pin" ref={pin} data-step="0">
        <div className="wrap story-open">{children}</div>

        <div className="story-phone" ref={phone} aria-hidden="true">
          {others.slice(0, 2).map((d, i) => (
            <span key={d.templateId} className="story-side" data-side={i ? "r" : "l"}>
              <DesignCard design={d} {...COUPLE} />
            </span>
          ))}
          <div className="ph">
            <div className="ph-screen">
              <div className="scr scr--art" data-n="0">
                {first && <DesignCard design={first} {...COUPLE} />}
              </div>

              <div className="scr scr--wa" data-n="1">
                <div className="wa-top"><i>F</i><span>Family group<small>Amma, Appa, Athai, Mama</small></span></div>
                <div className="wa-msg">
                  <span className="wa-card">
                    {first && <DesignCard design={first} {...COUPLE} />}
                    <b>Ashwin &amp; Kalyani</b>
                    <small>You are invited to our Muhurtham</small>
                  </span>
                  <span className="wa-link">mangalyam.my/i/ashwin-kalyani</span>
                </div>
                <div className="wa-in" style={nth(0)}>So beautiful ma! 😍</div>
                <div className="wa-in" style={nth(1)}>We are all coming</div>
              </div>

              <div className="scr" data-n="2">
                <b className="scr-h">Guests</b>
                <div className="scr-nums">
                  <span><b className="num">14</b>Invited</span>
                  <span><b className="num">12</b>Coming</span>
                  <span><b className="num">2</b>Waiting</span>
                </div>
                {GUESTS.map((g, i) => (
                  <div key={g.n} className="scr-row" style={nth(i)}>
                    <span>{g.n}<small>{g.c} people</small></span>
                    <i data-yes={g.yes || undefined}>{g.yes ? "Coming" : "No reply yet"}</i>
                  </div>
                ))}
              </div>

              <div className="scr" data-n="3">
                <b className="scr-h">Budget</b>
                <p className="scr-sum"><b className="num">RM 12,500</b>paid of RM 40,000</p>
                <span className="scr-bar"><i /></span>
                <div className="scr-row" style={nth(0)}><span>Caterer<small>Balance by 30 May</small></span><i>RM 8,000</i></div>
                <div className="scr-row" style={nth(1)}><span>Hall<small>Paid in full</small></span><i data-yes>RM 6,500</i></div>
                <b className="scr-h scr-h--2">Next to do</b>
                <div className="scr-do" data-done style={nth(2)}><i><Tick /></i>Book the hall</div>
                <div className="scr-do" style={nth(3)}><i><Tick /></i>Order the garlands</div>
                <div className="scr-do" style={nth(4)}><i><Tick /></i>Confirm the nadaswaram</div>
              </div>
            </div>
          </div>
        </div>

        <ol className="story-caps">
          {STEPS.map((s, i) => (
            <li key={s.h} data-n={i + 1}>
              <h2>{s.h}</h2>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </header>
  );
}
