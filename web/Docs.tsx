import React from 'react';
import presets from '../presets/presets.json';
import { Command, CUE_SHEET, Open, REPO } from './parts';

const Rows: React.FC<{ head: string[]; rows: React.ReactNode[][] }> = ({ head, rows }) => <div className="table" tabIndex={0} role="region" aria-label={head.join(', ')}><table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, n) => (n ? <td key={n}>{c}</td> : <th key={n} scope="row">{c}</th>))}</tr>)}</tbody></table></div>;
const code = (t: string) => <code>{t}</code>;

export const DOCS: { id: string; title: string; body: React.ReactNode }[] = [
  { id: 'start', title: 'Quick start', body: <>
    <p>You need <a href="https://nodejs.org">Node.js</a> 22 or newer. Then run:</p>
    <Command>{'git clone https://github.com/Somraj-234/avei.git\ncd avei\nnode avei.mjs open'}</Command>
    <p>A window opens at <code>localhost:4600</code>. The first time, it shows what is still missing and can install the editor’s packages for you.</p>
    <p>Already running? <Open className="">Open it from here.</Open></p></> },
  { id: 'needs', title: 'What you need', body: <>
    <Rows head={['Part', 'Needed for', 'Required']} rows={[['Node.js 22 or newer', 'Running the editor', 'Yes'], [<a href="https://ffmpeg.org">ffmpeg</a>, 'The video file and the sound', 'Yes'], ['Google Chrome or Microsoft Edge', 'Drawing the video', 'Yes'], [<><a href="https://code.claude.com/docs">Claude Code</a> or <a href="https://developers.openai.com/codex">Codex</a></>, 'Making videos and answering notes', 'No, but it is the point'], [<a href="https://github.com/Leonxlnx/earshot">Earshot</a>, 'Sound effects from words, free, on your computer', 'No'], ['An ElevenLabs key', 'Voice-over and more sound effects, with your credits', 'No']]} />
    <h3>Windows</h3><Command>{'winget install OpenJS.NodeJS.LTS\nwinget install Gyan.FFmpeg\nwinget install Google.Chrome'}</Command>
    <h3>macOS</h3><Command>{'brew install node ffmpeg\nbrew install --cask google-chrome'}</Command>
    <h3>Ubuntu or Debian</h3><p>Install Node.js and Chrome from their websites, then:</p><Command>{'sudo apt install ffmpeg'}</Command>
    <p>Open a new terminal afterwards, so it finds the new programs. <code>node avei.mjs check</code> prints what is still missing.</p></> },
  { id: 'agent', title: 'Use it from your agent', body: <>
    <p>Add AVEI as a skill, start a new session, and ask for a video in plain words. This works for Claude Code, Codex and other agents:</p>
    <Command>{'npx skills add Somraj-234/avei -g'}</Command><p>Or put the folder there yourself:</p>
    <h3>Claude Code</h3><Command>{'git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/avei'}</Command>
    <h3>Codex</h3><Command>{'git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/avei'}</Command>
    <p>The <a href={`${REPO}/tree/main/skills`}>skills folder</a> also holds the video crew: skills for directing, taste and sound. The editor does not need them, but they make your agent a better director.</p></> },
  { id: 'first-film', title: 'Your first video', body: <ol><li>Choose <b>New video</b>. Preview a preset, give the video a name, and make it.</li><li>Press <kbd>Space</kbd> to play.</li><li>Click any text in the picture and change it on the right.</li><li>Click something else, open <b>Chat</b>, and write what you want. Send it, or choose <b>Add note</b> to collect several first.</li><li>Watch the change. <kbd>Ctrl + Z</kbd> undoes your own changes, and <b>Undo</b> under an answer undoes the agent’s.</li><li>Choose <b>Export</b>.</li></ol> },
  { id: 'presets', title: 'Presets and templates', body: <><p>Every new video is its own copy, so you can change anything in it.</p><p>To use a video skill someone shared, choose <b>New video</b>, then <b>Add a template</b>, and paste its GitHub link or the name of a skill you already have. Videos you start from it begin empty, and your agent follows that skill. Some skills run their own scripts: allow that in <b>Settings</b>, <b>Agent</b>, <b>What it may do</b>. Add only skills from people you trust.</p><Rows head={['Preset', 'Length', 'What it is']} rows={presets.map((p) => [p.title, p.id === 'guide' ? 'About 1 min' : `${p.seconds} s`, p.text])} /></> },
  { id: 'editing', title: 'Edit by hand', body: <><dl>
    <dt>Text</dt><dd>Click it to change the wording, colour, size, font, spacing, position and animation. A change shows everywhere the video uses that text.</dd>
    <dt>Background</dt><dd>Click an empty spot. Set a colour, a picture or a moving pattern, for the whole video or one scene.</dd>
    <dt>Scenes</dt><dd>Drag a scene on the timeline to move it. Its voice, effects and notes move with it. Click it to choose how it comes in, or to hide it.</dd>
    <dt>Sound</dt><dd>Click the music, a voice line or an effect. Change its volume, swap the file, or add your own.</dd>
    <dt>Board</dt><dd>Collect notes, prompts, references and pictures. Your agent can read the board too.</dd></dl></> },
  { id: 'notes', title: 'Notes and chat', body: <><p>Click something in the video, then write in Chat. The message keeps the moment, the item and a picture of it. Without a choice, you write about the whole video.</p><p>Choose <b>Add note</b> to collect several changes. They wait in the chat and on the timeline, and the next message sends them all.</p><p>The model that answers is under the message box. The list comes from your agent and shows what your account can use.</p></> },
  { id: 'guide', title: 'Video guide from a link', body: <><p>Choose <b>New video</b>, then <b>Video guide</b>, and paste a link. Your agent looks at the pages and plans a short tour, and Chrome does it on the real site. You get a normal video with one scene for each step.</p>
    <ul><li><b>Sites with a sign-in:</b> choose <b>Sign in first</b> and do it yourself in the window that opens. The editor never sees your password.</li><li><b>It only looks:</b> requests that would save or send something after a click are held back, and buttons such as Delete, Pay and Log out are never pressed.</li><li><b>Private data:</b> your agent gets pictures of the pages. Check the video before you share it.</li><li><b>Limits:</b> videos and animations on the site stand still. Pages that check for robots, and parts inside an iframe, cannot be used.</li></ul><p>The way it records, a real page with a drawn hand and a sound timed to each action, is inspired by <a href={CUE_SHEET}>cue-sheet</a> by moguzbulbul. The skill itself also comes with AVEI, inside the sound engineer skill.</p></> },
  { id: 'export', title: 'Export', body: <><p><b>Full quality</b> gives a 1920 × 1080 MP4. <b>Quick look</b> is smaller and faster. Every export is a new file in the video’s <code>out</code> folder, so older versions stay.</p><p>Seconds that look the same as last time are used again. <a href="/blog/how-we-made-exports-faster-than-remotion/">Read how that works.</a></p></> },
  { id: 'commands', title: 'Commands', body: <Rows head={['Command', 'What it does']} rows={[[code('node avei.mjs open [folder]'), 'Opens the editor. --browser uses a browser tab'], [code('node avei.mjs check'), 'Shows what is installed and what is missing'], [code('node avei.mjs presets'), 'Shows what a new video can start from'], [code('node avei.mjs new "Spring launch" teaser'), 'Makes a video and prints its folder'], [code('node avei.mjs guide localhost:3000 "how to add a task"'), 'Makes a video guide of a website'], [code('node avei.mjs videos'), 'Lists your videos'], [code('node avei.mjs frame spring-launch 4.5'), 'Saves a picture of one moment'], [code('node avei.mjs export spring-launch'), 'Makes the video. --draft is smaller and faster']]} /> },
  { id: 'files', title: 'Where things are kept', body: <><p>Videos are in <code>AVEI</code> in your home folder (<code>Film editor</code> if you started before version 0.3), or in the folder you give to <code>open</code>. Settings are in <code>.film-editor</code>. Every video is a normal folder with code, sounds and pictures: copy it to back it up.</p><p>A video is code that runs on your computer. Open only videos from people you trust.</p></> },
  { id: 'trouble', title: 'If something goes wrong', body: <dl>
    <dt>ffmpeg or Chrome is “missing” after installing</dt><dd>Close the terminal, open a new one, and run <code>check</code> again.</dd>
    <dt>Another program uses port 4600</dt><dd>Use another one: <code>PORT=4700 node avei.mjs open</code>. In PowerShell: <code>$env:PORT=4700; node avei.mjs open</code>. On this website, open <code>/editor/?port=4700</code>.</dd>
    <dt>This website does not find the editor</dt><dd>Start it first. If your browser asks to reach apps on this computer, allow it. Some browsers never allow it: open <a href="http://localhost:4600">localhost:4600</a> yourself.</dd>
    <dt>The video stopped after the agent changed it</dt><dd>Choose Undo under its answer in Chat.</dd></dl> },
];
export const Docs: React.FC = () => <div className="wrap docs">
  <nav aria-label="On this page"><ul>{DOCS.map((d) => <li key={d.id}><a href={`#${d.id}`}>{d.title}</a></li>)}</ul></nav>
  <article className="prose"><h1>Docs</h1><p className="lede">From an empty folder to a finished MP4. The full manual is also inside AVEI, under Settings. Short answers are in the <a href="/#questions">questions</a>.</p>{DOCS.map((d) => <section key={d.id} aria-labelledby={d.id}><h2 id={d.id}>{d.title}</h2>{d.body}</section>)}</article>
</div>;
