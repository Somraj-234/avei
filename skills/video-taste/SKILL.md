---
name: video-taste
description: The director's eye for code-built videos (Remotion), learned frame by frame from 26 pro reference films (OpenAI GPT-5 and Refreshed, Google Vids, Ask Search and Flow, Anthropic Opus 5.5 and Keep thinking, LangEase, Aside, Tempy, Whop, Grok, QuiverAI, DialKit and more). Default is the ONE-CONTINUOUS-TAKE flow film (one world, one camera, one carrier object), with a tested flow kit, a worked example and notes on every film. Turns a one-line prompt into a treatment with archetype, beat sheet, type system, transitions and sound shape, and ships a tested Remotion kit of transitions and type moves. Use before scripting or building any video ad, launch film, brand film, teaser, reel, UI showcase or motion piece; /make-video reads it at step 2. Also use when someone asks "how should this video feel", "what transitions", "make it look pro", or to critique a video's taste.
---

# Video taste

## 0. Flow first. Read `references/flow.md` before anything else.
The verdict on our scene-based films was: **"ours look so cheap."**

What the OpenAI, Google and Anthropic films do instead:
- **They never clip and merge.** The film is one flow, like a river. A dot becomes a caret, then a sentence. Its full stop becomes a button, the button becomes a pill, the pill becomes a window. The window collapses back to a dot, and the dot lands inside the logo.
- **The camera travels with it:** slow pushes and fast snaps, macro UI and pull-backs.

So:
- **The default for any product, launch or feature film is archetype I, the Flow film.** Build it from `kit/flow-kit.tsx`, the video-editor starter `Film.tsx`, and `examples/flow-example.tsx`.
- **Archetype J, the Human film** (Anthropic: real clips, voice, one locked element), is for brand, trust and mission films.
- **A–H are opt-in vocabularies.** Use them when asked, or for a single borrowed move inside a flow. Never as the film's structure.

Before any full render:
- Run **Gate 0**: our style frames, next to the lookbook row, next to our last rejected film (`references/flow.md`, end).
- Run the **flow audit**: ≥80% of joins carried by an object.

Pro launch films are not made of better effects. They are made of **fewer, sharper decisions**:
- one archetype
- one emphasis device
- one or two signature transitions
- silence before the payoff
- a beat grid that only the big moments obey

This skill makes those decisions for you, then gives you code to execute them.

**Files:**
- `references/flow.md`: **the core**. The flow laws, scales, pace, ground, pointer and sound; the Anthropic human house; 11 cheap tells; Gate 0.
- `references/lookbook/`: not included. The stills belong to the makers of the films; `flow.md` says how to make your own row.
- `kit/flow-kit.tsx`: `key`/`keyObj` keyframes, `spline` camera paths, `Camera` (+ capped `camBlur`), `Blob` (the carrier), `typed`, `Rise`, `Pointer`, `arc`, `mixColor`.
- `examples/flow-example.tsx` + sheet: 26.7 s, the full chain. It shows:
  - a typed headline with colour-on-arrival;
  - a full stop that becomes the send button;
  - a macro prompt with the camera following the caret;
  - pill → tilted window;
  - outline → fill site build;
  - theme reflows with a bloom from the CTA;
  - a dot that leads the phrase;
  - a dot that lands as the i-tittle;
  - keys and a music grid.
- `references/motion-system.md`: one feel for the whole film. It covers four measured headline directions, mixed frame rates (smooth hero, decoration stepped at 8–12 fps that boils and hard-cuts) and the two-layer "grows into the window" illusion with no upscaling.
- `references/archetypes.md`: 8 recipe cards (A–H, opt-in). Read the one you pick.
- `references/transitions.md`: the transition library and how to choose.
- `references/type.md`: measured type systems and holds.
- `references/sound.md`: measured audio arcs and loudness.
- `references/films/<id>.md`: full frame-by-frame studies. Open one when you borrow its move.
- `kit/taste-kit.tsx`: tested Remotion components. Copy the file into `src/`.
- `kit/demo.tsx` + `kit/demo-sheet.png`: a usage example and how each component looks.
- `tools/audio.py`: measures tempo, loudness, silences and hits.
- `examples/inkwell-teaser-E.tsx` + its sheet: a 15 s archetype-E film built cold from a one-line prompt with this skill. Its treatment block sits at the top of the file. Copy the format.
- `references/study-method.md`: how to study a new reference video and add it here.

