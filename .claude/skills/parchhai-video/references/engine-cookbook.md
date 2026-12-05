# Engine cookbook: from scene sheet to shot code

The engine lives in `aitrends-2d-studio/` and is deterministic. Each frame is drawn on an HTML canvas in headless Chromium, then ffmpeg encodes the frames. Run every command from `aitrends-2d-studio/`, or `node render.mjs` fails with MODULE_NOT_FOUND.

## Coordinates and time
- **Design units:**
  - 16:9 is always 1920x1080 and 9:16 is always 1080x1920, whatever the output resolution.
  - `E.W` and `E.H` hold these values.
  - `y` grows downward.
- **Draw signature:** `registerShot('s01', { draw(g, t, info) { ... } })`.
  - `t` = seconds since the shot started.
  - `info.dur` = the shot's length.
  - `info.p` = progress from 0 to 1.
  - `info.globalT` = time in the whole video.
- **Timing helpers** (from `/engine/core.js`):
  - `prog(t, a, b)` gives 0 to 1 between a and b, clamped.
  - `ease.inOut(x)`, `ease.out(x)`, `ease.in(x)`.
  - `lerp(a, b, k)`, `clamp(x)`.
- **Line boil:** lines redraw at 8 drawings a second (`boil(t)`), and every helper takes `t` to do this. To freeze a drawing, pass a constant `t`.

## Imports
`templates/ep.js` (copied into each new project) already has the imports. The library is at `/projects/mkm/scenes/lib/`. Import from it and never copy it into the episode, so fixes reach every episode.

## Arjun: `person(g, o)` (from toon.js)
```js
const info = person(g, { x, y /* feet */, s /* 1 ≈ 560 units tall */, t, who: HERO, expr: 'determined',
  arms: { l: [a1, a2], r: [a1, a2], lh: 'relax', rh: 'fist' }, legs: 'stand' /* 'sit' | 'walk' | 'none' */,
  look: [0.4, -0.1], lean: 0, tilt: 0, blink: blinkAt(t), talk: 0 /* 0..1 mouth open */, still: true /* no idle bob */ });
// returns { head: [x, y, r], handsW: [[lx, ly], [rx, ry]] (design units), ... }
```

### Arm angles
- `a1` is the upper arm's angle from straight down: + is out to the side, π is straight up.
- `a2` bends the forearm relative to the upper arm.
- If sin(a1 + a2) < 0, the forearm points inward.

| Pose | Arms |
|---|---|
| rest | `[0.05, 0.05]` |
| hands at chest, holding a phone | `[0.12, 3.9]` (both arms) |
| raised fist | `r: [0.5, 2.5], rh: 'fist'` |
| pointing at the viewer | `r: [1.45, 0.08], rh: 'point'` |
| hands on head | `[2.35, 2.2]` (both arms) |
| arm up, holding a board | `r: [2.2, 0.55], rh: 'grip'` |
| reaching down and out to a table | `r: [0.62, 0.2]` (16:9, s 0.92) or `[0.32, 0.12]` (9:16, s 1.42) |

- **Hand poses:** `relax`, `fist`, `point`, `grip`, `thumb`, `wave`, `open`, `spread`.
- **Smooth pose change:** `armsTo(t, t0, A, B, dur)`.
- **Walking:** `legs: 'walk'` with `walkArms(phase)`.
- **Expressions:** `determined`, `sleepy`, `worried`, `sad`, `big`, `grit`, `surprised`, `confident`, `happy`, `angry`, `tired`, `cry`, `neutral`.
- **Hand size:** hands are small by default (`handK 0.78`). Never set `who.handK` above 0.8.

