# Flow: one world, one camera, one carrier

Measured from 10 studies: o01 GPT-5, o02 OpenAI "Refreshed.", g01 Ask Search, g02 Google Vids, g03 Google Flow tools, a01 Claude Opus 5.5, a02 "Keep thinking", w01 LangEase, w02 Aside, w03 Tempy.
- Full notes: `films/<id>.md`.
- Reference stills: make your own `lookbook/<id>.png` (see "Lookbook" below).
- Built example: `examples/flow-example.tsx` (26.7 s), with its sheet.

## Why our films looked cheap (the verdict on them: "ours look so cheap")
Our rejected films were **slides**:
- every 2–3 s a new centred headline over a small card (15–18% W) on near-black, or a lower third over darkened stock footage;
- the same layout each time, joined by cuts and wipes;
- nothing carried the eye from one idea to the next.

They passed every QA check, because QA checked compliance, not looks.

The studied films are **one continuous take**. A dot becomes a caret, a sentence, a button, a window, and the dot again. The camera travels with it. It slows down on a feature, takes the shape of that feature, then moves on.

| Measured | Reference | Rejected film |
|---|---|---|
| Joins carried by an object (carrier links) | 38/54 (g02), 42/44 (w02), 44/45 (g01), 21/22 (w01), 30/38 (o02) | ~0 |
| Hard cuts between new layouts | ≤1 per minute (g01); 0 (w01) | every 2–3 s |
| Readable type | 3.5–9.5% H alone on the ground, macro UI type up to 30% H | 5–7% H headline + 2% H card text together |
| UI size | macro 2–5×, cropped by the frame, or 62–74% W live | 15–18% W card, flat |
| Ground | one pale ground for the whole film | a new ground per scene |

## The flow laws (apply before section 2 of SKILL.md)
1. **One world, one camera, one carrier.**
   - Build the film as a single take: a world in px, a camera (x, y, zoom, rot) on splines, and a persistent hero object.
   - The hero is a rounded rect, so it can be a dot, a caret, a pill, a button, a window or a full ground.
   - Every new thing is *derived* from the previous one. Never introduce a hero that didn't come out of the last one.
   - Not allowed: `<Sequence>` per scene joined by transitions.
2. **The carrier chain.** List it before scripting. Each link says which element becomes which. Proven links:
   - dot → caret → typed words
   - the full stop of a sentence → the send button
   - the key word of a sentence → the UI control in the same spot, within 2 f (g02)
   - pill → window (pull back)
   - a card fills the frame → it is the next ground
   - a button widens → a pill → a field
   - progress bar → dot → check → card (w01)
   - window collapses → dot
   - dot → logo detail (the tittle of an i, the O of a wordmark)
   - footage enters inside the brand circle (o02)
3. **Push into the element that becomes the next scene.**
   - Transform origin on that element, 8–20 f, ease-in.
   - Then it becomes the next layout, with the same text or shape in the same spot (g01, g03).
4. **Never text and UI on screen together** (g01, o01).
   - The UI clears first: blur 8 px + scale 0.96, 10 f.
   - Then the phrase sits alone at dead centre (±0.5%).
   - Alternate claim ↔ proof: claim 2–4 s, proof 4–20 s.
5. **Two camera speeds only** (g03):
   - a slow push of 12–20 f, ease-in-out;
   - a fast snap of 6–8 f, expo-out, with motion blur.
   - Nothing moves at a medium speed.
   - Travel 0.5–1.5 s, then hold on the feature 2–4 s (about 1:3).
   - 68–70% of the runtime in motion; OpenAI keeps 30–37% completely still.
   - After the fastest moment, one calm beat.
6. **Change content in place.**
   - Same footprint (circle centre and radius, window rect), new content every 9–12 f (o02).
   - Pops take 1–2 f, then settle +6% over 12 f with ease-out. No bouncy springs.
