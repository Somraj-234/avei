# Archetypes: 8 recipe cards (opt-in)

> The default is **I. Flow film**, and **J. Human film** is for brand, trust or mission films. Both are specified in `flow.md`. A–H below are opt-in vocabularies: use them when the user asks for that style, or borrow one move *inside* a flow. Never use them as the film's scene structure.

Each card is built from one or more studied films (`films/<id>.md` holds the frame-by-frame study). Pick **one** archetype per film. Optionally borrow **one** move from a second archetype. Never mix three.

Fields in each card:
- **Use when**: the kind of job it fits.
- **Spine**: the structure.
- **Grid**: the timing.
- **Type**: the typography.
- **Colour**: the palette.
- **Moves**: kit components or recipes.
- **Sound**: the track and its shape.
- **Paper version**: how it fits the house taste (paper `#f4f4f2`, ink `#16181d`, one accent).

---

## A. Kinetic hype
From **v01 Whop**, **v08 Yuddle** and **v10 dusk bot (pops)**.

**Use when:** a launch, a feature drop, a "join now" ad, or the user says hype, fire, energy or Whop.

**Spine** (30–40 s):
1. Hook: a quote or claim told word by word, with 1-frame B&W flash cuts.
2. Dip: near-silence for about 0.8 s.
3. **Slam**: an accent flash plus the brand claim.
4. 3–5 product beats, each written "You [UI object] it".
5. A count-up.
6. A panel wipe that carries the CTA.
7. A calm paper end card.

**Grid:**
- 95–125 BPM. Words step every 6–9 frames at 25 fps.
- Big moments land exactly on hits; everything else follows the voice or text rhythm.
- 1-frame flashes in bursts of 4–8, never longer than 0.35 s.

**Type:**
- Heavy grotesk (Geist, Inter Display 700–800) at 18–24% of H, tracking −0.04 em.
- Emphasis is **colour only**: one accent word, the same size.
- Slam words in v08 run 27–70% of H and overflow the frame.

**Colour:** near-black `#0d0d0d`, white type, one hot accent (Whop `#f34107`). The last 15% flips to paper.

**Moves:**
- `WordBuild ghost={false}`, `Flash`, `InlineSentence` (UI inside the sentence), `Counter`, `PanelWipe`, `ZoomWhip`, `Smear`.
- `SlotRoll` for name or feature swaps.
- Greyscale footage + `Grain`.
- A shrinking archival inset (64 → 50 → 46% W, 4 frames each).

**Sound:**
- A trap or house bed, mastered to −9 to −12 LUFS.
- A dip to about −25 dB for 0.5–1 s before the slam.
- SFX: a whoosh on whips, a click on presses, a pop on coins.

**Paper version:**
- Charcoal `#151618` ground, ink-white type, the one accent.
- 1-frame flashes in white, not orange.
- End on paper.

---

## B. Premium morph film
From **v02 Grok**.

**Use when:** a calm, magical, Apple-keynote feel, or a single real task told end to end with no cuts.

**Spine:**
- One real user task, beginning → end (for example "invite the waitlist").
- Plan it as an **identity chain**: every object becomes the next object (icon → avatar → dot → arc → horizon → card → grid → app → button → number → logo).

**Grid:**
- About 129 BPM. Morph keyframes land on hits.
- Only 1–4 hard cuts in 45 s, and each one is on a beat.

**Type:**
- Regular weight (400) at about 5% of H, sentence case, centred.
- Emphasis comes from a gesture: `SelectSweep` (the caret blinks, then a selection fills over the word), or `SlotRoll` with one colour per name every 0.33 s.

**Colour:** light lavender or white rooms alternating with one deep "space" world (navy with a cyan horizon rim).

**Paper version:**
- Paper rooms, and a charcoal room in place of the navy.
- The horizon rim is drawn in the accent at low alpha.
- No starfield.

**Moves:**
- `lerpRect` shared-element morphs, `Camera` fly-through (go *through* a shape into the next scene), `Odometer`, `BlurSwap`, `SelectSweep`.
- Particles → number (Canvas2D points sampled from text).

**Sound:**
- Melodic deep house at −14 LUFS, even (LRA under 5).
- **−38 dB for 0.6 s right before the key click**, then full energy.

---

## C. Editorial essay
From **v03 QuiverAI**, **u6 agentiquette** and **v07 (blueprint)**.

**Use when:** design tools, dev tools, anything "crafted", or a brand that values precision. It is the house taste of this skill.

**Spine:**
1. A quiet thesis in type, about 60% of the runtime, with almost no music.
2. **0.5 s of total silence.**
3. A beat drop.
4. One verb per impact (Create / Extend / Manage), each with one UI proof.
5. A lockup.

