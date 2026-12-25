# Prompt builder: step 0 of every video job
The user is not a video editor. Their words are a *wish*, not a spec: "make a cool video", "make it pop", "like Apple".

Before routing, scaffolding or writing a line, turn the wish into a **pro brief**:
- the right terms (`glossary.md`);
- the right process (the loop in SKILL.md);
- every decision either made or marked as a question.

Show it to the user, then work from it. **A vague prompt that goes straight to build is how we made "cheap" films.**

## How to run it
1. **Keep the user's words verbatim** at the top, so nothing they said gets lost.
2. **Translate.** Map every plain phrase to its term with `glossary.md` §0 ("smooth, no cuts" → continuous take, carrier object, shared-element transitions).
3. **Fill the 12 slots below.**
   - Each one comes from the user's words, their files, `resources.md`, the journal, or a **house default**.
   - Mark each slot's source: `[user]` `[site]` `[resources]` `[journal]` `[default]` `[ASK]`.
4. **Upgrade, don't just copy.** Add what a senior editor would add that the user didn't know to ask for:
   - the hook;
   - the carrier chain;
   - the motion system;
   - what the music does before the payoff (`video-taste/references/sound.md` law 2: a short stop on a still frame, never silence while things move);
   - Gate 0;
   - the deliverables.
   Never add claims, features or numbers. Copy comes only from real sources.
5. **Ask only the blocking questions** (at most 3), each with a recommended answer. Anything else gets the default, stated in the brief.
6. **Show the brief** to the user as "Here's how I read your request". Start building only when:
   - the user approves; or
   - the job is light-path (`SKILL.md`); or
   - the user said to just go.
7. **Save it** as the top of `WORKSHEET.md`. Everything later (treatment, script, Gate 0) is checked against it.

## The 12 slots (the pro brief)
```
REQUEST (verbatim)  "<the user's words>"
1  GOAL & AUDIENCE  what the viewer should do/feel after; who they are; where it plays (site hero / X / LinkedIn / ad)
2  FORMAT           length (s) · aspect (16:9 / 9:16 / 1:1 / 4:5) · fps 30 · deliverables (master mp4, cutdowns, loop, captions)
3  ARCHETYPE        I Flow film (default: product/launch) | J Human film (brand/trust/people) | A–H opt-in (hype, editorial, teaser…)
4  IDEA             one sentence only this brand could make
5  CARRIER CHAIN    what becomes what, end to end (flow.md law 2): e.g. dot → caret → headline → full stop → button → window → dot → logo detail
6  STORY SPINE      hook (frame 0 moves) · claim/proof pairs · turn · payoff · end card; with seconds
7  COPY             verbatim lines from [site]/[resources] only; ≤4–7 words per card; the ONE accent word
8  LOOK             ground (pale / charcoal) · ink · one accent (brand hex) · type face + sizes (%H) · texture (grain %) · UI = real HTML macro
9  MOTION SYSTEM    direction 01–04 · ease · durations · stagger · overshoot % · camera speeds (push 12–20 f / snap 6–8 f) · decoration smooth|stepped
10 SOUND            music (BPM, track, mood) · foley list · VO yes/no (ElevenLabs credit plan) · stop or no stop before the payoff (sound.md law 2) · loudness −14/−12 LUFS
11 ASSETS           logo files · brand fonts · product screens to rebuild · stock VIDEO shot list (the user downloads it) · music licence status
12 GUARDRAILS       no invented claims · house taste bans · never overwrite (v01…) · don't publish/upload · journal rules that apply
QUESTIONS           ≤3 blocking ones, each with a recommended answer
PROCESS             skills routed (and not used) · Gate 0 frames to make · review gates · ETA in steps
```

## House defaults (use when the user gave nothing)
| Slot | Default |
|---|---|
| Format | 20–30 s, 16:9 master + 9:16 cutdown on request, 30 fps, H.264 Rec.709 via `master.py` |
| Archetype | I Flow film. J if the subject is people, trust or mission. A only if they say hype or "energetic reel". |
| Look | pale ground #f4f5f7 (or paper #f4f4f2), ink #0e1116, the brand accent; Inter Tight 400–600; headline alone 9.5–13% H; grain 3–4% |
| Motion | direction 01 (colour-on-arrival) or a gentle 03; ease-out `bezier(.16,1,.3,1)`; overshoot ≤5%; hero smooth, decoration optionally stepped at 10 fps |
| Sound | quiet open (foley only), music in on the first big move, out 0.4 s before the logo, 3 s quiet hold; −14 LUFS |
| Copy | the site's verbatim lines; the brand name lands last |
| VO | none, unless asked or the archetype is J. If yes: ElevenLabs credit plan first. |

