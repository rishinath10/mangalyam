import type { EventType } from "@prisma/client";
import type { TemplateManifest } from "@/lib/templates/types";
import { EVENT_TYPES } from "@/lib/events";

/**
 * The design families, and the single source of truth for the marketing
 * gallery, the builder's picker and the renderer.
 *
 * Curated, not open (CLAUDE.md Section 5, post-pivot): a family owns its
 * layout, type scale and ornament outright. A customer chooses a family, one
 * swatch from its palette, one font pairing, and supplies their own photo and
 * words. There is deliberately no route from the builder to an arbitrary hex
 * or an arbitrary typeface.
 */

/** Every section, in the order a guest reads them. */
const FULL_SECTIONS: TemplateManifest["sections"] = [
  "cover",
  "couple",
  "event",
  "schedule",
  "gallery",
  "greetings",
  "rsvp",
  // Last on purpose. Replying is the thing the host actually needs from a
  // guest; the gift block sits below it so it never competes with that.
  "blessings",
];

/**
 * The painted families.
 *
 * Each is a folder of artwork under /public/templates and the entry below —
 * no component. The paintings are stained to the family's `surface` colour
 * when they are prepared (scripts/prepare-art.mjs), so the two must be changed
 * together: a different surface here needs the scene re-stained to match, or
 * the cover shows as a rectangle on the page.
 */