**Grid:**
- Quiet half: sparse ticks every 1–1.25 s. A **10 Hz flipbook** cell (`items[floor(f/3)]`) is the rhythm.
- After the drop: one card per impact cycle (about 2.5 s).

**Type:**
- Serif or grotesk at weight 400. Display lines run 12–21% of H.
- Words wait as **dashed outlines on a dashed baseline**, then fill solid (`KaraokeLine`).
- Mono spec labels ("fig. 01", R15) at 1–1.4% of H.

**Colour:** paper `#fbf9fa` / ink `#252525`, plus the design-tool blue `#4f7ce7` for selections only.

**Moves:**
- `KaraokeLine`, `SelectionBox` (as emphasis *and* as a transition: it grows to fill the frame and becomes the next background), `Cursor` + `press`, `Typewriter`.
- Photo → icon conveyor. Zoom-out to texture (one item → a grid of thousands → dots).
- **Blueprint → real**: the UI is drawn in hairlines in tilted 3D, then fills solid (v07).

**Sound:**
- Minimal electronic at −16 to −19 LUFS, wide LRA.
- Glassy ticks. Silence before the drop.

---

## D. Brand manifesto montage
From **v04 Anthropic** and **v08 Yuddle (inner film)**.

**Use when:** a brand film, a "why we exist" piece, or a mission or anniversary film. Use footage or generated stills.

**Spine:**
1. Paper bookend: the wordmark builds (glyphs pass through pictograms, 1 letter every 3–4 frames).
2. One rhetorical question told **one word per shot**.
3. A fast montage of real uses, with mono slug labels `\ project-name \` at 0.5 s each.
4. **2.5 s of silence** under the thesis line.
5. One hit as the logo rebuilds on paper.

**Grid:**
- Cuts follow the words, not the beat. Function words hold 6–9 frames; the "?" word holds 12–30.
- Music is the energy curve only.

**Type:**
- Serif (Newsreader 400) for captions at **3.5–4% of H**, white with a faint shadow.
- The emphasised final word scales to 7–18%.
- **Type reacts to its footage**: it scatters, morphs from dots, smears, hides behind objects, or changes weight. Each key word gets its own effect.
- v08 variant: an orange italic subtitle (3.5% H, baseline at 92%) runs under the footage, and the keyword cuts to a full-screen slam card.

**Colour:** warm paper `#e1ddcf` bookends. Graded documentary footage with grain in between.

**Moves:**
- One-word-per-shot with an fx registry (`scatter | dots | smear | weight | grow | occlude`), `Grain`, greyscale footage, `SlotRoll` for the customer-logo flicker (3 frames each on a tick run).
- The logo stroke becomes a window: clip-path from the mark, then scale it to fill the frame.

**Sound:**
- A cinematic score at −20 to −23 LUFS (master the web version to −14).
- A dense tick run under the logo swaps. **Silence under the thesis.**

---

## E. Match-cut teaser
From **v05 Claude Fable**.

**Use when:** a model, version or product teaser with no claims, a "coming soon", or a title reveal.

**Spine:**
1. 8–12 shots from wildly different scales (cosmic ↔ microscopic), each with **one shared shape** in the same place: v05 uses a convex arc with its apex at frame centre.
2. A tiny human figure (under 2% of H) for scale.
3. The title lands; **the music drops out 0.5 s later**; it comes back on the logo.

**Grid:** about 118 BPM. Hits on every beat in the opening. Cuts speed up as the spectral centroid rises (the music "opens").

**Type:**
- One title card, 2 words max, serif 600, cap ≈ 4.3% of H. A bare name can be that small because it sits alone in calm space, like a sun.
- A **tagline or CTA** at the end follows the general size floor (6–10% H, held ≥ 2 s), even in this archetype.
- Placed just above the arc apex, so it reads like a sun.
- Hard-on, hard-swap, soft-off (a 9-frame fade).

**Colour:** natural (ocean blue, sunset peach). The title in warm white `#fffbf6`.

**In code** (no footage):
- Draw the shared shape as the constant and change the world around it: paper → charcoal → a dot field → the UI horizon → the product edge.
- Or generate stills with the prompt "convex horizon centred, apex at frame centre".

**Moves:** `MatchCuts` (a constant shape + beat-cut worlds), `FlyThrough` (into the shape), `Camera` drift (1–2%/s), `Grain`.

**Sound:** −14 LUFS. **Silence right after the title.**

---

## F. Logo-on-the-grid montage
From **v09 D_Edits** and **v06 (video wall)**.

**Use when:** an integrations wall, a customers wall, "works with everything", or a showreel.

