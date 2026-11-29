# Photoshop Asset Guide — The Listening Room

This guide covers everything to export from Photoshop for the interactive room
(Phase 2) and the vinyl experience (Phase 3). The site is already set up to
receive these files through `src/config/scene.ts`. Nothing is needed until
Phase 2, but composing the room with these numbers in mind will save rework.

---

## 1. Canvas sizes

Make two separate compositions. The mobile room is **recomposed**, not a crop
of the desktop one.

| Room | Canvas (px) | Aspect | Notes |
|---|---|---|---|
| Desktop | **3840 × 2160** | 16:9 landscape | Straight-on view of one wall |
| Mobile | **1440 × 2560** | 9:16 portrait | Same room, objects re-arranged to stack vertically |

- Colour profile: **sRGB** (Edit › Convert to Profile › sRGB IEC61966-2.1).
- Resolution (ppi) doesn't matter for the web; pixel dimensions do.
- Set rulers to pixels: Preferences › Units & Rulers › Rulers: **Pixels**.
- Keep both canvases exactly these sizes. Every moving layer is exported on the
  same canvas so it lines up automatically.

## 2. What goes in the room image (and what doesn't)

The room image is one flattened picture of the whole scene **except** the parts
that move. The moving parts are exported separately and drawn on top.

Include in the room image:

- Walls, floor, rug, window light, furniture, decorative objects.
- The framed performance photo frame (see "Photo and posters" below).
- The guitar, speakers, the record collection and the turntable's **base**
  (plinth, lid hinges, controls).
- Shadows cast by the turntable base onto the console.

**Leave out of the room image** (hide these layers before exporting it):

- The **platter** (the spinning disc the record sits on).
- The **tonearm**.
- The **vinyl record** on the turntable. At rest the turntable is empty; the
  record arrives during the "play project" sequence.

What should show underneath where the platter sits: the turntable base as it
would look with the platter removed (a simple dark recess is fine; it is always
covered by the platter layer).

### Photo and posters

The framed photograph and wall posters are **uploaded content**, not part of
the artwork, so they can be swapped without re-exporting the room:

- Paint the **frame** and the wall around it, and fill the area inside the
  frame with a flat mid-grey. The site places your uploaded photo there.
- Do the same for poster frames: a frame (or clips/tape) with flat grey inside.
- Note the inner opening of each frame in pixels (see section 6) so the photo
  fits exactly. Frames should be straight-on rectangles (no perspective tilt),
  which the fixed straight-on camera makes natural.

## 3. Layers to export separately

All moving layers are **full-canvas, transparent** images: the object stays in
its exact position, everything else is transparent. Don't crop them.

| File | What it contains | Canvas |
|---|---|---|
| `room.webp` | The flattened room (section 2) | Full canvas |
| `platter.webp` | The platter only, at rest position | Full canvas, transparent |
| `tonearm.webp` | The tonearm only, in its **resting** position | Full canvas, transparent |
| `vinyl.webp` | A plain black record, sitting exactly where it would be on the platter | Full canvas, transparent |
| `highlight-guitar.webp` | The guitar (and stand) cut out | Full canvas, transparent |
| `highlight-record-player.webp` | Optional: the turntable base cut out | Full canvas, transparent |

Export one set for desktop and one for mobile.

**Why the guitar cut-out:** hover highlights are done in code (a slight
brightening). For rectangular objects (the frame, speakers, record collection,
turntable) brightening the hotspot area looks natural. The guitar is a thin,
irregular shape, so brightening a rectangle around it would lighten the wall
behind it too. The cut-out lets only the guitar brighten. Add the record
player cut-out only if it sits on a busy background.

**Shadows on moving parts:** keep the tonearm's small contact shadow on the
tonearm layer. The platter's shadow belongs in the room image (it doesn't move
when the platter spins). The vinyl layer should have no shadow.

**Vinyl design:** keep the record label plain (a solid colour or blank). Don't
put band names or album art on it.

### Phase 3 assets (vinyl experience)

These appear in close-up views, not on the room canvas, so they have their own
sizes. Project album covers themselves are uploaded per project and are not
part of this list.

| File | What it contains | Size (px) |
|---|---|---|
| `sleeve-back.webp` | The outside back of an album sleeve (paper texture, no text) | 2000 × 2000 |
| `gatefold-left.webp` | Inside-left panel of an open gatefold (paper texture) | 2000 × 2000 |
| `gatefold-right.webp` | Inside-right panel (paper texture) | 2000 × 2000 |
| `vinyl-closeup.webp` | The record seen flat, centred, transparent background | 2000 × 2000 |
| `crate.webp` (optional) | Background for the record-browsing view | 3840 × 2160 |

Keep paper panels light and low-contrast; text and screenshots sit on them.

## 4. Export formats and file sizes

Use **File › Export › Export As…** (or Save a Copy as WebP in recent versions).