7. **Ground.**
   - One pale ground for the whole film: #ffffff (o01), #fbfbfb (g02), #f2f4f7 (g01), #f6f6fc (w01). House: #f4f5f7 + grain at 3–4%.
   - Colour only as light: soft radial blooms (80–200 px blur) that grow *out of the element just clicked*. A theme or ground change is a bloom from the click, never a crossfade.
   - Dark sections are flat (#16181d / #262626).
8. **UI is real HTML.**
   - Upscaled screenshots are the cheap tell.
   - Macro means 2–5× real size, cropped by the frame. Then pull back to the full UI over 10–36 f, once per feature.
   - Or a 3D sheet: perspective 1600–2600, rotateX 8–25°, rotateY −15…−25°, rotateZ −5…−10°, levelling toward flat at about 1°/s.
   - Every UI shot is alive: text streams, a block builds, a value moves. Never hold a static screenshot.
   - Give UI a tinted soft shadow (the accent at ~20%, 30–40 px blur) and a 1 px border. Never a plain grey drop shadow (w01).
9. **The camera follows the carrier.**
   - While typing, pin the caret: a 10–12 f weighted moving average of the measured caret x, at about 62–78% W (g02).
   - While a pointer travels, keep it in the middle third.
   - Cap motion blur at about 10 px. Heavy blur during a slow follow looks broken.
10. **Construction → solid.**
    - Blocks appear as 1–1.5 px dashed or grey outlines with corner handles, then fill solid in one frame, 6 f later (o02, w03).
    - Optional: logos drawn with bezier handles, then filled.

## Type (flow films)
- **One sans, 400–500 weight, sentence case, ≤4–7 words per card.** No all-caps, no tracking tricks, no boxes, no bold.
- **Sizes:**
  - Headline alone on the ground: 9.5–13% H.
  - Phrase: 3.5–9.5% H.
  - Macro typed input: 15–30% H on screen.
  - Wordmark: 15–18% H.
  - Spec captions (optional chrome, o02 and w03): 0.7–1% H grey at fixed y (7% and 92%).
  - Avoid the "medium" 5–8% band, except for a single phrase.
- **Typing:**
  - Headlines at 4 f per char (133 ms, o01), re-centred every frame.
  - UI input at ~22 char/s, with human jitter.
  - Show one sentence at a readable speed. Speed-ramp the rest, or cut away (g03).
  - Text never slides in. It types, fades word by word 10 f apart (g01), or swaps on a cut (Anthropic).
- **Emphasis:** one coloured word per line. Or colour-on-arrival: each new char or word arrives in the accent and fades to ink over 8 f (w02). Never gradient text (house rule, even though Google drifts a gradient).
- **Feature list device:** a fixed phrase ("Ask it to ___", "Make your own tools for ___") with only the last word or the world behind it changing, 0.5–1.3 s each (g01, g03).
- **Icons in sentences:** open a gap between two words over 10 f; the icon sits at cap height, in the text colour (w02).

## Pointer
- Often there is none: show interaction with the caret and UI state (g01).
- If there is one:
  - its scale follows the zoom (5% H on the full UI, up to 30% H in macro);
  - it moves on arcs, eases into the target and stops before clicking;
  - on a click: scale 0.9–0.96 for 3 f, plus a darker fill on the target;
  - presses land on music hits.
- Never a default arrow moving in straight lines.

## Sound shape (flow films)
These are measured from Google and Anthropic films. A sound-on ad may start its music at once instead. Before a payoff, `sound.md` law 2 wins.
- **Open quiet:** no music for the first 1.3–5.5 s, only keys and UI ticks. Music enters on the first big motion (g02, w03).
- **Typing:** key sounds per character at about −20 dB under the music. UI blips at the block builds; a soft whoosh (air) on the pull-back.
- **Ending:**
  - cut or fade the music 0.4–0.5 s before the logo lands;
  - hold the logo 3+ s in near-silence, with one soft chime on the landing (g01, a01);
  - or dip ≥14 dB for the product name.
- **Grid:** cue state changes on the grid. About half land within 2 f of a beat (w01). Big moves land on bar lines.

## Anthropic (human) films: the other house
Use these when the brand is about people, trust or thinking (a01, a02):
- **Real clips:** stock VIDEO, which the user downloads from my shot list.
  - People small and centred in symmetrical architecture.
  - 4:3 pillarbox for intimate shots.
  - One grade per act, with fine grain.
- **One locked element across many shots.** Examples:
  - a01: the edge of a curve always passes through the frame centre, with 3 words held 1.8–3.5 s while the plates change every 6–14 f;
  - a02: "Keep" fixed at 35% W.
- **Type:** a serif at 6–8% H cap height, lowercase, 1–2 words. No scrim, box or shadow; it sits in clean negative space or *inside* the world (a CRT, paper, a reflection).
- **Text changes only on picture cuts** and never animates in.
- **The product is a prop or an outlined chip** (17% W, 2 px stroke). Never a screen recording.
- **Pace accelerates, then stops dead:** cut lengths shrink about 28 → 6 f, then the picture holds for 2.5 s with the music down 14–38 dB, then the name.
- **The end** is a held human shot plus the lockup. Fade the audio, not the picture. Or loop to frame 0.

## Cheap tells: if you see one in a still, redo it
Each of these was named by at least one study as "what a cheap version would do":
1. A new layout or background per section, with no shared object (o02, w01, w02).
2. Hard cuts between screenshots or cards every 2 s; a cut on every beat for the whole film (g01, g02, a01, a02, w02).
3. Text over UI or over darkened footage with a scrim or a black bar; lower-third captions (g02, g03, a02, w03).
4. Every element animated with the same 0.5 s slide-up + fade; words flying in with blur and slide (o01, o02, w01).
5. A static screenshot with a Ken Burns zoom; full UI at 100% scale; a laptop or device mockup (o01, g02, w02).
6. A default arrow cursor moving in straight lines (g01, g03).
7. Bold all-caps headlines, several accent colours, gradient text or gradient boxes (g01, g02, w01, w02).
8. A dark gradient with glowing purple blobs to look "AI" (g01).
9. A logo sting with a flare, glow or whoosh, the music still running; a logo fading in from nothing (g01, g03, a01, w01, w03).
10. Bullet-text feature slides ("✓ Effects ✓ Shaders") (g03).
11. Cross-dissolves between footage clips (o02, w03).

## Gate 0: compare before rendering the film
1. Render 6 style frames: hook, first carrier link, macro UI, claim, proof, logo.
2. Tile them into one row, with the matching row from `lookbook/` under it and our last rejected film above it:
   ```
   ffmpeg … tile=6x1 → vstack
   ```
   Top = the last film that was turned down, middle = the new frames, bottom = the reference.
3. Ask:
   - Is the type the same size class?
   - Is the UI as big and as sharp?
   - Is there one ground?
   - Would a frame pass as a slide?
   Any "no" or "yes, a slide" means fix it before building on.
4. **Flow audit:** list every join and its carrier. Under 80% carried means redesign the chain, not the transitions.

## Lookbook
The studied films belong to their makers, so their frames are not part of this skill. To make a row for Gate 0, take 12 stills from a film you may watch and keep them on your own computer:
```
ffmpeg -i film.mp4 -vf "fps=12/DURATION,scale=480:-1,tile=6x2" -frames:v 1 video-taste/references/lookbook/<id>.png
```