**Spine:**
- One centred mark per beat, with footage or scenes swapped under it.
- The run plays twice (a loop feel), then a small dark end card.
- v06 variant: an N×N wall of your own scenes with staggered playheads, filling in with a 1–3 frame stagger, then collapsing to one cell.

**Grid:**
- 100–145 BPM, **one swap per beat**.
- **J-cut**: the logo changes exactly on the beat; the picture follows 3–6 frames later through blur.
- A zoom-blur whip every 4th swap. A bright "light shot" every 4–6 beats.

**Type:** the logos *are* the type, at about 18% of W, centred. A tiny tracked-out signature on the end card.

**Colour:**
- `grayscale(1) contrast(1.25) brightness(.9)` + 8% grain unifies footage from 30 sources.
- Radial darkening behind the logo.
- Paper version: greyscale photos on `#f4f4f2`, ink logos, the accent only on the final card.

**Moves:** `ZoomWhip`, the box-window wipe (a stepped `clipPath: inset` over 3 frames, no easing), `Smear`, `Grain`. A porthole circle mask as a rhythm break.

**Sound:**
- A dense, brickwalled bed for hype. Master to −14 for anything else.
- Cap the run at 8–12 logos, and use only marks you have rights to.

---

## G. Product UI film
From **v07 DialKit** and **v10 dusk bot**.

**Use when:** a SaaS feature film, a dev tool, or a changelog video. "Show the product" with no voice-over.

**Spine:**
- **One idea per scene, 4–8 micro-events inside it.** Each scene has one short line (lowercase is fine) plus one real UI crop.
- Or (v07): one control per shot on its own stage, with the value bound to a big visual payoff.
- End with a living bento grid (tiles cascade in and keep looping their own demo), or an avatar → logo shared-element morph.

**Grid:**
- About 99–123 BPM. Scene changes land on percussive hits. In-scene value changes follow the cursor, not the beat.
- Something pops every ~100 ms, but the music stays calm.

**Type:**
- A tight grotesk headline at 6–9% of H, at a 6% left margin, over 2 lines.
- `HighlightBox` on one keyword, snapped on (no tween) 8 frames after the line settles.
- Jumbled-baseline pops: each word lands 10–20 px off its baseline and **snaps** home 6 frames later. This is stepped, not tweened.
- UI labels are the copy (v07).

**Colour:**
- v10: colour flips per scene. Paper version: paper, with one flip to ink at most.
- v07: a dark technical stage with pink spec callouts. Paper version: accent callouts on paper.

**Moves:**
- `PixelWipe` (re-skin the cells with a brand glyph), `SplitShuffle`, `Cursor` + `press`, `SelectionBox`, camera push-in on the UI (1.0 → 1.6 around the button, 20 frames, inOut cubic), `HighlightBox`, `lerpRect` avatar → logo.
- Card-deck flip: faces swap every 30 frames, with 8-frame interstitials and ±2° jitter.
- Overshoot-then-settle values (318 → 300) via spring damping 10–12.

**Sound:**
- Lo-fi house at about −14 to −16 LUFS.
- v07: a low-pass filter **opens over the first 10 s and closes under the end card** (ffmpeg `lowpass` automation).

---

## H. UI micro-interaction showcase
From **u1/u4/u5 Blissful theme waves**, **u2 dossier**, **u3 emotion cursor** and the iridescent bloom spec.

**Use when:** a single interaction is the hero (a theme switch, hover, toggle or state change), or a 5–15 s social loop.

**Spine:**
1. A tilted macro close-up.
2. Pull back with a rack focus.
3. The interaction runs at real speed.
4. It plays again in slow-mo (×2–4).
5. Push back into the same macro, so the loop is seamless.

**Grid:**
- Interactions run at real UI speed (200–450 ms). The ad around them breathes for 1.5–2 s.

**Moves:**
- `ThemeWave`: from the clicked control, 433 ms, `out(poly(1.6))`, a grain-dithered edge, a warm halo `#fde4c6`. Reverse = the literal time-reverse with ease-in.
- **Colour first, layout 350 ms later** (FLIP re-layout + a per-line font swap staggered 1 frame).
- `BloomWipe` (spectral ring from below, old content blurs out, new content focus-pulls in).
- `Defocus` (depth-of-field hover: unrelated items blur 6 px and dim to 35%) + corner brackets.
- `BlurSwap` for every state change: **never old and new sharp at once**.
- A telemetry reticle on the cursor (L-brackets + spring-lagged squares + a mono label).
- The blur-up stagger page transition: 6 px blur, 12 px rise, 4-frame stagger.

**Type:**
- The UI's own type.
- In a video, titles are at least 5% of H. Never show 1.4% H site text as copy.

**Sound:** a soft bed at −14 LUFS. A tick or glass SFX on each interaction (the only SFX).