| File type | Format | Quality | Target size |
|---|---|---|---|
| Room images | WebP | 80–85 | Desktop ≤ **900 KB**, mobile ≤ **500 KB** |
| Transparent moving layers | WebP with transparency (or PNG-24 if WebP isn't offered) | 90 | ≤ 300 KB each |
| Phase 3 paper panels | WebP | 80 | ≤ 400 KB each |

The site automatically serves smaller AVIF/WebP versions to phones and smaller
screens, so export only the full-size master. If a file is over target, lower
the quality by 5 and re-export. Don't shrink the pixel dimensions.

Tip: a large uniform transparent area compresses to almost nothing, so
full-canvas transparent layers are small even at 3840 × 2160.

## 5. File names and where they go

Lowercase, hyphens, no spaces. Put them in the project at:

```
public/scene/desktop/room.webp
public/scene/desktop/platter.webp
public/scene/desktop/tonearm.webp
public/scene/desktop/vinyl.webp
public/scene/desktop/highlight-guitar.webp
public/scene/desktop/highlight-record-player.webp   (optional)

public/scene/mobile/room.webp
public/scene/mobile/platter.webp
public/scene/mobile/tonearm.webp
public/scene/mobile/vinyl.webp
public/scene/mobile/highlight-guitar.webp

public/scene/vinyl/sleeve-back.webp                  (Phase 3)
public/scene/vinyl/gatefold-left.webp
public/scene/vinyl/gatefold-right.webp
public/scene/vinyl/vinyl-closeup.webp
```

If you send the files to Claude Code instead, use these names and it will place
them and update the configuration.

## 6. Where objects should sit

These are the starting positions in `scene.ts`. You can compose freely and
move objects; you'll just measure the final positions afterwards (section 8).
What matters most is the **safe zones**.

### Desktop (3840 × 2160)

```
 0 ┌──────────────────────────────────────────────────────────────┐
   │ ░░░░░░░░░░░░░░░ NAVIGATION BAR — keep clear (0–194 px) ░░░░░░ │
   │                                                    ┌──────┐ │
   │                ┌──────────────────┐                │poster│ │
   │                │  framed photo    │                └──────┘ │
   │  ┌───┐         │  (About)         │                         │
   │  │gui│         └──────────────────┘                         │
   │  │tar│ ┌────┐                                ┌────┐         │
   │  │   │ │spkr│     ┌── record player ──┐      │spkr│         │
   │  │   │ │ L  │ ┌───┴──────┐ (Featured) │      │ R  │         │
   │  │   │ │    │ │  vinyl   │────────────┘      │    │         │
   │  │   │ │    │ │collection│   console         │    │         │
   │  └───┘ └────┘ └──────────┘                   └────┘         │
   │ ░ NAME + TAGLINE (left 40%, bottom 173 px) ░                 │
2160└──────────────────────────────────────────────────────────────┘
```

| Object | Leads to | Suggested area (px) |
|---|---|---|
| Framed performance photo | About | x 1460–2380, y 300–1040 |
| Guitar on stand | Experience & Résumé | x 270–690, y 780–1900 |
| Left speaker | Contact | x 770–1075, y 1040–1860 |
| Vinyl record collection | Projects | x 1190–1845, y 1470–1835 |
| Record player | Featured project | x 2000–2575, y 1210–1405 |
| Right speaker | Contact | x 2765–3070, y 1040–1860 |
| Poster slot (your design) | Decorative | x 3185–3610, y 345–820 |

**Desktop safe zones**

- **Top 194 px (9%)**: navigation bar. Only wall or ceiling here.
- **Bottom-left: left 40% × bottom 173 px (8%)**: your name and tagline sit
  here. Keep it to floor or rug.
- **Left and right 192 px (5%) each**: may be cropped on narrower screens.
  Nothing interactive here.
- On very wide or very tall browser windows the image is cropped slightly at
  the edges. Keep all interactive objects within **x 5–95%, y 10–90%**.
- Leave at least ~40 px between interactive objects so hotspots don't overlap.
- Decorative objects (amp, lamp, plant, books, trumpet) should be lower
  contrast and smaller than the five interactive objects.

### Mobile (1440 × 2560)

```
   0 ┌──────────────────────────┐
     │ ░░ NAV BAR (0–205 px) ░░ │
     │   ┌──────────────────┐   │
     │   │  framed photo    │   │
     │   │  (About)         │   │
     │   └──────────────────┘   │
     │ ┌────┐          ┌─────┐  │
     │ │gui │          │spkr │  │
     │ │tar │          └─────┘  │
     │ │    │ ┌─record player─┐ │
     │ │    │ │  (Featured)   │ │
     │ │    │ ├───────────────┤ │
     │ └────┘ │vinyl collectn.│ │
     │        └───────────────┘ │
     │ ░ NAME / BROWSER BAR ░░░ │
2560 └──────────────────────────┘
```

| Object | Leads to | Suggested area (px) |
|---|---|---|
| Framed performance photo | About | x 290–1150, y 280–895 |
| Guitar on stand | Experience & Résumé | x 60–430, y 1000–2020 |
| Speaker (one is enough) | Contact | x 1010–1355, y 1025–1590 |
| Record player | Featured project | x 490–980, y 1435–1665 |
| Vinyl record collection | Projects | x 490–980, y 1715–2075 |

**Mobile safe zones**

- **Top 205 px (8%)**: navigation bar.
- **Bottom 307 px (12%)**: name, tagline and the phone's browser toolbar.
- **Left and right 43 px (3%)**: edge margin.
- **Minimum object size: about 165 × 165 px** on this canvas (roughly a
  fingertip on a phone). Every interactive object should be at least this big.

## 7. Marking the platter centre and tonearm pivot

The animation spins the platter and vinyl around the platter's centre and
rotates the tonearm around its pivot. These points need to be exact.

1. Show rulers (View › Rulers) and the Info panel (Window › Info), with units
   in pixels.
2. **Platter centre:** select the platter layer, Cmd/Ctrl-click its thumbnail to
   select its outline, then View › New Guide Layout from Shape. Guides now cross
   at the centre. Read the X and Y of that crossing in the Info panel.
3. **Tonearm pivot:** zoom in on the round bearing at the base of the tonearm.
   Drag a horizontal and a vertical guide so they cross at the centre of the
   bearing. Read X and Y in the Info panel.
4. **Play angle:** duplicate the tonearm layer, press Cmd/Ctrl-T, drag the
   transform's reference point onto the pivot, and rotate until the needle sits
   at the start of the record. The angle shown in the options bar is the play
   angle (clockwise is positive). Then delete the duplicate; export the tonearm
   at rest only.
5. Make sure the **vinyl** layer's centre is the same as the platter centre
   (repeat step 2 on the vinyl layer).
6. Write down the numbers, or add a text layer named `notes` (hidden) with
   them so they travel with the file:

```
DESKTOP  platter centre: x 2265, y 1290   tonearm pivot: x 2490, y 1240   play angle: 24°
MOBILE   platter centre: x 700,  y 1530   tonearm pivot: x 900,  y 1480   play angle: 24°
```

## 8. Updating the scene configuration after replacing images

Everything is in `src/config/scene.ts`.

1. **Copy the files** into `public/scene/desktop/` and `public/scene/mobile/`
   with the names in section 5. Using the same names means no path changes.
2. **Measure each interactive object.** With the Rectangular Marquee tool, drag
   a box around the object. The Info panel shows **X, Y** (top-left) and
   **W, H** in pixels.
3. **Convert to percentages** of the canvas:
   - x% = X ÷ canvas width × 100
   - y% = Y ÷ canvas height × 100
   - width% = W ÷ canvas width × 100
   - height% = H ÷ canvas height × 100

   Example (desktop): a frame at X 1460, Y 300, W 920, H 740 →
   `rect(38.0, 13.9, 24.0, 34.3)`.
4. **Edit the hotspot** for that object, for example:

   ```ts
   { ...objectDefinitions["performance-photo"], hotspot: rect(38.0, 13.9, 24.0, 34.3), layer: 1 },
   ```

   For an irregular object you can use a polygon of corner points (in
   percentages) instead:

   ```ts
   hotspot: { shape: "polygon", points: [[8, 36], [16, 36], [18, 88], [7, 88]] },
   ```
5. **Update the moving parts** (`movingLayers`) with the pixel values from
   section 7.
6. **Update the frame openings**: `performancePhotoOpening` and each entry in `posterSlots`, measured the same way around the grey area inside each frame.
7. When the real artwork is in, set `usesPlaceholderArtwork: false`.
8. Check it: run the site and hover each object. Phase 2 includes a debug view
   that outlines every hotspot so you can confirm alignment.

Or hand the numbers (or the PSD's notes layer) to Claude Code and ask it to
update `scene.ts`.

## 9. Checklist before handing over

- [ ] Desktop room 3840 × 2160, mobile room 1440 × 2560, sRGB, WebP.
- [ ] Platter, tonearm and vinyl hidden in the room image.
- [ ] Platter, tonearm (resting), vinyl and guitar cut-out exported full-canvas
      with transparency, for both desktop and mobile.
- [ ] Frame openings filled with flat grey; inner openings measured.
- [ ] Platter centre, tonearm pivot and play angle written down for both.
- [ ] Nothing important in the safe zones.
- [ ] No band logos, album art, trademarks or real musicians' likenesses.
      A Dire Straits reference, if any, is text only (for example a handwritten
      setlist).
- [ ] File sizes within the targets in section 4.
