---
name: make-video
description: Make a polished motion-design video (product ad, hype reel, brand film, launch video) in code with Remotion, three.js and ffmpeg, without an editor. Covers brief → concept → script → validation → music grid → style frames → build → render → audio master → checks, plus every mistake already made once. Use when the user asks for a video ad, promo, brand film, explainer animation, reel or "make a video".
---

# Make video

Code-built motion design that should look like After Effects, not a slide deck. Working alone, read the whole skill first. Inside video-editor, read only the step you are on plus the mistakes table.

**Orchestrated by `video-editor`** (`~/.claude/skills/video-editor/SKILL.md`). When make-video is invoked directly, still read video-editor's `references/journal.md` first, start from `tools/new_film.py`, and finish with its review gates (qa → questions → 10x pass).

**Taste comes from the `video-taste` skill** (`~/.claude/skills/video-taste/SKILL.md`). Read its SKILL.md at step 2, plus the archetype card you pick and `references/transitions.md`. Copy its `kit/taste-kit.tsx` into the project's `src/` and build with it. This skill owns the *process*; video-taste owns the *look, cuts, type and sound shape*. Where they disagree on a number, video-taste wins (it is measured from reference films).

## Workflow (do these in order)

1. **Brief.** Get product facts from the real website. Never invent features, numbers, results or rankings, and keep a list of verbatim lines you can quote. Note the audience, the length, the format (16:9 or 9:16) and the vibe reference.
2. **Director's pass (video-taste) + concept.** Write the video-taste treatment block first: archetype (A–H), idea, spine, type system, colour, ≤3 transitions, sound shape, hook, ending. Even a one-line prompt gets the full block. The idea line: in one sentence, say what this video can show that no other product's video could. For a brand film, start from the brand's own identity: the logo's geometry, the name, the colour, the typeface. Don't start from a feature demo. Check that the concept doesn't repeat a trope from an earlier video for the same client. If it does, pick again.
3. **Script as a table**: beats · on screen · text · sound · transition. Text cards are 1–6 words, and the story must work muted.
4. **Validate the script** (inside video-editor the `video-critic` does this at checkpoint 1: skip this step there) with a fresh subagent before building. Give it the script, this skill, the video-taste SKILL.md and the facts, not your opinion, and ask for problems only (at most 250 words). Fix what it finds. In the past it caught: a weak hook, repeated scenes, the same information said three times, claims that overreached, holds that were too short, and an ending said twice.
5. **Music first, then the timeline.** Pick the track and measure it with `python <video-taste>/tools/audio.py <track> <outdir>` (numpy-only; librosa hangs on this machine): tempo, the exact beat period by fitting onsets, the drop, and any near-silence. Put every cut, press and word on the beat grid with `b(n) = round(n * beatFrames)`. Before the payoff, stop or lower the music as `video-taste/references/sound.md` law 2 says (a short stop on a still frame, never silence while things move). Then build the audio bed (song cut to its highlights, SFX cue list, scratch VO) and let the user listen before the visual build (`video-taste/references/sound.md`, "Sound design pass").
6. **Style frames + Gate 0.**
   - Render 6 stills of the hardest moments.
   - Stack them between our last rejected film and the matching `video-taste/references/lookbook` row (video-editor `review.md`, Gate 0).
   - Fix anything that reads as a slide before building on.
   - The default structure is ONE continuous take (video-taste `flow.md`), not scene by scene.
