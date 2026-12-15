"use client";

import { useEffect, useRef, useState } from "react";

import { coverImgStyle } from "@/lib/cover";
import { splitHostNames } from "@/lib/format";
import type { InvitationJson } from "@/lib/invitation/types";

/**
 * The three cover openings.
 *
 * Each one is markup plus a `data-open` flag; every transition lives in
 * globals.css so the animation can be tuned without touching component logic.
 * They are presentational only — InvitationShell owns the state, the audio and
 * the scroll, so adding a fourth opening never means touching those.
 */

export interface OpeningProps {
  invitation: InvitationJson;
  open: boolean;
  onOpen: () => void;
  /** Called by an opening that decides its own length (a filmed curtain). */
  onDone?: () => void;
}

/** The seal with only the host's monogram on it, and the call to open. */
function MarkSeal({
  invitation,
  onOpen,
  open,
  mark,
}: Pick<OpeningProps, "invitation" | "onOpen" | "open"> & { mark: string }) {
  return (
    <button
      type="button"
      className="inv-seal inv-mark-seal"
      data-open={open || undefined}
      onClick={onOpen}
      disabled={open}
      aria-label={`Open the invitation for ${invitation.couple.hostNames}`}
    >
      <span className="inv-seal-pulse" aria-hidden="true" />
      <span className="inv-seal-face">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="inv-mark" src={mark} alt="" aria-hidden="true" />
        <span className="inv-seal-cta">{invitation.opening.text?.trim() || "Tap to open"}</span>
      </span>
    </button>
  );
}

function Seal({ invitation, onOpen, open }: OpeningProps) {
  const { couple, opening } = invitation;
  const [first, second] = splitHostNames(couple.hostNames);
  const art = invitation.art ?? invitation.design?.art;
  // A host's own monogram fills the seal on its own, as on the curtain.
  if (art?.curtainMark) return <MarkSeal invitation={invitation} onOpen={onOpen} open={open} mark={art.curtainMark} />;
  // A painted family's own emblem, pressed into the seal like wax.
  const crest = art?.crest;
  return (
    <button
      type="button"
      className="inv-seal"
      data-open={open || undefined}
      onClick={onOpen}
      disabled={open}
      aria-label={`Open the invitation for ${couple.hostNames}`}
    >
      <span className="inv-seal-pulse" aria-hidden="true" />
      <span className="inv-seal-face">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {crest && <img className="inv-seal-crest" src={crest} alt="" aria-hidden="true" />}
        <span className="inv-seal-names">
          {first}
          {second && (
            <>
              <i aria-hidden="true">&amp;</i>
              {second}
            </>
          )}
        </span>
        <span className="inv-seal-cta">{opening.text?.trim() || "Tap to open"}</span>
      </span>
    </button>
  );
}

/**
 * Temple doors. The cover photo, when there is one, is split across the two
 * leaves so the seam falls down the middle of the picture; without one the
 * leaves carry the design system's own field.
 */
function Doors(props: OpeningProps) {
  // Cover URLs are validated as http(s) on the way in (lib/validation.ts) and
  // are served from our own storage, so they are safe to interpolate here.
  const photo = props.invitation.couple.coverPhoto;
  // One photo, scaled evenly to fill the whole screen (never stretched), and
  // split across the two leaves: each leaf holds a screen-wide copy and shows
  // its own half, so the halves meet exactly at the seam.
  const img = photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="inv-door-photo" src={photo} alt="" style={coverImgStyle(props.invitation.couple.coverFocus)} />
  ) : null;

  return (
    <div className="inv-cover inv-doors" data-open={props.open || undefined} data-photo={photo ? "" : undefined}>
      {/* The leaves swing in 3D. They live in a layer of their own so a phone's
          compositor cannot sort them in depth against the flat seal and paint
          part of a door over it. */}
      <div className="inv-door-set" aria-hidden="true">
        <div className="inv-door inv-door-l">
          {img}
          <span className="inv-door-scrim" />
          {!photo && <span className="inv-door-panel" />}
        </div>
        <div className="inv-door inv-door-r">
          {img}
          <span className="inv-door-scrim" />
          {!photo && <span className="inv-door-panel" />}
        </div>
      </div>
      <Seal {...props} />
    </div>
  );
}

