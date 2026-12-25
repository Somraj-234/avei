# Transitions library

Every entry lists:
- the move, and where it was seen (the study files are in `films/`)
- its measured timing
- the kit component (`kit/taste-kit.tsx`) or a recipe
- when to use it

Frame counts are at 30 fps unless noted. Scale them by `fps/30`.

## The one law
**A transition is a piece of content, not a gap.** In the pro films about 80% of scene changes are hidden in something:
- an object that becomes the next object
- a shape the camera flies through
- a UI gesture (a click, a selection, a theme switch)
- a word that swaps in place

A bare crossfade never appears. A hard cut is allowed only when it lands on a beat **and** the frame changes colour or scale enough to read as intent.

## Picking one
| Want | Use |
|---|---|
| Continuity, premium, calm | morph / shared element (`lerpRect`), fly-through, `BlurSwap`, `PushBlurCut` |
| Energy on a beat | hard cut + colour flip, `ZoomWhip`, `Flash`, `SplitShuffle`, `Smear` |
| Cause → effect (UI) | `ThemeWave` from the clicked control, `SelectionBox` zoom-through, `press` → fill |
| Chapter change | `Flash` (1–2 white frames), `PanelWipe` carrying the next headline |
| Brand moment | `PixelWipe` re-skinned with a brand glyph, logo-stroke clip window, `BloomWipe` |
| Ending | defocus ramp (blur 0 → 20 over 6 frames) → hard cut to the end card; or push back into the opening frame (loop) |

Use at most **3 distinct transition types per film**, plus hard cuts. Repeating one signature transition 4–5 times builds the brand (v10 uses `PixelWipe` 5×). Using 10 different ones makes a template.

## Catalogue

### Continuity (hidden cuts)
- **Identity chain / morph** (v02): plan the film as a list of objects, each becoming the next.
  - At the join, the outgoing object's rect, colour and radius equal the incoming object's.
  - Code: `lerpRect(p, rectA, rectB)` + interpolate `borderRadius` and colour, over 12–24 frames with `IO`.
- **Fly-through** (v02; kit `FlyThrough`): the camera scales exponentially into a hole in a shape; the hole *is* the next scene.
  - The wrapper's background must be the next scene's colour.
  - Align the next scene's matching shape with the hole.
- **Graphic match cut** (v05; kit `MatchCuts`): the same shape sits in the same place across unrelated worlds. Hard cut on the beat.
- **J-cut, logo leads** (v09): the graphic changes on the beat; the picture follows 3–6 frames later through a blur-12 → 0 crossfade.
- **Shared element to the end card** (v10): a small UI avatar grows into the logo slot (40 → 150 px, 12 frames, inOut cubic) while the screenshot drops away (translateY +110%, ease-in).
- **Selection zoom-through** (v03): the design-tool selection box grows to the frame and its fill becomes the next background. Code: `SelectionBox` with animated x/y/w/h.
- **Logo stroke as a window** (v04): clip-path the footage into one logo stroke, then scale to fill.

### State swaps (same place, new content)
- **BlurSwap** (u3): old blurs up to 14 px and fades; new arrives from blur 10. Overlap about 6 frames with **both soft**. 10–12 frames. Use for every copy or state change.
- **SlotRoll / name swap** (v02): same sentence, one slot swaps every 0.33 s, each item in its own colour. 7-frame roll with a vertical blur.
- **Odometer** (v02): digits roll right → left with a 2-frame stagger and a blur on the motion.
- **TrackingReveal** (v01): letter-spacing −0.12 em → 0, scaleX .8 → 1, blur 12 → 0, 13 frames, `out(exp)`.
- **BlurRise** (v01 tagline): rises 25% out of a 30 px blur, 8 frames.
- **Blur-up stagger** (u6): 6 px blur, 12 px rise, items 4 frames apart.
- **Glyph scramble settle** (u2): after a hard view switch, k random characters scramble for 8 frames.
- **Hard-on / hard-swap / soft-off** title (v05): 0-frame in, 0-frame swap, 9-frame fade out.

### Energy (on beats)
- **ZoomWhip** (v09): the outgoing frame scales 1 → 1.4, rotates +5°, blur rises; the cut lands inside the blur; the incoming frame clears 20 → 0 in 2–3 frames.
- **Smear** (v09, house rule): horizontal `feGaussianBlur stdDeviation="x 0"` (30–60 px) for 2 frames on both clips. Use it on any fast move.
- **Flash** (v01): 1–2 solid white frames interleaved with the first word of a new chapter. Max 3 per second.
- **1-frame flash burst** (v01, v08): 4–8 archival or B&W frames at 1 frame each, then a long hold. *The contrast is the hook.*
- **SplitShuffle** (v10): halves swap out of phase for 12 frames (`[[1,0],[1,0],[0,1],[0,1],[0,1],[1,1]]`, 2 frames per step).
- **Box-window wipe** (v09): the next shot appears as a rect, grows, then fills the frame, stepped over 3 frames with no easing. Add brightness 1.4 + blur 6 px on the first full frame.
- **Shrinking insets** (v01): B&W clips in centred windows that shrink each cut (64 → 50 → 46% W, 4 frames each).
- **PushBlurCut**: old scales 1 → 1.15 + blur 10 (6 frames); new resolves from blur 20 (8 frames).