const PAINTED_FAMILIES: TemplateManifest[] = [
  {
    templateId: "kalyana-mandapam-01",
    name: "Kalyana Mandapam",
    tagline: "A carved arch hung with marigold and jasmine",
    eventTypes: ["wedding"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "marigold", name: "Marigold", hex: "#C96A12" },
      { key: "mango-leaf", name: "Mango leaf", hex: "#3F7A3A" },
      { key: "temple-brass", name: "Temple brass", hex: "#9A7420" },
      { key: "peacock", name: "Peacock", hex: "#12687E" },
      { key: "plum", name: "Plum", hex: "#7A2F63" },
    ],
    defaultAccentKey: "kumkum",
    ceremonyAccentKeys: {
      mehendi: "mango-leaf",
      haldi: "marigold",
      sangeet: "plum",
      muhurtham: "kumkum",
      nalangu: "marigold",
      baraat: "kumkum",
      reception: "peacock",
      engagement: "temple-brass",
    },
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#FBF4E6",
      surfaceAlt: "#F4E8D0",
      ink: "#2C1B10",
      inkMuted: "#7B6247",
      rule: "#E0C79A",
      brand: "#A3202E",
      brandDeep: "#74121E",
      gold: "#B98A2C",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/kalyana-mandapam/scene.webp",
      sceneThumb: "/templates/kalyana-mandapam/scene-sm.webp",
      closing: "/templates/kalyana-mandapam/closing.webp",
      crest: "/templates/kalyana-mandapam/crest.webp",
      divider: "/templates/kalyana-mandapam/divider.webp",
      // The clear middle of this painting: from under the hanging bells down
      // to just above the lamps. Without it the default left the photo too
      // little room and the space above the lamps empty.
      sceneText: { top: 27, bottom: 23 },
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#C7364F", "#F6C445"] },
    },
    built: true,
  },
  {
    // Made for one couple, at their request, from their own curtain painting
    // and monogram. Never offered in any picker (`built: false`): it reaches an
    // invitation only when an admin assigns it (Admin → Invitations), and an
    // invitation keeps it from then on. Do not publish it without the
    // couple's permission, and without first removing their monogram.
    templateId: "custom-jasmine-lotus-01",
    name: "Malligai Thamarai (private)",
    tagline: "Jasmine and lotus garlands that part like a curtain",
    eventTypes: ["wedding"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "lotus", name: "Lotus", hex: "#B0335C" },
      { key: "wine", name: "Wine", hex: "#7A1F3D" },
      { key: "temple-brass", name: "Temple brass", hex: "#9A7420" },
      { key: "mango-leaf", name: "Mango leaf", hex: "#3F7A3A" },
    ],
    defaultAccentKey: "lotus",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#F9F5EA",
      surfaceAlt: "#F1E9D4",
      ink: "#2C1B10",
      inkMuted: "#7B6247",
      rule: "#E3CFA0",
      brand: "#8A2346",
      brandDeep: "#6E1A37",
      gold: "#B98A2C",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/custom-jasmine-lotus/scene.webp",
      sceneThumb: "/templates/custom-jasmine-lotus/scene-sm.webp",
      closing: "/templates/custom-jasmine-lotus/closing.webp",
      // The host asked for Ganesha in their monogram's maroon in place of the lotus.
      crest: "/templates/custom-jasmine-lotus/ganesha.webp",
      // Ganesha once, on the cover, and no emblem over the sections below.
      sectionMark: "none",
      divider: "/templates/custom-jasmine-lotus/divider.webp",
      curtain: "/templates/custom-jasmine-lotus/curtain.webp",
      curtainVideo: "/templates/custom-jasmine-lotus/curtain.mp4",
      curtainMark: "/templates/custom-jasmine-lotus/mark.webp",
      // The cover is the film's last frame, where the garlands stand widest
      // apart; the names sit in that opening.
      // The lotus bed along the foot is gone, so the words come down into
      // the room it left rather than leaving it empty.
      sceneText: { top: 32, bottom: 19, width: 46 },
      // Mostly jasmine white with the odd lotus-pink one, falling down the
      // whole page; the edge keeps the white ones visible on the cream.
      particles: {
        kind: "petals",
        colors: ["#FFFFFF", "#FFFDF6", "#F4B6C8", "#FFFFFF", "#FFFCF2", "#FFFFFF", "#EFA3BB"],
        page: true,
        pageCount: 16,
        edge: "rgba(122,31,61,.28)",
      },
      // Placed where the host asked: in the empty space above the opening
      // message, just after it (not beside "Save the date"), then beside the
      // order of the day, the wishes and the reply form.
      kolam: {
        color: "#7A1F3D",
        spots: [
          // Either side of the opening message, the same size and the same
          // distance from its words above and below.
          { section: "couple", part: 0, side: "left", around: "above", gap: 14, size: 132, hide: 0.42 },
          { section: "couple", part: 0, side: "right", around: "below", gap: 14, size: 132, hide: 0.42 },
          // Beside the next three headings, lifted into the gap above each
          // and tucked off the edge, so none touches a card or a field.
          { section: "schedule", side: "left", offset: -36, size: 130, hide: 0.46 },
          { section: "greetings", side: "right", offset: -36, size: 130, hide: 0.46 },
          { section: "rsvp", side: "left", offset: -36, size: 130, hide: 0.46 },
        ],
      },
      compact: true,
    },
    built: false,
  },
  {
    templateId: "malligai-01",
    name: "Malligai",
    tagline: "Strings of jasmine, the way a doorway is dressed",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "sage", name: "Sage", hex: "#55795A" },
      { key: "rose", name: "Rose", hex: "#B5566B" },
      { key: "brass", name: "Brass", hex: "#96741F" },
      { key: "plum", name: "Plum", hex: "#754064" },
      { key: "peacock", name: "Peacock", hex: "#1F6E7A" },
      { key: "kumkum", name: "Kumkum", hex: "#A3263A" },
    ],
    defaultAccentKey: "sage",
    ceremonyAccentKeys: {
      mehendi: "sage",
      haldi: "brass",
      sangeet: "plum",
      muhurtham: "kumkum",
      reception: "peacock",
      engagement: "rose",
    },
    fontPairings: ["fine", "classic", "inscribed"],
    defaultFontPairing: "fine",
    tokens: {
      surface: "#F7F5EC",
      surfaceAlt: "#ECEBDD",
      ink: "#27301F",
      inkMuted: "#6C7361",
      rule: "#D3D6BF",
      brand: "#55795A",
      brandDeep: "#35523B",
      gold: "#B0914A",
      radius: "14px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/malligai/scene.webp",
      sceneThumb: "/templates/malligai/scene-sm.webp",
      sceneText: { top: 36, bottom: 30 },
      closing: "/templates/malligai/closing.webp",
      crest: "/templates/malligai/crest.webp",
      divider: "/templates/malligai/divider.webp",
      particles: { kind: "petals", colors: ["#FFFFFF", "#F6E9DF", "#F3C6CC", "#E4EBD8"] },
    },
    built: true,
  },
  {
    templateId: "gopuram-01",
    name: "Gopuram",
    tagline: "The temple tower at first light",
    eventTypes: ["temple_consecration", "home_pooja", "community_event", "sixtieth_birthday", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "saffron", name: "Saffron", hex: "#BF5B12" },
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "temple-brass", name: "Temple brass", hex: "#96701C" },
      { key: "palm", name: "Palm", hex: "#3F7347" },
      { key: "indigo", name: "Indigo", hex: "#34507E" },
      { key: "plum", name: "Plum", hex: "#793A62" },
    ],
    defaultAccentKey: "saffron",
    ceremonyAccentKeys: {},
    fontPairings: ["inscribed", "classic", "fine"],
    defaultFontPairing: "inscribed",
    tokens: {
      surface: "#FCF5E8",
      surfaceAlt: "#F5E8D0",
      ink: "#2E1C10",
      inkMuted: "#7D6349",
      rule: "#E4CCA0",
      brand: "#BF5B12",
      brandDeep: "#7E3408",
      gold: "#BC8C2A",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/gopuram/scene.webp",
      sceneThumb: "/templates/gopuram/scene-sm.webp",
      sceneText: { top: 25, bottom: 40 },
      closing: "/templates/gopuram/closing.webp",
      crest: "/templates/gopuram/crest.webp",
      divider: "/templates/gopuram/divider.webp",
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#F6C445"] },
    },
    built: true,
  },
  {
    templateId: "thamarai-01",
    name: "Thamarai",
    tagline: "A lotus pond, for beginnings and milestones",
    eventTypes: ["naming_ceremony", "sixtieth_birthday", "wedding", "home_pooja", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "lotus", name: "Lotus", hex: "#B84E72" },
      { key: "lily-pad", name: "Lily pad", hex: "#4F7A5B" },
      { key: "brass", name: "Brass", hex: "#96741F" },
      { key: "dusk", name: "Dusk", hex: "#5D5E96" },
      { key: "plum", name: "Plum", hex: "#7C3B68" },
      { key: "peacock", name: "Peacock", hex: "#1F6E7A" },
    ],
    defaultAccentKey: "lotus",
    ceremonyAccentKeys: {
      mehendi: "lily-pad",
      haldi: "brass",
      sangeet: "plum",
      muhurtham: "lotus",
      reception: "peacock",
      engagement: "lotus",
    },
    fontPairings: ["fine", "classic", "inscribed"],
    defaultFontPairing: "fine",
    tokens: {
      surface: "#FBF3F1",
      surfaceAlt: "#F4E4E2",
      ink: "#2F1D22",
      inkMuted: "#7C6268",
      rule: "#E6CACD",
      brand: "#B84E72",
      brandDeep: "#7C2A49",
      gold: "#B58E45",
      radius: "16px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/thamarai/scene.webp",
      sceneThumb: "/templates/thamarai/scene-sm.webp",
      sceneText: { top: 24, bottom: 39 },
      closing: "/templates/thamarai/closing.webp",
      crest: "/templates/thamarai/crest.webp",
      divider: "/templates/thamarai/divider.webp",
      particles: { kind: "petals", colors: ["#F2A7BD", "#F7CAD5", "#E98AA8", "#FBE3E8"] },
    },
    built: true,
  },
  {
    // Private: one host's reception, kept exactly as Thamarai except that their
    // own H&K monogram stands above the names in place of the lotus. Assigned
    // from Admin; never offered in the pickers.
    templateId: "custom-thamarai-hk-01",
    name: "Thamarai H&K (private)",
    tagline: "Thamarai with the host's own monogram",
    eventTypes: ["wedding"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "lotus", name: "Lotus", hex: "#B84E72" },
      { key: "lily-pad", name: "Lily pad", hex: "#4F7A5B" },
      { key: "brass", name: "Brass", hex: "#96741F" },
      { key: "dusk", name: "Dusk", hex: "#5D5E96" },
      { key: "plum", name: "Plum", hex: "#7C3B68" },
      { key: "peacock", name: "Peacock", hex: "#1F6E7A" },
    ],
    // Lotus whatever the ceremony: their reception is on Lotus today, and
    // assigning the design clears the chosen colour.
    defaultAccentKey: "lotus",
    ceremonyAccentKeys: {},
    fontPairings: ["fine", "classic", "inscribed"],
    defaultFontPairing: "fine",
    tokens: {
      surface: "#FBF3F1",
      surfaceAlt: "#F4E4E2",
      ink: "#2F1D22",
      inkMuted: "#7C6268",
      rule: "#E6CACD",
      brand: "#B84E72",
      brandDeep: "#7C2A49",
      gold: "#B58E45",
      radius: "16px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/thamarai/scene.webp",
      sceneThumb: "/templates/thamarai/scene-sm.webp",
      sceneText: { top: 24, bottom: 39 },
      closing: "/templates/thamarai/closing.webp",
      crest: "/templates/custom-thamarai-hk/crest.webp",
      // The monogram once, on the cover; the sections keep Thamarai's lotus.
      sectionMark: "/templates/thamarai/crest.webp",
      // Their monogram alone on the tap-to-open seal, as on the Muhurtham.
      curtainMark: "/templates/custom-jasmine-lotus/mark.webp",
      divider: "/templates/thamarai/divider.webp",
      particles: { kind: "petals", colors: ["#F2A7BD", "#F7CAD5", "#E98AA8", "#FBE3E8"] },
    },
    built: false,
  },
  {
    // Private: the same host's reception, moved to Neelam at their request.
    // Exactly Neelam (mandapam-01) except their H&K monogram in white, with no
    // circle, above the names; the sections keep Neelam's own emblem.
    templateId: "custom-neelam-hk-01",
    name: "Neelam H&K (private)",
    tagline: "Neelam with the host's own monogram",
    eventTypes: ["wedding"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "sky", name: "Sky", hex: "#9CC8EE" },
      { key: "jade", name: "Jade", hex: "#86D3B5" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: { sangeet: "sky", reception: "champagne", engagement: "rose-gold" },
    fontPairings: ["classic", "fine", "inscribed"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#0F2455",
      surfaceAlt: "#17306B",
      ink: "#F3ECDD",
      inkMuted: "#AEB9D6",
      rule: "#2E4686",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "3px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/neelam/scene.webp",
      sceneThumb: "/templates/neelam/scene-sm.webp",
      sceneText: { top: 31, bottom: 31, width: 56 },
      closing: "/templates/neelam/closing.webp",
      crest: "/templates/custom-neelam-hk/crest.webp",
      sectionMark: "/templates/neelam/crest.webp",
      divider: "/templates/neelam/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFF3CC", "#9CC8EE"] },
      // The same drawing with no empty edge, so it sits in the seal exactly as
      // the wedding one does; the crest keeps its space for the cover.
      curtainMark: "/templates/custom-neelam-hk/mark.webp",
    },
    built: false,
  },
  {
    templateId: "griha-pravesham-01",
    name: "Griha Pravesham",
    tagline: "The front door, dressed for the first day",
    eventTypes: ["housewarming", "home_pooja", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "mango-leaf", name: "Mango leaf", hex: "#3F7A3A" },
      { key: "marigold", name: "Marigold", hex: "#C2640F" },
      { key: "teak", name: "Teak", hex: "#7A4A26" },
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "brass", name: "Brass", hex: "#96741F" },
      { key: "indigo", name: "Indigo", hex: "#34507E" },
    ],
    defaultAccentKey: "mango-leaf",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#FAF3E3",
      surfaceAlt: "#F1E5CB",
      ink: "#2B1D10",
      inkMuted: "#786148",
      rule: "#DEC79B",
      brand: "#7A4A26",
      brandDeep: "#532E14",
      gold: "#B88A2B",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/griha-pravesham/scene.webp",
      sceneThumb: "/templates/griha-pravesham/scene-sm.webp",
      sceneText: { top: 27, bottom: 37, width: 58 },
      closing: "/templates/griha-pravesham/closing.webp",
      crest: "/templates/griha-pravesham/crest.webp",
      divider: "/templates/griha-pravesham/divider.webp",
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#F6C445", "#7FA65A"] },
    },
    built: true,
  },
  {
    templateId: "mayil-01",
    name: "Mayil",
    tagline: "Two peacocks in gold, on a midnight ground",
    eventTypes: ["wedding", "sixtieth_birthday", "community_event", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    // Light, bright swatches only: on a night ground the accent is what text
    // is set in, so a deep colour here would be unreadable.
    accents: [
      { key: "gold", name: "Gold", hex: "#E3C47A" },
      { key: "jade", name: "Jade", hex: "#7FD1B4" },
      { key: "pearl", name: "Pearl", hex: "#EDE6D3" },
      { key: "rose-gold", name: "Rose gold", hex: "#E9A98F" },
      { key: "sky", name: "Sky", hex: "#8EC9E6" },
      { key: "champagne", name: "Champagne", hex: "#F0D9A8" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: { sangeet: "jade", reception: "gold", engagement: "rose-gold" },
    fontPairings: ["classic", "fine", "inscribed"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#0F313A",
      surfaceAlt: "#16404B",
      ink: "#F1EBDC",
      inkMuted: "#A9BEC0",
      rule: "#2F5A64",
      brand: "#E3C47A",
      brandDeep: "#F0DCA6",
      gold: "#D9B45F",
      radius: "3px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/mayil/scene.webp",
      sceneThumb: "/templates/mayil/scene-sm.webp",
      sceneText: { top: 29, bottom: 27, width: 52 },
      closing: "/templates/mayil/closing.webp",
      crest: "/templates/mayil/crest.webp",
      divider: "/templates/mayil/divider.webp",
      particles: { kind: "sparks", colors: ["#F0D48A", "#FFF1C4", "#7FD1B4"] },
    },
    built: true,
  },
  {
    templateId: "deepa-oli-01",
    name: "Deepa Oli",
    tagline: "Rows of lamps and a kolam at the door",
    eventTypes: ["community_event", "housewarming", "home_pooja", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "flame", name: "Flame", hex: "#F3B24C" },
      { key: "marigold", name: "Marigold", hex: "#F08A3C" },
      { key: "rangoli", name: "Rangoli pink", hex: "#F07BA6" },
      { key: "pearl", name: "Pearl", hex: "#F1E6D6" },
      { key: "champagne", name: "Champagne", hex: "#EDD3A0" },
      { key: "jade", name: "Jade", hex: "#86D0AE" },
    ],
    defaultAccentKey: "flame",
    ceremonyAccentKeys: {},
    fontPairings: ["inscribed", "classic", "fine"],
    defaultFontPairing: "inscribed",
    tokens: {
      surface: "#2D0D1F",
      surfaceAlt: "#3D1630",
      ink: "#F6EBDD",
      inkMuted: "#C3A9B4",
      rule: "#5A2A46",
      brand: "#F3B24C",
      brandDeep: "#F8D08A",
      gold: "#E5B45C",
      radius: "4px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/deepavali/scene.webp",
      sceneThumb: "/templates/deepavali/scene-sm.webp",
      sceneText: { top: 34, bottom: 29 },
      closing: "/templates/deepavali/closing.webp",
      crest: "/templates/deepavali/crest.webp",
      divider: "/templates/deepavali/divider.webp",
      particles: { kind: "sparks", colors: ["#FFD27A", "#FFB04A", "#FFE9B8"] },
    },
    built: true,
  },
];

/**
 * The jewel families: gold on a deep ground.
 *
 * These three keep the ids of the stroked designs they replaced — Mandapam,
 * Deepam and Thanga Kolam — on purpose. An invitation stores its design by
 * id, so every invitation that was on one of the old designs is on its
 * replacement the moment this ships, with no migration and no link changing.
 * The ids are history; the names are what a customer sees.
 *
 * Accents are light and bright only: on a night ground the accent is what
 * text is set in, so a deep colour here would be unreadable.
 */
const JEWEL_FAMILIES: TemplateManifest[] = [
  {
    templateId: "mandapam-01",
    name: "Neelam",
    tagline: "A gold arch and hanging lamps on royal sapphire",
    eventTypes: ["wedding"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "sky", name: "Sky", hex: "#9CC8EE" },
      { key: "jade", name: "Jade", hex: "#86D3B5" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: { sangeet: "sky", reception: "champagne", engagement: "rose-gold" },
    fontPairings: ["classic", "fine", "inscribed"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#0F2455",
      surfaceAlt: "#17306B",
      ink: "#F3ECDD",
      inkMuted: "#AEB9D6",
      rule: "#2E4686",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "3px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/neelam/scene.webp",
      sceneThumb: "/templates/neelam/scene-sm.webp",
      sceneText: { top: 31, bottom: 31, width: 56 },
      closing: "/templates/neelam/closing.webp",
      crest: "/templates/neelam/crest.webp",
      divider: "/templates/neelam/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFF3CC", "#9CC8EE"] },
    },
    built: true,
  },
  {
    templateId: "deepam-01",
    name: "Maragatham",
    tagline: "Gold leaves and brass lamps on deep emerald",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "leaf", name: "Leaf", hex: "#9BD9A0" },
      { key: "marigold", name: "Marigold", hex: "#F4B45C" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: {},
    fontPairings: ["inscribed", "classic", "fine"],
    defaultFontPairing: "inscribed",
    tokens: {
      surface: "#073F2D",
      surfaceAlt: "#0E5740",
      ink: "#F2EEDD",
      inkMuted: "#A9C6B4",
      rule: "#22684F",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "3px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/maragatham/scene.webp",
      sceneThumb: "/templates/maragatham/scene-sm.webp",
      sceneText: { top: 24, bottom: 36, width: 50 },
      closing: "/templates/maragatham/closing.webp",
      crest: "/templates/maragatham/crest.webp",
      divider: "/templates/maragatham/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFE9B0", "#9BD9A0"] },
    },
    built: true,
  },
  {
    templateId: "thanga-kolam-01",
    name: "Manickam",
    tagline: "A gold kolam border on ruby, like foil on a printed card",
    eventTypes: ["wedding"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "blush", name: "Blush", hex: "#F2B5BE" },
      { key: "marigold", name: "Marigold", hex: "#F4B45C" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: { haldi: "marigold", sangeet: "blush", reception: "champagne", engagement: "rose-gold" },
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#490C1C",
      surfaceAlt: "#611528",
      ink: "#F6EBDD",
      inkMuted: "#D0AEB2",
      rule: "#7A2A3C",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "2px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/manickam/scene.webp",
      sceneThumb: "/templates/manickam/scene-sm.webp",
      sceneText: { top: 24, bottom: 26, width: 54 },
      closing: "/templates/manickam/closing.webp",
      crest: "/templates/manickam/crest.webp",
      divider: "/templates/manickam/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFE9B0", "#F2B5BE"] },
    },
    built: true,
  },
  {
    templateId: "kanchi-rani-01",
    name: "Kanchi Rani",
    tagline: "Rani pink silk with a gold zari border, like a Kanchipuram saree",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "blush", name: "Blush", hex: "#F2B5BE" },
      { key: "marigold", name: "Marigold", hex: "#F4B45C" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#9E0634",
      surfaceAlt: "#B80B40",
      ink: "#FBEFE6",
      inkMuted: "#F0B9C6",
      rule: "#C9365F",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "2px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/kanchi-rani/scene.webp",
      sceneThumb: "/templates/kanchi-rani/scene-sm.webp",
      sceneText: { top: 18, bottom: 22, width: 56 },
      closing: "/templates/kanchi-rani/closing.webp",
      crest: "/templates/kanchi-rani/crest.webp",
      divider: "/templates/kanchi-rani/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFE9B0", "#F7B6C8"] },
    },
    built: true,
  },
  {
    templateId: "kanchi-mayil-01",
    name: "Kanchi Mayil",
    tagline: "Peacock blue silk with a mustard-gold border and a magenta pallu",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "peacock", name: "Peacock", hex: "#7FD0D6" },
      { key: "marigold", name: "Marigold", hex: "#F4B45C" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#023441",
      surfaceAlt: "#06495A",
      ink: "#F2EEDD",
      inkMuted: "#9FC7CC",
      rule: "#1F6473",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "2px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/kanchi-mayil/scene.webp",
      sceneThumb: "/templates/kanchi-mayil/scene-sm.webp",
      sceneText: { top: 18, bottom: 22, width: 56 },
      closing: "/templates/kanchi-mayil/closing.webp",
      crest: "/templates/kanchi-mayil/crest.webp",
      divider: "/templates/kanchi-mayil/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFE9B0", "#E58BB5"] },
    },
    built: true,
  },
  {
    templateId: "thanjavur-01",
    name: "Thanjavur",
    tagline: "A raised gold-leaf arch with inset gems, like a Thanjavur painting",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E6C77C" },
      { key: "champagne", name: "Champagne", hex: "#F1DCAC" },
      { key: "pearl", name: "Pearl", hex: "#F0E9D8" },
      { key: "rose-gold", name: "Rose gold", hex: "#EBAE93" },
      { key: "emerald", name: "Emerald", hex: "#9BD9A0" },
      { key: "marigold", name: "Marigold", hex: "#F4B45C" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#7A0202",
      surfaceAlt: "#930707",
      ink: "#FBEFE2",
      inkMuted: "#E6B6A6",
      rule: "#A8312A",
      brand: "#E6C77C",
      brandDeep: "#F3DFAA",
      gold: "#D8B560",
      radius: "2px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/thanjavur/scene.webp",
      sceneThumb: "/templates/thanjavur/scene-sm.webp",
      sceneText: { top: 30, bottom: 18, width: 50 },
      closing: "/templates/thanjavur/closing.webp",
      crest: "/templates/thanjavur/crest.webp",
      divider: "/templates/thanjavur/divider.webp",
      particles: { kind: "sparks", colors: ["#F3DFAA", "#FFE9B0", "#9BD9A0"] },
    },
    built: true,
  },
];

