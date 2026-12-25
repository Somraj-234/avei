# Video study brief (read fully before starting)

Goal: we are building a "video-taste" skill so that a coding agent with NO video editor (only Remotion/React, three.js, SVG, canvas, ffmpeg, Python) can make motion-design videos at this level from a one-line prompt. Your notes are the raw material. Every detail you capture must be something an engineer could rebuild in code. Vague adjectives ("smooth", "clean", "dynamic") are useless unless followed by numbers.

Work root: any scratch folder (keep outputs in `out/<id>/`). The audio tool lives in this skill at `tools/audio.py` (run it by full path, without `python -I`).
Per video, use folder out\<id>\ (id given in your task). Put all frame sheets and stills there. Write notes to notes\<id>.md.

## Tools
- ffmpeg/ffprobe on PATH. Python 3.11 with numpy (do NOT import librosa; it hangs). Run Python WITHOUT -I.
- Audio + cut sync (run first): `python tools/audio.py "<video>" out/<id>` → out/<id>/audio.txt (tempo, beat grid, loudness, hits, quiet spots, cut times and how close each cut sits to a beat/hit).
- Contact sheet: `ffmpeg -i V -vf "fps=1,scale=480:-1,tile=6xN" -frames:v 1 out/<id>/contact.jpg` (N rows = ceil(duration/6)).
- Hook strip, first 4 s: `fps=6,scale=400:-1,tile=6x4`.
- Frame-by-frame on any transition: `select='between(n,A,B)*not(mod(n-A,STEP))',scale=360:-1,tile=6x5` with `-vsync vfr`. Label mapping: tile k = frame A+k*STEP (write that mapping in the notes). Zoom with crop when needed (`crop=w:h:x:y,scale=iw*2:-1`).
- Palette: `fps=2,scale=160:-1,palettegen=max_colors=12:reserve_transparent=0` then dump rgb24 bytes to hex (python). Also sample exact pixel colours of backgrounds/type/accents from a clean still.
- Scene cuts: `select='gt(scene,0.3)',showinfo` (already in audio.txt).
- Read every sheet you make with the Read tool. Look hard. Make more sheets wherever motion happens fast (step 1–2 frames at 60fps for transitions).

## Studying a tutorial or a breakdown
For editing tutorials and making-of videos (not finished films), the goal is a decision, not a description.
- **Get the words first.** Pull subtitles with yt-dlp (`--write-auto-subs --sub-langs en-orig --skip-download`; on HTTP 429, retry slowly). If there are no subtitles, transcribe with faster-whisper in a venv (`pip install faster-whisper`; `WhisperModel('small.en', device='cpu', compute_type='int8')`, `vad_filter=True`). We can't hear, so the transcript plus `audio.py` is our ear.
- **For each choice the editor makes, answer:**
  1. What breaks if you remove it?
  2. Why does it work?
  3. When should you skip it?
  4. How would you spot the same problem in a different edit?
  5. Across each cut: what pulls you into the next shot (matching motion, sound leading, eye trace)?
- **Check the claim against the source.** Thread summaries of tutorials are often wrong: in one thread we checked, 5 of 22 one-liners weren't in the videos. Quote the timestamp for every rule you keep.
- **Score it 1–10 and keep only rules with numbers or a clear test.** Fluff (motivation, "just feel it") is dropped.
- Save the kept rules into the skill file that owns them: `sound.md`, `transitions.md`, `flow.md`, or `video-editor/references/copy.md`.

## Notes template (notes\<id>.md) — fill every section

Also fill the four flow sections:
- 15: the flow graph, with every join and its carrier;
- 16: the pace curve;
- 17: scale and ground;
- 18: "why it doesn't look cheap", with 10 instructions and 5 cheap behaviours.

The template is in `study-brief-flow.md`. Add any new cheap tell to `flow.md`.
1. **ID card**: file, resolution, fps, duration, audio yes/no, brand/product if visible, category (e.g. kinetic-type hype, product UI film, 3D brand film, UI micro-interaction), aspect.
2. **Vibe in 3 lines + 8–12 keywords** (the words an agent should hear to reproduce it).
3. **Structure timeline**: table with time (s), frames, beat #, what is on screen, text on screen (verbatim), transition into the next beat, sound event. Cover the whole video.
4. **Hook (0–3 s) frame by frame**: exactly what moves on frame 0, what grabs attention, when the brand/claim appears.
5. **Transitions library**: EVERY distinct transition: industry name, frame range, frame-by-frame mechanics (what moves from where to where, scale/rotation/opacity/blur/mask values, direction, duration in ms, easing guess as cubic-bezier or spring), how it hides the cut, and a 3–6 line Remotion recipe.
6. **Typography**: typeface guess (closest Google font), weights, size as % of frame height, tracking, leading, case, alignment/position grid, how words enter/exit (per word/char/line, stagger ms), emphasis method (colour, weight, italic, box), max words per card, hold durations (measure).
7. **Colour**: palette hex with role (bg, ink, accent, secondary), how colour changes across the video (dark→light flips etc.), gradients, textures/grain.
8. **Framing & camera**: shot types (UI crop, full screen, 3D), margins/safe area, composition (centred, thirds), depth (DOF blur values, parallax), camera moves (push, dolly, orbit, whip) with speeds.
9. **Motion language**: typical durations, easing families, overshoot or not, stagger patterns, motion blur, how stillness/holds are used, rhythm (cuts per second over time).
10. **Sound**: genre, tempo, loudness, energy curve, SFX types (whoosh, click, pop, riser, impact), silences/drops and what they set up, how cuts/text sync to beats (use audio.txt numbers; note "x of y cuts on beat").
11. **Copy & story**: all on-screen text verbatim in order, the narrative shape (problem→answer, demo, manifesto…), the CTA/ending.
12. **Signature moves**: 3–8 named, reusable tricks unique to this video, each with a short "how to build it in code".
13. **Rebuild plan**: how you'd recreate this whole video in Remotion (layers, components, assets needed, what is hard and the workaround, e.g. 3D via @remotion/three, footage via stock stills with Ken Burns, glass via backdrop-filter or shader).
14. **What to steal / what to avoid** for a premium SaaS brand that likes calm editorial paper style (#f4f4f2 paper, #16181d ink, one accent) and also Whop-style hype.

Be exhaustive but concrete. Measure, don't guess, where measuring is possible; mark guesses as (est.). When done, reply with ONLY: the notes path(s), and 5 bullets of the most important learnings across your videos.
