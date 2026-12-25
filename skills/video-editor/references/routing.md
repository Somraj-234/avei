# Routing: which skill does what, when, together, and when not

Rule zero: **use the fewest skills that fully cover the job.** Every extra skill brings its own opinions, and opinions collide. Load a skill for one step, take what that step needs, and move on.

## The roster

`make-video`, `video-taste` and `sound-engineer` come with this skill. **cinetic, transitions-\*, the Astra playbook and the support skills are other people's work and are not included** (links in `resources.md`). They are optional: when one is not installed, skip its row and go on.

| Skill | Where it lives | Its job in a film | Use it when | Don't use it when |
|---|---|---|---|---|
| **make-video** | `~/.claude/skills/make-video` | **The process spine:** brief → concept → script → validate → music → style frames → build → master → checks. Also the mistakes table. | Every code-built video. | Reviewing an edit you won't rebuild. |
| **video-taste** | `~/.claude/skills/video-taste` | **The look:** archetype A–H, universal laws, transitions, type, sound shape, and `taste-kit.tsx`. | Every video, at the treatment step and in the review pass. | Never skip it. Its style rules give way only to the brand and the user's own words. |
| **cinetic** | plugin `cinetic` (`~/.claude/plugins/marketplaces/cinetic/skills/cinetic`) | A full Remotion kit and scaffold (`new-film.mjs`), and a library: product UI pieces, **real brand logos** (`<Brand>`), host screens, turns, 3D, and `<GLView>`. QA via `frames.mjs` (`sheet`, `joins`, `motion`, `check`). **Licensed SFX and music fetch** via `sfx.mjs`. | A standalone product film from scratch that needs real integration logos, faithful host screens, many UI components, or licensed sound. Or the user names cinetic. | Inside an existing project with its own kit: never import two kits into one film. Don't take its type defaults when the user's taste or brand says otherwise. Never copy its worked examples. |
| **cinetic-studio** | plugin `cinetic-studio` | A directing method (launch, update, visual article, walkthrough, review), plus **Python tools that need no project**: `review.py` (delivery gate: colour tags, A/V, loudness, sheets), `tempo.py` (weak and quiet seconds), `study.py` (reference motion), `rhythm.py` (timing landmarks), `listen.py` (equal-loudness auditions), `fx.py` (compositing). | QA on every delivered mp4 (`review.py --web`, `tempo.py`). Studying a reference (with video-taste's study method). Visual articles or explainers. Footage compositing. | As the style source when the user's taste is known. Its 60 fps default: use 30 unless UI smoothness is the hero (archetype H). |
| **Astra playbook** (not included, by @beegnyc) | beegnyc-astra.vercel.app/playbook | The editor workflow for **footage**: reference sheet, board cut to music, Seedance coverage prompts, footage log, Premiere sequence, notes rounds, sound and handover. | Real or AI footage, Premiere delivery, client note rounds. | Pure code-built motion graphics; that's make-video plus video-taste. |
| **sound-engineer** | `~/.claude/skills/sound-engineer` | Everything heard: cue list, bed, effects from **earshot** (local, free), mix, and a listening check. Holds cue-sheet for HTML demos. | Every film or demo with sound, as the `video-sound-engineer` agent. | Making music. A silent film. |
| **copy** | `video-editor/references/copy.md` | Copy: Ogilvy, Sackheim, Thompson, Vonnegut, Gossage. | Brief, script and the conversion check. | Never skip it for an ad. A non-ad (internal demo, art piece) can skip the "sell" checks. |
| **transitions-dev** | `~/.agents/skills/transitions-dev` | 36 production UI transitions with exact ms, px and easing values (dropdown, modal, toast, toggle, counter, tabs, tooltip, success check …). | **Product UI shown inside the film** has to behave like shipped software. Take its numbers and port them to frames: `frames = ms × fps / 1000`. | Scene-to-scene transitions (that's video-taste). Never paste its CSS transitions into Remotion: CSS transitions don't render deterministically, so drive every value from `useCurrentFrame()`. |
| **transitions-polish** | `~/.agents/skills/transitions-polish` | The motion-token scale (durations 40–500 ms, distances 4–30 px, easings) and open/close asymmetry rules. | During the review pass, on UI moments ("does this dropdown feel real?"). | Cinematic moves: camera, scene joins, slams. Those are bigger on purpose. |
| **transitions-ui-generation** | `~/.agents/skills/transitions-ui-generation` | The "an AI agent is generating this UI" effect: dotted wireframe → real UI, glyph tracing, scan, analyze. | AI or agent products, or a "built by AI" story beat. **text and image variants:** `timeline(el).seek(ms)` on every frame inside Remotion (deterministic). **ui, generation, transform, scan and analyze:** no seek, so record them in a browser at real time (Playwright video) and bring the recording in as footage with `<OffthreadVideo>`. | Non-AI products, anything under 120 px, anything repeated. It's a moment, not a texture: once per film. |

**Support skills (one question each, only when needed):**
- `animation-vocabulary`: name an effect the user described.
- `choreograph`: order and overlap of several elements inside one scene.
- `svg-animation`: logo draw-on, path morphs.
- `frontend-garden`: SVG filters such as grain, displacement and halftone.
- `emil-design-eng` and `apple-design`: how UI should feel.
- `web-design-taste`: designing product UI or the site shown in the film.
- `brand-kit`: a fictional product needs a brand.
- `dataviz`: a chart on screen.

**Not for films:** `improve-animations`, `review-animations`, `find-animation-opportunities` and `remove-animations`. They audit app codebases.

## Common jobs: the minimal combination
| Job | Combine | Notes |
|---|---|---|
| Product or launch ad, code-built | make-video + video-taste + `copy.md`; transitions-dev for UI timing; cinetic-studio `review.py`/`tempo.py` + `tools/qa.py` for QA | The default. Start from `tools/new_film.py`. |
| AI or agent product ad | the default + transitions-ui-generation (one beat) | The generation beat is the spectacle; don't add a second one. |
| Brand film or manifesto | make-video + video-taste (archetype D or E) + `copy.md` | Built from the brand's identity, not a demo (journal: "cheap copy"). |
| Footage or Seedance film, Premiere delivery | Astra + video-taste (look) + cinetic-studio (`fx.py`, `review.py`) | Code is for motion passes and titles only. |
| Integrations or customers wall | video-taste F + cinetic `<Brand>` logos (real, current marks) | Only logos you have rights or permission to show. |
| One UI feature as a short loop | blueprint `ui-demo` + sound-engineer (cue-sheet) + transitions-dev timings | A plain HTML page, no Remotion. |
| Feature update or changelog | make-video + video-taste G + transitions-dev | Carry one item through the change (cinetic-studio "update"). |
| Explainer or visual article | cinetic-studio (visual article) + video-taste C + make-video checks | Verify facts and credit sources. |
| Review someone's existing cut | `references/review.md` + cinetic-studio review flow | Timecodes, the issue, the fix. Change nothing unless asked. |
| Study a new reference video | video-taste `references/study-method.md` + cinetic-studio `study.py` | Add the findings to video-taste, and the resource to `resources.md`. |
| A quick social cut from an existing film | make-video checks only; recrop to 9:16, type ×1.4 | Don't re-route the whole stack. |

## Conflicts: who wins
Order of authority:
1. **The user's own words and feedback**, including `journal.md`.
2. **The brand's real assets and facts.**
3. **video-taste** (measured from the user's chosen references).
4. **make-video** process rules.
5. **cinetic / cinetic-studio defaults.**
6. Everything else.

| Conflict | Resolution |
|---|---|
| cinetic says sans only, no heavy display type, no serif. video-taste allows serif editorial and heavy hype type. | Follow video-taste and the brand. Apply cinetic's type rules only when no brand or taste is set and the user chose cinetic. |
| cinetic: never a screen flash. video-taste: a white flash as a chapter marker (Whop). | Flashes only in archetype A (hype), at most 3 per second. Never in the others. |
| cinetic: no whoosh on a turn, no chime or glass. make-video: whoosh on whips. | Whoosh only on real whips and dives in hype. Premium, editorial and product films use few, dry, quiet effects (cinetic). No SFX on the ending. |
| cinetic: no full stop on every statement. v08 and v05: a period as emphasis. | Periods only on slams or the payoff, never on every line. |
| Lengths: cinetic 30–45 s, cinetic-studio 16–32 s, make-video "the user says". | The user's number first. Otherwise the format: teaser 12–18 s, feature 16–25 s, launch 25–40 s, brand 40–75 s. |
| Loudness: make-video −12 to −14, cinetic-studio −15 to −14. | Web, premium and product: −14 (`master.py` default). Hype or social: −12. |
| fps: cinetic-studio 60, make-video 30. | 30 by default (half the render time). 60 only when UI smoothness is the hero. |
| Kits: taste-kit vs cinetic kit. | One kit per film. taste-kit goes into any project (single file). The cinetic kit is only for a cinetic-scaffolded film; you may copy taste-kit into it for archetype moves. |
| Silence before the payoff: older rules said always, 0.5–2.5 s. | **Replaced** (it felt out of place on a launch). See `sound.md` law 2: a short stop on a still frame, never silence while things move. The depth row below applies only when there is a stop. |
| Dip depth: make-video said volume to about 8%. | **Wrong.** 8% ≈ −22 dB under a busy bed, which isn't near-silence. Use ≤3% (−30 dB) for 0.5–2.5 s, then check `qa.py` reports the dip (≥ 18 dB under the mix). |