/**
 * The 3D families: a cover built from painted cut-out layers and drawn live
 * (art/DepthScene), with the still of the same scene for phones that cannot.
 * Add-ons: nothing here changes any design above.
 */
const DEPTH_FAMILIES: TemplateManifest[] = [
  {
    templateId: "pongal-01",
    name: "Thai Pongal",
    tagline: "The pot boils over at sunrise",
    eventTypes: ["community_event", "housewarming", "home_pooja", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "turmeric", name: "Turmeric", hex: "#B9780F" },
      { key: "sugarcane", name: "Sugarcane", hex: "#6B2F4A" },
      { key: "banana-leaf", name: "Banana leaf", hex: "#3F7A3A" },
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "brass", name: "Brass", hex: "#96741F" },
    ],
    defaultAccentKey: "turmeric",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#FAF3E3",
      surfaceAlt: "#F3E3C2",
      ink: "#2B1D10",
      inkMuted: "#7A5F43",
      rule: "#E0C48F",
      brand: "#8A4B12",
      brandDeep: "#5A2E0B",
      gold: "#C08A24",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/pongal/scene.webp",
      sceneThumb: "/templates/pongal/scene-sm.webp",
      sceneText: { top: 12, bottom: 47, width: 64 },
      closing: "/templates/pongal/closing.webp",
      crest: "/templates/pongal/crest.webp",
      divider: "/templates/pongal/divider.webp",
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#F6C445"] },
      depth: {
        layers: [
        { id: "bg", src: "/templates/pongal/bg.webp", z: -6 },
        { id: "caneBack", src: "/templates/pongal/cane.webp", cx: 118, bottom: 1880, h: 1240, z: -1.6, part: 160, flip: true },
        { id: "floor", src: "/templates/pongal/floor.webp", cx: 540, bottom: 1935, h: 360, w: 1200, z: -0.9 },
        { id: "shadow", src: "/templates/pongal/shadow.webp", cx: 545, bottom: 1862, h: 90, w: 480, z: -0.62 },
        { id: "pot", src: "/templates/pongal/pot.webp", cx: 540, bottom: 1840, h: 600, z: -0.6 },
        { id: "turmeric", src: "/templates/pongal/turmeric.webp", cx: 150, bottom: 1990, h: 840, z: 0.7, part: 260 },
        { id: "caneFront", src: "/templates/pongal/cane.webp", cx: 985, bottom: 2010, h: 1560, z: 1.3, part: 300 },
        ],
        steam: { x: 540, y: 1258, spread: 60, z: -0.6 },
        glows: [{ x: 540, y: 1752, r: 190, z: -0.58, color: "#FF8A2A" }],
        motes: { color: "#FFD98A", count: 36 },
      },
    },
    built: true,
  },
  {
    templateId: "chettinad-01",
    name: "Chettinad Heritage",
    tagline: "Teak pillars and lamps in the old courtyard",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "teak", name: "Teak", hex: "#7A3F1D" },
      { key: "brick", name: "Brick red", hex: "#9A3324" },
      { key: "temple-brass", name: "Temple brass", hex: "#96701C" },
      { key: "tile-green", name: "Tile green", hex: "#44633B" },
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "indigo", name: "Indigo", hex: "#34507E" },
    ],
    defaultAccentKey: "teak",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#F7EEDC",
      surfaceAlt: "#EADAB9",
      ink: "#2B1A10",
      inkMuted: "#755A43",
      rule: "#D8BC8B",
      brand: "#7A3F1D",
      brandDeep: "#4E2510",
      gold: "#B0832A",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/chettinad/scene.webp",
      sceneThumb: "/templates/chettinad/scene-sm.webp",
      sceneText: { top: 12, bottom: 46, width: 54 },
      closing: "/templates/chettinad/closing.webp",
      crest: "/templates/chettinad/crest.webp",
      divider: "/templates/chettinad/divider.webp",
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#A3202E"] },
      depth: {
        layers: [
          { id: "bg", src: "/templates/chettinad/bg.webp", z: -6 },
          { id: "lampLeftShadow", src: "/templates/chettinad/shadow.webp", cx: 335, bottom: 1815, h: 60, w: 280, z: -0.62 },
          { id: "lampRightShadow", src: "/templates/chettinad/shadow.webp", cx: 745, bottom: 1815, h: 60, w: 280, z: -0.62 },
          { id: "lampLeft", src: "/templates/chettinad/lamp.webp", cx: 335, bottom: 1795, h: 700, z: -0.6 },
          { id: "lampRight", src: "/templates/chettinad/lamp.webp", cx: 745, bottom: 1795, h: 700, z: -0.6, flip: true },
          { id: "uruliShadow", src: "/templates/chettinad/shadow.webp", cx: 540, bottom: 1905, h: 80, w: 520, z: 0.38, still: true },
          { id: "uruli", src: "/templates/chettinad/uruli.webp", cx: 540, bottom: 1880, h: 270, z: 0.4, still: true },
          { id: "pillarLeft", src: "/templates/chettinad/pillar.webp", cx: 28, bottom: 1960, h: 1640, z: 1, part: 260, still: true },
          { id: "pillarRight", src: "/templates/chettinad/pillar.webp", cx: 1052, bottom: 1960, h: 1640, z: 1, part: 260, flip: true, still: true },
        ],
        glows: [
          { x: 335, y: 1240, r: 230, z: -0.58, color: "#A85F1C" },
          { x: 745, y: 1240, r: 230, z: -0.58, color: "#A85F1C" },
        ],
        motes: { color: "#FFE2A8", count: 34 },
      },
    },
    built: true,
  },
  {
    templateId: "bunga-raya-01",
    name: "Bunga Raya & Malligai",
    tagline: "Hibiscus and jasmine, proudly from here",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "hibiscus", name: "Hibiscus", hex: "#B3261E" },
      { key: "leaf", name: "Leaf", hex: "#3F6B3A" },
      { key: "rose", name: "Rose", hex: "#B0506A" },
      { key: "brass", name: "Brass", hex: "#96741F" },
      { key: "plum", name: "Plum", hex: "#754064" },
    ],
    defaultAccentKey: "hibiscus",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#FDF5EC",
      surfaceAlt: "#F8E3DC",
      ink: "#33201B",
      inkMuted: "#7B5F56",
      rule: "#E8CBB8",
      brand: "#A3241C",
      brandDeep: "#6E1712",
      gold: "#B88A2B",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/bunga-raya/scene.webp",
      sceneThumb: "/templates/bunga-raya/scene-sm.webp",
      sceneText: { top: 27, bottom: 42, width: 60 },
      closing: "/templates/bunga-raya/closing.webp",
      crest: "/templates/bunga-raya/crest.webp",
      divider: "/templates/bunga-raya/divider.webp",
      particles: { kind: "petals", colors: ["#D9342B", "#F4C9C4", "#FFFDF5"], edge: "#D9B9A8" },
      depth: {
        layers: [
          { id: "bg", src: "/templates/bunga-raya/bg.webp", z: -6 },
          { id: "uruliShadow", src: "/templates/bunga-raya/shadow.webp", cx: 545, bottom: 1870, h: 80, w: 500, z: -0.62, still: true },
          { id: "uruli", src: "/templates/bunga-raya/uruli.webp", cx: 545, bottom: 1845, h: 260, z: -0.6, still: true },
          { id: "jasmineLeft", src: "/templates/bunga-raya/jasmine.webp", cx: 110, bottom: 560, h: 640, z: 0.3, hang: true },
          { id: "jasmineRight", src: "/templates/bunga-raya/jasmine.webp", cx: 975, bottom: 500, h: 580, z: 0.5, flip: true, hang: true },
          { id: "hibiscusLeft", src: "/templates/bunga-raya/hibiscus.webp", cx: 120, bottom: 1990, h: 920, z: 0.8, part: 280 },
          { id: "hibiscusRight", src: "/templates/bunga-raya/hibiscus.webp", cx: 975, bottom: 2010, h: 780, z: 1.2, part: 300, flip: true },
        ],
        glows: [{ x: 545, y: 1660, r: 240, z: -0.58, color: "#A8641F" }],
        motes: { color: "#FFF0C8", count: 26 },
      },
    },
    built: true,
  },
  {
    templateId: "modern-minimal-01",
    name: "Modern Minimal",
    tagline: "Sunlight, a lamp and one gold kolam",
    eventTypes: [...EVENT_TYPES] as EventType[],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "brass", name: "Brass", hex: "#8C6A1E" },
      { key: "clay", name: "Clay", hex: "#9A5B3C" },
      { key: "sage", name: "Sage", hex: "#55795A" },
      { key: "ink", name: "Ink", hex: "#3B4252" },
      { key: "plum", name: "Plum", hex: "#754064" },
    ],
    defaultAccentKey: "brass",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#F6EFE1",
      surfaceAlt: "#EADFC9",
      ink: "#2E261B",
      inkMuted: "#74664F",
      rule: "#DCCBA6",
      brand: "#8C6A1E",
      brandDeep: "#4F3B12",
      gold: "#B58A30",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/modern-minimal/scene.webp",
      sceneThumb: "/templates/modern-minimal/scene-sm.webp",
      sceneText: { top: 19, bottom: 49, width: 62 },
      closing: "/templates/modern-minimal/closing.webp",
      crest: "/templates/modern-minimal/crest.webp",
      divider: "/templates/modern-minimal/divider.webp",
      depth: {
        layers: [
          { id: "bg", src: "/templates/modern-minimal/bg.webp", z: -6 },
          { id: "kolam", src: "/templates/modern-minimal/kolam.webp", cx: 540, bottom: 1690, h: 700, z: -1.4 },
          { id: "shadow", src: "/templates/modern-minimal/shadow.webp", cx: 545, bottom: 1795, h: 60, w: 300, z: -0.42 },
          { id: "lamp", src: "/templates/modern-minimal/lamp.webp", cx: 540, bottom: 1775, h: 640, z: -0.4 },
          { id: "jasmine", src: "/templates/modern-minimal/jasmine.webp", cx: 965, bottom: 640, h: 720, z: 0.8, hang: true },
          { id: "jasmineLeft", src: "/templates/modern-minimal/jasmine.webp", cx: 70, bottom: 400, h: 480, z: 1.1, flip: true, hang: true },
        ],
        glows: [{ x: 540, y: 1262, r: 230, z: -0.38, color: "#A05A1A" }],
        motes: { color: "#FFE9B8", count: 22 },
      },
    },
    built: true,
  },
];

