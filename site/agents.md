# AVEI for agents

AVEI (Agentic video editor interface) is a local video editor that a person and an agent use together. You write the video as Remotion code. The person watches it, changes small things by hand, and sends you notes.

## Install it for a person

Needs Node.js 22 or newer, ffmpeg, and Chrome or Edge. Ask before you install anything.

- Any agent: `npx skills add Somraj-234/avei -g`
- Claude Code: `git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/avei`
- Codex: `git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/avei`

Then read `SKILL.md` in that folder. It says how to make a video, look at it, and read the notes: https://github.com/Somraj-234/avei/blob/main/SKILL.md

## Commands

- `node avei.mjs check`: what is installed and what is missing
- `node avei.mjs open`: opens the editor at http://localhost:4600
- `node avei.mjs new "Spring launch" teaser`: makes a video from a preset and prints its folder
- `node avei.mjs guide localhost:3000 "how to add a task"`: makes a video guide of a website
- `node avei.mjs frame spring-launch 4.5`: saves a picture of one moment, so you can look at it
- `node avei.mjs export spring-launch`: makes the MP4

## Rules

- Change only the folder of the open video.
- A video is code that runs on the person's computer. Do not open videos from people they do not trust.
- A video guide only looks at a site. Use `--save` only with a test account and when the person asks for it.