## 1. Director's pass: prompt → treatment (do this before any script)

Even if the prompt is "make a video for X", write this block first and keep it at the top of the script file:

```
ARCHETYPE   I (flow, default) / J (human) / A–H opt-in, + at most one borrowed move
CHAIN       the carrier chain, every link: what becomes what (flow.md law 2)
MOTION      ONE motion system for every arrival: direction 01–04, ease, dur, stagger, overshoot, arrival colour; decoration smooth or stepped 8–12 fps (motion-system.md)
THE IDEA    one sentence: what this film shows that no other brand's film could
SPINE       5–8 beats with seconds (hook · turn · proof ×N · payoff · end)
TYPE        system (hype / premium / editorial / manifesto), face, size %H, the ONE emphasis device
COLOUR      ground + ink + one accent (where the accent appears: payoff only)
TRANSITIONS ≤3 types + hard cuts; name the signature one; what each join hides in
SOUND       BPM range, LUFS target, where the silence goes, which 3–6 moments sit on hits
HOOK        what moves on frame 0, and the contrast that grabs (scale, speed, puzzle, quote)
ENDING      tagline (two parallel halves) → logo on calm ground → quiet tail
```

Then turn it into the make-video script table (beats · on screen · text · sound · transition).

### Picking the archetype
| Prompt smells like… | Archetype | Built from |
|---|---|---|
| **product, launch, feature, "show what it does" (DEFAULT)** | **I. Flow film**: one take, carrier object, macro UI, typed claims alone on a pale ground | o01 o02 g01 g02 g03 w01 w02 w03, `flow.md` |
| brand, people, trust, mission, "human touch" | **J. Human film**: real stock video, one locked element, serif in negative space, stop-dead then name | a01 a02, `flow.md` (Anthropic section) |
| launch, drop, hype, "make it fire", social ad | **A. Kinetic hype** | v01 Whop, v08 Yuddle |
| premium, magical, calm, keynote, one real task | **B. Premium morph film** | v02 Grok |
| design or dev tool, crafted, precise, "editorial" | **C. Editorial essay** | v03 QuiverAI, v07, u6 |
| brand film, mission, why we exist, anniversary | **D. Brand manifesto montage** | v04 Anthropic, v08 |
| teaser, coming soon, version or model name | **E. Match-cut teaser** | v05 Claude |
| integrations, customers, showreel, "works with all" | **F. Logo-on-the-grid** | v09, v06 |
| feature film, changelog, "show the product" | **G. Product UI film** | v07 DialKit, v10 dusk bot |
| one interaction is the hero (toggle, theme, hover) | **H. UI micro-interaction showcase** | u1–u5, the bloom |

If the user named a vibe ("like Whop"), that wins.

If nothing fits, use **I**. A (hype) only when the user asks for hype, or for a social cutdown.

## 2. Universal laws (true in every studied film)

1. **Frame 0 moves.** The hook is a *contrast*:
   - scale (a tiny human on a planet, v05)
   - speed (1-frame flashes, then a 0.9 s hold, v08)
   - a puzzle image (v05 ocean arc)
   - a known line said word by word (v01)
   - lines assembling into UI (v07)
2. **Brand timing is a choice.**
   - Hype and product films show the brand by about 5 s.
   - Teasers and manifestos hold it back to 70–95% of the runtime and make it the payoff.
   - Decide which one deliberately.
3. **One idea per scene.**
   - A scene is one claim plus one proof, with 4–8 micro-events inside it (v10). The micro-events keep it alive: pops, cursor, a value change.
   - **Fast inside slow:** put 10 Hz flipbook bursts or 1-frame flashes inside calm scenes (v03, v08).
4. **No transitions, only transformations** (flow films). Each join is a carrier link (`flow.md`). In opt-in scene films, hide transitions in content (`references/transitions.md`):
   - At most 3 types plus hard cuts.
   - A hard cut only on a beat, with a colour or scale change.
   - Never a plain crossfade.
   - **Never old and new both sharp.**
5. **Holds.** Readable text stays at least 2 s. Slams last 0.4–0.7 s. Each function word lasts 6–9 frames.
   - If a list goes by fast, it needs a later held summary screen.
   - A *fragment* (1–2 words seen in passing on a beat, as in a match-cut run) is exempt. Any complete sentence, tagline or CTA is not.
   - **Size floor:** text meant to be read is at least 4% H. Titles and taglines are 6–10% H at 16:9; at 9:16 multiply by 1.4. Small 3.5% captions only appear over footage, as subtitles.