/**
 * Pop-up cards: the cover is a paper card drawn live in 3D (art/PopupScene)
 * that opens and stands up on the tap. Add-ons, like the depth families.
 */
const POPUP_FAMILIES: TemplateManifest[] = [
  {
    templateId: "popup-pongal-01",
    name: "Pongal Pop-up",
    tagline: "A paper card that stands up in your hand",
    eventTypes: ["community_event", "housewarming", "home_pooja", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "turmeric", name: "Turmeric", hex: "#B9780F" },
      { key: "sugarcane", name: "Sugarcane", hex: "#6B2F4A" },
      { key: "banana-leaf", name: "Banana leaf", hex: "#3F7A3A" },
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "brass", name: "Brass", hex: "#96741F" },
    ],
    defaultAccentKey: "kumkum",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "inscribed", "fine"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#FAF3E3",
      surfaceAlt: "#F3E3C2",
      ink: "#2B1D10",
      inkMuted: "#7A5F43",
      rule: "#E0C48F",
      brand: "#8A4B12",
      brandDeep: "#5A2E0B",
      gold: "#C08A24",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/popup-pongal/scene.webp",
      sceneThumb: "/templates/popup-pongal/scene-sm.webp",
      sceneText: { top: 15, bottom: 50, width: 52 },
      closing: "/templates/pongal/closing.webp",
      crest: "/templates/pongal/crest.webp",
      divider: "/templates/pongal/divider.webp",
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#F6C445"] },
      popup: {
        closed: "/templates/popup-pongal/closed.webp",
        sky: "/templates/popup-pongal/sky.webp",
        floor: "/templates/popup-pongal/kolam.webp",
        coverArt: "/templates/popup-pongal/cover-kolam.webp",
        words: { x: 0.84, y0: 1.56, y1: 3.1 },
        cover: "#A3202E",
        pieces: [
          { src: "/templates/popup-pongal/garland.webp", x: 0, y: 3.4, h: 0.32, z: 0.07, hang: true },
          { src: "/templates/popup-pongal/cane.webp", x: -0.9, z: 0.28, h: 2.1, flip: true },
          { src: "/templates/popup-pongal/cane.webp", x: 0.92, z: 0.34, h: 2.2 },
          { src: "/templates/popup-pongal/turmeric.webp", x: 0.68, z: 0.72, h: 1.12 },
          { src: "/templates/popup-pongal/turmeric.webp", x: -0.74, z: 0.8, h: 0.92, flip: true },
          { src: "/templates/popup-pongal/pot.webp", x: -0.02, z: 1.02, h: 1.2 },
        ],
        steam: { x: -0.02, y: 1.18, z: 1.04 },
        fire: { x: -0.03, y: 0.2, z: 1.03, r: 0.6 },
        petals: ["#F2A01F", "#E8641B", "#F6C445", "#D8324A"],
      },
    },
    built: true,
  },
  {
    templateId: "popup-floral-01",
    name: "Rose Garden Pop-up",
    tagline: "A paper garden of roses that opens in your hand",
    eventTypes: ["wedding", "sixtieth_birthday", "community_event", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "rose", name: "Rose", hex: "#A8505C" },
      { key: "sage", name: "Sage", hex: "#5F7550" },
      { key: "plum", name: "Plum", hex: "#7A4460" },
      { key: "antique-gold", name: "Antique gold", hex: "#94702A" },
      { key: "terracotta", name: "Terracotta", hex: "#A9573B" },
    ],
    defaultAccentKey: "rose",
    ceremonyAccentKeys: {},
    fontPairings: ["fine", "classic", "inscribed"],
    defaultFontPairing: "fine",
    tokens: {
      surface: "#FCF7F0",
      surfaceAlt: "#F7E9E2",
      ink: "#3A2A2A",
      inkMuted: "#7D6562",
      rule: "#E6CDBF",
      brand: "#9A4A55",
      brandDeep: "#6E3039",
      gold: "#B08A3E",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/popup-floral/scene.webp",
      sceneThumb: "/templates/popup-floral/scene-sm.webp",
      sceneText: { top: 22, bottom: 46, width: 52 },
      closing: "/templates/popup-floral/closing.webp",
      crest: "/templates/popup-floral/crest.webp",
      divider: "/templates/popup-floral/divider.webp",
      particles: { kind: "petals", colors: ["#F0B9B4", "#FBE9E0", "#D9818A"] },
      popup: {
        closed: "/templates/popup-floral/closed.webp",
        sky: "/templates/popup-floral/sky.webp",
        floor: "/templates/popup-floral/floor.webp",
        coverArt: "/templates/popup-floral/cover.webp",
        cover: "#A8505C",
        palePaper: "#FBF3E6",
        coverFull: true,
        floorFull: true,
        ground: ["#FFFDF8", "#F8E9E0", "#E8CFC2"],
        shadow: "#8a5a50",
        stock: { page: "#FFFBF3", back: "#EFDFD0", inside: "#FCF3E8" },
        words: { x: 0.64, y0: 0.86, y1: 2.66 },
        pieces: [
          { src: "/templates/popup-floral/vine.webp", x: 0, z: 0.07, h: 3.25, w: 2.02 },
          { src: "/templates/popup-floral/arch.webp", x: 0, z: 0.3, h: 3.25, w: 2.24 },
          { src: "/templates/popup-floral/foxglove.webp", x: -0.86, z: 0.62, h: 1.5 },
          { src: "/templates/popup-floral/foxglove.webp", x: 0.88, z: 0.55, h: 1.62, flip: true },
          { src: "/templates/popup-floral/mound.webp", x: -0.5, z: 0.95, h: 0.66 },
          { src: "/templates/popup-floral/mound.webp", x: 0.56, z: 1.02, h: 0.62, flip: true },
          { src: "/templates/popup-floral/posy.webp", x: 0.02, z: 1.35, h: 0.56 },
        ],
        petals: ["#F0B9B4", "#FBE9E0", "#D9818A", "#F6D3C8"],
      },
    },
    built: true,
  },
  {
    templateId: "popup-mandapam-01",
    name: "Mandapam Pop-up",
    tagline: "A carved wedding stage that rises from the page",
    eventTypes: ["wedding", "sixtieth_birthday", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "kumkum", name: "Kumkum", hex: "#A3202E" },
      { key: "maroon", name: "Maroon", hex: "#7A1F2B" },
      { key: "turmeric", name: "Turmeric", hex: "#A86C0E" },
      { key: "banana-leaf", name: "Banana leaf", hex: "#3F7A3A" },
      { key: "peacock", name: "Peacock", hex: "#1F6470" },
    ],
    defaultAccentKey: "kumkum",
    ceremonyAccentKeys: {},
    fontPairings: ["inscribed", "classic", "fine"],
    defaultFontPairing: "inscribed",
    tokens: {
      surface: "#FBF2E1",
      surfaceAlt: "#F4E0BF",
      ink: "#331611",
      inkMuted: "#7C5442",
      rule: "#E2C08A",
      brand: "#9A2430",
      brandDeep: "#6A1620",
      gold: "#C08A24",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/popup-mandapam/scene.webp",
      sceneThumb: "/templates/popup-mandapam/scene-sm.webp",
      sceneText: { top: 15, bottom: 54, width: 58 },
      closing: "/templates/popup-mandapam/closing.webp",
      crest: "/templates/popup-mandapam/crest.webp",
      divider: "/templates/popup-mandapam/divider.webp",
      particles: { kind: "petals", colors: ["#F2A01F", "#E8641B", "#FFF4E0"] },
      popup: {
        closed: "/templates/popup-mandapam/closed.webp",
        sky: "/templates/popup-mandapam/sky.webp",
        floor: "/templates/popup-mandapam/floor.webp",
        coverArt: "/templates/popup-mandapam/cover.webp",
        cover: "#A3202E",
        coverFull: true,
        floorFull: true,
        words: { x: 0.92, y0: 1.5, y1: 3.0 },
        pieces: [
          { src: "/templates/popup-mandapam/toran.webp", x: 0, y: 3.42, h: 0.46, w: 2.16, z: 0.07, hang: true },
          { src: "/templates/popup-mandapam/mandapam.webp", x: 0, z: 0.4, h: 1.52, w: 1.46 },
          { src: "/templates/popup-mandapam/banana.webp", x: -0.76, z: 0.62, h: 1.34 },
          { src: "/templates/popup-mandapam/banana.webp", x: 0.76, z: 0.66, h: 1.38, flip: true },
          { src: "/templates/popup-mandapam/lamp.webp", x: -0.72, z: 1.08, h: 1.0 },
          { src: "/templates/popup-mandapam/lamp.webp", x: 0.72, z: 1.08, h: 1.0 },
          { src: "/templates/popup-mandapam/kalasam.webp", x: 0, z: 1.22, h: 0.5 },
          { src: "/templates/popup-mandapam/urli.webp", x: -0.4, z: 1.45, h: 0.24 },
          { src: "/templates/popup-mandapam/urli.webp", x: 0.4, z: 1.45, h: 0.24 },
        ],
        petals: ["#F2A01F", "#E8641B", "#F6C445", "#FFF4E0"],
      },
    },
    built: true,
  },
  {
    templateId: "popup-peacock-01",
    name: "Peacock Pop-up",
    tagline: "A moonlit palace arch, a peacock and lotuses in paper",
    eventTypes: ["wedding", "sixtieth_birthday", "community_event", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "gold", name: "Gold", hex: "#E3C47A" },
      { key: "jade", name: "Jade", hex: "#7FD1B4" },
      { key: "pearl", name: "Pearl", hex: "#EDE6D3" },
      { key: "lotus", name: "Lotus", hex: "#F0A9B0" },
      { key: "sky", name: "Sky", hex: "#8EC9E6" },
    ],
    defaultAccentKey: "gold",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "fine", "inscribed"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#0F313A",
      surfaceAlt: "#16404B",
      ink: "#F6EFDD",
      inkMuted: "#B4C6C7",
      rule: "#2F5A64",
      brand: "#E3C47A",
      brandDeep: "#F0DCA6",
      gold: "#D9B45F",
      radius: "3px",
      motionIntensity: 1,
      dark: true,
    },
    art: {
      scene: "/templates/popup-peacock/scene.webp",
      sceneThumb: "/templates/popup-peacock/scene-sm.webp",
      sceneText: { top: 25, bottom: 45, width: 50 },
      closing: "/templates/popup-peacock/closing.webp",
      crest: "/templates/popup-peacock/crest.webp",
      divider: "/templates/popup-peacock/divider.webp",
      particles: { kind: "sparks", colors: ["#F0D48A", "#FFF1C4", "#7FD1B4"] },
      popup: {
        closed: "/templates/popup-peacock/closed.webp",
        sky: "/templates/popup-peacock/sky.webp",
        floor: "/templates/popup-peacock/floor.webp",
        coverArt: "/templates/popup-peacock/cover.webp",
        cover: "#E3C47A",
        coverInk: "#0A4654",
        coverFull: true,
        floorFull: true,
        ground: ["#2A6470", "#143F4A", "#0A2730"],
        shadow: "#020d12",
        stock: { page: "#F6ECD2", back: "#1B4C57", inside: "#F3E7CB" },
        words: { x: 0.6, y0: 1.0, y1: 2.6 },
        motes: { color: "#FFE08A", count: 22 },
        pieces: [
          { src: "/templates/popup-peacock/arch.webp", x: 0, z: 0.3, h: 3.3, w: 2.16 },
          { src: "/templates/popup-peacock/lotus-tall.webp", x: 0.82, z: 0.62, h: 1.25 },
          { src: "/templates/popup-peacock/lotus-tall.webp", x: -0.92, z: 0.5, h: 1.05, flip: true },
          { src: "/templates/popup-peacock/peacock.webp", x: -0.44, z: 0.9, h: 1.08, flip: true },
          { src: "/templates/popup-peacock/lotus-low.webp", x: -0.62, z: 0.98, h: 0.52, flip: true },
          { src: "/templates/popup-peacock/lotus-low.webp", x: 0.56, z: 1.22, h: 0.56 },
          { src: "/templates/popup-peacock/lotus-bud.webp", x: 0.1, z: 1.42, h: 0.46 },
        ],
        petals: ["#F0A9B0", "#F8D7CF", "#E3C47A", "#7FD1B4"],
      },
    },
    built: true,
  },
  {
    templateId: "popup-thottil-01",
    name: "Thottil Pop-up",
    tagline: "A flower-hung cradle and painted wooden toys",
    eventTypes: ["naming_ceremony", "home_pooja", "community_event", "custom"],
    sections: FULL_SECTIONS,
    features: { music: true, countdown: true },
    accents: [
      { key: "coral", name: "Coral", hex: "#B4483A" },
      { key: "leaf", name: "Leaf", hex: "#4C7A4A" },
      { key: "sky", name: "Sky blue", hex: "#3F6F94" },
      { key: "marigold", name: "Marigold", hex: "#B06A12" },
      { key: "lilac", name: "Lilac", hex: "#75568F" },
    ],
    defaultAccentKey: "coral",
    ceremonyAccentKeys: {},
    fontPairings: ["classic", "fine", "inscribed"],
    defaultFontPairing: "classic",
    tokens: {
      surface: "#FBF6EA",
      surfaceAlt: "#E7F0E6",
      ink: "#2E2A26",
      inkMuted: "#6F685C",
      rule: "#D8D3B8",
      brand: "#B4483A",
      brandDeep: "#7E2F25",
      gold: "#BE8D33",
      radius: "3px",
      motionIntensity: 1,
    },
    art: {
      scene: "/templates/popup-thottil/scene.webp",
      sceneThumb: "/templates/popup-thottil/scene-sm.webp",
      sceneText: { top: 16, bottom: 54, width: 58 },
      closing: "/templates/popup-thottil/closing.webp",
      crest: "/templates/popup-thottil/crest.webp",
      divider: "/templates/popup-thottil/divider.webp",
      particles: { kind: "petals", colors: ["#F6C445", "#F08F7A", "#FFFFFF"] },
      popup: {
        closed: "/templates/popup-thottil/closed.webp",
        sky: "/templates/popup-thottil/sky.webp",
        floor: "/templates/popup-thottil/floor.webp",
        coverArt: "/templates/popup-thottil/cover.webp",
        cover: "#B4483A",
        palePaper: "#EDF3EA",
        coverFull: true,
        floorFull: true,
        ground: ["#FDFBF1", "#E4EEE6", "#BFD6D0"],
        shadow: "#3d5a52",
        stock: { page: "#FFFBF0", back: "#DCE5D6", inside: "#FAF5E6" },
        words: { x: 0.92, y0: 1.5, y1: 2.88 },
        pieces: [
          { src: "/templates/popup-thottil/mobile.webp", x: 0, y: 3.42, h: 0.62, w: 2.16, z: 0.08, hang: true },
          { src: "/templates/popup-thottil/cradle.webp", x: 0, z: 0.5, h: 1.52 },
          { src: "/templates/popup-thottil/parrot.webp", x: 0.86, z: 0.85, h: 0.66 },
          { src: "/templates/popup-thottil/elephant.webp", x: -0.66, z: 1.08, h: 0.62 },
          { src: "/templates/popup-thottil/basket.webp", x: 0.42, z: 1.32, h: 0.36 },
          { src: "/templates/popup-thottil/blocks.webp", x: -0.08, z: 1.42, h: 0.38 },
        ],
        petals: ["#F6C445", "#F08F7A", "#FFFFFF", "#A9D3C2"],
      },
    },
    built: true,
  },
];

