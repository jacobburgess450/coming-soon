/**
 * Imports room artwork exported from Photoshop.
 *
 *   npm run scene:import
 *
 * Input: PNG (or WebP) files in /artwork, named <layout>-<part>.png, where
 * <layout> is "desktop" or "mobile":
 *
 *   desktop-room.png            the whole room
 *   desktop-frame.png           cut-out of the large photo frame
 *   desktop-guitar.png          cut-out of the guitar
 *   desktop-record-shelf.png    cut-out of the record collection
 *   desktop-record-player.png   cut-out of the record player
 *   desktop-speakers.png        cut-out of both speakers (split automatically)
 *
 * Each cut-out is a full-canvas transparent image aligned with the room.
 *
 * Output:
 *   public/scene/<layout>/room.webp            optimised room image
 *   public/scene/<layout>/<object>.webp        cropped cut-outs (hover highlights)
 *   src/config/scene.generated.ts              measured positions and outlines
 *
 * After importing, the source PNGs can be deleted from /artwork.
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

type ObjectId =
  | "performance-photo"
  | "guitar"
  | "vinyl-collection"
  | "record-player"
  | "speaker-left"
  | "speaker-right";

/** Which artwork file becomes which interactive object. */
const parts: { file: string; objects: ObjectId[] }[] = [
  { file: "frame", objects: ["performance-photo"] },
  { file: "guitar", objects: ["guitar"] },
  { file: "record-shelf", objects: ["vinyl-collection"] },
  { file: "record-player", objects: ["record-player"] },
  // Two separate shapes, sorted left to right.
  { file: "speakers", objects: ["speaker-left", "speaker-right"] },
];

const ROOT = process.cwd();
const ARTWORK_DIR = path.join(ROOT, "artwork");
const OUTPUT_CONFIG = path.join(ROOT, "src/config/scene.generated.ts");

/** Alpha above this counts as part of an object. */
const ALPHA_THRESHOLD = 24;
/** Outlines are traced on a grid this many pixels wide (smaller = more detail). */
const GRID = 6;
/** Gaps up to about twice this many grid cells are bridged, so pieces of one object (items on a shelf, stand legs) become one shape. */
const CLOSE_GAPS = 4;
/** Grid cells added around each outline so it fully covers soft edges. */
const PADDING = 1;
/** Slivers thinner than about twice this many grid cells are removed before joining pieces. */
const REMOVE_SLIVERS = 1;
/** Shapes smaller than this fraction of the largest are treated as stray pixels. */
const MIN_SHAPE_FRACTION = 0.01;
/** How closely the simplified outline follows the traced one, in grid cells. */
const SIMPLIFY_TOLERANCE = 1.2;

type Box = { x: number; y: number; width: number; height: number };
type MeasuredObject = { id: ObjectId; asset: string; box: Box; polygon: [number, number][] };
type MeasuredLayout = {
  canvas: { width: number; height: number };
  room: string;
  objects: MeasuredObject[];
  photoOpening: Box | null;
};

function findSource(layout: string, part: string): string | null {
  for (const ext of ["png", "webp"]) {
    const file = path.join(ARTWORK_DIR, `${layout}-${part}.${ext}`);
    if (existsSync(file)) return file;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Mask helpers
// ---------------------------------------------------------------------------

type Grid = { cols: number; rows: number; cells: Uint8Array };

/** Downsamples the alpha channel to a coarse occupancy grid. */
async function alphaGrid(file: string, width: number, height: number): Promise<Grid> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== width || info.height !== height) {
    throw new Error(`${path.basename(file)} is ${info.width}×${info.height}; expected ${width}×${height} (same as the room).`);
  }
  const cols = Math.ceil(width / GRID);
  const rows = Math.ceil(height / GRID);
  const cells = new Uint8Array(cols * rows);
  for (let y = 0; y < height; y++) {
    const row = Math.floor(y / GRID) * cols;
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > ALPHA_THRESHOLD) cells[row + Math.floor(x / GRID)] = 1;
    }
  }
  return { cols, rows, cells };
}

function dilate(grid: Grid, radius: number): Grid {
  const { cols, rows, cells } = grid;
  const out = new Uint8Array(cells.length);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!cells[y * cols + x]) continue;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) out[ny * cols + nx] = 1;
        }
      }
    }
  }
  return { cols, rows, cells: out };
}