### Other figures
- **Close-up:** `bust(g, cx, cy, r, { expr, t, who: HERO, still: true, look, arms })`, where `r` is the head radius (80 to 260 for close-ups).
- **Push-up (side view):** `pushup(g, x, y, s, k, { t, expr, sweat })`, where k = 0 has the arms straight and k = 1 is chest down.
- **Asleep in bed:** `nightBed(g, x, floor, len, s, t, { expr })` returns the head position (for z's).
- **Rohan:** `who: FRIEND`.

## The parchhai
Every form has the same signature: `pX(g, x, y, s, t, o)`.
- The feet are at (x, y).
- At s = 1 the form is about 560 units tall, the same as Arjun.
- Pass `{ night: true }` in dark scenes to get the rim glow, or `{ rim: '#hex', rimK: 0..1 }` to animate the glow.

| Form | Extra options |
|---|---|
| `pKal` | `clock` (false hides it), `ring` (0/1), `z` (false hides the z's), `puddle` (false), `flow` (fur direction, radians) |
| `pScrollu` | none |
| `pAdhoora` | none; the left half is a grey sketch of Arjun |
| `pDhundh` | none; the legs fade into fog |
| `pChatora` | none |
| `pLkk` | `whispers: ['...', '...']` (pass `[]` for none) |

Each form returns the person info, so you can attach props: `info.handsW[1]` is the right hand.

### Any custom pose as the shadow
```js
const P = figure(x, y, s, t, { arms: { l: [0.05, 0.05], r: [1.1, 0.3], lh: 'relax', rh: 'point' }, tilt: 0.1 });
const info = shadowFigure(g, (m) => person(m, P), t, { seed: 11, rim: SHADOW.kal, rimK: 1, auraCol: SHADOW.kal, aura: 0.1, flow: Math.PI - 0.25 });
eyes(g, headOf(info, P), SHADOW.kal, { shape: 'sleepy', t, blink: blinkAt(t, 3.8) });
```
- **Eye shapes:** `round`, `sleepy`, `greedy`, `slit`, `ring`, `spiral`.
- **Pupils:** `pupils: [[dx, dy], [dx, dy]]`.
- **Extra mask shapes:** anything drawn into `m` becomes part of the shadow (e.g. an `ell` belly, a puddle, a crowd of busts).
- **`shadowFigure` options:**
  - `coreA` (density)
  - `fur` (edge hair length)
  - `aura` (smoke amount)
  - `hatch` / `spread` (hatching angle)
  - `fade` (0 to 1 from the bottom, for fog)
  - `clip(ctx)` (keep part only)
  - `a` (overall alpha)
- **Shadow on the wall** (large, tilted, behind the bed): see `projects/mkm-short/scenes/shots/layouts.js`, shot `v_wall`. It is `pKal` at s ≈ 1.85 with `flow: -Math.PI/2 - 0.3`, drawn before the bed.
- **Lying shadow:** `g.translate(x, y); g.rotate(-Math.PI/2 + 0.06); pKal(g, 0, 0, s, t, {...})` (see `v_split`).
- **Size is power:** scale `s` with the story, e.g. `s * (1 + 0.14 * ease.inOut(prog(t, 4.9, 7.8)))`.

## Night Ink set (night.js)
| Helper | What it draws |
|---|---|
| `nightBg(g, cx, cy, r)` | near-black background with a soft lift around (cx, cy) |
| `floorLine(g, y, t)` | a darker floor and a chalk line |
| `nightWindow(g, x, y, w, h, t)` | chalk window with the moon |
| `sideTable(g, x, floor, w, h, t)` | the side table |
| `nightBed(g, x, floor, len, s, t, o)` | the bed, with Arjun asleep under the blanket |
| `scoreStrip(g, x, y, fontSize, [[text, colour], ...], t, 'left' \| 'center')` | the cricket strip; returns `[x, y, w, h]` |
| `stamp(g, 'OUT!', x, y, size, k)` | a red pop stamp, where k = 0..1 is the pop-in progress |
| `kalReach(g, x, floor, s, t, k, { rimK, eyeA, reach })` | Kal standing, its arm reaching (k = 0..1) |
| `nightKal(g, t, L169 \| L916)` | the full tested 8 s beat; the layout objects show good positions for both aspects |

Helper values:
- **Colours:** `CHALK`, `NIGHT.*` (fills, blanket, mustard).
- **Chalk at an alpha:** `ch(a)`.
- **Chalk outlines on any shape:** `box(g, x, y, w, h, NIGHT.fill2, { r: 6, line: ch(0.5), lw: 3, t, seed })`.

## Props (monsters.js) and drawing helpers (toon.js)
- **Props:**
  - `clockObj(g, x, y, r, t, { ring: 0/1, rot })`: the KAL alarm clock; it shakes when ringing.
  - `chhotu(g, x, y, R, t, { stage: 0..3, label: 'DIN 7', wilt: 0..1, expr })`.
  - `heart(g, x, y, r, t, colour)`.
- **Shapes:**
  - `box(g, x, y, w, h, fill, { r, line, lw, t, seed })`
  - `ell(g, x, y, rx, ry, fill, o)`
  - `shape(g, pts, { fill, line, lw, t })`
  - `stroke(g, pts, colour, width, { t, amp, seed })`
  - `tube(g, pts, w, fill, o)`
- **Handwritten text:** `hand(g, text, x, y, { size, color, align, rot, a, stroke, strokeColor, jitter, glowC })`.
- **Bold text:** set `g.font = '700 Npx Fredoka'` and use `fillText`. For a hook, draw a dark stroke first (see `bigText` in `layouts.js`).
- **Glow:** `glow(g, x, y, r, colour, a)` gives an additive soft light (phone screen, moon, alarm).

## Camera
```js
const z = 1 + 0.08 * ease.inOut(prog(t, 0, info.dur));          // slow push-in
g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); /* draw the scene */ g.restore();
// shake: g.translate(Math.sin(t * 60) * 6 * k, Math.cos(t * 47) * 4 * k) with k fading out over 0.3 s
```
Draw the HUD and captions after `g.restore()` so they don't zoom.

## Commands (from `aitrends-2d-studio/`)
```bash
node render.mjs --project projects/<slug> --stills 0.5,2,4.5      # stills -> build/stills/<t>s_<t>.png (folder is wiped each run)
node render.mjs --project projects/<slug> --sheet                 # one still per shot -> build/sheets/
node render.mjs --project projects/<slug> --from 6 --to 14 --scale 0.5   # quick preview -> build/preview.mp4
node render.mjs --project projects/<slug>                         # full -> build/video_silent.mp4 (about 10 fps at 720p)
```

## QC checklist (look at every still)
1. **Hook frame (t ≈ 0.5):** is it readable in 0.3 s? Are there at most 5 words? Do the shadow's eyes glow?
2. **Arjun:** small hands; the expression matches the beat; no limbs through furniture; feet on the floor line.
3. **The shadow:**
   - Same form colour everywhere.
   - The rim glow is visible on the dark background.
   - The size follows the story.
   - The eyes sit on the head, not floating.
4. **Text:**
   - Inside the safe area: 9:16 y between 180 and 1650; 16:9 a 60 px margin.
   - Nothing overlaps a face or another text.
   - Spoken lines are on screen.
5. **HUD:** the score and time follow the continuity table.
6. **Clean frames:**
   - Nothing important clipped at the edges (unless it is a deliberate crop).
   - No stray debug shapes.
7. **Size:** after export, a long video at 720p is about 3 to 4 MB per minute. If it is much bigger, look for grain, paper texture or full-screen motion.

## Troubleshooting
- **Import error in the console** ("does not provide an export named X"): the name is not exported. Check `grep -n "^export" lib/<file>.js`.
- **Stills missing:** the stills folder is wiped on every run, so render all the times you need in one call.
- **Arm points the wrong way:** check sin(a1 + a2). Rest is `[0.05, 0.05]`; hands at the chest is `a2 ≈ 3.9`.
- **The shadow looks grey on a light background:** raise `coreA` to 0.95 and lower `aura`. On dark backgrounds use `{ night: true }`.
- **Slow render:** `shadowFigure` reads pixels every frame. Keep at most 2 to 3 big shadows on screen, or use `--workers 2`.
- **`audio/mix.py` fails on scipy:** run `pip install scipy`.