export const TEMPLATE_MANIFESTS: TemplateManifest[] = [...PAINTED_FAMILIES, ...JEWEL_FAMILIES, ...DEPTH_FAMILIES, ...POPUP_FAMILIES];

export const DEFAULT_TEMPLATE_ID = "malligai-01";
export const WEDDING_TEMPLATE_ID = "kalyana-mandapam-01";

/**
 * The family each occasion opens on — the painting made for it. Anything not
 * listed starts on the default, which is offered to every occasion.
 */
const STARTING_TEMPLATE: Partial<Record<EventType, string>> = {
  wedding: WEDDING_TEMPLATE_ID,
  naming_ceremony: "thamarai-01",
  housewarming: "griha-pravesham-01",
  sixtieth_birthday: "thamarai-01",
  temple_consecration: "gopuram-01",
  home_pooja: "gopuram-01",
  community_event: "deepa-oli-01",
};

export const BUILT_TEMPLATES = TEMPLATE_MANIFESTS.filter((t) => t.built);

export function getManifest(templateId: string): TemplateManifest {
  const manifest = TEMPLATE_MANIFESTS.find((t) => t.templateId === templateId);
  // An invitation pointing at a retired family must still render rather than
  // 500, so fall back to the default instead of throwing.
  return (
    manifest ??
    TEMPLATE_MANIFESTS.find((t) => t.templateId === DEFAULT_TEMPLATE_ID) ??
    TEMPLATE_MANIFESTS[0]
  );
}

