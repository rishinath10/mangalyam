import type { CeremonyType, EventType, OpeningStyle } from "@prisma/client";
import { coverFocus } from "@/lib/cover";
import { occasionLabel } from "@/lib/ceremonies";
import { accentFromManifest, getManifest } from "@/lib/templates/registry";
import { isFontPairingKey } from "@/lib/templates/fonts";
import type { InvitationJson } from "@/lib/invitation/types";
import type { TemplateManifest } from "@/lib/templates/types";

/**
 * A flat, plain-data description of an invitation: no Prisma types, no Date
 * objects, safe to hold in React state and to serialise across the
 * server/client boundary.
 *
 * Both sides of the app produce one of these and hand it to
 * `composeInvitationJson` — the server maps database rows into it, the builder
 * maps its form state into it. That is what stops the live preview from
 * becoming a second implementation of the content contract (rule #3): the
 * shape is assembled in exactly one place.
 */
export interface InvitationSource {
  invitationId: string;
  eventId: string;
  eventType: EventType;
  slug: string;
  /** Only meaningful when eventType is "wedding"; null otherwise. */
  ceremonyType: CeremonyType | null;
  customCeremonyName: string | null;
  templateId: string;
  /** A design made privately for this host, always offered in their picker. */
  privateTemplateId?: string | null;
  accentKey: string | null;
  fontPairing: string | null;
  hostNames: string;
  coverPhotoUrl: string | null;
  coverFocusX?: number | null;
  coverFocusY?: number | null;
  coverZoom?: number | null;
  frameUrl: string | null;
  /**
   * The chosen design, already resolved by the server: uploaded artwork merged
   * over the code manifest, and designs that exist only in the database
   * included. Absent falls back to the code registry, which is right for every
   * caller that cannot reach a database — the wizard's own preview included.
   */
  design?: TemplateManifest;
  description: string | null;
  /** Null for the default heading, "" to hide it. Optional for older callers. */
  messageTitle?: string | null;
  closingTitle?: string | null;
  closingText?: string | null;
  fatherOne?: string | null;
  motherOne?: string | null;
  fatherTwo?: string | null;
  motherTwo?: string | null;
  date: string | null; // yyyy-mm-dd
  startTime: string | null; // HH:mm
  endTime: string | null; // HH:mm
  venueName: string | null;
  address: string | null;
  mapLink: string | null;
  schedule: { time: string; title: string; description: string | null }[];
  photos: { url: string; caption: string | null; sortOrder: number }[];
  /** Resolved by the server; the builder preview shows the real ones too. */
  greetings?: { guestName: string; message: string; at: string }[];
  settings: {
    musicEnabled: boolean;
    musicUrl: string | null;
    musicStart?: number | null;
    musicTitle?: string | null;
    countdownEnabled: boolean;
    galleryEnabled: boolean;
    rsvpEnabled: boolean;
    askMealPreference: boolean;
    rsvpCloseDate: string | null;
    openingStyle: OpeningStyle;
    openingText: string | null;
    autoScroll: boolean;
    greeter?: boolean;
    contactName: string | null;
    contactPhone: string | null;
    contactName2?: string | null;
    contactPhone2?: string | null;
    starOne?: number | null;
    raasiOne?: number | null;
    starTwo?: number | null;
    raasiTwo?: number | null;
    giftsEnabled: boolean;
    giftNote: string | null;
    giftQrUrl: string | null;
    giftBankName: string | null;
    giftAccountName: string | null;
    giftAccountNumber: string | null;
  };
}

export function composeInvitationJson(source: InvitationSource): InvitationJson {
  // One lookup, used for the accent, the pairing and the artwork. A design
  // held only in the database is invisible to `getManifest`, so the resolved
  // one wins wherever the caller could supply it.
  const manifest = source.design ?? getManifest(source.templateId);

  return {
    invitationId: source.invitationId,
    eventId: source.eventId,
    eventType: source.eventType,
    slug: source.slug,
    ceremonyType: source.ceremonyType,
    // A wedding names its chosen ceremony; every other occasion is labelled
    // from its EventType, since it has no ceremony to choose.
    ceremonyLabel: occasionLabel(source.ceremonyType, source.customCeremonyName, source.eventType),
    templateId: source.templateId,
    accentColor: accentFromManifest(manifest, source.ceremonyType, source.accentKey),
    // An unknown or absent pairing falls back to the family's own default
    // rather than to a hardcoded face.
    fontPairing:
      source.fontPairing && isFontPairingKey(source.fontPairing)
        ? source.fontPairing
        : manifest.defaultFontPairing,
    frame: source.frameUrl,
    art: manifest.art,
    design: source.design,
    couple: {
      hostNames: source.hostNames,
      coverPhoto: source.coverPhotoUrl,
      coverFocus: coverFocus(source.coverFocusX, source.coverFocusY, source.coverZoom),
      message: source.description,
      messageTitle: source.messageTitle ?? null,
      closingTitle: source.closingTitle ?? null,
      closingText: source.closingText ?? null,
      parents: [
        { father: source.fatherOne ?? null, mother: source.motherOne ?? null },
        { father: source.fatherTwo ?? null, mother: source.motherTwo ?? null },
      ],
    },
    event: {
      date: source.date,
      startTime: source.startTime,
      endTime: source.endTime,
      venueName: source.venueName,
      address: source.address,
      mapLink: source.mapLink,
    },
    schedule: source.schedule.map((item) => ({
      time: item.time,
      title: item.title,
      description: item.description ?? "",
    })),
    gallery: source.settings.galleryEnabled
      ? source.photos.map((photo) => ({
          url: photo.url,
          caption: photo.caption ?? "",
          order: photo.sortOrder,
        }))
      : [],
    greetings: source.greetings ?? [],
    rsvp: {
      enabled: source.settings.rsvpEnabled,
      askMealPreference: source.settings.askMealPreference,
      closeDate: source.settings.rsvpCloseDate,
    },
    music: {
      enabled: source.settings.musicEnabled,
      url: source.settings.musicUrl,
      start: source.settings.musicStart ?? null,
    },
    countdown: { enabled: source.settings.countdownEnabled },
    opening: {
      style: source.settings.openingStyle,
      text: source.settings.openingText,
      autoScroll: source.settings.autoScroll,
      greeter: source.settings.greeter ?? false,
    },
    // Only people with a number are shown: a name alone gives guests nothing
    // to tap.
    contacts: [
      { name: source.settings.contactName, phone: source.settings.contactPhone },
      { name: source.settings.contactName2 ?? null, phone: source.settings.contactPhone2 ?? null },
    ].filter((c): c is { name: string | null; phone: string } => !!c.phone),
    stars: [
      birthStarEntry(source.settings.starOne, source.settings.raasiOne),
      birthStarEntry(source.settings.starTwo, source.settings.raasiTwo),
    ],
    blessings: {
      enabled: source.settings.giftsEnabled,
      note: source.settings.giftNote,
      qr: source.settings.giftQrUrl,
      bankName: source.settings.giftBankName,
      accountName: source.settings.giftAccountName,
      accountNumber: source.settings.giftAccountNumber,
    },
  };
}

/** A star only counts with its sign: half a pair is treated as none. */
function birthStarEntry(star?: number | null, raasi?: number | null) {
  if (star == null || raasi == null) return null;
  if (star < 0 || star > 26 || raasi < 0 || raasi > 11) return null;
  return { star, raasi };
}