### Wipes
- **PanelWipe** (v01): `bezier(.75,0,.05,1)`, 19 frames at 25 fps ≈ 23 at 30. It carries the CTA or next headline on an accent panel.
- **PixelWipe** (v10): about 30 px blocks, a dithered ragged front about 25% W wide, ease-in cubic, 570 ms. Diagonal variant available.
- **Pixel-staircase panel** (v10): a stepped-edge panel slides in to about 46% W and stays as a layout block. `clipPath: path(...)`.
- **ThemeWave** (u1/u4): a disc from the clicked control, 433 ms, `r = R·(1−(1−t)^1.6)`.
  - Edge: a 50 px grain-stipple band + a 90 px peach halo `#fde4c6`.
  - New content is sharp at once.
  - Reverse = ease-in.
- **Liquid wave** (u5): ThemeWave over 1 s with `(1−t)^2.3`, plus a speed wobble `+25·sin(2π(f−s)/14)·(1−t)` px.
  - A 250 px dark trough band inside the crest.
  - Warm light pooling on the viewport edges it touches.
  - Accent-only paper version: keep the trough + grain; drop the orange.
- **BloomWipe** (Pinterest bloom; full spec in `films/theme-transition-spec.md`):
  - A spectral ring rises from below centre.
  - 6 frames of anticipation (aberration + bottom blur).
  - Old content blurs out behind the edge; new content focus-pulls in.
- **Ink / luma melt** (v09 intro): threshold + liquid displacement to near-white, with 2-frame inversion flashes. SVG: `feTurbulence` + `feDisplacementMap scale 0 → 180` + `feComponentTransfer`.

### Camera
- Never fully still: drift 1–2% per second (scale) or a few px per frame.
- **Tilted macro ↔ wide** (u3): scale 1.4 → 1, rotateZ 6° → 0, UI blur 16 → 0, 26 frames, `bezier(.6,0,.2,1)`. Use as loop bookends.
- **Push-in on UI** (v10): 1.0 → 1.6 around the button, 20 frames, inOut cubic, then a hold while the cursor clicks.
- **Auto-zoom** (u6): 3.5× toward a detail over 400 ms, inOut. Hold, then return.
- **Drag-fling** (u2): `pos = start + Δ·(1 − e^{−(f−f0)/3.5})`, peak about 80 px per frame.
- **Defocus ramp to end** (v09): push in 1.00 → 1.06, then blur 0 → 20 over 6 frames, then a hard cut to the card.
- **Blueprint dolly** (v07): tilted 3D (`perspective` + rotateX/Z), hairlines draw on (`strokeDashoffset`, 6–10 frames each), rows close about 6 frames apart, then the outlines fill solid.

## Cut craft
These apply to hard cuts and footage cuts, and also to scene joins in opt-in scene films.
- **Land the action, not the cut, on the beat** (±1 frame). The press, the slam or the word lands on the hit. The cut itself may sit a few frames earlier.
- **Start each move early, land it on the beat.** Begin moves 4–10 frames before the hit so the peak, not the start, lands on it.
- **Carry motion across the cut.** The outgoing direction and speed continue in the incoming shot. A camera move after a transition continues the transition's direction.
- **Screen direction and gaze stay consistent.** An object leaving right enters from the left. A look to the left cuts to what's on the left.
- **Compress a long task** into 3–6 cuts of equal length on the grid ("cut long tasks to key steps"). Show the click, then the result.
- **Rule of Six** (Murch), for choosing between two cuts: emotion > story > rhythm > eye trace > 2D plane > 3D space. Eye trace: put the incoming subject where the eye already is.
- **Match cut with a registration point.** Pick one point (circle centre, logo corner, cursor tip). Put the outgoing and incoming frames at 50% (onion skin) and align that point to within a few px, then match scale. Render both shots with ≥1.15× overscan so you can nudge position without showing edges. Motion blur on matched moves: 180° shutter, so blur length is half the per-frame travel.
- **Flash as light, not a white card** (09):
  - ramp exposure (brightness +, contrast −) on the last 3–4 outgoing frames;
  - an off-white (#f4f4f2-ish, not #fff) frame at 80–90% for about 3 frames;
  - 1 frame of difference blend between old and new;
  - sound: riser into it, whoosh through it, hit on the new frame.
- **Hold the big word for a beat**, and slow down when words need reading. Speed ramps are for movement, never for text.
- **One surprise mid-film.** Map the pace curve. Around 50–70%, break the pattern once (a stop, a held frame, a change of scale).

## Never
- A plain opacity crossfade between two sharp layouts.
- Old and new content both sharp and overlapping.
- A radial reveal from the frame centre with no cause. A wave starts at the thing that caused it.
- A transition longer than about 0.8 s, except the brand bloom or liquid wave in a showcase.
- More than 3 transition types plus hard cuts.
- A whip with no motion blur.
