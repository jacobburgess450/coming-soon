/**
 * Scene configuration — the listening room on the homepage.
 *
 * Two kinds of settings meet here:
 * - MEASURED (scene.generated.ts): image paths, where each object sits and its
 *   clickable outline. Written by `npm run scene:import` from your Photoshop
 *   exports in /artwork. Never edit those numbers by hand.
 * - HAND-TUNED (this file): labels, destinations, keyboard order, label
 *   placement, how far the camera zooms, cropping and which screens show
 *   the room. Edit freely.
 *
 * Replacing the environment (a different room entirely) = new artwork +
 * re-run the import + adjust the settings below. Navigation, content and the
 * admin dashboard are unaffected. See README › Room artwork.
 */
import { routes, type SectionRoute } from "@/lib/routes";

import { measuredScene } from "./scene.generated";
import type { InteractiveObjectId, MeasuredLayout, PixelBox } from "./scene-types";

export type { InteractiveObjectId, PixelBox } from "./scene-types";

// ---------------------------------------------------------------------------
// Which screens show the room
// ---------------------------------------------------------------------------

/**
 * KEEP IN SYNC with the `room-desktop` / `room-mobile` variants at the top of
 * src/app/globals.css (CSS can't import these strings).
 *
 * - Desktop room: landscape screens tall enough for comfortable targets
 *   (laptops, desktops, tablets held sideways). Landscape phones are too short.
 * - Mobile room: portrait screens, once a portrait room has been imported.
 * - Anything else gets the simple section index on the homepage.
 */
export const roomMediaQueries = {
  desktop: "(orientation: landscape) and (min-height: 480px)",
  mobile: "(orientation: portrait)",
} as const;

// ---------------------------------------------------------------------------
// Hand-tuned object settings
// ---------------------------------------------------------------------------

export type ObjectSettings = {
  /** Small label shown on hover/focus, naming the destination. */
  label: string;
  /** Read by screen readers. Describe the object and where it leads. */
  accessibilityLabel: string;
  destination: SectionRoute;
  /** Where the label sits: centred on the object, or just above / below it. */
  labelPlacement: "center" | "above" | "below";
  /**
   * Objects with the same group highlight together (both speakers). Each shows
   * its own label, but only one per group is reachable by keyboard.
   */
  group?: string;
  /** False for the second object of a group, so keyboards and screen readers meet it once. */
  primaryInGroup?: boolean;
};

const objectSettings: Record<InteractiveObjectId, ObjectSettings> = {
  "performance-photo": {
    label: "About",
    accessibilityLabel: "Framed photograph. Opens About.",
    destination: routes.about,
    labelPlacement: "center",
  },
  "vinyl-collection": {
    label: "Projects",
    accessibilityLabel: "Record collection. Opens all projects.",
    destination: routes.projects,
    labelPlacement: "center",
  },
  "record-player": {
    label: "Featured Project",
    accessibilityLabel: "Record player. Opens the featured project.",
    destination: routes.featuredProject,
    labelPlacement: "center",
  },
  guitar: {
    label: "Experience & Résumé",
    accessibilityLabel: "Guitar on a stand. Opens Experience and Résumé.",
    destination: routes.experience,
    labelPlacement: "center",
  },
  "speaker-left": {
    label: "Contact",
    accessibilityLabel: "Speakers. Opens Contact.",
    destination: routes.contact,
    labelPlacement: "center",
    group: "speakers",
    primaryInGroup: true,
  },
  "speaker-right": {
    label: "Contact",
    accessibilityLabel: "Speakers. Opens Contact.",
    destination: routes.contact,
    labelPlacement: "center",
    group: "speakers",
    primaryInGroup: false,
  },
};

/** Keyboard (Tab) order, matching the navigation bar's order. */
const focusOrder: InteractiveObjectId[] = [
  "performance-photo",
  "vinyl-collection",
  "record-player",
  "guitar",
  "speaker-left",
  "speaker-right",
];

// ---------------------------------------------------------------------------
// Layout settings
// ---------------------------------------------------------------------------

export type LayoutSettings = {
  /** Describes the room image for screen readers. */
  alt: string;
  /**
   * Area of the image (percentages) that must always stay visible. The room
   * fills the screen and crops the edges, but never into this area; on
   * unusually shaped windows it shows a border of `backdropColor` instead.
   */
  safeArea: { left: number; right: number; top: number; bottom: number };
  /** Point (percentages) kept nearest the centre of the screen when cropping. */
  focalPoint: { x: number; y: number };
  /** Fills any border around the room. Sampled from the image edges. */
  backdropColor: string;
};

const layoutSettings: { desktop: LayoutSettings; mobile: LayoutSettings } = {
  desktop: {
    alt: "A sunlit cabin listening room with timber walls: a record shelf, a large picture frame, speakers either side of a turntable on a walnut console, an acoustic guitar on a stand, a window onto the mountains, a reading chair and a woven rug.",
    safeArea: { left: 5, right: 95, top: 10, bottom: 90 },
    focalPoint: { x: 50, y: 50 },
    backdropColor: "#3e2618",
  },
  mobile: {
    alt: "A sunlit cabin listening room with a picture frame, record shelf, turntable, speaker and guitar.",
    safeArea: { left: 3, right: 97, top: 8, bottom: 88 },
    focalPoint: { x: 50, y: 50 },
    backdropColor: "#3e2618",
  },
};

// ---------------------------------------------------------------------------
// Combined, ready-to-render scene
// ---------------------------------------------------------------------------

export type SceneObject = ObjectSettings & {
  id: InteractiveObjectId;
  /** Hover-highlight cut-out. */
  asset: string;
  /** Cut-out position, as percentages of the canvas. */
  assetBox: PercentBox;
  /** Clickable outline, as [x, y] percentages of the canvas. */
  polygon: readonly (readonly [number, number])[];
  /** Bounding box of the outline, as percentages of the canvas. */
  hotspotBox: PercentBox;
};

export type PercentBox = { x: number; y: number; width: number; height: number };

export type SceneLayout = LayoutSettings & {
  room: { src: string; width: number; height: number };
  objects: SceneObject[];
  /** Where the uploaded performance photo is placed, as percentages. */
  photoOpening: PercentBox | null;
};

function toPercentBox(box: PixelBox, width: number, height: number): PercentBox {
  return {
    x: (box.x / width) * 100,
    y: (box.y / height) * 100,
    width: (box.width / width) * 100,
    height: (box.height / height) * 100,
  };
}

function polygonBox(points: readonly (readonly [number, number])[]): PercentBox {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

function buildLayout(measured: MeasuredLayout, settings: LayoutSettings): SceneLayout {
  const { width, height } = measured.canvas;
  const objects = measured.objects
    .map((object) => ({
      ...objectSettings[object.id],
      id: object.id,
      asset: object.asset,
      assetBox: toPercentBox(object.box, width, height),
      polygon: object.polygon,
      hotspotBox: polygonBox(object.polygon),
    }))
    .sort((a, b) => focusOrder.indexOf(a.id) - focusOrder.indexOf(b.id));

  return {
    ...settings,
    room: { src: measured.room, width, height },
    objects,
    photoOpening: measured.photoOpening ? toPercentBox(measured.photoOpening, width, height) : null,
  };
}

export const scene: { desktop: SceneLayout; mobile: SceneLayout | null } = {
  desktop: buildLayout(measuredScene.desktop, layoutSettings.desktop),
  mobile: measuredScene.mobile ? buildLayout(measuredScene.mobile, layoutSettings.mobile) : null,
};

export default scene;
