"use client";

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
}

function Seal({ invitation, onOpen, open }: OpeningProps) {
  const { couple, opening } = invitation;
  const [first, second] = splitHostNames(couple.hostNames);
  // A painted family's own emblem, pressed into the seal like wax.
  const crest = (invitation.art ?? invitation.design?.art)?.crest;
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
function Curtain(props: OpeningProps & { curtain: string; mark?: string }) {
  const { invitation, open, onOpen, curtain, mark } = props;
  // The painting, cut into hanging strands. Each strand holds a full-width
  // copy and shows only its own slice, so at rest they line up into the one
  // picture; each then sways on its own, and on the tap they are drawn aside
  // from the middle outwards, like garlands pulled back by hand.
  const strands = Array.from({ length: CURTAIN_STRANDS }, (_, i) => {
    const fromMiddle = Math.abs(i + 0.5 - CURTAIN_STRANDS / 2); // .5 … 3.5
    const side = i < CURTAIN_STRANDS / 2 ? -1 : 1;
    const style = {
      left: `${(i * 100) / CURTAIN_STRANDS}%`,
      width: `${100 / CURTAIN_STRANDS}%`,
      "--i": i,
      "--side": side,
      "--far": fromMiddle,
      "--sway": `${(i % 2 ? -1 : 1) * (0.55 + (i % 3) * 0.2)}deg`,
      "--phase": `${-((i * 0.83) % 3.1).toFixed(2)}s`,
    } as React.CSSProperties;
    return (
      <div key={i} className="inv-strand" style={style}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={curtain} alt="" style={{ left: `${-i * 100}%`, width: `${CURTAIN_STRANDS * 100}%` }} />
      </div>
    );
  });
  return (
    <div className="inv-cover inv-curtain" data-open={open || undefined}>
      <div className="inv-curtain-set" aria-hidden="true">
        {/* The whole painting behind the strands, so a sway never opens a gap. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="inv-curtain-back" src={curtain} alt="" />
        {strands}
        <div className="inv-curtain-petals">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
      </div>
      {mark ? (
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
      ) : (
        <Seal {...props} />
      )}
    </div>
  );
}

const CURTAIN_STRANDS = 8;

const OPENINGS = { doors: Doors, envelope: Envelope, veil: Veil } as const;

/**
 * An unknown style falls back to the doors rather than rendering nothing: a
 * new enum value shipped ahead of its animation must not leave a guest
 * looking at a bare invitation with no way to open it.
 */
export function Opening(props: OpeningProps) {
  const art = props.invitation.art ?? props.invitation.design?.art;
  if (art?.curtain) return <Curtain {...props} curtain={art.curtain} mark={art.curtainMark} />;
  const Component = OPENINGS[props.invitation.opening.style] ?? Doors;
  return <Component {...props} />;
}