7. **Build scene by scene.** After each scene, render a contact sheet and read it. Check the joins between scenes. Judge the frames for *genericness* as well as for correctness: "would this frame fit any SaaS ad?" means redo it. Run the video-taste anti-generic checklist on every contact sheet.
8. **Render, then master through `python ~/.claude/skills/video-editor/tools/master.py out/raw.mp4 out/<name>-vNN.mp4 [--lufs -12]`.** It does loudnorm + `alimiter` 0.7, AAC 256k at 48 kHz, `-shortest`, and **tagged Rec.709** (Remotion's raw output is untagged full-range and can shift colours on the web). Then run `tools/qa.py` on the result. The target is −14 LUFS for web and −12 for hype, with true peak ≤ −1.5 dBTP (`qa.py` checks it).
9. **Final checks**: a contact sheet of the whole video (`fps=1/1.5,scale=384:-1,tile=6x6`), a hold check on every text card (≥ 2s), and loudness. Report what you could not check: you cannot hear audio, so ask the user to listen. Say if you didn't do the phone-size check.

## Craft rules (from studied pro references)

- Motion on frame 0. Show the brand by 2–6s, or as the payoff of a short hook.
- Put objects *inside* the sentence (UI between "You … it"), then morph them into the word.
- Use one accent colour, only on the payoff word. Everything else stays neutral.
- Product UI is always cropped to one element, with a cursor press that fills it with the accent.
- Show scale by repetition (fast swaps, grids), but only with honest numbers. A rolling digit that lands on 0 or 1 claims nothing.
- Hide transitions with morphs, match cuts and fly-throughs. Hard cuts only on a beat. A white flash marks a chapter change. Fast moves get horizontal blur (`feGaussianBlur stdDeviation="x 0"`).
- Set up the payoff as `video-taste/references/sound.md` law 2 says, then the hit.
- End with a two-part parallel tagline, then the logo on a light background with a quiet tail.
- Holds: anything the viewer must *read* stays at least 1 bar (about 2s), and that includes end cards. Hype cuts faster, but not on information. If a list moves fast, give it a later held screen where it can be read.
- Do the same move at most 3 times in a row. After that, change the mechanic or collapse the rest into one summary screen.
- Taste: calm, editorial, premium. Paper `#f4f4f2` / ink `#16181d` / one blue, or charcoal with one accent. No neon-on-navy, glowing orbs, purple glow, gradient text, starfields or HUDs.
- Easing (Emil): out `bezier(.23,1,.32,1)`, in-out `bezier(.77,0,.175,1)`. Never scale from 0, mask crossfades with blur, bounce only on the payoff.
- **Style vocabularies that worked:**
  - **Whop hype**: charcoal ground, huge white Geist type, B&W Unsplash flash cuts in the hook, objects inside sentences, a white-flash logo sting.
  - **QuiverAI**: pen tool, anchors with blue bezier handles, dashed outlines and baselines, words that wait as dashed outlines and fill on the beat, selection boxes with corner handles, mono spec labels ("fig. 01").
  - **Grok**: no cuts. Every state morphs, or the camera flies through a shape into the next scene.

## Mistakes already made: do not repeat them

| Mistake | Rule |
|---|---|
| **Three films in a row were turned down: "ours look so cheap"** (centred headline + small card on charcoal, lower thirds on darkened stock, a new layout every 2–3 s) | Build ONE continuous take: one world, one camera, one carrier object (video-taste `flow.md`, starter `Film.tsx`). Text alone on a pale ground; UI macro, real HTML and alive. Run Gate 0 against the lookbook before the full build. |
| HTML-looking slides ("presentation") | Use depth, camera moves, morphs and texture. Never cards fading on a flat background. |
| Dark neon "hacker sci-fi" look | Paper, or charcoal with one accent. |
| A radial ripple that looked like a black hole | For a reveal, use a directional sweep. Study the reference frame by frame first. |
| Too fast to read (a blue end card held 1.3s) | Hold every information beat for about 2s. Check the holds in the code, not by feel. |
| Camera dove through the layers when they should merge | Merge means the layers close up, a soft white flash plus blur covers the seam, then the result appears. |
| A 1s delay before anything moved | Frame 0 moves. |
| Example businesses and client sites felt off-topic | In a brand or product video, show the product, abstract wireframes or honest UI. No made-up client sites unless asked. |
| **Brand film rejected as a "cheap copy"**: it reused the first video's prompt bar → site appears | A brand film is built from the brand's identity (the logo, its geometry, its meaning), not from a product demo. Never reuse an earlier video's central trope. |
| A delegated subagent built the script too literally and generically | Build the hero film yourself, or review its style frames before it builds everything. Review its contact sheet for taste, not only against the checklist. |
| UI card text inside a headline was crushed ("New site" unreadable): it inherited the headline's `letterSpacing: -0.05em` (computed in px from 168px type) and its bold weight | Reset `letterSpacing: 'normal'`, `fontWeight: 400` and `lineHeight` on every wrapper that holds UI inside big type. In-sentence cards need titles ≥ 30px and labels ≥ 18px at 1080p. |
| Site screenshots looked blurry | Capture at `deviceScaleFactor: 2` (2× the on-screen size), never 0.5. |
| The "9 jobs" list padded with technical items (meta tags, canonical) | Lists for a general audience use plain jobs people recognise (Design, Hosting, Security, SEO…). Technical items only when the audience is technical. |
| An invented meaning for the logo ("1 = your business") | Ask what the brand marks mean before building a story on them. |
| Canvas-measured words overlapped ("Managedwebsitesthat") | Before measuring text, `delayRender` until `loadFont(...).waitUntilDone()` has resolved, then `document.fonts.load(...)` for every weight and style. `document.fonts.load` alone resolves before @remotion/google-fonts has registered its faces, so measurements use a fallback (a dot meant for the i sat 40 px beside it). Verify: painted ink width = measured width. |
| `transform: scale` zoom drifted off target | Set `transformOrigin: '0 0'` when you compose translate → scale → translate yourself. |
| `interpolate` crashed (input range not increasing) | Use a guarded `T(f,a,z,…)` (`z<=a ? (f>=z?to:from) : tw(…)`). |
| Fly-through showed the next scene as a small rectangle with visible edges | Give the transition wrapper the next scene's background colour, and align the next scene's matching shape (anchor point + scale) with the hole. |
| Caption sat over busy content | Put a paper or charcoal gradient behind captions, or move them to clear space. |
| Labels collided with page text or the mark | Anchor labels in open space and check with a still. |
| Text measured with canvas ignored letter-spacing | Subtract `letterSpacing × characters`. |
| The logo is white and vanished on paper | Take the logo's paths from its SVG and colour them in code. |
| A caption was still fading when the next scene cut in | Start the exit at least 16 frames before the cut. |
| Peaks above 0 dBFS after AAC | Use `alimiter` limit 0.7 after `loudnorm`, then re-measure. |
| A neighbour tile was visible at frame 0 of a zoom-out | Fade the neighbours in as the zoom starts. |
| A `sed` global replace broke unrelated code | Use exact, unique replacements (a Python `str.replace` on full lines), then type-check. |
| A large Python heredoc failed in bash | Write the script to a file with Write, then run it. |
| `python -I` hid librosa (user site-packages) | Run the analysis scripts without `-I` (they are our own files). |
| Overwrote a delivered cut | Name outputs `-v01`, `-v02` and so on, and never overwrite. Fix in place only before delivery. |

## Copy and claims
- Copy must be honest: no guaranteed results, no invented prices, uptime, scores or quotes. Use the product's own lines word for word.
- Show only the client's product. No other sites or clients, unless the user asks.
- If the product has themes that change the whole layout, show different layouts with the same content, not a colour swap.
- Ask before music, footage or logos with unclear rights are published.

## Footage and editor jobs
For real or AI footage, a Premiere sequence or rounds of client notes, the "Launch video editor" playbook by @beegnyc is a good guide: beegnyc-astra.vercel.app/playbook. It is not included here. Do not expose private files, upload, spend credits or publish without permission.

## Token-efficient use of subagents

- Run research (product facts, image sourcing, music search) in background subagents while you write.
- Script validation always goes to a fresh subagent, briefed with the script plus this skill, asking for problems only.
- Building in parallel is fine for a self-contained scene. Name the file, the composition id, the timeline table and this skill. Review its stills early, before it builds the rest.
