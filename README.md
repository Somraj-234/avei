# Film editor

Make short films with your own AI agent, on your own computer.

Your agent (Claude Code or Codex) writes the film as code. You watch it in the editor, click what you want to change, pin notes to exact moments, and send them back. When it is right, you export an MP4.

https://github.com/user-attachments/assets/cc9f7b2c-f454-4e44-916a-f408d67069ed

The guide shows every feature in the real editor (2:20, with sound).

- **Change it yourself:** text, colour, size, font, text animation, background, music, voice, sound effects, scene order and transitions.
- **Ask for the rest:** click something, write what you want, send it. The agent sees the moment, the item and a picture of it.
- **Export only what changed:** change one line of text and only the seconds that show it are drawn again. See [How fast it is](#how-fast-it-is).
- **Private:** the films and the editor stay on your computer. Your agent runs under your own account, and only what you ask it goes to its provider.

**Contents:** [Quick start](#quick-start) · [Ways to use it](#ways-to-use-it) · [Complete setup](#complete-setup) · [Your first film](#your-first-film) · [How fast it is](#how-fast-it-is) · [Safety](#safety) · [For developers](#for-developers) · [Licences](#licences)

## Quick start

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/Somraj-234/avei.git film-editor
cd film-editor
node film-editor.mjs open
```

A window opens. The first time, it shows what is still missing (the editor's packages, ffmpeg, Google Chrome) and can install the packages for you.

## Ways to use it

It is one editor with four ways in. All of them use the same films.

| Way | Best for | How |
|---|---|---|
| **Skill for your agent** | Asking for a film in plain words | Put this folder in your agent's skills folder, then say "make me a 20 second launch film" |
| **Command** | Terminal, scripts, other agents | `node film-editor.mjs help` |
| **Desktop app** | People who do not use a terminal | Build an installer with `node tools/build-app.mjs` |
| **Website** | Opening it from your own web page | The site in `site` shows the editor that runs on the visitor's own computer |

### The video crew skills

The [`skills`](skills) folder holds the full set of skills this project's films were directed with. Your agent does not need them for the editor, but they make it a better director.

| Skill | What it does |
|---|---|
| [`video-editor`](skills/video-editor/SKILL.md) | The one you call. Turns plain words into a brief, plans, picks the other skills, and checks the film |
| [`make-video`](skills/make-video/SKILL.md) | The steps from idea to finished file, and mistakes not to repeat |
| [`video-taste`](skills/video-taste/SKILL.md) | How it should look and move: 26 studied films, a kit of moves, two worked examples |
| [`sound-engineer`](skills/sound-engineer/SKILL.md) | Music, sound effects, voice and mix |
| [`agents`](skills/agents) | Four helpers it can start: researcher, critic, scene builder, sound engineer |

Copy them to where Claude Code looks for skills. This does not replace a skill you already have with the same name.

```sh
# macOS, Linux, Git Bash
mkdir -p ~/.claude/skills ~/.claude/agents
for s in video-editor make-video video-taste sound-engineer; do [ -e ~/.claude/skills/$s ] || cp -R skills/$s ~/.claude/skills/; done
cp -n skills/agents/*.md ~/.claude/agents/
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force "$HOME\.claude\skills", "$HOME\.claude\agents" | Out-Null
'video-editor', 'make-video', 'video-taste', 'sound-engineer' | Where-Object { -not (Test-Path "$HOME\.claude\skills\$_") } | ForEach-Object { Copy-Item -Recurse "skills\$_" "$HOME\.claude\skills\" }
Get-ChildItem skills\agents\*.md | Where-Object { -not (Test-Path "$HOME\.claude\agents\$($_.Name)") } | Copy-Item -Destination "$HOME\.claude\agents\"
```

Start a new session, then type `/video-editor` and say what you want. The skills use Python 3 and ffmpeg. They also name a few optional tools by other people; the links are in [`resources.md`](skills/video-editor/references/resources.md).

### What people can make with it

- **A video guide of any website:** give a link, also a `localhost` one, and get an editable film that shows how the site works.
- **A film from nothing:** start from a preset or an empty film, and describe what you want.
- **Many versions of one film:** change the product name or the price and export again. Only the seconds that changed are drawn.
- **Small fixes without an agent:** wording, colours, volume, timing and scene order need no AI at all.
- **Review by notes:** go through the film once, pin a note wherever something is wrong, and send them all together.
- **Films in a script:** `new`, `frame` and `export` work without opening the window.

### As a skill

```sh
# Claude Code
git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/film-editor

# Codex
git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/film-editor
```

Start a new session and ask for a film. [`SKILL.md`](SKILL.md) tells the agent how to make it, look at it and read your notes.

### As a command

| Command | What it does |
|---|---|
| `node film-editor.mjs open [folder]` | Opens the editor. `--browser` uses a browser tab. With a folder, films are kept there |
| `node film-editor.mjs check` | Shows what is installed and what is missing |
| `node film-editor.mjs presets` | Shows what a new film can start from |
| `node film-editor.mjs new "Spring launch" teaser` | Makes a film and prints its folder |
| `node film-editor.mjs guide localhost:3000 "how to add a task"` | Makes a video guide of a website. The words are optional. `--save` lets it save things on the site |
| `node film-editor.mjs films` | Lists your films |
| `node film-editor.mjs frame spring-launch 4.5` | Saves a picture of one moment |
| `node film-editor.mjs export spring-launch` | Makes the video. `--draft` is smaller and faster |

### As a desktop app

`node tools/build-app.mjs` makes the installer for the system it runs on: `.exe` on Windows (needs [NSIS](https://nsis.sourceforge.io)), `.dmg` on macOS, `.AppImage` on Linux (needs [appimagetool](https://github.com/AppImage/appimagetool)). The app brings its own Node. The workflow in `.github/workflows` builds all of them when you push a version tag, and puts them in a draft release.

The installers are not signed, so Windows and macOS show a warning. The macOS and Linux builds have not been tried yet.

### As a website

The website (landing page, docs and blog) is plain HTML in `site`, made from the React files in `web`. Its **Open the editor** button leads to `/editor/`, which looks for the editor on the visitor's own computer and shows it there. The site cannot read the films and stores only the choice of light or dark.

```sh
npm run site:dev                       # builds it and shows it at http://localhost:4610
npm run site                           # only builds it; commit what changed in site/
node tools/build-site.mjs --og         # also draws the sharing picture again
```

If you host it at another address, change `SITE` in `web/parts.tsx` and `"homepage"` in `package.json`. The editor lets only that site show it.

## Complete setup

### 1. What you need

| | Needed for | Required |
|---|---|---|
| [Node.js](https://nodejs.org) 22 or newer | Running the editor | Yes |
| [ffmpeg](https://ffmpeg.org/download.html) | The video file and the sound | Yes |
| [Google Chrome](https://www.google.com/chrome/) or Microsoft Edge | Drawing the film | Yes |
| [Claude Code](https://code.claude.com/docs) or [Codex](https://developers.openai.com/codex) | Making films and answering notes | No, but it is the point |
| [Earshot](https://github.com/Leonxlnx/earshot) | Making sound effects from words, free, on your computer | No |
| An ElevenLabs key in `ELEVENLABS_API_KEY` | Voice-over and more sound effects (uses your credits; the editor shows the cost first) | No |

It is made and tested on Windows 11. It is written for macOS and Linux too, but has not been tried there yet. Please [open an issue](../../issues) if something does not work.

### 2. Install them

**Windows** (PowerShell):

```powershell
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg
winget install Google.Chrome
```

**macOS** (with [Homebrew](https://brew.sh)):

```sh
brew install node ffmpeg
brew install --cask google-chrome
```

**Linux** (Ubuntu or Debian): install Node.js 22 or newer from [nodejs.org](https://nodejs.org), Chrome from [google.com/chrome](https://www.google.com/chrome/), and:

```sh
sudo apt install ffmpeg
```

Open a new terminal afterwards, so it finds the new programs.

### 3. Get the editor

```sh
git clone https://github.com/Somraj-234/avei.git film-editor
cd film-editor
npm install --omit=dev
```

### 4. Add your agent (optional)

```sh
npm install -g @anthropic-ai/claude-code   # then run: claude
# or
npm install -g @openai/codex               # then run: codex
```

Run it once and sign in. The editor finds it by itself. If you have both, choose one in Settings.

### 5. Check and open

```sh
node film-editor.mjs check
node film-editor.mjs open
```

`check` prints one line for each part, with the command for anything that is missing. On Windows you can also double-click `Open editor app.cmd`.

### Where things are kept

| What | Where |
|---|---|
| Your films | `Film editor` in your home folder, or the folder you give to `open`. If this folder has a `films` folder, that one is used |
| Finished videos | `out` inside the film's folder. An export never replaces an older one |
| Settings | `.film-editor` in your home folder |

Every film is a normal folder with code, sounds and pictures. Copy it to back it up.

### If something goes wrong

| Problem | What to do |
|---|---|
| `ffmpeg` or Chrome is "missing" after installing | Close the terminal, open a new one, run `check` again |
| "Film editor needs Node 22 or newer" | Install the current version from [nodejs.org](https://nodejs.org) |
| Another program uses port 4600 | Set another one: `PORT=4700 node film-editor.mjs open` (PowerShell: `$env:PORT=4700; node film-editor.mjs open`) |
| Exports are slow and the terminal says "Remotion draws this film" | The fast drawing did not work, so the film was made the normal way. The video is fine. Updating Chrome usually helps |
| The film stopped after the agent changed it | Choose Undo under its answer in Chat |

## Your first film

1. Open the editor and choose **New film**. Preview a preset, give the film a name, and make it.
2. Press **Space** to play.
3. Click any text in the picture and change it on the right.
4. Click something else, open **Chat**, and write what you want. Send it, or choose **Add note** to collect several first.
5. Watch the change. **Ctrl + Z** undoes your own changes, and **Undo** under an answer undoes the agent's.
6. Choose **Export**.

| Preset | Length | What it is |
|---|---|---|
| `guide` | about 1 min | A video guide of a website, made from a link. See [below](#a-video-guide-from-a-link) |
| `empty` | 10 s | Nothing in it yet |
| `product` | 28 s | Calm, one take: a promise, an input, then the product |
| `hype` | 17 s | Fast and loud, big words on the beat |
| `explainer` | 29 s | Three steps drawn by one line |
| `teaser` | 11 s | Short: a dot stays still while the world changes |
| `ask` | 27 s | Airy: one sentence unfolds into the screen that proves it |
| `answer` | 26 s | White and quiet: typed headlines, then a small screen |
| `identity` | 26 s | A dot becomes a shape, a letter, a palette and a wall of posters |

The full manual is inside the editor, under Settings.

## A video guide from a link

Choose **New film**, then **Video guide**, and paste a link: a public site, or your own on `localhost`. Your agent looks at the pages, plans a short tour, and Chrome does it for real. You get a normal film with one scene for each step: change the captions, sounds, order and background, ask your agent for more, and export.

- **What to show** is optional. Without it, your agent chooses.
- **Sites with a sign-in:** choose **Sign in first** and do it yourself in the Chrome window that opens. The guide takes the sign-in from that window. The editor never sees your password. Chrome keeps the sign-in in its own folder, `~/.film-editor/guide-browser`.
- **It only looks.** Requests that would save or send something after a click are held back, and buttons such as Delete, Pay and Log out are never pressed. Tick **It may save things on the site** to show a whole flow, with a test account.
- Your agent gets pictures of the pages it films, so do not use it on pages it may not see. Check the film for private data before you share it.
- Without an agent you get a simple tour along the page's headings.
- It films pictures of the real page, not a live recording, so videos and animations on the site stand still. Pages that check for robots, and parts inside an iframe, cannot be used.

The way it films, a real page with a drawn hand and a sound timed to each action, is inspired by [cue-sheet](https://github.com/moguzbulbul/cue-sheet) by moguzbulbul. The skill itself is included in [`sound-engineer`](skills/sound-engineer/tools/cue-sheet).

## Templates from the community

Many people share skills that teach Claude Code or Codex a style of video. You can use them here:

1. Choose **New film**, then **Add a template**.
2. Paste a GitHub link, or write the name of a skill your agent already has. If a repository holds more skills, you choose one.
3. Start a film from it. The film begins empty; say in **Chat** what to make. Your agent reads that skill for every change to this film.

Added skills are also in **Library**, **Skills**, below the default one. Paste the same link again to get the newest version.

- A skill is text for your agent, not a finished film. Its files stay in `~/.film-editor/skills`; your agent's own skills folder is not changed.
- Some skills run their own scripts, for example to take pictures of a website. For those, choose **Everything** in **Settings**, **Agent**, **What it may do**. Without it, your agent builds the same style without the scripts, or tells you what is missing.
- Add only skills from people you trust.

## How fast it is

Films here are [Remotion](https://www.remotion.dev) films, and the editor uses Remotion for the preview and the sound. Only the drawing of the exported picture is our own. These are times for the whole export, from the start of the program to the finished 1920 × 1080 MP4:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/export-times-dark.svg">
  <img src="docs/export-times-light.svg" alt="Bar chart of export times. 87-second film: Remotion 103.3 s, first export 66.6 s, one text changed 18.1 s, nothing changed 9.9 s. Explainer: 30.3, 19.7, 8.5 and 4.0 s." width="760">
</picture>

| Whole export | 87-second film | | Explainer preset, 29 s | |
|---|---:|---:|---:|---:|
| Remotion | 103.3 s | | 30.3 s | |
| Film editor: first export | 66.6 s | **1.6×** | 19.7 s | **1.5×** |
| Film editor: one text changed | 18.1 s | **5.7×** | 8.5 s | **3.6×** |
| Film editor: nothing changed | 9.9 s | **10.4×** | 4.0 s | **7.5×** |

The first export was faster in all 12 rounds we measured, by 1.3 to 2.3 times. In one earlier try, on a laptop that was slowing itself down, both took the same time (115 s).

### Why it is faster

- **No screenshots.** Remotion takes a screenshot of the page for every frame. We draw the page straight into a canvas and pack it with the video encoder that is already in Chrome.
- **Seconds are kept.** The film is stored in pieces of one second, each named by what it looks like. If a second looks the same as last time, its piece is used again. This also works when you move scenes around.
- **Still frames are drawn once.** When a frame is the same as the one before, it is not drawn again.
- **Work happens side by side.** Up to four browser tabs draw at the same time, while the sound is mixed.

### What to know about these numbers

- They come from one laptop (Intel Core i5-1340P, 16 GB, Windows 11, plugged in) and two films. Your numbers will be different.
- Each number is the middle value of the runs in which the computer was not busy with something else. Every export ran in a new process. Remotion ran with the editor's normal export settings.
- The pictures are not bit for bit the same. Compared with Remotion's video, they were 99.7 % (87-second film) and 99.95 % (Explainer) alike, measured with SSIM. Very light greys can be one step greener.
- The fast drawing uses a [Chrome feature that is still experimental](https://github.com/WICG/html-in-canvas). If it is missing or fails, the editor uses Remotion's own drawing by itself: slower, but it works.
- This is about exporting films in this editor. Remotion does far more: rendering on servers and in the cloud, many formats, and a stable public API.

Measure it on your own computer. Three rounds take about 10 minutes:

```sh
node tools/benchmark.mjs
```

## Safety

- The editor only answers to your own computer. Other websites cannot read or change anything.
- You choose what your agent may do, in **Settings**, **Agent**:
  - **Only the open film:** no web, no commands.
  - **The film and the web** (the normal choice): it can also search the web and read websites.
  - **Everything:** it can also run commands and open or change any file, without asking first. A skill from a stranger can then do the same. Choose it only if you trust the skills you added.
- In the first two, Claude Code runs in its restricted mode and Codex in its workspace sandbox. A video guide always uses the first one.
- **Undo** under an answer puts the film back as it was.
- A deleted film goes to the Recycle Bin or Trash.
- Nothing is published or uploaded by the editor. ElevenLabs is contacted only after you confirm the cost.

A film is code that runs on your computer. Open only films from people you trust.

## For developers

```sh
npm install
npm run dev       # http://localhost:4600, starts again when server code changes; refresh the page for the rest
npm test          # about 3 minutes; needs Chrome and ffmpeg
npm run build     # the installer for this system, in dist/. Windows needs NSIS: winget install NSIS.NSIS
```

To release for Windows, macOS and Linux at once, set the version in `package.json`, commit, and push a tag: `git tag v0.1.0`, `git push origin v0.1.0`. GitHub builds all of them into a draft release, which you publish.

Built with React, [Remotion](https://remotion.dev), esbuild and plain Node (`node:http`, no server framework, no Electron). Chrome and ffmpeg make the video.

| Folder | What is in it |
|---|---|
| `app` | The editor's page (React) |
| `server.mjs`, `server` | The local server, exports, the agent and the sounds |
| `server/draw.mjs`, `server/draw.tsx` | The fast drawing |
| `edit` | What a film uses so its texts, sounds and scenes can be changed |
| `presets` | The presets and the kit they share. `node presets/make-previews.mjs` makes their previews again |
| `skills` | The video crew skills |
| `web`, `site` | The website: its source, and the built pages |
| `tools` | Installers, the website build, the benchmark, and `make-sounds.mjs`, which makes all music and sound effects |
| `test` | The tests, with their own small film |

The sound test needs Earshot. No test spends ElevenLabs credits.

## Licences

- **This code, the presets, and their music and sounds:** MIT, see [LICENSE](LICENSE). The music and sounds are made by `tools/make-sounds.mjs`, with no recordings from anyone else.
- **Skills:** MIT too. `sound-engineer` includes parts of [cue-sheet](https://github.com/moguzbulbul/cue-sheet) and the guide of [earshot](https://github.com/Leonxlnx/earshot), both MIT, with their licences next to them. The notes on films by other studios are our own words; the films are theirs.
- **Remotion:** the editor is built with it, and it is **not** open source. It is free for individuals, non-profit organisations and companies with up to 3 employees. Larger companies need a licence. Read [Remotion's licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- **DialKit** (`vendor/dialkit`) and the **Open Runde** font (`app/fonts`, SIL Open Font License) keep their own licences, next to their files.

This project is not connected to Remotion, Anthropic, OpenAI, Google or ElevenLabs.
