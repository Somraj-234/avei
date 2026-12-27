// The small working editor in the hero. The film is one SVG moved by CSS, 12 s long; site.js only pauses it, seeks it and changes it.
import React from 'react';
import { Icon, ICONS, Open, ThemeButton } from './parts';

export const LEN = 12;
export const SCENES = [['Promise', 0, 3], ['Request', 3, 6], ['Result', 6, 9.5], ['Name', 9.5, 12]] as const;
const EFFECTS = [0.35, 1.1, 1.7, 3.3, 3.7, 4.0, 4.3, 4.6, 5.7, 6.4, 8.4, 9.9, 10.8];
const LINE = 'M380 440 480 455 590 400 700 412 810 340 900 290';

export const Film: React.FC = () => <svg className="film" viewBox="0 0 1280 720" role="img" aria-label="A 12 second video: a title, a request to an agent, a chart that draws itself, and a name">
  <rect className="f-back" data-item="back" width="1280" height="720" />
  <text className="f-title" data-item="title" x="640" y="390" textAnchor="middle">Meet your next video</text>
  <g className="f-ask"><rect x="330" y="310" width="620" height="100" rx="50" fill="#fff" stroke="#000" strokeOpacity=".08" /><text className="f-typed" data-item="ask" x="376" y="373">Make our launch video</text></g>
  <g className="f-window"><rect x="300" y="146" width="680" height="396" rx="18" fill="#000" opacity=".05" /><rect x="300" y="140" width="680" height="396" rx="18" fill="#fff" stroke="#000" strokeOpacity=".08" />
    <rect x="340" y="180" width="190" height="20" rx="4" fill="#16181a" /><rect x="340" y="214" width="280" height="9" rx="4.5" fill="#e7e8e2" />
    <path d="M340 290H940M340 370H940M340 450H940" stroke="#eceeea" strokeWidth="2" /><path className="f-line" d={LINE} pathLength="1" /></g>
  <text className="f-caption" data-item="caption" x="640" y="625" textAnchor="middle">Then watch it work</text>
  <circle className="f-dot" data-item="dot" r="11" />
  <path className="f-arrow" d="M898 376v-31M884 358l14-14 14 14" />
  <g className="f-end"><text data-item="end" x="640" y="392" textAnchor="middle">Your product</text></g><circle className="f-stop" r="11" />
</svg>;

const at = (t: number) => ({ '--at': `${(t / LEN) * 100}%` }) as React.CSSProperties;
const PARTS = [['title', 'Title', 'Promise'], ['ask', 'Request', 'Request'], ['caption', 'Caption', 'Result'], ['end', 'Name', 'Name'], ['dot', 'Dot', 'All scenes'], ['back', 'Background', 'Whole video']];

export const Mini: React.FC = () => <section className="mini" aria-label="A small working copy of the editor" data-mini>
  <div className="mini-head"><span className="mini-name" aria-hidden="true">My first video<Icon d={ICONS.down} /></span><span className="mini-new" aria-hidden="true"><Icon d={ICONS.plus} />New video</span>
    <span className="mini-places" aria-hidden="true"><b>Video</b><span>Board</span><span>Library</span></span>
    <button type="button" className="icon-button" data-undo aria-label="Undo" disabled><Icon d={ICONS.undo} /></button><ThemeButton /><Open className="button is-strong is-small">Open the real one</Open></div>
  <div className="mini-film"><div className="stage"><Film /><div className="chosen" data-chosen hidden><i /><i /><i /><i /></div></div></div>
  <div className="mini-side">
    <div className="tabs" role="tablist" aria-label="Side panel"><button type="button" role="tab" id="tab-edit" aria-selected="true" aria-controls="panel-edit">Edit</button><button type="button" role="tab" id="tab-chat" aria-selected="false" aria-controls="panel-chat" tabIndex={-1}>Chat</button></div>
    <div id="panel-edit" role="tabpanel" aria-labelledby="tab-edit">
      <div data-none><p>Click anything in the video to change it.</p><h2>Or choose a part</h2>
        <ul className="part-list">{PARTS.map(([id, name, where]) => <li key={id}><button type="button" data-pick={id}><span>{name}</span><span>{where}</span><Icon d={ICONS.go} /></button></li>)}</ul></div>
      <form data-form hidden><div className="form-head"><h2 data-form-name>Title</h2><button type="button" className="icon-button" data-back aria-label="Back to all parts"><svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m6 6 8 8M14 6l-8 8" /></svg></button></div>
        <label data-for="text">Wording<input type="text" name="text" maxLength={24} autoComplete="off" spellCheck={false} /></label>
        <label data-for="size">Size<input type="range" name="size" min="60" max="130" defaultValue="100" /></label>
        <fieldset data-for="colour"><legend>Colour</legend>{[['Blue', '#0e5ae3'], ['Orange', '#f0531c'], ['Green', '#17804a'], ['Pink', '#d6336c'], ['Black', '#16181a']].map(([n, c]) => <label key={c} className="swatch"><input type="radio" name="colour" value={c} aria-label={n} /><i style={{ background: c }} /></label>)}</fieldset>
        <fieldset data-for="back"><legend>Colour</legend>{[['Paper', '#f3f5f0'], ['White', '#ffffff'], ['Sand', '#efe6d8'], ['Sky', '#dfeaf7'], ['Night', '#161614']].map(([n, c]) => <label key={c} className="swatch"><input type="radio" name="back" value={c} aria-label={n} /><i style={{ background: c }} /></label>)}</fieldset>
      </form></div>
    <div id="panel-chat" role="tabpanel" aria-labelledby="tab-chat" hidden>
      <div className="talk" role="log" aria-label="Chat" data-talk><p>Pick a request and watch the video change. This page knows these three. In the real editor you write anything, and your own agent answers.</p></div>
      <div className="asks">{[['dot', 'Make the dot orange'], ['night', 'Turn the video dark'], ['loud', 'Make the title louder']].map(([id, text]) => <button type="button" key={id} data-ask={id}>{text}<Icon d={ICONS.up} /></button>)}</div>
    </div>
  </div>
  <div className="mini-foot">
    <div className="controls"><button type="button" className="play" data-play aria-label="Pause"><svg className="icon is-solid" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path className="is-play" d={ICONS.play} /><path className="is-pause" d="M5.5 4.5h3v11h-3zM11.5 4.5h3v11h-3z" /></svg></button><span className="time"><b data-time>0:00.0</b> / 0:12.0</span><span className="scene-now" data-scene>Promise</span></div>
    <div className="lines">
      <div className="labels" aria-hidden="true"><span /><span>Scenes</span><span>Music</span><span>Effects</span><span>Notes</span></div>
      <div className="tracks" data-tracks>
        <div className="ruler" aria-hidden="true">{[0, 2, 4, 6, 8, 10].map((t) => <span key={t} style={at(t)}>0:{String(t).padStart(2, '0')}</span>)}</div>
        <input className="scrub" type="range" min="0" max={LEN} step="0.1" defaultValue="0" aria-label="Moment in the video" data-scrub />
        <div className="scenes">{SCENES.map(([name, from, to]) => <button type="button" key={name} style={{ flexGrow: to - from }} data-go={from}>{name}</button>)}</div>
        <div className="music" /><div className="effects">{EFFECTS.map((t) => <i key={t} style={at(t)} />)}</div><div className="notes" data-notes />
        <div className="head" aria-hidden="true"><i /></div>
      </div>
    </div>
  </div>
</section>;
