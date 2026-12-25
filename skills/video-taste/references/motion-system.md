# Motion system: one feel for the whole film
Source: 4 posts by Eduard Bodak (web motion designer), Dec 2026.
- Frames were read at 60 fps.

## 1. A motion system, not effects (eb2, eb3)
- **"One animation is just an effect."** A system is a small set of values that every motion decision obeys:
  - an easing;
  - a duration;
  - a stagger;
  - an amount of bounce;
  - one arrival behaviour.
- **Start from one small effect on the headline,** tune it until it *feels* right, then write it down as the rules for everything: UI pops, logo, captions.
- **The work is tuning, not writing:** less bounce, a tighter stagger, a softer easing. Tune in Remotion Studio by scrubbing, not by re-rendering. Lock the values once they feel right.
- **The same headline gets four different personalities from bounce, speed and frequency alone** (eb2). These are the four directions he showed, with frame counts at 60 fps; halve them for 30 fps:

| Direction | What happens | Measured |
|---|---|---|
| **01 Step + colour-on-arrival** | Whole words pop in on 1 frame, no ease. Each word arrives in the accent (magenta) and snaps to white. | A word every ~10–12 f (≈0.18 s). Accent held ~8–10 f, then a hard switch. |
| **02 Centre-out reveal** | The block scales up from ~10% while a mask grows from the centre ("ite" → "site" → the full lines). | ~30 f to full, ease-out |
| **03 Line drop with spring** | Each line drops into place with a vertical overshoot; words inside a line land a few frames apart. | Line stagger ~16–20 f. Overshoot ~10% of the line height, settling in ~12 f. |
| **04 Per-letter scale wave** | Letters grow from ~20% with overshoot, in a wave left to right; the wave is visible across a word. | ~2 f stagger per letter, ~12 f per letter, overshoot ~15% |

- **Rule for us:** pick ONE direction per film and use it on every text and UI arrival. For the house look (calm, premium), use 01 (colour-on-arrival) or a gentle 03 (overshoot ≤5%). 04 is playful, for consumer or fun brands only.

## 2. Mixed frame rates: smooth hero, stepped decoration (eb1)
- **What the viewer follows runs every frame:** the camera, the carrier, the cards being dragged.
- **What reacts to it runs stepped at 8–12 fps:**
  - hand-drawn masks that "boil" (jitter to a new seed each step) only while things move, and hold still otherwise;
  - the frame around the centre card, redrawn at 8 fps;
  - labels that hard-cut, **never fade.** "A fade at 8 fps looks like stuttering."
- It gives a handmade, stop-motion texture without making the film look broken. Use it for decoration only: never stepped type you must read, never a stepped camera.
- **Code:**
  - `stepped(f, 10)` holds the value for 3 frames at 30 fps.
  - `boil(f, 8)` returns a seed that changes 8 times a second. Use it for an SVG `feTurbulence` seed or for path-point jitter of 1–3 px.

## 3. Two layers, one position: the "grows into the window" illusion (eb4)
- **The trick:** a small card in a row seems to grow into a big window, but nothing scales.
  - Every item exists twice: small in the row, and large inside a clipped window.
  - Both read the SAME position, at different speeds. The small row moves one item per step; the big layer moves one window width per step.
  - At the window edge, the small card is clipped away just as its large twin slides in.
  - The row outside the window is dimmed to about 50%.
- **Why it matters for us:** it is the cheap-tell fix for "upscaled thumbnail". The large version is rendered natively at full size, so it stays razor sharp. Use it whenever a thumbnail, card or chip must "become" the full UI in a flow film: the pill → window, a template card → a live site, a theme chip → the themed page.
- **Code:** `pos = key(f, …)`.
  - Small layer: `translateX(-pos * itemW)`.
  - Big layer: `translateX(-pos * windowW)` inside `overflow:hidden` at the window rect.
  - Labels hard-cut on integer `round(pos)`.

## Treatment line (add to the director's pass)
```
MOTION      direction 01/02/03/04 · ease · dur · stagger · overshoot % · arrival colour · decoration fps (smooth or stepped 8–12)
```