/** A flap folds back and the envelope drops away, seal and all. */
function Envelope(props: OpeningProps) {
  return (
    <div className="inv-cover inv-envelope" data-open={props.open || undefined}>
      <div className="inv-env-shell" aria-hidden="true">
        <div className="inv-env-pocket" />
        <div className="inv-env-flap" />
      </div>
      <Seal {...props} />
    </div>
  );
}

/** A blurred veil lifts — the quietest of the three, and the fastest. */
function Veil(props: OpeningProps) {
  return (
    <div className="inv-cover inv-veil" data-open={props.open || undefined} data-photo={props.invitation.couple.coverPhoto ? "" : undefined}>
      <div className="inv-veil-sheet" aria-hidden="true" />
      <Seal {...props} />
    </div>
  );
}

/**
 * A painted curtain — garlands, a drape — that parts down the middle. Only a
 * design drawn with one has it, and that design always opens this way.
 *
 * Like the doors, each half holds a screen-wide copy of the painting and shows
 * its own half, so the two meet exactly at the seam. The host's mark sits on
 * the seal in the middle; without one, the ordinary seal with their names.
 */
function Curtain(props: OpeningProps & { curtain: string; video?: string; mark?: string }) {
  const { invitation, open, onOpen, onDone, curtain, video, mark } = props;
  const ref = useRef<HTMLVideoElement>(null);
  // "done" lifts the curtain away, revealing the identical painting behind.
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const v = ref.current;
    const still = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    // No film, a phone that asked for less motion, or a film that will not
    // play: the curtain simply fades. Nobody is left waiting on a video.
    if (!v || still) {
      setDone(true);
      return;
    }
    // The film ends on the cover's own painting, so the curtain can simply
    // go: there is nothing to crossfade.
    const end = () => setDone(true);
    v.addEventListener("ended", end);
    v.play().catch(end);
    const safety = window.setTimeout(end, 4000);
    return () => {
      v.removeEventListener("ended", end);
      window.clearTimeout(safety);
    };
  }, [open]);

  // Once faded, hand the page back (the fade is a quarter second). The callback is
  // read from a ref so a re-render of the page never restarts the wait.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => doneRef.current?.(), 300);
    return () => window.clearTimeout(t);
  }, [done]);

  return (
    <div
      className="inv-cover inv-curtain"
      data-open={open || undefined}
      data-done={done || undefined}
      // While the film plays, a second tap skips straight to the invitation.
      onClick={open && !done ? () => setDone(true) : undefined}
    >
      <div className="inv-curtain-set" aria-hidden="true">
        {video ? (
          <video ref={ref} className="inv-curtain-film" src={video} poster={curtain} muted playsInline preload="auto" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="inv-curtain-film" src={curtain} alt="" />
        )}
      </div>
      {mark ? <MarkSeal invitation={invitation} onOpen={onOpen} open={open} mark={mark} /> : <Seal {...props} />}
    </div>
  );
}

const OPENINGS = { doors: Doors, envelope: Envelope, veil: Veil } as const;

/**
 * An unknown style falls back to the doors rather than rendering nothing: a
 * new enum value shipped ahead of its animation must not leave a guest
 * looking at a bare invitation with no way to open it.
 */
export function Opening(props: OpeningProps) {
  const art = props.invitation.art ?? props.invitation.design?.art;
  if (art?.curtain) return <Curtain {...props} curtain={art.curtain} video={art.curtainVideo} mark={art.curtainMark} />;
  const Component = OPENINGS[props.invitation.opening.style] ?? Doors;
  return <Component {...props} />;
}
