/**
 * Scene configuration — the listening room's images and interactive objects.
 *
 * Phase 1 defines the structure and placeholder positions. Phase 2 renders the
 * room from this file. When you deliver artwork from Photoshop, you only edit
 * this file (see docs/photoshop-asset-guide.md › "Updating the scene").
 *
 * COORDINATES
 * - Hotspot positions are percentages of the room image (0–100), measured from
 *   the image's top-left corner. Percentages keep hotspots aligned at any
 *   screen size.
 * - Moving-part pivots (platter centre, tonearm pivot) are in canvas PIXELS,
 *   read straight from Photoshop's Info panel, because they come from the
 *   exported layers.
 *
 * The desktop and mobile rooms are separate images with separate positions.
 */
import { routes, type SectionRoute } from "@/lib/routes";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A rectangle in percentages of the room image. */
export type RectHotspot = { shape: "rect"; x: number; y: number; width: number; height: number };

/** A polygon in percentages of the room image, for irregular objects like the guitar. */
export type PolygonHotspot = { shape: "polygon"; points: readonly (readonly [x: number, y: number])[] };

export type Hotspot = RectHotspot | PolygonHotspot;

export type InteractiveObjectId =
  | "performance-photo"
  | "guitar"
  | "vinyl-collection"
  | "record-player"
  | "speaker-left"
  | "speaker-right";

export type InteractiveObject = {
  id: InteractiveObjectId;
  /** Small label shown on hover, naming the destination. */
  label: string;
  /** Read by screen readers. Describe the object and where it leads. */
  accessibilityLabel: string;
  destination: SectionRoute;
  hotspot: Hotspot;
  /** Optional cut-out layer used for a more precise hover highlight. */
  highlightAsset?: string;
  hover: { brightness: number; showLabel: boolean };
  /** Where the camera zooms to on click, as a point in percentages. Defaults to the hotspot centre. */
  zoomFocus?: { x: number; y: number };
  /** Stacking order when hotspots overlap. Higher is on top. */
  layer: number;
};

export type RoomImage = {
  src: string;
  /** Canvas size in pixels. Must match the Photoshop canvas exactly. */
  width: number;
  height: number;
  alt: string;
};

export type MovingLayers = {
  /** All layers are full-canvas transparent images aligned to the room image. */
  platter: { src: string; centre: { x: number; y: number } };
  tonearm: {
    src: string;
    pivot: { x: number; y: number };
    /** Rotation in degrees. 0 = as drawn in Photoshop (resting). Positive = clockwise. */
    restAngle: number;
    playAngle: number;
  };
  vinyl: { src: string; centre: { x: number; y: number } };
};

/** An area kept free of important artwork, in percentages of the viewport. */
export type SafeZone = { name: string; top?: number; bottom?: number; left?: number; right?: number };

export type SceneLayout = {
  room: RoomImage;
  objects: readonly InteractiveObject[];
  movingLayers: MovingLayers;
  /** Inner opening of the painted frame where the uploaded performance photo is placed. */
  performancePhotoOpening: RectHotspot;
  /** Wall-poster slots (inner openings). A poster in the database with the same `slot` appears here. */
  posterSlots: readonly { slot: string; hotspot: RectHotspot }[];
  safeZones: readonly SafeZone[];
};

export type SceneConfig = {
  /** True until the real Photoshop artwork is in place. Phase 2 shows a plain placeholder room while true. */
  usesPlaceholderArtwork: boolean;
  desktop: SceneLayout;
  mobile: SceneLayout;
  /** Screen width (px) below which the mobile room is used. */
  mobileBreakpoint: number;
};

// ---------------------------------------------------------------------------
// Shared object definitions
// ---------------------------------------------------------------------------

const defaultHover = { brightness: 1.06, showLabel: true };

const objectDefinitions: Record<
  InteractiveObjectId,
  Omit<InteractiveObject, "hotspot" | "layer" | "zoomFocus">
