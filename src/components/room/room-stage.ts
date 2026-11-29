/**
 * Geometry helpers for fitting the room image to the screen.
 *
 * The room's image and every overlay share one "stage" box with the image's
 * exact proportions. Everything inside is positioned in percentages, so
 * overlays stay aligned at any size. The stage is sized with pure CSS:
 *
 *   cover   = max(100vw, 100svh × aspect)         fill the screen
 *   limit   = min(100vw ÷ safeWidth, 100svh × aspect ÷ safeHeight)
 *   width   = min(cover, limit)                   but never crop the safe area
 */
import type { PercentBox, SceneLayout } from "@/config/scene";

export function stageStyle(layout: SceneLayout): React.CSSProperties {
  const aspect = layout.room.width / layout.room.height;
  const safeWidth = (layout.safeArea.right - layout.safeArea.left) / 100;
  const safeHeight = (layout.safeArea.bottom - layout.safeArea.top) / 100;
  const fx = layout.focalPoint.x / 100;
  const fy = layout.focalPoint.y / 100;
  const width = `min(max(100vw, 100svh * ${aspect}), 100vw / ${safeWidth}, 100svh * ${aspect} / ${safeHeight})`;
  const height = `calc(${width} / ${aspect})`;
  // Keep the focal point centred, without ever exposing a gap on a side the
  // stage fully covers. When the stage is smaller than the screen, it is
  // centred by the same formula (with a centred focal point).
  const left = `clamp(min(0px, 100vw - ${width}), 50vw - ${width} * ${fx}, max(0px, 100vw - ${width}))`;
  const top = `clamp(min(0px, 100svh - ${height}), 50svh - ${height} * ${fy}, max(0px, 100svh - ${height}))`;
  return { position: "absolute", width, height, left, top };
}

/** Image `sizes` for the room: the stage is at least as wide as the screen. */
export function roomImageSizes(layout: SceneLayout): string {
  const aspect = layout.room.width / layout.room.height;
  return `max(100vw, ${Math.ceil(aspect * 100)}svh)`;
}

export function boxStyle(box: PercentBox): React.CSSProperties {
  return {
    position: "absolute",
    left: `${box.x}%`,
    top: `${box.y}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
  };
}

/** CSS clip-path for an outline, relative to the outline's own bounding box. */
export function clipPathFor(
  polygon: readonly (readonly [number, number])[],
  box: PercentBox,
): string {
  const points = polygon.map(([x, y]) => {
    const px = box.width === 0 ? 0 : ((x - box.x) / box.width) * 100;
    const py = box.height === 0 ? 0 : ((y - box.y) / box.height) * 100;
    return `${px.toFixed(3)}% ${py.toFixed(3)}%`;
  });
  return `polygon(${points.join(", ")})`;
}

export function centreOf(box: PercentBox) {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
