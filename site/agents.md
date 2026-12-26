# AVEI for agents

AVEI (Agentic Video Editor Interface) is a local video editor that a person and an agent use together. You write the film as Remotion code. The person watches it, changes small things by hand, and sends you notes. Inside the app it is called Film editor.

## Install it for a person

Needs Node.js 22 or newer, ffmpeg, and Chrome or Edge. Ask before you install anything.

- Claude Code: `git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/film-editor`
- Codex: `git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/film-editor`

Then read `SKILL.md` in that folder. It says how to make a film, look at it, and read the notes: https://github.com/Somraj-234/avei/blob/main/SKILL.md

## Commands

- `node film-editor.mjs check`: what is installed and what is missing
- `node film-editor.mjs open`: opens the editor at http://localhost:4600
- `node film-editor.mjs new "Spring launch" teaser`: makes a film from a preset and prints its folder
- `node film-editor.mjs guide localhost:3000 "how to add a task"`: makes a video guide of a website
- `node film-editor.mjs frame spring-launch 4.5`: saves a picture of one moment, so you can look at it
- `node film-editor.mjs export spring-launch`: makes the MP4

## Rules

- Change only the folder of the open film.
- A film is code that runs on the person's computer. Do not open films from people they do not trust.
- A video guide only looks at a site. Use `--save` only with a test account and when the person asks for it.
