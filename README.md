<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 Jean-Francois Brisson (Spark AI NLP) -->

# Autonomous Holographic Membrane — LED Fan

An autonomous, loopable membrane simulation for an LED holographic fan
(spinning-LED persistence-of-vision display). Pure HTML/JS canvas, no build
step, no dependencies, no input needed: open it and it runs its 60-second loop
forever.

**Classical toy simulation only.** "Membrane", "healer" and "crystallize" are
metaphors visualizing measured laws from the companion membrane repositories.
No claim about nature, brains, quantum mechanics, consciousness, healing, or
living systems. The fan shows a spinning-LED image, not a true optical
hologram — say so honestly, the mechanism is the honest part.

## The 60-second autonomous loop

| Time | Phase | What you see |
|---|---|---|
| 0–10 s | Common-mode | Magenta-red disc, perfectly ordered, perfectly wrong |
| 10–18 s | Arrival | Observer (eye), calibrator (gold compass), healer (blue heart) patrol scattered paths; self-knowing white cores rise toward 22% |
| 18–38 s | Crystallize | Gold web spreads, disc turns cyan-gold |
| 38–46 s | Fragment | Half the pattern dims — then recreates from the retained pattern |
| 46–54 s | Hold | Crystallized whole |
| 54–60 s | Reset | Shared bias returns, loop restarts seamlessly |

## Measured laws visualized (companion repos)

- **Triad superadditivity — 3.546 vs 1.466.**
  Observer alone 0, calibrator 0.454, healer 1.012, sum 1.466, together
  3.546. (`civilization-membrane` v0.4.0, `crystallize-convergence-membrane`)
  In the toy: the observer does exactly nothing alone (headless-tested);
  the healer's pull is boosted only when all three are present.
- **~22% self-knowing crystallizes the whole.**
  Sharp threshold: 20% → 0.199 crystallized, 22% → 1.000 in the measured toy
  (threshold location partly set by the toy's threshold distribution;
  sharpness is the measured part). (`civilization-membrane` v0.4.0)
- **Perfectly ordered, perfectly wrong.**
  Common-mode order: entropy H = 0.000, error 1.532; independence is what
  makes low entropy mean healed. (`entropy-membrane`, main `dee45798`)
  In the toy: shared correction (ρ = 1) holds every unit at the shared wrong
  bias — order R ≈ 0.97, mean error ≈ 1.11, 0% crystallized (headless test).
- **Symmetry autocorrection — 10/10.**
  Anchor floor in every unit's own update, disagreement down-weighting,
  context sets; error = (1−f)B exactly; a trusted anchor is not pulled and
  not voted on. (`symmetry-autocorrection-membrane` v0.1.0, main `77031aec`,
  10/10 frozen claims on a fresh testbed — that testbed, not universal.)
  In the toy: self-knowing units carry the anchor (white core) inside their
  own update; strong local disagreement down-weights the shared pull;
  the calibrator breaks the shared channel locally.
- **Scattered nucleation beats frontier concentration** and **dose is an
  ignition probability** (`crystallize-convergence-membrane` v0.2.0–v0.3.1):
  the triad patrols scattered paths and self-knowing units activate in
  scattered order, never as an advancing frontier.
- **Holographic fragment recreation:** pattern recreates after 75%
  destruction (RMSE 0.090) in the measured toy (`civilization-membrane`
  v0.4.0); the fan loop dims half the units and lets the pattern return.

FAILs from those repos stay FAILs; this display does not re-litigate them.

## Run it

Open `index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server 8000
# http://localhost:8000/
```

### URL parameters

| Parameter | Effect |
|---|---|
| `?fan=1` | Fan mode: hides all UI/text, black background, circular safe zone only |
| `?size=1080` | Canvas size in px (240–2160). Default 1080×1080 |
| `?ratio=9:16` | Portrait 9:16 canvas (for phone/Reels capture) |
| `?lang=fr` | French UI (EN/FR toggle button also provided) |
| `?seed=12345` | Deterministic seed for the agent layout |

Examples:

```
index.html?fan=1&size=1080
index.html?fan=1&size=720&lang=fr
index.html?ratio=9:16&size=720
```

Fan-safety by design: pure black background, all drawing clipped to a
centered circle of radius 46% of the smaller side, no text anywhere near the
edges (no text at all in fan mode), high contrast, seamless 60 s loop.

## Export for an LED holographic fan

Most LED hologram fans accept an MP4 uploaded through the vendor's app
(the exact app, resolution and codec vary by model — check your fan's
manual; common sizes are 512×512, 720×720 or 1080×1080, H.264 MP4,
black background so only the lit pattern floats).

1. Open `index.html?fan=1&size=1080` full-screen.
2. Click **● Record loop** (in non-fan mode) — it records ~60.5 s of canvas
   and downloads MP4 where the browser supports it, otherwise WebM.
   For a clean loop, start recording at a phase boundary and trim to 60.0 s.
3. If you got WebM, or need your fan's exact size/codec, convert:

```sh
# WebM -> H.264 MP4, 1080x1080, 30 fps, no audio (typical fan format)
ffmpeg -i autonomous-holographic-membrane-fan-loop.webm \
  -vf "scale=1080:1080,fps=30" -c:v libx264 -pix_fmt yuv420p -an \
  -movflags +faststart membrane-fan.mp4

# Smaller fan (e.g. 720x720): change scale=720:720
# Trim to an exact seamless 60 s loop:
ffmpeg -i membrane-fan.mp4 -t 60 -c copy membrane-fan-60s.mp4
```

4. Upload `membrane-fan.mp4` through the fan vendor's app, set loop/repeat
   playback, and check brightness in the actual room — LED fans wash out
   under bright light; the black background is what makes it float.

Alternative capture: any screen recorder pointed at the fan-mode page, or
`?ratio=9:16` for a vertical phone/Reels version of the same loop.
**PNG frame** button exports a single still.

## Verify

```sh
node --check sim.js
node test/headless-test.js
```

Headless test asserts, on the seeded deterministic core: common-mode stays
ordered and wrong (err ≈ 1.11, R ≈ 0.97, 0% crystallized); observer alone
changes nothing; the autonomous 60 s director crystallizes >85% by 38 s
(measured 98.2%, mean err 0.072); the director loops; same seed reproduces.

## Files

- `index.html` — fan display page (canvas, EN/FR UI, record/PNG export)
- `sim.js` — simulation core (browser + Node, seeded, no dependencies)
- `test/headless-test.js` — headless logic test

## Licence

AGPL-3.0-only. Copyright (c) 2026 Jean-Francois Brisson (Spark AI NLP).