function erode(grid: Grid, radius: number): Grid {
  const { cols, rows, cells } = grid;
  const out = new Uint8Array(cells.length);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let keep = cells[y * cols + x] === 1;
      for (let dy = -radius; keep && dy <= radius; dy++) {
        for (let dx = -radius; keep && dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !cells[ny * cols + nx]) keep = false;
        }
      }
      if (keep) out[y * cols + x] = 1;
    }
  }
  return { cols, rows, cells: out };
}

/** Joins nearby pieces without growing the shape (dilate, then erode). */
function closeGaps(grid: Grid, radius: number): Grid {
  // Pad first so shapes at the canvas edge don't erode away.
  return erode(dilate(grid, radius), radius);
}

function cellCount(grid: Grid) {
  let n = 0;
  for (const c of grid.cells) n += c;
  return n;
}

/** Splits a grid into connected shapes, largest first. */
function components(grid: Grid): Grid[] {
  const { cols, rows, cells } = grid;
  const label = new Int32Array(cells.length).fill(-1);
  const found: { cells: number[] }[] = [];
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i] || label[i] !== -1) continue;
    const id = found.length;
    const members: number[] = [];
    const stack = [i];
    label[i] = id;
    while (stack.length) {
      const c = stack.pop()!;
      members.push(c);
      const x = c % cols;
      const y = (c - x) / cols;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        const n = ny * cols + nx;
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && cells[n] && label[n] === -1) {
          label[n] = id;
          stack.push(n);
        }
      }
    }
    found.push({ cells: members });
  }
  return found
    .sort((a, b) => b.cells.length - a.cells.length)
    .map(({ cells: members }) => {
      const out = new Uint8Array(cells.length);
      for (const c of members) out[c] = 1;
      return { cols, rows, cells: out };
    });
}

function gridBox(grid: Grid): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let i = 0; i < grid.cells.length; i++) {
    if (!grid.cells[i]) continue;
    const x = i % grid.cols;
    const y = (i - x) / grid.cols;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
}

/**
 * Traces the outer boundary of a shape along cell edges (so the outline fully
 * contains the shape), returning corner points in grid units.
 */
function traceOutline(grid: Grid): [number, number][] {
  const { cols, rows, cells } = grid;
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && cells[y * cols + x] === 1;

  // Start at the top-left edge of the top-left filled cell, heading right.
  let start = -1;
  for (let i = 0; i < cells.length && start < 0; i++) if (cells[i]) start = i;
  const sx = start % cols;
  const sy = (start - sx) / cols;

  // Directions: 0 right, 1 down, 2 left, 3 up. Walk with the shape on the right.
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let x = sx, y = sy, dir = 0;
  const points: [number, number][] = [[x, y]];
  // Cells to the right/left of an edge leaving vertex (x,y) in direction d.
  const rightCell = (vx: number, vy: number, d: number) =>
    [[vx, vy], [vx - 1, vy], [vx - 1, vy - 1], [vx, vy - 1]][d];
  const leftCell = (vx: number, vy: number, d: number) =>
    [[vx, vy - 1], [vx, vy], [vx - 1, vy], [vx - 1, vy - 1]][d];

  for (let guard = 0; guard < cells.length * 4; guard++) {
    // Prefer turning left, then straight, then right, keeping the shape on the right.
    for (const turn of [3, 0, 1, 2]) {
      const d = (dir + turn) % 4;
      const [rx, ry] = rightCell(x, y, d);
      const [lx, ly] = leftCell(x, y, d);
      if (filled(rx, ry) && !filled(lx, ly)) {
        dir = d;
        break;
      }
    }
    x += dirs[dir][0];
    y += dirs[dir][1];
    if (x === sx && y === sy) break;
    points.push([x, y]);
  }
  return points;
}

