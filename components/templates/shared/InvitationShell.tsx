"use client";

import { Mascot } from "@/components/mascot/Mascot";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActionBar } from "@/components/templates/shared/ActionBar";
import { Opening } from "@/components/templates/shared/Openings";
import type { InvitationJson } from "@/lib/invitation/types";
import { YouTubeMusic, type MusicHandle } from "@/components/templates/shared/YouTubeMusic";
import { youtubeId } from "@/lib/music";

/** How long the longest opening animation runs before the cover is removed. */
const COVER_LIFETIME_MS = 1750;
/** A pop-up card takes this long to stand up; the page waits for it. */
const POPUP_LIFETIME_MS = 3600;
/** And there is a card to turn in the hand before the page drifts on. */
const POPUP_AUTOSCROLL_DELAY_MS = 4500;
/** The longest a filmed curtain may hold the cover, should it never finish. */
const FILMED_COVER_CAP_MS = 9000;
/**
 * Pause after the cover is gone so the guest sees the cover page before it
 * drifts. Counted from the cover's removal, not the tap: until then the page
 * is held to one screen and there is nothing to scroll (a filmed curtain holds
 * it for a couple of seconds).
 */
const AUTOSCROLL_DELAY_MS = 1200;
/** Reading pace, in CSS pixels per second. Slow enough to read over. */
const AUTOSCROLL_SPEED = 26;

/**
 * The element that actually scrolls. On the published page that is the window;
 * inside the builder's phone frame it is the framing div, so the drift has to
 * find its own scroller rather than assume one.
 */
function findScroller(from: HTMLElement | null): HTMLElement | null {
  for (let el = from?.parentElement; el; el = el.parentElement) {
    const overflow = getComputedStyle(el).overflowY;
    if (
      (overflow === "auto" || overflow === "scroll") &&
      el.scrollHeight > el.clientHeight + 4
    ) {
      return el;
    }
  }
  return null; // null means the window
}

/**
 * Everything that wraps a template: the cover a guest taps to open, the drift
 * down the page afterwards, the music that starts on that same tap, and the
 * action bar.
 *
 * It sits in the renderer rather than in a template so all six designs get the
 * same behaviour and rule #3 still holds — preview and published mount this
 * identical component.
 *
 * Two separate facts, because the owner previewing their own unpublished draft
 * needs one of each: `preview` says replies cannot be submitted yet, and
 * `live` says the side effects — audio, the page drifting on its own — should
 * run. Inside the builder both are off; on a published page both are on; on a
 * draft the owner opens on their phone, the drift and the music are real and
 * only the RSVP is held back.
 */