6. **Emphasis:**
   - Pick one device per film, used on one word per line.
   - The accent colour appears only on the payoff.
   - Everything else is neutral.
   - The logo keeps its real brand colours and does not count against the accent rule.
7. **UI is real HTML, macro (2–5×, cropped) or a tilted 3D sheet, always alive, never with text on top** (`flow.md` law 8). In scene films it is cropped to one element, with:
   - a cursor that eases (`IO`) to it
   - a press (scale 0.96, accent fill)
   - a visible consequence
   UI gestures are the emphasis: select, click, theme wave, hover focus.
8. **Set up the payoff** (`sound.md` law 2): a short stop of the music when the picture stops too; while something moves, only lower it. Long silence before a launch felt out of place.
9. **Music sets the cut points, and only big moments sit on hits:** the slam, the click, the title, the logo, the drop. Small swaps follow the text or cursor rhythm.
10. **Colour arc:** the film usually starts in one world and ends in another (dark → paper end, v01; paper bookends around footage, v04; one flip to ink at most for calm brands).
11. **Ending:**
    1. A two-part parallel tagline ("What we make of this moment, / will make this moment.").
    2. The logo on calm ground.
    3. A quiet 1–2 s tail.
    Optional: a defocus ramp into it, a shared-element morph into the logo, or a loop back to frame 0.
12. **Texture over flatness:**
    - grain 4–8% on paper
    - greyscale + contrast 1.25 + grain to unify footage
    - a slow camera drift (1–2%/s) on everything
    - motion blur on every fast move
    A static flat background with fading cards is a slideshow. Redo it.
13. **Honesty:**
    - Numbers and claims come only from the brand's real material.
    - A rolling digit that lands on a real number, or on 0 or 1, is fine.
    - Invented metrics are not.

## 3. Taste guardrails (house)
- **Ground:** paper `#f4f4f2` / ink `#16181d` / one accent, or charcoal `#151618` with one accent.
- **Never:** neon on navy, glowing orbs, purple glow, gradient text, starfields, HUD clutter, rainbow icon sets, three semantic colours.
- When a reference is loud (orange-on-blue pools, colour flips per scene), take its **mechanic** and re-skin it in accent + ink. Each archetype card has a "Paper version" line.
- **Easing:**
  - out `bezier(.23,1,.32,1)`
  - in-out `bezier(.77,0,.175,1)`
  - panel `bezier(.75,0,.05,1)`
  - wave `out(poly(1.6))`
  - Never scale from 0. Bounce only on the payoff.

## 4. Can't-edit-video playbook (how code reaches editor level)
| Editor effect | Code equivalent |
|---|---|
| Motion blur | `Smear` (directional SVG blur) on whips; `@remotion/motion-blur` `<CameraMotionBlur>` for 3D; blur ∝ velocity |
| Film look | `Grain` + `filter: grayscale(1) contrast(1.25) brightness(.9)` + vignette radial-gradient |
| Speed ramp | drive position with `IN` then `OUT` around the cut; land the cut inside peak blur (`ZoomWhip`) |
| Rack focus / DOF | `Defocus` on the background layer and `blur(16→0)` on the arriving layer |
| Masks and mattes | `clipPath` (inset, circle, path), CSS `mask-image` radial gradients, SVG `<mask>` (`PixelWipe`) |
| Footage | `<OffthreadVideo>`, Unsplash or Pexels stills with a Ken Burns drift, or generated stills; always grade them all the same |
| 3D | `@remotion/three` for depth or particles; CSS `perspective` for tilted UI and card planes |
| Logo build | SVG paths + `strokeDashoffset` draw, then fill (blueprint → real) |
| Particles → shape | Canvas2D points sampled from text or SVG, seeded `random()` |
| Audio edit | ffmpeg: `volume` automation dips, `lowpass` sweeps, `loudnorm` + `alimiter`; build the timeline from `beatGrid` |