/** Ramer–Douglas–Peucker simplification of a closed outline. */
function simplify(points: [number, number][], tolerance: number): [number, number][] {
  if (points.length <= 4) return points;
  const rdp = (pts: [number, number][]): [number, number][] => {
    if (pts.length < 3) return pts;
    const [ax, ay] = pts[0];
    const [bx, by] = pts[pts.length - 1];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    let max = 0, index = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i];
      const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len;
      if (d > max) { max = d; index = i; }
    }
    if (max <= tolerance) return [pts[0], pts[pts.length - 1]];
    const left = rdp(pts.slice(0, index + 1));
    const right = rdp(pts.slice(index));
    return [...left.slice(0, -1), ...right];
  };
  // Split the loop at its farthest point so both halves are open paths.
  let far = 0, farDist = 0;
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(points[i][0] - points[0][0], points[i][1] - points[0][1]);
    if (d > farDist) { farDist = d; far = i; }
  }
  const a = rdp(points.slice(0, far + 1));
  const b = rdp([...points.slice(far), points[0]]);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}

// ---------------------------------------------------------------------------
// Frame opening (where the uploaded performance photo goes)
// ---------------------------------------------------------------------------

/**
 * Finds the grey area inside the frame by walking outward from the frame's
 * centre until the grey ends.
 */
