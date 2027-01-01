"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/Logo";

const SEEN = "mgl-opened";
/** Long enough to enjoy, short enough that nobody is kept waiting. */
const OPENS_ITSELF_AFTER = 2600;

/**
 * Runs before the first paint, so a visitor who has already opened the doors
 * in this tab, arrives at a section, or asked for less motion never sees them.
 */
const SKIP = `try{if(location.hash||matchMedia("(prefers-reduced-motion:reduce)").matches||sessionStorage.getItem("${SEEN}"))document.documentElement.setAttribute("data-opened","")}catch(e){document.documentElement.setAttribute("data-opened","")}`;

/**
 * The home page opens the way the invitations do: two temple doors and a
 * seal. The page is already there behind them, so nothing waits on this, and
 * the doors open by themselves if nobody taps.
 */
export function HomeOpener() {
  const [state, setState] = useState<"shut" | "opening" | "gone">("shut");
  const seal = useRef<HTMLButtonElement>(null);

  const open = useCallback(() => {
    setState((s) => (s === "shut" ? "opening" : s));
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      /* private window: they will simply open again next time */
    }
  }, []);

  useEffect(() => {
    if (state === "gone") return;
    const html = document.documentElement;
    if (html.hasAttribute("data-opened")) {
      setState("gone");
      return;
    }
    if (state === "opening") {
      const t = setTimeout(() => {
        html.setAttribute("data-opened", "");
        setState("gone");
      }, 1250);
      return () => clearTimeout(t);
    }
    // Anything a person does to get on with it counts as opening.
    const t = setTimeout(open, OPENS_ITSELF_AFTER);
    const keys = (e: KeyboardEvent) => {
      if (["Escape", "Enter", " ", "ArrowDown", "PageDown", "Tab"].includes(e.key)) open();
    };
    addEventListener("keydown", keys);
    addEventListener("wheel", open, { passive: true });
    addEventListener("touchmove", open, { passive: true });
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", keys);
      removeEventListener("wheel", open);
      removeEventListener("touchmove", open);
    };
  }, [state, open]);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
      {state !== "gone" && (
        <div className="opn" data-state={state} onClick={open}>
          <span className="opn-door" data-leaf="l" aria-hidden="true"><i /></span>
          <span className="opn-door" data-leaf="r" aria-hidden="true"><i /></span>
          <button ref={seal} type="button" className="opn-seal" onClick={open}>
            <small>You are invited</small>
            <Logo tone="maroon" height={34} />
            <span>Tap to open</span>
          </button>
        </div>
      )}
    </>
  );
}
