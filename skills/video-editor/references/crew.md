# The crew: who does what, and when

You are the **director**: idea, words, board, hero shot, joins, final call. The others each own one task. Definitions: `~/.claude/agents/video-*.md`.

| Agent | Owns | Runs |
|---|---|---|
| `video-researcher` | facts, exact copy, brand files, each with a source | while you work on the idea; skip it when `resources.md` has the client |
| `video-critic` | finding what the user will reject | at every checkpoint below |
| `video-sound-engineer` | everything heard | from the board (cue list) to the final mix |
| `video-builder` | one scene that touches no other scene | only when two or more such scenes exist |

## Who to call for which job
More agents cost more tokens: each one starts from nothing and has to read before it works.
- **Small fix** (copy, timing, one scene): no crew. You fix it and run Gate UI on the touched frames.
- **UI demo or teaser:** critic + sound engineer.
- **Launch film:** all four.
- **One-take flow film:** no builders. One camera and one carrier run through everything, so split work makes broken joins.

## Timeline
| Step | You | At the same time |
|---|---|---|
| 1 Brief | idea and treatment | researcher |
| 2 Plan | idea, words, shot list | **critic 1: plan** |
| 3 Board | draw the board, fix, then show the user | sound engineer A: the sound lines and cue list; then **critic 2: board** (before the user sees it) |
| — | *user says yes to the board* | |
| 4 Style frames | hook, hardest join, payoff | sound engineer B; **critic 3: frames** as soon as they exist |
| — | *user hears the bed* | |
| 5 Build | scene N+1 | builders; **critic 4: scene N** |
| 6 First full render | qa, your own 10x list | sound engineer C + D; **critic 5: whole film** |
| 7 Fix, deliver | top findings, new version | |

**The critic's answer decides the next step.** STOP: nothing more is built; go back to the idea. FIX FIRST: fix blockers and majors before moving on. GO: carry on.
- Write every finding into `<job>/CRITIC.md` with `open`, `fixed (frame, how checked)` or `refused (why)`. The next critic reads it, so nothing is found twice and nothing gets lost.
- You may refuse a finding only with a reason: a standing order, a measurement or the user's words. "I like it" is not one.
- At most 2 rounds per checkpoint. Then show the user what is still open.
- Give the critic files, never your opinion of them.

## Starting agents
- Independent agents go in **one message**, so they run at the same time.
- If `video-critic` and the others aren't in the agent list (new files load with a new session), use `general-purpose` and start the task with: "Read `~/.claude/agents/video-critic.md` and be that agent."
- A brief is five lines: the job folder, the checkpoint or task, the files to open, what is already decided, the card id. Never paste file contents.
- One render at a time on this machine. Agents render stills; only you render the film.

## The status card (one card, all job long)
```
B=~/.claude/skills/video-editor/tools/board.py
python $B <job> init "Film name" "facts|Researcher|Facts and copy" "plan|Director|Idea and script" "crit|Critic|Checkpoints 1-5" "board|Director|Storyboard, one page" "sound|Sound engineer|Cues, bed, mix" "frames|Director|Style frames" "build|Director|Build" "qa|Director|Checks and delivery"
python $B <job> set board 60 "critic: shot 4 = shot 5"
```
- Sound engineer and builders update their own lines. You set the lines of the critic and the researcher when they start and when they answer (critic: 20% per checkpoint). The file is `<job>/BOARD.html`; opened in a browser it refreshes itself every 5 s. Give the user the path once, at the start.
- At each stop (a question, a board, a delivery) show that same card once: the file, else the printed list. Never one message per update.
- Percent means finished and checked. Nothing is `done` while a blocker against it is open.

## Saving tokens and time
- Read per step, not the library:
  | Step | Read |
  |---|---|
  | Brief | `standing-orders.md`; the 12 slots in `prompt-builder.md`; glossary §0 only for words you can't translate |
  | Plan | this file; the blueprint table; `video-taste/SKILL.md` §0–1; `copy.md` |
  | Board | nothing more |
  | Frames, build | `flow.md`; Gate 0 and Gate UI in `review.md`; the kit you import |
  | Sound | nothing: the engineer reads it |
  | Checks | Gates 1–3 in `review.md` |
  `routing.md` only when the job isn't in the blueprint table. `make-video`: its mistakes table, once.
- Stills at 0.4 scale while building; full size only for Gate UI.
- Never build what a blueprint, a kit or `public/sfx` already has.
- Something done by hand twice becomes a script; note it in the journal.