async function findPhotoOpening(roomFile: string, frame: Box): Promise<Box | null> {
  const { data, info } = await sharp(roomFile)
    .extract({ left: frame.x, top: frame.y, width: frame.width, height: frame.height })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const at = (x: number, y: number) => {
    const i = (y * width + x) * 3;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const [cr, cg, cb] = at(Math.floor(width / 2), Math.floor(height / 2));
  if (Math.max(cr, cg, cb) - Math.min(cr, cg, cb) >= 10) return null; // centre isn't grey: no opening
  // The grey may be a gentle gradient, so compare each pixel with its neighbour
  // rather than with the centre, and require it to stay neutral grey.
  const neutral = (x: number, y: number) => {
    const [r, g, b] = at(x, y);
    return Math.max(r, g, b) - Math.min(r, g, b) < 8;
  };
  const similar = (x1: number, y1: number, x2: number, y2: number) => {
    const p = at(x1, y1);
    const q = at(x2, y2);
    return Math.abs(p[0] - q[0]) < 6 && Math.abs(p[1] - q[1]) < 6 && Math.abs(p[2] - q[2]) < 6;
  };
  const cx = Math.floor(width / 2);
  const cy = Math.floor(height / 2);
  // Walk outward from the centre along both axes until the grey ends.
  let left = cx, right = cx, top = cy, bottom = cy;
  while (left > 0 && neutral(left - 1, cy) && similar(left - 1, cy, left, cy)) left--;
  while (right < width - 1 && neutral(right + 1, cy) && similar(right + 1, cy, right, cy)) right++;
  while (top > 0 && neutral(cx, top - 1) && similar(cx, top - 1, cx, top)) top--;
  while (bottom < height - 1 && neutral(cx, bottom + 1) && similar(cx, bottom + 1, cx, bottom)) bottom++;
  return { x: frame.x + left, y: frame.y + top, width: right - left + 1, height: bottom - top + 1 };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function importLayout(layout: "desktop" | "mobile"): Promise<MeasuredLayout | null> {
  const roomFile = findSource(layout, "room");
  if (!roomFile) return null;

  const outDir = path.join(ROOT, "public/scene", layout);
  mkdirSync(outDir, { recursive: true });

  const meta = await sharp(roomFile).metadata();
  const width = meta.width!;
  const height = meta.height!;
  console.log(`[scene] ${layout}: room ${width}×${height}`);

  await sharp(roomFile).removeAlpha().webp({ quality: 82, effort: 6 }).toFile(path.join(outDir, "room.webp"));

  const objects: MeasuredObject[] = [];
  for (const part of parts) {
    const file = findSource(layout, part.file);
    if (!file) {
      console.warn(`[scene] ${layout}: missing ${layout}-${part.file}.png — skipped`);
      continue;
    }
    const grid = await alphaGrid(file, width, height);
    const cleaned = dilate(erode(grid, REMOVE_SLIVERS), REMOVE_SLIVERS);
    const all = components(dilate(closeGaps(cleaned, CLOSE_GAPS), PADDING));
    const largest = all.length ? cellCount(all[0]) : 0;
    const shapes = all.filter((shape) => cellCount(shape) >= largest * MIN_SHAPE_FRACTION).slice(0, part.objects.length);
    if (shapes.length < part.objects.length) {
      throw new Error(`${path.basename(file)}: expected ${part.objects.length} separate shapes, found ${shapes.length}.`);
    }
    // Assign shapes left to right.
    shapes.sort((a, b) => gridBox(a).x0 - gridBox(b).x0);

    for (const [index, id] of part.objects.entries()) {
      const shape = shapes[index];
      const g = gridBox(shape);
      // Crop the cut-out to its own pixels within this shape's area.
      const region = {
        left: Math.max(0, g.x0 * GRID),
        top: Math.max(0, g.y0 * GRID),
        width: Math.min(width, (g.x1 + 1) * GRID) - Math.max(0, g.x0 * GRID),
        height: Math.min(height, (g.y1 + 1) * GRID) - Math.max(0, g.y0 * GRID),
      };
      const cropped = sharp(file).extract(region);
      const trimmed = await cropped.png().toBuffer();
      const trimInfo = await sharp(trimmed).trim({ threshold: 0 }).toBuffer({ resolveWithObject: true }).catch(() => null);
      const offsetX = trimInfo ? -(trimInfo.info.trimOffsetLeft ?? 0) : 0;
      const offsetY = trimInfo ? -(trimInfo.info.trimOffsetTop ?? 0) : 0;
      const box: Box = {
        x: region.left + offsetX,
        y: region.top + offsetY,
        width: trimInfo ? trimInfo.info.width : region.width,
        height: trimInfo ? trimInfo.info.height : region.height,
      };
      const asset = `${id}.webp`;
      await sharp(file)
        .extract({ left: box.x, top: box.y, width: box.width, height: box.height })
        .webp({ quality: 85, alphaQuality: 90, effort: 6 })
        .toFile(path.join(outDir, asset));

      const outline = simplify(traceOutline(shape), SIMPLIFY_TOLERANCE);
      const polygon = outline.map(([px, py]) => [
        round((Math.min(width, px * GRID) / width) * 100),
        round((Math.min(height, py * GRID) / height) * 100),
      ]) as [number, number][];

      objects.push({ id, asset: `/scene/${layout}/${asset}`, box, polygon });
      console.log(`[scene] ${layout}: ${id} at x ${box.x}, y ${box.y}, ${box.width}×${box.height} (${polygon.length}-point outline)`);
    }
  }

  const frame = objects.find((o) => o.id === "performance-photo");
  const photoOpening = frame ? await findPhotoOpening(roomFile, frame.box) : null;
  if (photoOpening) console.log(`[scene] ${layout}: photo opening at x ${photoOpening.x}, y ${photoOpening.y}, ${photoOpening.width}×${photoOpening.height}`);

  return { canvas: { width, height }, room: `/scene/${layout}/room.webp`, objects, photoOpening };
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

async function main() {
  if (!existsSync(ARTWORK_DIR) || readdirSync(ARTWORK_DIR).length === 0) {
    console.error("[scene] Put the exported files in /artwork first (see docs/photoshop-asset-guide.md).");
    process.exit(1);
  }
  const desktop = await importLayout("desktop");
  const mobile = await importLayout("mobile");
  if (!desktop) {
    console.error("[scene] artwork/desktop-room.png is required.");
    process.exit(1);
  }

  const banner = `/**
 * GENERATED by \`npm run scene:import\` from the files in /artwork.
 * Do not edit by hand — re-run the import after changing the artwork.
 * Hand-tuned settings (labels, order, zoom, etc.) live in scene.ts.
 *
 * Boxes are in canvas pixels. Polygons are percentages of the canvas.
 */\n`;
  // Keep each [x, y] point on one line so the file stays readable.
  const json = JSON.stringify({ desktop, mobile }, null, 2).replace(
    /\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g,
    "[$1, $2]",
  );
  const body = `import type { MeasuredScene } from "./scene-types";\n\nexport const measuredScene: MeasuredScene = ${json};\n`;
  writeFileSync(OUTPUT_CONFIG, banner + body);
  console.log(`[scene] Wrote ${path.relative(ROOT, OUTPUT_CONFIG)}`);
}

main().catch((error) => {
  console.error("[scene] Import failed:", error);
  process.exit(1);
});
