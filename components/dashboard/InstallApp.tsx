"use client";

import { useEffect, useState } from "react";

/** Chrome's own event: not in TypeScript's library, because Safari has nothing like it. */
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
declare global {
  interface Window {
    __mglInstall?: InstallPrompt | null;
  }
}

const HIDDEN = "mgl-install-hidden";
const READY = "mgl-install-ready";

/**
 * Chrome can offer the prompt before React is listening, so the page catches
 * it from the start and keeps it for the button below.
 */
const CATCH = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__mglInstall=e;dispatchEvent(new Event("${READY}"))})`;

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-label="Share" role="img">
      <path d="M12 15V3.5M8.2 7 12 3.2 15.8 7M7 10.5H5.5v10h13v-10H17" />
    </svg>
  );
}

/**
 * The offer to keep Mangalyam on the home screen. Only in the dashboard, where
 * the people planning an event are: a guest needs nothing but their link.
 *
 * Shown only where it can work (a browser that offers to install, or an
 * iPhone, where it has to be done by hand), never inside the installed app,
 * and never again once someone has said not now.
 */
export function InstallApp() {
  const [how, setHow] = useState<"button" | "iphone" | null>(null);
  const [steps, setSteps] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(HIDDEN)) return;
    } catch {
      /* private window: offering it again is harmless */
    }
    const nav = navigator as Navigator & { standalone?: boolean };
    if (nav.standalone || matchMedia("(display-mode: standalone)").matches) return;

    const ready = () => window.__mglInstall && setHow("button");
    const early = (e: Event) => {
      e.preventDefault();
      window.__mglInstall = e as InstallPrompt;
      ready();
    };
    const done = () => setHow(null);
    addEventListener("beforeinstallprompt", early);
    addEventListener(READY, ready);
    addEventListener("appinstalled", done);
    ready();
    // An iPad calls itself a Mac, but a Mac has no touch screen.
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    // The browsers inside Facebook, Instagram and TikTok cannot add to the home screen.
    if (apple && !/FBAN|FBAV|Instagram|TikTok|musical_ly/i.test(navigator.userAgent)) setHow("iphone");
    return () => {
      removeEventListener("beforeinstallprompt", early);
      removeEventListener(READY, ready);
      removeEventListener("appinstalled", done);
    };
  }, []);

  function notNow() {
    setHow(null);
    try {
      localStorage.setItem(HIDDEN, "1");
    } catch {
      /* nothing to remember it with */
    }
  }

  async function install() {
    const ask = window.__mglInstall;
    if (!ask) return;
    // The browser lets each offer be used once.
    window.__mglInstall = null;
    await ask.prompt();
    const { outcome } = await ask.userChoice;
    if (outcome === "accepted") setHow(null);
    else notNow();
  }

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: CATCH }} />
      {how && (
        <section className="t app-card" aria-label="Install the app">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/app-192.png" alt="" width={56} height={56} />
          <div>
            <b>Keep Mangalyam on your {how === "iphone" ? "iPhone" : "home screen"}</b>
            <p className="muted">Open your guests, budget and checklist with one tap, like an app.</p>
            {steps && (
              <ol>
                <li>Tap the Share button <ShareIcon /> in your browser. If you do not see it, tap the three dots first.</li>
                <li>Scroll down and choose <b>Add to Home Screen</b>, then tap <b>Add</b>.</li>
                <li>Open Mangalyam from your home screen and sign in once.</li>
              </ol>
            )}
            <div className="app-do">
              {how === "button" ? (
                <button type="button" className="btn btn-gold btn-sm" onClick={install}>Install app</button>
              ) : (
                !steps && <button type="button" className="btn btn-gold btn-sm" onClick={() => setSteps(true)}>Show me how</button>
              )}
              <button type="button" className="btn btn-quiet btn-sm" onClick={notNow}>{steps ? "Done" : "Not now"}</button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