export function InvitationShell({
  invitation,
  preview = false,
  live = !preview,
  children,
}: {
  invitation: InvitationJson;
  preview?: boolean;
  live?: boolean;
  children: React.ReactNode;
}) {
  const [opened, setOpened] = useState(false);
  const [coverGone, setCoverGone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const ytRef = useRef<MusicHandle>(null);
  const ytId = youtubeId(invitation.music.url);
  // One handle for either kind of music, so the open tap and the music button
  // do not need to know which one this invitation has.
  const music = useCallback((): MusicHandle | null => {
    if (ytId) return ytRef.current;
    const audio = audioRef.current;
    if (!audio) return null;
    return {
      play: () => void audio.play().catch(() => setPlaying(false)),
      pause: () => audio.pause(),
      isPaused: () => audio.paused,
    };
  }, [ytId]);

  const musicAvailable =
    invitation.music.enabled && Boolean(invitation.music.url) && live;

  const open = useCallback(() => {
    setOpened((was) => {
      if (was) return was;
      // The tap is the user gesture browsers require before audio may start,
      // so this is the one moment music can begin without being blocked.
      music()?.play();
      return true;
    });
  }, [music]);

  // Remove the cover once its animation has finished. The invitation stays
  // clamped to one screen until then: the cover is sized against the shell, so
  // releasing the clamp any earlier stretches it down the whole page and the
  // opening animates somewhere below the fold.
  // A curtain with a film says itself when it has finished (film, crossfade,
  // or the guest's skip); the cap is only there should it never say.
  const coverArt = invitation.art ?? invitation.design?.art;
  const filmed = Boolean(coverArt?.curtainVideo);
  const popup = Boolean(coverArt?.popup);
  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => setCoverGone(true), filmed ? FILMED_COVER_CAP_MS : popup ? POPUP_LIFETIME_MS : COVER_LIFETIME_MS);
    return () => clearTimeout(timer);
  }, [opened, filmed, popup]);

  // The drift. Any deliberate input hands control straight back to the guest.
  useEffect(() => {
    if (!coverGone || !live) return;
    if (!invitation.opening.autoScroll) return;
    // Runs under "reduce motion" too: many guests have it on without knowing
    // (battery savers turn it on), and the drift is a slow reading pace that
    // stops at the first touch. The big movements still honour it.

    // Chosen when the drift starts, not now: just as the cover goes the layout
    // is still settling, and an element that is about to stop scrolling can
    // look like the scroller for a moment.
    let scroller: HTMLElement | null = null;
    const read = () => (scroller ? scroller.scrollTop : window.scrollY);
    const limit = () =>
      scroller
        ? scroller.scrollHeight - scroller.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight;

    const EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

    let frame = 0;
    let previous = 0;
    let position = read();
    let cancelled = false;

    const stop = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      for (const type of EVENTS) window.removeEventListener(type, stop);
    };

    const step = (now: number) => {
      if (cancelled) return;
      if (previous) {
        position += ((now - previous) / 1000) * AUTOSCROLL_SPEED;
        if (position >= limit()) {
          stop();
          return;
        }
        // The true position, fractions and all: a phone's screen has two or
        // three dots to a pixel, and whole pixels made the page tick downwards
        // instead of glide. What is left over is kept in `position`, never read
        // back. "instant" because the site asks for smooth scrolling, and that
        // would begin a new little animation on every frame.
        (scroller ?? window).scrollTo({ top: position, behavior: "instant" });
      }
      previous = now;
      frame = requestAnimationFrame(step);
    };

    const begin = setTimeout(() => {
      scroller = findScroller(shellRef.current);
      position = read();
      for (const type of EVENTS) {
        window.addEventListener(type, stop, { passive: true, once: true });
      }
      frame = requestAnimationFrame(step);
    }, popup ? POPUP_AUTOSCROLL_DELAY_MS : AUTOSCROLL_DELAY_MS);

    return () => {
      clearTimeout(begin);
      stop();
    };
  }, [coverGone, live, popup, invitation.opening.autoScroll]);

  function toggleMusic() {
    const m = music();
    if (!m) return;
    if (m.isPaused()) m.play();
    else m.pause();
  }

  return (
    <div
      className="inv-shell"
      ref={shellRef}
      data-open={opened || undefined}
      data-revealed={coverGone || undefined}
      data-preview={preview || undefined}
    >
      {/* Closed, the invitation is inert: it is behind a full-screen cover, so
          it must not be reachable by keyboard or announced underneath it. */}
      <div className="inv-stage" inert={!opened}>
        {children}
      </div>

      {/* Only when the host asked for him. He comes up once, greets and
          goes; nothing a guest has to dismiss. */}
      {coverGone && invitation.opening.greeter && (
        <div className="inv-greeter" aria-hidden="true">
          <Mascot pose="namaste" swap="wave" height={132} enter="none" />
        </div>
      )}

      {coverGone && (
        <ActionBar
          invitation={invitation}
          musicAvailable={musicAvailable}
          playing={playing}
          onToggleMusic={toggleMusic}
        />
      )}

      {!coverGone && <Opening invitation={invitation} open={opened} onOpen={open} onDone={() => setCoverGone(true)} />}

      {musicAvailable && ytId && (
        <YouTubeMusic ref={ytRef} id={ytId} start={invitation.music.start} onPlaying={setPlaying} />
      )}

      {musicAvailable && !ytId && (
        <audio
          ref={audioRef}
          src={invitation.music.url!}
          loop
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
      )}
    </div>
  );
}
