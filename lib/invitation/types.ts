import type { CeremonyType, EventType, OpeningStyle } from "@prisma/client";
import type { TemplateArt, TemplateManifest } from "@/lib/templates/types";
import type { FontPairingKey } from "@/lib/templates/fonts";

/**
 * The content contract (CLAUDE.md Section 4.3).
 *
 * This is the *only* thing a template component ever receives. Templates never
 * fetch, never mutate, and never reach past this shape into the database
 * (rule #2). Both the live preview and the published page build this same
 * object and hand it to the same renderer (rule #3).
 */
export interface BirthStarEntry {
  star: number;
  raasi: number;
}

export interface InvitationJson {
  invitationId: string;
  eventId: string;
  eventType: EventType;
  slug: string;
  /** Null for every occasion except a wedding, which alone has sub-ceremonies. */
  ceremonyType: CeremonyType | null;
  ceremonyLabel: string;
  templateId: string;
  /** Resolved from the family's palette — components never see a key. */
  accentColor: string;
  fontPairing: FontPairingKey;
  /**
   * Decorative border drawn around the cover at full strength, expected 3:4
   * with an empty centre. Null for the great majority of invitations — the
   * families are designed to look complete without one.
   */
  frame: string | null;
  /**
   * The template family's artwork, resolved server-side. The renderer reads it
   * from here rather than from the registry, so an admin upload reaches a card
   * without the browser ever touching the database.
   */
  art?: TemplateArt;
  /**
   * The whole resolved design, for the same reason and one level up: a design
   * added through /admin/designs exists only in the database, and the renderer
   * runs in a browser. Without this the card would fall back to the default
   * family and quietly show the wrong design.
   *
   * Absent means the design is one of the coded families and the registry can
   * be trusted to describe it.
   */
  design?: TemplateManifest;
  couple: {
    /** "Ashwin & Kalyani", "The Kumar Family", or a single name. */
    hostNames: string;
    coverPhoto: string | null;
    /** Where the cover photo is anchored (percent) and how far it is zoomed. */
    coverFocus: { x: number; y: number; zoom: number };
    message: string | null;
    /** Heading above the message: null for the default, "" to hide it. */
    messageTitle: string | null;
    /** Heading at the foot of the page; null means "With love", "" hides it. */
    closingTitle: string | null;
    /** Line under it; null or empty means the hosts' names. */
    closingText: string | null;
    /** Each side's parents, in the order of the names in hostNames. */
    parents: { father: string | null; mother: string | null }[];
  };
  event: {
    date: string | null; // ISO yyyy-mm-dd
    startTime: string | null; // HH:mm
    endTime: string | null; // HH:mm
    venueName: string | null;
    address: string | null;
    mapLink: string | null;
  };
  schedule: ScheduleEntry[];
  gallery: GalleryEntry[];
  rsvp: { enabled: boolean; askMealPreference: boolean; closeDate: string | null };
  /**
   * What guests wrote when they replied, shown back on the page.
   *
   * Only ever the name and the message — never whether someone is coming, how
   * many they are bringing or what they eat. That is the host's list, and a
   * guest opening the link should not be able to read the headcount off it.
   */
  greetings: Greeting[];
  /** `url` is a sound file or a YouTube link; `start` is seconds into it. */
  music: { enabled: boolean; url: string | null; start: number | null };
  countdown: { enabled: boolean };
  /** The cover a guest taps before the invitation is revealed. */
  opening: {
    style: OpeningStyle;
    text: string | null;
    autoScroll: boolean;
    /** The host asked for the mascot to greet guests. Absent means no. */
    greeter?: boolean;
  };
  /**
   * The people guests ring about this occasion, at most two, in the order the
   * host gave them. Only ones with a number are listed.
   */
  contacts: { name: string | null; phone: string }[];
  /**
   * Birth stars the host chose to show: one per name on the invitation, in
   * the order the names are written, null where none was given. Indices into
   * the 27 natchathiram and 12 raasi — the birthday itself is never here.
   */
  stars?: [BirthStarEntry | null, BirthStarEntry | null];
  /**
   * Where a guest sends gift money, when the host has chosen to show it.
   *
   * `enabled` is not the same as "has something to show": a host can turn the
   * section on and not have filled it in yet, and the renderer must draw
   * nothing rather than an empty heading over a blank space.
   */
  blessings: Blessings;
}

export interface Blessings {
  enabled: boolean;
  /** The host's own line of context, above the details. */
  note: string | null;
  /** A stored image, written only by the upload route. */
  qr: string | null;
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
}

export interface ScheduleEntry {
  time: string;
  title: string;
  description: string;
}

export interface Greeting {
  guestName: string;
  message: string;
  /** ISO date. The wall reads newest first. */
  at: string;
}

export interface GalleryEntry {
  url: string;
  caption: string;
  order: number;
}
