# Photoshop Asset Guide — The Listening Room

How to export room artwork from Photoshop so it drops straight into the site.
The desktop room is already in place. This guide covers replacing it, adding
the **mobile (portrait) room**, and the optional **top-down turntable** artwork
for the Phase 3 launch sequence.

---

## 1. How the room is built

- **One room image** shows the whole scene. Nothing in it is animated.
- **One cut-out per interactive object**, each a full-canvas transparent image
  in exactly the same position as in the room. The site measures each object's
  position and clickable outline from its cut-out, and uses the cut-out for the
  hover highlight. You never need to measure anything by hand.
- An import command turns your exports into web-ready files and updates the
  configuration.

| Object | Leads to |
|---|---|
| Large framed photograph | About |
| Record shelf | Projects |
| Record player | Featured project |
| Guitar on its stand | Experience & Résumé |
| Speakers | Contact |

## 2. Canvas sizes

| Room | Canvas (px) | Status |
|---|---|---|
| Desktop | **3840 × 2160** (16:9 landscape) | Done |
| Mobile | **1440 × 2560** (9:16 portrait) | To do |

- Colour profile: **sRGB**.
- Rulers in pixels (Preferences › Units & Rulers).
- Every cut-out uses the same canvas size as its room, unmoved and uncropped.

The mobile room is a **recomposition** of the same room for a tall screen, not
a crop: stack the objects so they're large enough to tap (section 6).

## 3. Files to export

For each layout (`desktop` or `mobile`), export:

| File | Contents |
|---|---|
| `<layout>-room.png` | The whole room, flattened |
| `<layout>-frame.png` | The large picture frame only |
| `<layout>-guitar.png` | The guitar and its stand |
| `<layout>-record-shelf.png` | The record shelf, including anything sitting on it |
| `<layout>-record-player.png` | The record player, including its lid |
| `<layout>-speakers.png` | Both speakers in one file (the site splits them left/right). On mobile, one speaker is fine. |

For example `mobile-room.png`, `mobile-frame.png`, and so on.

How to export a cut-out: hide every layer except the object (and its contact
shadow, if you like), then **File › Export › Export As… › PNG** with
**Transparency** ticked. Don't crop or trim. Full-size PNGs are fine: the
import shrinks them (the 10.9 MB desktop room became 0.8 MB).

Tips:

- Several pieces of one object are fine (books and a camera on the shelf):
  pieces close together are treated as one object.
- Keep cut-outs clean: stray specks far from the object are ignored, but a
  speck touching another object can make its clickable area slightly larger.
- The record player's dust cover can be semi-transparent; it still counts.

### The photo frame

Fill the area inside the large frame with **flat grey** (a gentle gradient is
fine). The site finds that grey area automatically and places the performance
photo you upload there, cropped to fit. The desktop opening is 1029 × 553 px
(about 1.86 : 1), so a wide photo works best.

## 4. Getting the files to the site

1. On GitHub, switch the branch dropdown to the branch you're working on
   (not `main`, which is the live site).
2. **Add file › Upload files**, drag in the PNGs (the files, not a folder),
   and commit to that branch.
3. Ask Claude Code to "import the new room artwork". It moves the files into
   `artwork/`, runs the import, checks the alignment and removes the PNGs.

If you're running the project yourself, put the files in `artwork/` and run:

```bash
npm run scene:import
```

This writes:

- `public/scene/<layout>/room.webp` and one cropped `.webp` per object
- `src/config/scene.generated.ts` with each object's position and outline

Once mobile files exist, portrait screens automatically show the mobile room
instead of the simple homepage.

## 5. Checking alignment

Open the homepage with `?hotspots` on the end of the address (for example
`https://your-site.vercel.app/?hotspots`). Every clickable area is outlined in
pink, the photo opening in white, and the safe area as a dashed blue box.

## 6. Composition and safe zones

The room fills the screen and is cropped slightly at the edges on screens of
different shapes, but never inside the **safe area**. The navigation bar and
your name sit over the room, so keep those zones free of interactive objects.