## 5. Anti-generic checklist (run it on the contact sheet)
- [ ] **Gate 0 done:** our frames vs the lookbook row vs the last rejected film. Same type size class, UI as big and sharp, one ground, no frame that passes as a slide?
- [ ] **Flow audit:** ≥80% of joins carried by an object; ≤1 hard cut per minute outside a deliberate montage?
- [ ] None of the 11 cheap tells (`flow.md`)?
- [ ] Could this frame be any SaaS ad? If yes, what's the brand-only element in it?
- [ ] Is there an idea sentence, and is every scene serving it?
- [ ] Hook: does frame 0 move, and is there a contrast?
- [ ] At most 3 transition types, and does each join hide in something?
- [ ] One emphasis device, with the accent only on the payoff?
- [ ] Every readable card held at least 2 s (checked in code)?
- [ ] Payoff set up as `sound.md` law 2 says?
- [ ] Big moments on hits (from the timeline table, not by feel)?
- [ ] Texture: grain, drift and blur on fast moves, no flat slide frames?
- [ ] Same move at most 3 times in a row?
- [ ] The ending: parallel tagline → logo → quiet tail?
- [ ] Every claim traceable to the brand's real copy?

## 6. Using the kit
**Flow films:** `python ~/.claude/skills/video-editor/tools/new_film.py <dir>` copies `flow-kit.tsx` and the one-take `Film.tsx`.
- Everything is a pure function of the frame: the camera on `spline`s, the carrier as a `keyObj` rect, text measured with canvas after `delayRender` on the fonts.
- Copy patterns from `examples/flow-example.tsx`.
- Frame-0 QA: a dot growing in silence can read as "still" in `qa.py`. That is allowed (w03 holds a dot for 1.3 s), but keep it ≤1.7 s.

**Scene films (opt-in):** use `taste-kit.tsx`:
- Copy `kit/taste-kit.tsx` into `src/`.
- Every component takes `f`, the **local** frame (`useCurrentFrame() - start`), so scenes compose cleanly.
- Durations assume 30 fps; multiply by `fps/30`.
- `T()` eases with `IO` by default. Pass `LIN` for linear ramps (volume, progress bars).
- Components:
  - **Timing:** `T` (guarded tween), `K`, `beatGrid`, `press`, easings.
  - **Type:** `TrackingReveal`, `BlurRise`, `WordBuild`, `SlotRoll`, `Counter`, `Odometer`, `Typewriter`, `KaraokeLine` (needs `useFontsReady`), `InlineSentence`, `SelectSweep`, `HighlightBox`.
  - **UI:** `SelectionBox`, `Cursor`, `Defocus`.
  - **Transitions:** `BlurSwap` (inline only), `PushBlurCut`, `PanelWipe`, `ThemeWave`, `BloomWipe`, `PixelWipe`, `SplitShuffle`, `ZoomWhip`, `FlyThrough` (into a hole; needs `toBg`), `MatchCuts` (a constant shape over beat-cut worlds), `lerpRect`, `Camera`.
  - **Texture:** `Grain`, `Flash`, `Smear`, `settleColor`.
- **Audio (Remotion ≥ 4.0.5xx):**
  - Use `<Html5Audio src={staticFile('music/x.mp3')} trimBefore={frames} volume={(f) => …} />`. `Audio` was renamed and `startFrom` became `trimBefore`, counted in **frames**.
  - Beat offset: `offsetFrames = round(firstBeatSeconds * fps) - trimBefore`, then `beatGrid(bpm, fps, offsetFrames)`.
  - Dip for silence: `volume={(f) => f > a && f < z ? 0.03 : 1}` (≤3%), or ramp it with `T(f, a, a + 6, 1, 0.03, LIN)`.
- **Stills and sheets** (no project script needed):
  - Stills: `npx remotion still src/index.ts <Comp> out/s.png --frame=N --scale=0.5`
  - Whole-film sheet: `ffmpeg -i out/x.mp4 -vf "fps=2,scale=384:-1,tile=6x5" -frames:v 1 out/sheet.png` (look at it).
  - Demo frames of every kit component are in `kit/demo-sheet.png`.
- The kit is a starting vocabulary, not a style. Tune timing to the track.
- Build the brand-specific hero moment yourself, from the brand's own shapes.

## 7. Learning from a new reference
Follow `references/study-method.md`:
1. Run scene detection.
2. Make contact sheets.
3. Read frames by hand.
4. Run `tools/audio.py`.
5. Fill the 14-section notes template.
6. Add the notes to `references/films/`.
7. Add any new move to `transitions.md` and to an archetype card.
