---
name: avei
description: Make, change and export short videos (product, launch, hype, explainer, brand) with AVEI, a local video editor the user can see and click in. Use when the user asks for a video, ad, teaser or motion design, wants to change or export a video made here, says they left notes on a video, or asks to open AVEI.
---

# AVEI - Agentic video editor interface

A video is a folder of code. You write the video; the user watches it in the editor, changes text, sound, background and scene order there, and pins notes to exact moments. Everything stays on their computer.

`EDITOR` below is the folder of this file.

## Start

1. `node EDITOR/avei.mjs check`. If something required is missing, tell the user what and run the shown command when they agree. Commands that ask for an administrator password are for the user.
2. `node EDITOR/avei.mjs open`. It opens a window and returns at once. The address is http://localhost:4600.

## Commands

| Command | What it does |
|---|---|
| `open [folder]` | opens the editor; `--browser` for a browser tab |
| `videos` | the videos with their folders; `*` is the open one |
| `presets` | what a new video can start from |
| `new "<title>" <preset>` | makes a video and prints its folder |
| `guide <link> ["what to show"]` | makes a video guide of a website, also one on localhost, and prints its folder. `--save` lets it save things on the site: only when the user says so |
| `frame <video> <seconds>` | saves a picture of one moment and prints its path. Look at it |
| `export <video>` | makes the video and prints its path; `--draft` is faster |
| `check` | what is installed and what is missing |

## Work

- New video: ask for the facts you do not have (what it is about, the exact words, how long). Make it from the nearest preset with `new`, then change its words and scenes. Never invent features, numbers or quotes.
- Notes: read `notes/notes.json` in the video's folder. Take the ones with `"status": "open"` and no `reply`, or with `"again": true` (changed after your answer). Look at `notes/<picture>`; the red box is what the user clicked. Make the change, then write a short plain answer in `reply` and remove `again`. Leave `status` to the user.
- After a change, look at the moment with `frame` before you say it is done.
- Never publish, upload or delete a video unless the user asks for exactly that.

## How a video is made

- `src/film.ts` describes it: title, size, `fps`, `length` in frames, `scenes` (`[start frame, name]`), `voice`, `cues` (sound effects), `song`, `background`, `check`. `src/index.tsx` stays as it is.
- The picture is React code in `src/`, drawn with Remotion. Every value comes from the frame number: no CSS transitions, timers, random numbers or clicks. Times are counted in beats: `b(n)` is beat n. Move a scene by changing its beat in one place, and check that the next one still fits.
- `src/kit.tsx` has the parts: `tw` (a value over time), `spring`, `hop`, `wide` (width of a text), `Words`, `Dot`, `Name`, `Box`, `cueList`, `keyCues`. Use them before you write new ones.
- A video made from the `empty` preset has one empty scene. Agree on the idea first, then set `LEN`, `SCENES`, `CUES` and the picture in `src/Empty.tsx`. `SILENT` means no music; `CALM` is ready in `public/music`.
- A video with a `.skill` file is led by a skill the user added. The file holds its id; its folder is under `templates` in `~/.film-editor/settings.json`. Read its SKILL.md and take the look, motion and timing from it, but build the video here.
- A video made by `guide` keeps its steps in `src/tour.json` (`say` and `more` are the captions, `box` is what is pressed or marked, the pictures are in `public/tour`). Change words, order or number of steps there; the times follow. New pictures of the site need a new `guide`.
- Wrap a text in `t('…')` when the video measures or types it, so the user can still edit it. `check()` gives a plain message when a text does not fit.
- Files for the video go in `public/` and are used with `staticFile('…')`. Sounds are in `public/sfx`, music in `public/music`.
- `edits.json` holds what the user changed in the editor (`texts`, `backgrounds`, `audio`, `scenes`). It wins over the code. Read it, never change it. A text is found there by its original wording, so if you change wording in the code, say so.
- `board.json` holds the user's ideas, prompts and references for the video. Read it before you plan.
- Frames in notes are frames of the video as the code makes it.

## Directing a whole video

For more than a small change, read `EDITOR/skills/video-editor/SKILL.md` first (or use the `video-editor` skill if it is installed). It is the director: it plans the video and uses `make-video`, `video-taste` and `sound-engineer`, which are next to it. If they are not installed, read `~/.claude/skills/…` in them as `EDITOR/skills/…`. Build the video here with `new`, so the user can edit it.

## What good looks like

- One idea carries the whole video. Something moves on the first frame. The brand shows early or is the payoff.
- One to six words on screen at a time, held for about two seconds when they must be read.
- One accent colour. Few sizes, two weights. No glow, gradient text or boxes inside boxes.
- Scenes hand over: something from this scene becomes the next one. Cuts and sounds land on the beat.
- Ease out for things that arrive, ease in and out for things that move. Never grow from nothing.
