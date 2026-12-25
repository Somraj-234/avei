# Review: question everything, then the 10x pass

Assume nothing works until you've seen it work. A passing checklist is not a good film.

## Gate 0: Looks like the references? (style frames, BEFORE the full build)
Every earlier rejected film passed Gates 1–3; none was ever put next to a reference.
1. Render 6 style frames: hook, first carrier link, macro UI, claim, proof, logo.
2. Stack 3 rows with ffmpeg (`tile=6x1`, then `vstack`):
   - our last rejected or earlier film for this client;
   - the new frames;
   - a row of 6 stills from the closest reference film (`flow.md`, "Lookbook").
3. Look at the stack and answer in writing:
   - Same type size class?
   - UI as big and as sharp?
   - One ground?
   - Any frame that passes as a slide?
   - Any of the 11 cheap tells in `video-taste/references/flow.md`?
4. **Flow audit:** list every join and its carrier. Under 80% carried means redesign the chain, not the transitions.
5. Show the stack to the user when the job is a client film. Their eye beats our checklist.

## Gate UI: craft, BLOCKING (before any full render, and again before delivery)
Added after a film with a send slot 96 px from the pill's end, a dark half-outline, an input box placed over the website, an input whose radius changed between states, a chat whose bubble / answer / input text shared no edge, a wall line through the floor labels, and decorative baselines under every claim. Every one of them was visible in the delivered sheet. **Craft is the moat: a film that breaks web-design basics is not a draft, it is a failure.** No 10x pass, no qa PASS, and no deadline overrides this gate.

**Build rules (enforced in code, not by eye):**
1. **One component per UI element, one token set.** Each input, pill, card, button and chip is ONE React component with fixed tokens (height, radius, border colour and width, padding, font size and weight, shadow). Every appearance uses it. A state change (search → AI, idle → typing → sent) never changes the radius, height, padding or font size unless the real product does. Morphs move position and width only.
2. **Insets are derived from the component, never from the world.** The control sits at an equal inset on all sides: `inset = (height − control)/2`, `controlX = right − inset − control`. Text padding is one token, the same in every state. Never place a slot at a world constant and grow the pill around it; place the pill, and the slot follows.
3. **Derive, never duplicate.** Any value used twice (a width, a left edge, a column) is one constant. When a constant changes, every element that uses it is re-cropped at 200%. A changed constant without fresh crops is not done.
4. **One column per group.** In a stack of related elements (bubble, answer, input; claim and caption; title and card), the left edges share one x and the right edges share one x. Put an `assert` in code that throws if they differ by more than 1 px.
5. **Nothing sits inside a frame it doesn't belong to.** An input box never overlaps the website window, and a caption never overlaps UI. Inputs live outside the site frame: below it, aligned to the frame's right edge (or another stated edge).
6. **Chrome has a clear zone.** Screen-fixed chrome (rails, logos, captions) keeps ≥ 48 px clear of every world element in every frame. Lines, walls and edges never cross text.
7. **No mechanic-only decoration.** A line, rail or mark that exists only to explain the mechanic ("so the bounce shows") is cut. If the effect needs a crutch, the effect is weak: fix the effect.
8. **Type basics:** one type scale (≤ 4 sizes per scene), optical alignment of large type, no widows in claims, and text never touches or crosses a line.

**Check before every render (written, with frame numbers):**
- Open the **full-resolution frame** of every distinct UI state (not the sheet thumbnail): typing, sent, each theme, each layer, each claim, the end card.
- For each one, crop at 200% every edge where two things meet, and every element derived from a constant changed since the last crop.
- Write the list: `state · frame · element · checked: inset / column / radius / clear zone / line-through-text → OK or the defect`.
- Then look at the contact sheet **as the user will** and name every frame you would not show a design director. Fix them before the user sees any of it.

## Gate 1: Objective (tools, before anyone looks)
```
python ~/.claude/skills/video-editor/tools/master.py out/raw.mp4 out/<name>-vNN.mp4 [--lufs -12]
python ~/.claude/skills/video-editor/tools/qa.py out/<name>-vNN.mp4 --lufs <same target>
python <cinetic-studio>/scripts/review.py out/<name>-vNN.mp4 --web --out out/review-vNN
python <cinetic-studio>/scripts/tempo.py out/<name>-vNN.mp4
```
(Optional, only with the cinetic plugin installed. `<cinetic-studio>` = `~/.claude/plugins/marketplaces/cinetic/skills/cinetic-studio`)

- Fix every FAIL.
- Each WARN is either fixed or justified in the worksheet.
- Every `tempo.py` "quiet" passage is either a planned hold with something to read or a cut.

## Gate 2: The questions (look at the sheet, then at full-size stills and consecutive frames)
Answer each one in writing, with a timecode. "Looks fine" isn't an answer.

