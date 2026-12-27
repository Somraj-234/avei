import React from 'react';
import presets from '../presets/presets.json';
import { Mini } from './Mini';
import { Questions } from './questions';
import { Command, CUE_SHEET, Icon, ICONS, Open, Star } from './parts';

/** where each part of the video begins, in seconds */
export const CHAPTERS: [number, string][] = [[6, 'Install it as a skill'], [12, 'Start from a preset'], [20, 'Click a text to change it'], [32, 'Set the background'], [42, 'Move a scene'], [54, 'Music and sound effects'], [66, 'Pin notes to moments'], [80, 'Send them to the agent'], [94, 'Collect ideas on the board'], [128, 'Export the video']];
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** the whole export of an 87 second film, from the table in the README */
const TIMES = [['first', 'First export', '66.6', '1.6'], ['one', 'One text changed', '18.1', '5.7'], ['none', 'Nothing changed', '9.9', '10.4']];
const Export: React.FC = () => <article className="export" data-see>
  <div className="export-words"><h3>Change one line. Only its seconds are drawn again.</h3><p>The video is kept in pieces of one second. When you export, a second that looks the same as last time is used again.</p></div>
  <fieldset className="switch"><legend className="sr">What changed since the last export</legend>{TIMES.map(([id, name]) => <label key={id}><input type="radio" name="export" id={`export-${id}`} value={id} defaultChecked={id === 'one'} />{name}</label>)}</fieldset>
  <div className="export-result">{TIMES.map(([id, name, time, more]) => <p key={id} className={`took is-${id}`}><strong>{time}<small> s</small></strong><span>{name}, {more}× faster</span></p>)}<p className="took is-other"><strong>103.3<small> s</small></strong><span>Remotion, the same video</span></p></div>
  <svg className="cells" viewBox="0 0 870 40" preserveAspectRatio="none" aria-hidden="true">{Array.from({ length: 87 }, (_, i) => <rect key={i} className={i > 33 && i < 41 ? 'is-changed' : undefined} x={i * 10 + 0.75} y="0" width="8.5" height="40" rx="1.5" style={{ '--i': i } as React.CSSProperties} />)}</svg>
  <p className="fine"><span className="key" /> drawn again <span className="key is-kept" /> used again. The video is 87 seconds; which seconds change is an example. Measured on one laptop. <a href="/blog/how-we-made-exports-faster-than-remotion/">How we measured</a></p>
</article>;

const Notes: React.FC = () => <svg className="art art-notes" viewBox="23 14 514 256" aria-hidden="true">
  <rect className="paper" x="24" y="24" width="300" height="169" rx="8" /><path className="faint" d="M56 150h236M56 110h236M56 70h236" /><path className="blue" d="M56 142 104 148 150 118 200 126 246 88 292 62" />
  <g className="sel"><rect x="44" y="50" width="260" height="110" rx="4" /></g>
  <rect className="fill" x="24" y="226" width="512" height="22" rx="4" /><path className="stroke" d="M150 226v22M300 226v22M420 226v22" /><path className="thread" d="M304 50C352 50 350 86 372 86" /><path className="needle" d="M262 214v42" />
  <g className="pin"><circle cx="304" cy="50" r="13" /><text x="304" y="55">1</text></g>
  <g className="bubble"><rect className="card" x="372" y="58" width="164" height="76" rx="10" /><text className="small is-dim" x="386" y="82">0:07.4 Drawing</text><text className="small" x="386" y="102">Draw this slower, and</text><text className="small" x="386" y="120">stop on the dot.</text></g>
  <g className="answer"><text className="small" x="386" y="162">It takes 2 s now, and</text><text className="small" x="386" y="180">ends on the dot.</text></g>
</svg>;
const Link: React.FC = () => <svg className="art art-link" viewBox="23 14 514 256" aria-hidden="true">
  <rect className="card" x="24" y="28" width="330" height="44" rx="22" /><text className="mid" x="46" y="56">localhost:3000</text><circle className="dot" cx="330" cy="50" r="14" /><path className="white" d="M330 56V44m-5 5 5-5 5 5" />
  <path className="track" d="M330 64V106Q330 122 314 122H112Q96 122 96 138V152M280 122V152M314 122H448Q464 122 464 138V152" />
  {['Open it', 'Click Add task', 'Done'].map((t, i) => <g key={t} className="frame" style={{ '--i': i } as React.CSSProperties} transform={`translate(${24 + i * 184} 152)`}><rect className="paper" width="144" height="81" rx="6" />
    {i === 0 && <path className="bar" d="M14 18h40M14 34h90M14 48h72" />}{i === 1 && <><rect className="dot" x="42" y="30" width="60" height="22" rx="5" /><path className="cursor" d="m80 40 4 18 4-7 8-2z" /></>}{i === 2 && <path className="blue" d="m54 40 12 12 24-26" />}
    <text className="small" x="72" y="104" textAnchor="middle">{t}</text></g>)}
</svg>;
/** the real loudness of media/tap.mp3 in 26 steps, as a square root so the quiet end can be seen */
const WAVE = [99, 100, 81, 47, 48, 38, 30, 33, 25, 24, 17, 17, 15, 16, 14, 13, 15, 14, 8, 5, 4, 4, 4, 3, 3, 3];
const Sound: React.FC = () => <svg className="art art-sound" viewBox="23 14 514 256" aria-hidden="true">
  <text className="big" x="24" y="66">“a soft wooden tap”</text><path className="stroke" d="M24 180H536" />
  {WAVE.map((h, i) => <rect key={i} className="wave" x={30 + i * 19.6} y={180 - h / 1.6} width="9" height={h * 1.25} rx="4.5" style={{ '--i': i } as React.CSSProperties} />)}
