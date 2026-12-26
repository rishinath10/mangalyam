import type { CeremonyType, EventType } from "@prisma/client";
import type { FontPairingKey } from "@/lib/templates/fonts";
import type { InvitationJson } from "@/lib/invitation/types";

export type SectionKey =
  | "cover"
  | "couple"
  | "event"
  | "schedule"
  | "gallery"
  /** The wall of what guests wrote when they replied. */
  | "greetings"
  | "rsvp"
  /** Where to send gift money, when the host has turned it on. */
  | "blessings";

/**
 * One swatch in a family's curated palette. The customer picks a key, never a
 * hex — so a palette can be retuned later and every invitation follows,
 * instead of thousands of frozen hex strings drifting away from the design.
 */
export interface AccentSwatch {
  key: string;
  name: string;
  hex: string;
}

/**
 * What a template family declares (CLAUDE.md Section 4.4, post-pivot).
 *
 * Two families ship: one for weddings, one for every other occasion. What a
 * customer may change is exactly what is listed here — a swatch from
 * `accents`, a pairing from `fontPairings`, their own photo and words.
 * Section order, type scale and ornament belong to the family and are not
 * exposed anywhere in the builder.
 */
export interface TemplateManifest {
  templateId: string;
  name: string;
  tagline: string;
  /** Which occasions may choose this family. Wedding-only families list one. */
  eventTypes: EventType[];
  sections: SectionKey[];
  features: { music: boolean; countdown: boolean };
  /** The only colours this family offers. */
  accents: AccentSwatch[];
  /** Used when nothing else resolves — must be a key in `accents`. */
  defaultAccentKey: string;
  /** Per-ceremony starting swatch, keyed into `accents`. Weddings only. */
  ceremonyAccentKeys: Partial<Record<CeremonyType, string>>;
  /** The pairings offered for this family, in picker order. */
  fontPairings: FontPairingKey[];
  defaultFontPairing: FontPairingKey;
  tokens: DesignTokens;
  /**
   * Artwork, when the family is drawn rather than stroked.
   *
   * A family with `art` needs no component of its own: ArtTemplate lays these
   * pieces out and prints live text over them, so adding a design is adding a
   * folder and a manifest entry. That is the only way to get to a gallery —
   * nobody hand-writes twelve React components.
   *
   * Absent, the family falls back to its own coded renderer, which is what the
   * two original line-drawn families still use.
   */
  art?: TemplateArt;
  /** False until a renderer exists — the picker must never offer a blank page. */
  built: boolean;
}

/**
 * The pieces a drawn family is made of. Every one is optional: a design
 * with only a frame is still a design, and a missing file must degrade to the
 * plain ground rather than to a broken image.
 *
 * The hard rule for all of them: **no text baked in**. The names, the date and
 * the venue are printed as live text over the centre, which is what makes the
 * invitation personal, keeps the font pairings meaningful, keeps it readable
 * to a screen reader, and lets someone change the venue after publishing. Art
 * with a couple's names inside it is a picture, not a template.
 */
export interface TemplateArt {
  /** Fills the whole invitation. A tileable texture, or a large soft image. */
  ground?: string;
  /** How the ground repeats. "tile" for a seamless texture, "cover" for a scene. */
  groundFit?: "tile" | "cover";
  /** A 3:4 border drawn around the cover, with a clear centre. */
  frame?: string;
  /** The ornament above the names on the cover. */
  crest?: string;
  /** The rule between sections, in place of a stroked band. */
  divider?: string;
  /** 0–1. How far to knock the ground back so text stays readable over it. */
  groundVeil?: number;
  /**
   * A painted cover that fills the first screen edge to edge — an arch, a
   * doorway, hanging garlands — with its middle left clear for the names.
   *
   * Portrait, around 9:16, and stained to the family's own `surface` colour so
   * it has no visible edge against the page (scripts/prepare-art.mjs). When a
   * family has one it replaces the frame: a border inside a painting is a
   * picture of a card, not a card.
   */
  scene?: string;
  /** The same painting at thumbnail size, for the pickers and the gallery. */
  sceneThumb?: string;
  /**
   * A full-screen painting that hangs over the invitation like a curtain and
   * parts down the middle when the guest taps. A design that has one opens
   * this way whatever opening the host picked: it was drawn for it.
   */
  curtain?: string;
  /**
   * A short film of the curtain opening, its first frame the same picture as
   * `curtain`. Plays on the tap, then crossfades into the cover.
   */
  curtainVideo?: string;
  /**
   * The small emblem over each section further down the page, when it should
   * differ from the cover's crest: a host's monogram or a deity belongs once,
   * at the top, not repeated over every section. "none" leaves the sections
   * without one.
   */
  sectionMark?: string;
  /** The host's own mark (a monogram, a crest), alone on the tap-to-open seal. */
  curtainMark?: string;
  /**
   * Where the scene leaves room for the names: percentages of the scene from
   * its top and bottom edges, and the width of the clear space. Each painting
   * puts its opening somewhere different — an arch has it high, a temple on
   * the horizon has it higher still — so this travels with the art.
   */
  sceneText?: { top: number; bottom: number; width?: number };
  /** Painted along the foot of the invitation, where the page ends. */
  closing?: string;
  /**
   * What drifts over the cover as it opens — petals for a daytime design,
   * sparks for a night one — in the painting's own colours.
   */
  particles?: {
    kind: "petals" | "sparks";
    colors: string[];
    /** Also drift a few down the whole page as the guest scrolls, not only the cover. */
    page?: boolean;
    /** A faint outline, for pale petals that would vanish on a pale page. */
    edge?: string;
    /** How many drift down the page layer; spread evenly across the screen. */
    pageCount?: number;
  };
  /**
   * A pulli kolam down both edges of every section, drawn line by line as the
   * guest scrolls to it, in this colour.
   */
  kolam?: {
    color: string;
    /**
     * Exactly where each kolam goes, when the host has said: section, which
     * part of it, which side, nudged up or down. Without this, one beside each
     * section, alternating sides.
     */
    spots?: {
      section: string;
      part?: number;
      side: "left" | "right";
      offset?: number;
      size?: number;
      hide?: number;
      around?: "above" | "below";
      gap?: number;
    }[];
  };
  /** Tighter spacing between sections, for a host who wants less empty page. */
  compact?: boolean;
  /**
   * A cover built from cut-out layers at different depths and drawn live in
   * 3D: the camera drifts, the phone's tilt moves the layers against each
   * other, steam rises and a fire glows. `scene` stays the still of exactly
   * what the camera sees at rest, shown first and kept for any phone that
   * cannot (or should not) draw the 3D.
   */
  depth?: DepthArt;
  /**
   * A cover that is a pop-up card, drawn live in 3D (art/PopupScene): closed
   * until the tap, then its paper pieces stand up. It brings its own opening.
   * `scene` is the still of the card open.
   */
  popup?: PopupArt;
}