## Upgrade checklist (what users never ask for but always want)
- [ ] A hook in the first 1.5 s that is a *contrast* (scale, speed, silence, a known phrase).
- [ ] One carrier object, so the film never "clips and merges".
- [ ] One motion system, the same feel everywhere.
- [ ] The product shown as real, live UI at macro scale. No screenshots, no device mockups.
- [ ] The payoff is set up as `sound.md` law 2 says: a short stop on a still frame, or music lowered under a moving one.
- [ ] Every readable card held ≥2 s; type ≥4% H.
- [ ] Gate 0: style frames next to the lookbook and the last rejected film, before the full build.
- [ ] Delivery: mastered, QA'd, versioned. Cutdowns named.

## Worked example
**User:** "make a cool video for my bakery website, make it look like apple, smooth and premium, 20 sec"

**Pro brief (excerpt):**
```
REQUEST     "make a cool video for my bakery website, make it look like apple, smooth and premium, 20 sec"
1 GOAL      [ASK→rec: visitors order ahead] website hero + Instagram; viewer = local customers
2 FORMAT    [user] 20 s · [default] 16:9 master + 9:16 cutdown · 30 fps
3 ARCHETYPE [user "smooth, premium, like apple" → continuous take] I Flow film
4 IDEA      [default, confirm] the loaf's scoring line is the carrier: it draws the logo, the menu, the map pin
5 CHAIN     dot → score line → logo stroke → menu card (shared element) → map pin → wordmark
6 SPINE     0–1.5 hook: one line draws in silence · 1.5–14 three claim/proof pairs (menu, order ahead, location) · 14–17 turn: hold · 17–20 wordmark + quiet
7 COPY      [site] verbatim only — [ASK] which 3 lines? (rec: their hero line + "Order ahead" + opening hours)
8 LOOK      [default] warm paper #f4f1ec, ink, ONE accent from their logo; editorial serif display + Inter; negative space; grain 4%
9 MOTION    [default] direction 03 gentle (overshoot 4%), push 16 f, snap 7 f; decoration smooth
10 SOUND    [default] acoustic/minimal 90–100 BPM; foley: crust crackle, paper bag, door bell; no VO
11 ASSETS   [ASK] logo SVG, brand colours; stock VIDEO shot list: dough scoring macro, oven door open (static camera), hands passing bag
12 GUARDS   no invented prices/hours; Apple look = restraint, NOT Apple's assets or fonts (SF Pro is licensed: use Inter)
QUESTIONS   1) the 3 lines? (rec above) 2) logo SVG? 3) footage or pure motion? (rec: pure motion + 2 macro clips)
PROCESS     video-taste (I) + make-video build + review Gates 0–3; not using cinetic (no need), Astra (no editor handover)
```

## AI-video prompt (only when a shot is generated by AI, not built in code)
Build each shot prompt in the Luma order, one prompt per numbered shot, with the same light and grade across shots:
`[shot type], [camera movement], [subject] [action], [environment], [lighting], [style/mood]. [aspect]. No [excluded thing].`

Rules for generated shots (these tools cost money, so ask before any generation):
- **Style context profile:** have a model describe 1–3 reference frames (lighting, colour, lens, angle, texture) as one paragraph. Paste it word for word into every prompt. Give each image reference one job only (identity, or style, or layout).
- **Describe visible behaviour, not emotions.** Keep subject and camera in separate clauses. Add "face stable throughout, no deformation" when people appear. Put each sound next to the action that makes it. Never use generated music.
- **Board first:** stills of every slot cut to the music, judged at phone size, before paying for motion.
- **Make 2 outputs per prompt and curate hard.**
- **Keep a prompt log:** `prompt · result file · what worked · what failed · diagnosis`, for both successes and failures.
- **Hide the AI:**
  - put generated shots between real or code-built shots;
  - add grain (overlay blend), film burn and a stepped frame rate (12–18 fps) on that shot only;
  - unify colour with one grade pass;
  - keep one wordmark running through the film.

Example: `Extreme macro close-up, slow dolly-in, a baker's blade scoring a sourdough loaf, flour dust in the air, single soft key light from above left, warm editorial documentary look, 16:9. No hands entering from the right, no text.`