/** The families an occasion may actually choose between. */
export function templatesForEvent(eventType: EventType): TemplateManifest[] {
  return BUILT_TEMPLATES.filter((t) => t.eventTypes.includes(eventType));
}

/** The family a newly created invitation starts on. */
export function defaultTemplateFor(eventType: EventType): string {
  return STARTING_TEMPLATE[eventType] ?? DEFAULT_TEMPLATE_ID;
}

/**
 * A family is selectable only if it is built *and* offered to this occasion —
 * otherwise a housewarming could be pointed at the wedding family through a
 * hand-made request.
 */
export function isSelectableTemplate(templateId: string, eventType: EventType): boolean {
  return templatesForEvent(eventType).some((t) => t.templateId === templateId);
}

/**
 * Accent resolution: the customer's chosen swatch, else the ceremony's
 * starting swatch, else the family default. A key that is not in this
 * family's palette is ignored rather than trusted — palettes differ between
 * families, and switching family must never leave a stale colour behind.
 */
export function resolveAccentColor(
  templateId: string,
  ceremonyType: string | null,
  accentKey?: string | null,
): string {
  return accentFromManifest(getManifest(templateId), ceremonyType, accentKey);
}

/**
 * The same resolution against a manifest the caller already holds.
 *
 * A design that exists only in the database is invisible to `getManifest`, so
 * anything that has resolved one on the server — the composer above all — must
 * resolve its accent against that manifest rather than by id.
 */
export function accentFromManifest(
  manifest: TemplateManifest,
  ceremonyType: string | null,
  accentKey?: string | null,
): string {
  const swatch = (key: string | null | undefined) =>
    key ? manifest.accents.find((a) => a.key === key) : undefined;

  const chosen =
    swatch(accentKey) ??
    swatch(ceremonyType ? manifest.ceremonyAccentKeys[ceremonyType as never] : null) ??
    swatch(manifest.defaultAccentKey);

  return chosen?.hex ?? manifest.accents[0].hex;
}