/** The parts of a pop-up card. Sizes are in card units: it is 2.3 wide, 3.45 tall. */
export interface PopupArt {
  /** The still of the card closed, shown until the 3D is ready. */
  closed: string;
  /** Printed on the page behind, on the floor, and on the front. */
  sky: string;
  floor: string;
  coverArt: string;
  /** The front's colour when the invitation has no accent of its own. */
  cover: string;
  pieces: PopupPiece[];
  steam?: { x: number; y: number; z: number };
  fire?: { x: number; y: number; z: number; r: number };
  petals: string[];
  /** What the card stands on, from the middle outwards, and its shadow there. */
  ground?: [string, string, string];
  shadow?: string;
  /** The card stock, where it is not cream with a gold line. */
  stock?: { page?: string; line?: string; back?: string; inside?: string };
  /** The floor painting fills the floor, instead of sitting in the middle. */
  floorFull?: boolean;
  /** The front painting is the size of the front, at full strength. */
  coverFull?: boolean;
  /** A front of pale paper in this colour, instead of deep cloth in the accent. */
  palePaper?: string;
  /** What the accent is deepened towards on a cloth front. */
  coverInk?: string;
  /** Where the names go on the page behind: half their width, and their foot and head. */
  words?: { x: number; y0: number; y1: number };
  /** Fireflies. */
  motes?: { color: string; count: number };
}

export interface PopupPiece {
  src: string;
  /** Across from the middle, and forward from the page behind. */
  x: number;
  z: number;
  h: number;
  /** Only to stretch it: width follows the painting otherwise. */
  w?: number;
  flip?: boolean;
  /** Hung from the page behind at this height, instead of standing on the floor. */
  hang?: boolean;
  y?: number;
}

/**
 * One cut-out in a depth cover, placed in the 1080×1920 frame of the still.
 * The 3D scene scales each layer so that, from the resting camera, it lands
 * exactly where the still has it — depth changes only how it moves.
 */
export interface DepthLayer {
  id: string;
  src: string;
  /** Centre across and bottom edge, in pixels of the 1080×1920 frame. */
  cx?: number;
  bottom?: number;
  /** Height in frame pixels; width follows the image unless given. */
  h?: number;
  w?: number;
  /** Distance from the frame plane: negative is further away, positive nearer. */
  z: number;
  /** Mirror the image left to right. */
  flip?: boolean;
  /** How far the layer slides out of the way as the camera glides in (frame px). */
  part?: number;
  /** Hung from the top edge (a garland): stays put while the camera waits. */
  hang?: boolean;
  /** Stone or metal: does not sway, however near it is. */
  still?: boolean;
}

export interface DepthArt {
  layers: DepthLayer[];
  /** Steam over a pot, in frame pixels: where it starts and how wide it spreads. */
  steam?: { x: number; y: number; spread: number; z: number };
  /** A fire's glow (a cooking fire, a lamp), flickering. */
  glows?: { x: number; y: number; r: number; z: number; color: string }[];
  /** Specks of dust or pollen hanging in the light. */
  motes?: { color: string; count: number };
}

/**
 * Design tokens live with the family, not scattered through component logic
 * (CLAUDE.md Section 5). `designSystemStyle()` emits them as CSS custom
 * properties, so template markup reads `var(--ds-*)` and never a hex literal.
 */
export interface DesignTokens {
  surface: string;
  surfaceAlt: string;
  ink: string;
  inkMuted: string;
  rule: string;
  /** The family's own colour, distinct from the customer's chosen accent. */
  brand: string;
  brandDeep: string;
  gold: string;
  radius: string;
  /** Scales every animation's duration; keep low for patchy venue data. */
  motionIntensity: number;
  /**
   * True for a family on a dark ground. Nothing reads this to pick colours —
   * the tokens above already are the colours — but a few things have to know
   * which way contrast runs: text set on the accent, and shadows.
   */
  dark?: boolean;
}

/** Every template component takes exactly this — the JSON and nothing else. */
export interface TemplateProps {
  invitation: InvitationJson;
  /** True inside the builder preview: suppresses live side effects like autoplay. */
  preview?: boolean;
}