> = {
  "performance-photo": {
    id: "performance-photo",
    label: "About",
    accessibilityLabel: "Framed photograph of Jacob performing. Opens About.",
    destination: routes.about,
    hover: defaultHover,
  },
  guitar: {
    id: "guitar",
    label: "Experience & Résumé",
    accessibilityLabel: "Guitar on a stand. Opens Experience and Résumé.",
    destination: routes.experience,
    hover: defaultHover,
  },
  "vinyl-collection": {
    id: "vinyl-collection",
    label: "Projects",
    accessibilityLabel: "Collection of vinyl records. Opens all projects.",
    destination: routes.projects,
    hover: defaultHover,
  },
  "record-player": {
    id: "record-player",
    label: "Featured Project",
    accessibilityLabel: "Record player. Opens the featured project.",
    destination: routes.featuredProject,
    hover: defaultHover,
  },
  "speaker-left": {
    id: "speaker-left",
    label: "Contact",
    accessibilityLabel: "Left speaker. Opens Contact.",
    destination: routes.contact,
    hover: defaultHover,
  },
  "speaker-right": {
    id: "speaker-right",
    label: "Contact",
    accessibilityLabel: "Right speaker. Opens Contact.",
    destination: routes.contact,
    hover: defaultHover,
  },
};

const rect = (x: number, y: number, width: number, height: number): RectHotspot => ({
  shape: "rect",
  x,
  y,
  width,
  height,
});

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

export const scene: SceneConfig = {
  usesPlaceholderArtwork: true,
  mobileBreakpoint: 768,

  // Desktop: 3840 × 2160 (16:9), straight-on view of one wall.
  desktop: {
    room: {
      src: "/scene/desktop/room.webp",
      width: 3840,
      height: 2160,
      alt: "A sunlit listening room in a mountain cabin with a record console, speakers, a guitar and a framed photograph.",
    },
    objects: [
      { ...objectDefinitions["performance-photo"], hotspot: rect(38, 14, 24, 34), layer: 1 },
      { ...objectDefinitions.guitar, hotspot: rect(7, 36, 11, 52), layer: 2 },
      { ...objectDefinitions["speaker-left"], hotspot: rect(20, 48, 8, 38), layer: 2 },
      { ...objectDefinitions["vinyl-collection"], hotspot: rect(31, 68, 17, 17), layer: 3 },
      { ...objectDefinitions["record-player"], hotspot: rect(52, 56, 15, 9), layer: 3 },
      { ...objectDefinitions["speaker-right"], hotspot: rect(72, 48, 8, 38), layer: 2 },
    ],
    movingLayers: {
      platter: { src: "/scene/desktop/platter.webp", centre: { x: 2265, y: 1290 } },
      tonearm: {
        src: "/scene/desktop/tonearm.webp",
        pivot: { x: 2490, y: 1240 },
        restAngle: 0,
        playAngle: 24,
      },
      vinyl: { src: "/scene/desktop/vinyl.webp", centre: { x: 2265, y: 1290 } },
    },
    performancePhotoOpening: rect(39, 15.5, 22, 31),
    posterSlots: [{ slot: "desktop-wall-right", hotspot: rect(83, 16, 11, 22) }],
    safeZones: [
      { name: "Navigation bar", top: 9 },
      { name: "Name and tagline", bottom: 8, left: 0, right: 40 },
      { name: "Crop margin for wide and narrow screens", left: 5, right: 5 },
    ],
  },

  // Mobile: 1440 × 2560 (9:16, portrait), recomposed — not a crop of desktop.
  mobile: {
    room: {
      src: "/scene/mobile/room.webp",
      width: 1440,
      height: 2560,
      alt: "A sunlit listening room in a mountain cabin with a record console, a speaker, a guitar and a framed photograph.",
    },
    objects: [
      { ...objectDefinitions["performance-photo"], hotspot: rect(20, 11, 60, 24), layer: 1 },
      { ...objectDefinitions.guitar, hotspot: rect(4, 39, 26, 40), layer: 2 },
      { ...objectDefinitions["speaker-right"], hotspot: rect(70, 40, 24, 22), layer: 2 },
      { ...objectDefinitions["record-player"], hotspot: rect(34, 56, 34, 9), layer: 3 },
      { ...objectDefinitions["vinyl-collection"], hotspot: rect(34, 67, 34, 14), layer: 3 },
    ],
    movingLayers: {
      platter: { src: "/scene/mobile/platter.webp", centre: { x: 700, y: 1530 } },
      tonearm: {
        src: "/scene/mobile/tonearm.webp",
        pivot: { x: 900, y: 1480 },
        restAngle: 0,
        playAngle: 24,
      },
      vinyl: { src: "/scene/mobile/vinyl.webp", centre: { x: 700, y: 1530 } },
    },
    performancePhotoOpening: rect(22.5, 12.5, 55, 21),
    posterSlots: [],
    safeZones: [
      { name: "Navigation bar", top: 8 },
      { name: "Name, tagline and browser toolbar", bottom: 12 },
      { name: "Thumb-reach edge margin", left: 3, right: 3 },
    ],
  },
};

export default scene;
