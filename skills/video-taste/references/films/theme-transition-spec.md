# Theme-change transition: build spec

**Source:** `Pin on Graphic Design.mp4`, 720×486, 60 fps, 13 s, 780 frames. It shows dark fintech UI cards (payment, credits, toast, investor update), each switching state.
**Evidence** (in `theme-transition\` next to this file):

| File | What it shows | Frame mapping (source frames at 60 fps) |
|---|---|---|
| `overview.jpg` | Whole clip at 2 fps | |
| `grid-card.jpg` | Payment card in the grid shot | frame = 6 × label |
| `closeup-1-approach.jpg` | Camera push into the close-up | frame = 240 + 6 × label |
| `closeup-2-glow.jpg` | **The transition, close-up** | frame = 360 + 4 × label |
| `toast.jpg` | Horizontal variant on a pill | frame = 480 + 8 × label |
| `anticipation-f376.png`, `peak-f402.png`, `settled-f470.png` | Full-size key frames | |
| `sat.txt` | Saturation per frame, used to time the glow | |

All timings below are measured. Easing curves and blur and pixel sizes are estimates from the frames, scaled to 1080p.

---

## 1. What it is

An **iridescent bloom wipe**, also called a holographic light-sweep reveal. It is a **radial mask wipe** whose leading edge is a **spectral ring of light** (a soap-bubble or Apple Intelligence glow). Around the ring it layers:
- an **anticipation chromatic-aberration flicker** before the wave,
- a **blur dissolve** of the old state,
- a **focus-pull resolve** of the new state,
- a **residual rim light** (iridescent edge glow) that fades after the swap.

Floating **sparkle particles** sit on top the whole time.

It is not a cut or a slide. The surface stays in place and *light* passes through it and leaves it changed. Layout changes (rows added or removed, text length changes) happen hidden under the glow.

The wave runs along the element's **long axis**:
- **Tall card:** a ring expands from **bottom-centre upwards**.
- **Wide pill (toast):** the sweep goes **left → right**.

**The glow hue takes the accent colour of the new state:**
- payment → full rainbow,
- credits added → green,
- USDC toast → blue.

## 2. Timeline (close-up card, the reference version)

`T0` is the button press (source frame 364). Frames are given at 60 fps, with the 30 fps equivalent in brackets.

| Phase | Frames @60 (@30) | ms | What happens |
|---|---|---|---|
| A. Press | −8 → 0 (−4 → 0) | −133 → 0 | The button goes scale 1 → 0.97 → 1 and brightens slightly. The camera keeps drifting slowly. |
| B. Anticipation | +4 → +20 (+2 → +10) | 67 → 333 | **Chromatic aberration** on all text ramps 0 → ~6 px at 1080p: a red/orange copy goes left and a blue copy goes right. **Progressive blur** builds on the lower half (0 → ~6 px, stronger towards the bottom). A warm glow rises under the bottom edge. Sparkles fade in (opacity 0 → 0.8) and drift upwards. |
| C. Wave in | +20 → +38 (+10 → +19) | 333 → 633 | The ring is born **below the bottom-centre** (origin about 15% of card height below the card). Its radius grows from 0 to about 1.1 × card height. Old content behind the ring: blur 6 → 28 px, opacity 1 → 0. Content ahead of the ring stays sharp, with aberration only. Peak coverage is at **+38** (frame 402); the whole card is glow and nothing is readable. |
| D. Wave out / swap | +38 → +48 (+19 → +24) | 633 → 800 | The ring passes the top edge (radius about 1.6 × height) and fades out. The **new layout sits underneath** with blur 18 px and opacity rising from 0. The interior keeps a violet-blue haze (`rgba(90,80,160,.35)`) that fades. |
| E. Focus pull | +48 → +64 (+24 → +32) | 800 → 1067 | New content blur 18 → 0 px, aberration 4 → 0 px, scale 1.015 → 1. Rows resolve **top first**, each about 2 frames after the one above (a light stagger). |
| F. Success pop | +52 → +68 (+26 → +34) | 867 → 1133 | The status icon arrives as a blurred green dot, then pops: scale 0.6 → 1.08 → 1 (spring), blur 8 → 0. |
| G. Rim light decay | +64 → +120 (+32 → +60) | 1067 → 2000 | An iridescent **edge glow** stays on the card border: gold/yellow top-left, cyan bottom-left, magenta/violet right. Opacity 1 → 0 with expo-out. Sparkles fade to 0. |

**Durations.** The readable swap takes about **0.75 s** (from the start of B to the end of E). The full effect including the rim tail takes about **2 s**.

**Grid shot (smaller card, frames 0–150).** The same phases, slightly faster:
- aberration at frames 24–36,
- wave at frames 40–66, peaking at frame 54,
- sharp again at frame 84,
- rim gone by frame 150.

The credits card next to it triggers about **1.2 s later** (its glow peaks at frame 126), so the transitions are **staggered**, never simultaneous.

**Toast variant.** The same phases along the X axis:
- sparkles start around the icon at frame 528,
- a directional smear sweeps left → right from frame 536 to 576 (about 0.67 s), tinted blue (`#2f7bff` / `#5ad1ff`),
- the icon turns into a spinner, then a check,
- "Sending" becomes "Sent", and the "View" button resolves **last** on the right (frames 584–608),
- the blue rim fades out by frame 640.

## 3. How old leaves and new arrives

**Layers, back to front:**
1. **Card shell.** It stays in place throughout. The background and border do not change.
2. **Old content.** It is masked to the part of the card *outside* the ring's leading edge. Behind the ring it blurs, fades and takes a violet tint. It never moves position.
3. **New content.** It is masked to the part *inside* the ring's trailing edge, starts heavily blurred and resolves after the ring passes. It is the same structure, so it shows no motion, only a focus pull.
4. **Ring.** A thick spectral band at the circle's edge, blended with `screen`, blur about 20 px. Its interior is a soft dark-violet fill (it reads like looking into a bubble).
5. **Rim light.** A conic-gradient border glow with blur, on the card edge.
6. **Sparkles.**

- **Mask shape:** a circle whose centre sits below the bottom-centre, so the edge reads as a rising dome or arc, not a flat line.
- **Depth:** the whole card is a 3D plane, roughly `rotateX(12deg) rotateY(-8deg) rotateZ(-2deg)` with `perspective: 1600px`. The camera drifts about 2–3% in scale across the 2 s, so the card is never still.
- **Shadow:** a soft, large drop shadow under the card, unchanged.
- **Motion blur:** none on the content, because nothing translates. The "smear" is blur plus aberration.
- **Grid → close-up camera move** (frames 252–270): the other cards defocus (depth-of-field blur, about 10 px) while the hero card scales from about 1 to 2.6.

## 4. Polish details

**Background:** near-black `#050405`.

**Card:** fill `#1e1c1e` / `#252325`, with an inner panel slightly lighter (`#2b282a`). There's a 1 px hairline border at `rgba(255,255,255,.08)` and corner radius about 28 px at 1080p.

**Type:** SF Pro-style grotesk.
- Amount: white `#f4f3f4`, about 600 weight.
- Labels: grey `#8a8a8e`; values in light grey `#cdcdc5`.
- The layout is calm: one amount, then a key-value list with generous row height (about 56 px at 1080p).

**Spectral ring stops**, from inner to outer edge, by eye from frame 402:
`#6a5cff` violet → `#5fd0ff` cyan → `#f3f0ff` white core → `#ff6fa8` pink → `#f5a35c` orange-gold → transparent.
The band is about 8% of card height, with an outer haze about 15%.

**Rim light:**
- top-left `#f2b84b` gold,
- left `#6fd8ff` cyan,
- right `#c24bff` magenta-violet,
- bottom `#5a7bff`.

**Success green:** about `#2fc23a`, a flat filled circle with a white tick.

**Sparkles:** 30–60 tiny dots (1–2 px at 720p, so 2–4 px at 1080p), white at 40–90% opacity. They drift up 20–60 px per second and twinkle.

**Why it feels polished:**
- the hue matches the meaning of the new state,
- the change hides under light,
- the new state focuses in rather than popping,
- the rim afterglow says "something just happened" for a second after.

## 5. Implementation notes (Remotion / React)

- **Drive everything from `useCurrentFrame()`** with `interpolate` and `spring`. No CSS transitions or keyframes.
- **Mask:** put both content layers in the same box.
  - Old: `mask-image: radial-gradient(circle at 50% 115%, transparent ${r - f}px, #000 ${r + f}px)`
  - New: `radial-gradient(circle at 50% 115%, #000 ${r - f}px, transparent ${r + f}px)`
  - Use the **same `r`** for both, with feather `f` about 6% of height, so there's no gap or double exposure. Animate `r` with `Easing.bezier(.55, 0, .25, 1)`.
- **Ring:** a full-size div with `background: radial-gradient(circle at 50% 115%, transparent ${r-band}px, ...stops..., transparent ${r+band}px)`, `mix-blend-mode: screen` and `filter: blur(20px)`. Its opacity curve goes 0 → 1 over phase C and 1 → 0 over phase D.
- **Blur:** apply `filter: blur()` to the *layer wrapper*, not to each element. Blur in uses `Easing.in(Easing.cubic)` and blur out uses `Easing.out(Easing.cubic)`.
- **Chromatic aberration:** render the content 3 times. The base copy stays white. On top go a red-tinted copy at `translateX(-a)` and a blue-tinted copy at `translateX(+a)`, each with `mix-blend-mode: screen` and opacity 0.6. Alternatively, use an SVG `feColorMatrix` + `feOffset` filter on the wrapper. Use the two copies only during phases B–E, because they triple the render cost.
- **Progressive blur (phase B):** stack 2–3 copies of the old layer with increasing blur and a vertical `mask-image: linear-gradient` on each.
- **Rim light:** a pseudo-element on the card with `background: conic-gradient(from 200deg, gold, cyan, violet, magenta, gold)`, masked to a 2–4 px border ring (`mask-composite: exclude`) plus a `blur(12px)` copy for the glow. Fade it out over phase G.
- **Sparkles:** about 50 dots placed with a seeded `random(i)`; per frame `y -= speed`, opacity = `0.5 + 0.4 * sin(frame * w + phase)`.
- **Spring for the check icon:** `spring({frame: frame - start, fps, config: {damping: 14, stiffness: 220}})`.
- **Gotchas:**
  1. Large `blur()` values on a full-1080p layer are the slow part of the render. Render the blurred copy at 50% scale and scale it up, or cap the blur at about 30 px.
  2. Blend modes only combine within one stacking context. Don't put `transform` or `opacity` on an intermediate wrapper between the ring and the content.
  3. Make the mask origin relative to the layer box, not the viewport, because the card is 3D-transformed.
  4. Swap layout (row count, text length) only while coverage is above 90% (around +34 to +42).
  5. Never let both layers be sharp at once. That is what makes it read as a crossfade instead of light.
  6. Seed the sparkles so re-renders are identical.

## 6. Reuse recipe: website theme change at 1920×1080

Put the browser frame (or the whole site) on a slightly tilted 3D plane, and render **Theme A** and **Theme B** as two full-size layers of the **same page**. Only fonts, colours and imagery differ, so every element is in the same place.

At the trigger (a click on a theme chip, or the beat):
1. Spend about 250 ms on anticipation: aberration, a blur building from the bottom, sparkles.
2. Drive a **radial mask** whose centre sits 15% below the bottom-centre of the frame from radius 0 to about 1.6 × frame height over about **0.5 s** (`bezier(.55,0,.25,1)`). Theme A blurs to about 28 px and fades behind the leading edge; Theme B is revealed inside it at about 18 px blur.
3. Ride a **screen-blended spectral ring** (violet → cyan → white → pink → gold, about 8% of height thick, 20 px blur) on the mask edge, **tinted towards Theme B's accent colour**.
4. Focus-pull Theme B to sharp over about 270 ms, top rows first.
5. Let an **iridescent rim light** on the browser frame fade out over about 1 s while the camera keeps a 2–3% drift.

The readable swap takes about 0.75 s and the whole effect about 2 s. If it repeats several times in one ad:
- alternate the wave direction: bottom-up for tall and full-frame views, left → right when the site is shown as a wide strip,
- never fire two at once; offset them by at least 1 s.
