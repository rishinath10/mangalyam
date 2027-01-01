"use client";

import { useEffect, useRef, useState } from "react";
import { DesignCard } from "@/components/site/DesignCard";
import type { TemplateManifest } from "@/lib/templates/types";

const STEPS = [
  { h: "Tell us who is celebrating", p: "Names, date and place. Your invitation builds itself beside you as you answer." },
  { h: "Pick a card, make it yours", p: "Flat or 3D. Change the colours, the lettering, the music and the words. Add your photo if you like." },
  { h: "Send one link on WhatsApp", p: "It arrives with a preview card. Nobody has to download anything." },
  { h: "Watch the replies come in", p: "Guests answer in one tap. The head count adds itself up." },
];

const REPLIES = [
  { n: "Ravi Uncle", c: 4, yes: true },
  { n: "Meena Aunty", c: 3, yes: true },
  { n: "Suresh & family", c: 5, yes: true },
  { n: "Anitha", c: 0, yes: false },
];

/** Whether the stylesheet has pinned the phone (it does not with reduced motion). */
const pinned = (el: HTMLElement) => getComputedStyle(el.firstElementChild!).position === "sticky";

/**
 * "How it works", told by a phone that stays in place while its screen
 * changes with the scroll. The pinning is all in the stylesheet, and only where
 * script runs and motion is welcome, so the page's height never changes after
 * it loads; everywhere else it is simply a list beside a phone.
 */
export function ScrollStory({ designs }: { designs: TemplateManifest[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      if (!pinned(el)) return;
      const p = Math.min(0.999, Math.max(0, -r.top / run));
      setStep(Math.floor(p * STEPS.length));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    onScroll();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  /** A tap on a step goes to it: the middle of its share of the track. */
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    if (!pinned(el)) return setStep(i);
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((el.offsetHeight - innerHeight) * (i + 0.5)) / STEPS.length, behavior: "smooth" });
  };

  return (
    <div ref={track} className="lp-track" style={{ "--steps": STEPS.length } as React.CSSProperties}>
      <div className="lp-pin">
        <div className="wrap lp-pin-in">
          <div className="lp-steps">
            <p className="kick">How it works</p>
            <h2>
              Four steps. <em className="gilt">One link.</em>
            </h2>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.h} data-on={i === step ? "" : undefined}>
                  <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}>
                    <span className="lp-n num">{i + 1}</span>
                    <span>
                      <b>{s.h}</b>
                      <span className="lp-p">{s.p}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="ph lp-story-phone" data-step={step} aria-hidden="true">
            <div className="ph-screen">
              <div className="lp-scr" data-n="0">
                <small>Who is celebrating?</small>
                <div className="lp-in"><label>Names</label><span className="lp-type">Ashwin &amp; Kalyani</span></div>
                <div className="lp-in"><label>Date</label><span>Sunday, 13 June 2027</span></div>
                <div className="lp-in"><label>Muhurtham</label><span>9.00 am</span></div>
                <div className="lp-in"><label>Place</label><span>Sri Kandaswamy Kovil Hall</span></div>
                <span className="lp-next">Next</span>
              </div>
              <div className="lp-scr lp-scr--art" data-n="1">
                {designs.map((d, i) => (
                  <span key={d.templateId} style={{ "--i": i } as React.CSSProperties}>
                    <DesignCard design={d} coupleLine="Ashwin & Kalyani" ceremonyLabel="Muhurtham" />
                  </span>
                ))}
              </div>
              <div className="lp-scr lp-scr--wa" data-n="2">
                <div className="lp-wa-top"><i>F</i><span>Family Group<small>Amma, Appa, Athai, Mama +38</small></span></div>
                <div className="lp-wa-msg">
                  <span className="lp-wa-card">
                    {designs[0] && <DesignCard design={designs[0]} coupleLine="Ashwin & Kalyani" ceremonyLabel="Muhurtham" />}
                    <b>Ashwin &amp; Kalyani</b>
                    <small>You are invited to our Muhurtham</small>
                  </span>
                  <span className="lp-wa-link">mangalyam.my/i/ashwin-kalyani</span>
                </div>
                <div className="lp-wa-in">So beautiful ma! 😍</div>
                <div className="lp-wa-in">It opens like temple doors!</div>
              </div>
              <div className="lp-scr lp-scr--re" data-n="3">
                <small>Replies</small>
                <p className="lp-big"><b className="num">{REPLIES.reduce((n, r) => n + r.c, 0)}</b> people coming</p>
                {REPLIES.map((r, i) => (
                  <div key={r.n} className="lp-re" style={{ "--i": i } as React.CSSProperties}>
                    <span>{r.n}</span>
                    <i data-yes={r.yes ? "" : undefined}>{r.yes ? `Coming · ${r.c}` : "Can’t come"}</i>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