| Question | How to check, concretely |
|---|---|
| **Does it look good?** | Pick the 3 strongest frames and the 3 weakest from the sheet. Could the weakest sit in a premium brand's film? Would any frame fit any SaaS ad? |
| **Does it hook?** | Frames 0–60 muted: what moves on frame 0, what's the contrast, what's the promise? Would a thumb stop scrolling? |
| **Will it convert?** | Run the `copy.md` checklist. Is the point of difference shown in use? Is the CTA explicit and held ≥ 2 s? |
| **Is the animation good?** | Look at consecutive frames on every join and entrance: `ffmpeg -ss <t-0.2> -i film.mp4 -frames:v 12 -vf scale=480:-1,tile=6x2 out/join-<t>.png` (or `frames.mjs strip` in a cinetic project only). Look for: no dead stops, no linear ramps, no one-frame pops, blur on fast moves, never both sharp, the same move ≤ 3 times. UI moments match transitions-polish tokens. |
| **Is the typography correct?** | Full-size still of every text beat: size floor (≥ 4% H read, 6–10% H taglines), one emphasis device, kerning and no overlaps, nothing clipped, reads at phone width (scale the still to 390 px wide and look). |
| **Is the scene work right?** | One idea per scene. Every join hides in something (video-taste transitions). Composition changes between consecutive beats. |
| **Is the audio right?** | From qa: loudness and peak, the payoff is set up as `sound.md` law 2 says (a "no payoff dip" warning is fine when things are moving). From the timeline: big moments on hits (from the table, not by feel). Run the SFX-only audit (`video-taste/references/sound.md`, "Sound design pass"): every onset within ±2 f of a cut or contact, each big event a 2–4 layer stack, no hard stops, repeats varied. `earshot critique` has no open critical or major line without a reason (`sound-engineer`, step D). Then ask the user to listen; you can't hear it. |
| **Would a stranger keep watching?** | Watch it "as someone who owes you nothing". Name the second where you'd swipe away. Write 3 alternative openings (first 2 s) and keep the strongest, even if it isn't the current one. |

## Gate 3: The 10x pass (required after the first full render; at most 2 rounds, then deliver with the leftovers listed)

Ask yourself, literally:

> **"My cracked video editor friend had a look at what we're doing here and told me there was like a 10x improvement in animations, scene, audio. Find it and fix those issues."**

Treat it as true: the 10x exists. The job is to find it.

1. **Get a view that isn't anchored on yours.** Start the `video-critic` agent (`crew.md`, checkpoint 5) and give it:
   - the mp4 path, the sheet, 6–10 full-size stills of the key beats
   - video-taste SKILL.md and this file
   - the brief facts
   Don't give it your reasoning or your opinion of the film. Ask for the **7 highest-impact problems with timecodes**, each one tagged animation / scene / audio / hook / type / conversion, under 300 words.
2. **Do your own pass at the same time.** For each of animation, scene and audio, write at least 2 concrete issues. "Could be smoother" doesn't count. "0:04.2 the card lands with no tail; ease it with OUT over 14 frames, not 6" does.
3. **Rank by viewer impact.**
   - Hook and clarity come before polish.
   - Then the weakest scene, then joins, then type, then audio, then micro-motion.
4. **Fix the top 3–5.**
   - Re-render only the affected stills or segments first; full render last.
   - Re-run Gate 1 and Gate 2 on the touched beats.
   - Save as a new version (vNN+1). **Never overwrite.**
5. **Log it.** Each finding that came from a missing rule goes into `journal.md` as a rule.

What a 10x usually turns out to be (check these first):
- **A concept problem**, not a polish problem: the film could be any brand's. Go back to the idea line. This is the most common and the most expensive.
- **A dead or slow first 2 seconds.**
- **Too many ideas or moves.** Cut a scene or a transition type. Simplicity wins.
- **Joins that cut where they should carry**, or carry where a hard cut on the beat would hit harder.
- **Music that never breathes:** the same level all the way through, nothing lowered or stopped before the big moment.
- **Type too small or too many words.** Text held too briefly.
- **Motion with no tail** (stops dead) and no idle life on holds.
- **The product UI looks fake.** Wrong timings, rough components, lorem ipsum.

## Client or user notes 
- Map every note to a shot and a time range before changing anything: `note · shot · in–out · change · touches (picture/sound/copy)`.
- Plan the whole round before editing. Fix with what exists (retime, recrop, reorder) before building new material.
- Replace inside the shot's boundaries, so everything around it keeps its timing.
- Re-run Gate 1 and the Gate 2 rows for the touched ranges only, then save as vNN+1.

## Delivery note (always)
Report:
- what passed (with the qa output)
- what you changed in the 10x pass
- what you **could not** check: listening, phone-size viewing by a human, colour on the target platform