### Desktop (3840 × 2160)

| Zone | Area | Keep it… |
|---|---|---|
| Safe area | x 5–95%, y 10–90% (x 192–3648, y 216–1944) | All five interactive objects inside |
| Navigation bar | Top 9% (0–194 px) | Ceiling / wall only |
| Name and tagline | Bottom-left: left 40%, bottom 15% | Floor, rug or furniture that can sit under text |

Current object positions (measured from your cut-outs):

| Object | x | y | Size |
|---|---|---|---|
| Frame | 1436 | 301 | 1207 × 700 |
| Record shelf | 700 | 831 | 707 × 1022 |
| Record player | 1815 | 1097 | 470 × 338 |
| Left speaker | 1473 | 1070 | 222 × 364 |
| Right speaker | 2388 | 1070 | 232 × 364 |
| Guitar | 2843 | 919 | 383 × 967 |

### Mobile (1440 × 2560)

| Zone | Area | Keep it… |
|---|---|---|
| Safe area | x 3–97%, y 8–88% | All interactive objects inside |
| Navigation bar | Top 8% (0–205 px) | Ceiling / wall only |
| Name, tagline and browser toolbar | Bottom 12% (2253–2560 px) | Floor only |

- **Minimum object size: about 165 × 165 px** (roughly a fingertip on a phone).
- A layout that works well: frame at the top, record player and speaker in the
  middle, record shelf and guitar lower down.
- Leave a little space between objects so taps don't land on the wrong one.

## 7. Optional: top-down turntable (Phase 3)

When a visitor launches a project, the site zooms toward the record player,
then switches to a **top-down close-up** where the record spins and the
tonearm moves. By default this close-up is drawn in code to match the room's
palette. To use your own artwork instead, export these on a **2000 × 2000**
transparent canvas, all aligned with each other:

| File | Contents |
|---|---|
| `turntable-base.png` | The turntable seen from above, without platter, record or tonearm |
| `turntable-platter.png` | The platter only |
| `turntable-record.png` | A plain record (no band names or album art) sitting on the platter |
| `turntable-tonearm.png` | The tonearm only, in its resting position |

Then note three things (or add a hidden text layer named `notes`):

1. **Platter centre:** select the platter layer's pixels (Cmd/Ctrl-click its
   thumbnail), then View › New Guide Layout from Shape. Read the guides'
   crossing point in the Info panel (Window › Info).
2. **Tonearm pivot:** drag guides to cross at the centre of the tonearm's
   pivot bearing and read X and Y.
3. **Play angle:** duplicate the tonearm, press Cmd/Ctrl-T, move the reference
   point onto the pivot, and rotate until the needle sits at the record's
   outer edge. The options bar shows the angle (clockwise is positive). Delete
   the duplicate.

```
platter centre: x ____, y ____   tonearm pivot: x ____, y ____   play angle: ____°
```

## 8. Phase 3: album sleeves

These appear in close-up views, not in the room. Project album covers are
uploaded per project and aren't part of this list.

| File | Contents | Size (px) |
|---|---|---|
| `sleeve-back.png` | Outside back of an album sleeve (paper texture, no text) | 2000 × 2000 |
| `gatefold-left.png` | Inside-left panel of an open gatefold (paper texture) | 2000 × 2000 |
| `gatefold-right.png` | Inside-right panel (paper texture) | 2000 × 2000 |

Keep paper panels light and low-contrast; text and screenshots sit on them.

## 9. Checklist

- [ ] Canvas exactly 3840 × 2160 (desktop) or 1440 × 2560 (mobile), sRGB.
- [ ] One full-canvas transparent cut-out per object, named as in section 3.
- [ ] Frame interior filled with flat grey.
- [ ] Interactive objects inside the safe area; nav and name zones clear.
- [ ] Mobile objects at least ~165 × 165 px.
- [ ] No band logos, album art or real musicians' likenesses. A Dire Straits
      reference, if any, is text only.
