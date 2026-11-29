/**
 * Types for the room's measured artwork (written by `npm run scene:import`
 * into scene.generated.ts). Kept separate so the generated file stays data only.
 */

export type InteractiveObjectId =
  | "performance-photo"
  | "guitar"
  | "vinyl-collection"
  | "record-player"
  | "speaker-left"
  | "speaker-right";

/** A rectangle in canvas pixels. */
export type PixelBox = { x: number; y: number; width: number; height: number };

export type MeasuredObject = {
  id: InteractiveObjectId;
  /** Cropped cut-out used for the hover highlight. */
  asset: string;
  /** Where the cut-out sits on the canvas, in pixels. */
  box: PixelBox;
  /** Clickable outline, as [x, y] percentages of the canvas. */
  polygon: readonly (readonly [number, number])[];
};

export type MeasuredLayout = {
  canvas: { width: number; height: number };
  room: string;
  objects: readonly MeasuredObject[];
  /** The grey area inside the large frame, where the uploaded photo goes. */
  photoOpening: PixelBox | null;
};

export type MeasuredScene = {
  desktop: MeasuredLayout;
  mobile: MeasuredLayout | null;
};