</svg>;
const Home_: React.FC = () => <svg className="art art-home" viewBox="23 14 514 256" aria-hidden="true">
  <rect className="paper" x="24" y="24" width="370" height="232" rx="14" /><text className="small is-dim" x="44" y="50">Your computer</text>
  {[['Your videos', 44, 72], ['The editor', 44, 160], ['Your agent', 224, 116]].map(([t, x, y]) => <g key={t} transform={`translate(${x} ${y})`}><rect className="card" width="148" height="62" rx="9" /><text className="mid" x="74" y="37" textAnchor="middle">{t}</text></g>)}
  <path className="track" d="M118 134v26M192 103h20q12 0 12 12v24M192 191h20q12 0 12-12v-18" />
  <path className="out" d="M372 147H452" /><circle className="dot spark" r="5" /><text className="small is-dim" x="458" y="143">Only what</text><text className="small is-dim" x="458" y="161">you ask it</text>
</svg>;
const CELLS: [string, React.ReactNode, React.FC, React.ReactNode?][] = [
  ['Pin a note to the exact moment', 'Click the thing you mean and write. The agent gets the second, the item and a picture of it, so “this one” is enough.', Notes],
  ['Give it a link, get a video guide', <>Any website, also the one on localhost. Your agent plans a short tour, Chrome does it for real, and every step becomes a scene you can edit. <span className="credit">Inspired by <a href={CUE_SHEET}>cue-sheet</a>, a skill by moguzbulbul.</span></>, Link],
  ['Describe a sound', <>Type what you want to hear and place it on the timeline. <a href="https://github.com/Leonxlnx/earshot">Earshot</a> makes it on your computer, for free. It made this one.</>, Sound, <button type="button" className="button hear" data-hear="/media/tap.mp3"><Icon d={ICONS.play} solid />Hear it</button>],
  ['It stays on your computer', 'No account and no upload. The agent runs under your own account, and you choose what it may do. If you do not like its answer, choose Undo.', Home_],
];

export const Home: React.FC = () => <>
  <div className="wrap hero" id="top">
    <h1 data-see><span>Your agent makes the video.</span> <span className="quiet"><span className="picked">You click<i /><i /><i /><i /></span> what to change.</span></h1>
    <div className="hero-row"><p>AVEI, the agentic video editor interface, is a free, open-source video editor for <a href="https://code.claude.com/docs">Claude Code</a> and <a href="https://developers.openai.com/codex">Codex</a>. The agent writes the video as code. You fix the words and colours yourself, pin notes for the rest, and export an MP4.</p>
      <div className="row"><Open /><Star /></div></div>
    <Mini />
  </div>

  <section className="wrap features" id="features"><h2>Small fixes by hand. <span className="quiet">Everything else in plain words.</span></h2>
    <Export />
    <div className="cells-four">{CELLS.map(([title, text, Art, action]) => <article key={title} data-see><Art />{action}<h3>{title}</h3><p>{text}</p></article>)}</div>
  </section>

  <section className="wrap demo" id="demo"><h2>The real editor, start to finish. <span className="quiet">Two minutes, with sound.</span></h2>
    <div className="demo-row">
      <video controls preload="none" playsInline poster="/media/demo.webp" width="1600" height="900" aria-label="Guide to AVEI, 2 minutes 20 seconds" data-video><source src="/media/demo.mp4" type="video/mp4" /></video>
      <ol className="chapters">{CHAPTERS.map(([s, name]) => <li key={s}><button type="button" data-chapter={s}><time dateTime={`PT${s}S`}>{clock(s)}</time>{name}</button></li>)}</ol>
    </div>
    <h3 className="strip-title">Start from one of these, or from nothing</h3>
    <ul className="strip">{presets.filter((p) => p.id !== 'empty').map((p) => <li key={p.id}><button type="button" data-clip aria-label={`Play a piece of ${p.title}`}><video muted loop playsInline preload="none" poster={`/media/${p.id}.webp`} width="640" height="360" src={`/media/${p.id}.mp4`} tabIndex={-1} /></button><h4>{p.title.replace(/ \(.*/, '')}</h4><p>{p.text}</p></li>)}</ul>
  </section>

  <Questions />

  <section className="wrap start" id="start"><h2>Ask for your first video.</h2>
    <div className="composer">
      <fieldset className="switch"><legend className="sr">How you want to use it</legend>{[['app', 'On its own'], ['claude', 'Claude Code skill'], ['codex', 'Codex skill']].map(([id, name]) => <label key={id}><input type="radio" name="way" value={id} defaultChecked={id === 'app'} />{name}</label>)}</fieldset>
      <div className="way is-app"><Command>{'git clone https://github.com/Somraj-234/avei.git\ncd avei\nnode avei.mjs open'}</Command></div>
      <div className="way is-claude"><Command>{'git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/avei\nclaude "make me a 20 second launch video"'}</Command></div>
      <div className="way is-codex"><Command>{'git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/avei\ncodex "make me a 20 second launch video"'}</Command></div>
    </div>
    <div className="start-row"><p>{'You need '}<a href="https://nodejs.org">Node.js 22</a> or newer, <a href="https://ffmpeg.org">ffmpeg</a> and Chrome or Edge. The first start shows what is missing. Tested on Windows 11; macOS and Linux should work but have not been tested yet.</p><div className="row"><Open>Open the editor</Open><a className="button" href="/docs/">Read the docs</a></div></div>
  </section>
  <nav className="reel" aria-label="Parts of this page" data-reel><div className="wrap reel-in"><div className="reel-track">{[['top', 'Start'], ['features', 'Features'], ['demo', 'Demo'], ['questions', 'Questions'], ['start', 'Get it']].map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}<i className="reel-head" /></div></div></nav>
</>;
