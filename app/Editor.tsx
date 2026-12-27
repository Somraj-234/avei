import { Player, type PlayerRef } from '@remotion/player';
import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { AudioPanel, nice, type Sound, title } from './AudioPanel';
import { BackgroundPanel } from './BackgroundPanel';
import { Board, cardOf, place } from './Board';
import { Chat, type Pin } from './Chat';
import { Keys, type Place } from './Docs';
import { ExportMenu } from './ExportMenu';
import { FilmMenu } from './FilmMenu';
import { type Edits, film, loadFilm, needsStart, showEdits, startFilm } from './film';
import { Library } from './Library';
import { api, clock, type LibraryItem, type Note } from './notes';
import { type Box, everything, findText, type Item, pickAt } from './pick';
import { FullBar } from './FullBar';
import { moveScene, ScenePanel } from './ScenePanel';
import { Settings } from './Settings';
import { Splitter, useSizes } from './Splitter';
import { TextPanel } from './TextPanel';
import { setTheme, useTheme } from './theme';
import { firstShown } from './when';

const last = () => film.length - 1;
type P = React.RefObject<PlayerRef | null>;
type Draft = { frame: number; items: Item[]; at: number; walked?: boolean };   // items under the click, and which one is chosen; walked: chosen with the arrow keys
const itemOf = (d: Draft | null) => (d ? d.items[d.at] ?? null : null);

const useFrame = (player: P) => useSyncExternalStore(
  useCallback((cb) => { const p = player.current; p?.addEventListener('frameupdate', cb); return () => p?.removeEventListener('frameupdate', cb); }, [player]),
  () => player.current?.getCurrentFrame() ?? 0);

const Icon: React.FC<{ d: string; solid?: boolean }> = ({ d, solid }) => <svg className={`icon${solid ? ' is-solid' : ''}`} viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d={d} /></svg>;
const PLAY = 'M6 4l10 6-10 6z', PAUSE = 'M6 4h3v12H6zM11 4h3v12h-3z', SOUND = 'M3 8h3l4-3.5v11L6 12H3zM12.5 7.2a4 4 0 010 5.6M14.6 5a7 7 0 010 10', BACK = 'M14 5l-7 5 7 5zM5 5v10', NEXT = 'M6 5l7 5-7 5zM15 5v10', MUTE = 'M3 8h3l4-3.5v11L6 12H3zM13 8l4 4M17 8l-4 4',
  GEAR = 'M3 6h7M14 6h3M3 14h3M10 14h7M12 4a2 2 0 100 4 2 2 0 000-4zM8 12a2 2 0 100 4 2 2 0 000-4z', FULL = 'M8 3.5H3.5V8M12 3.5h4.5V8M8 16.5H3.5V12M12 16.5h4.5V12',
  SUN = 'M10 6.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM10 2v1.500M10 16.500V18M2 10h1.500M16.500 10H18M4.300 4.300l1.100 1.100M14.600 14.600l1.100 1.100M4.300 15.700l1.100-1.100M14.600 5.400l1.100-1.100', MOON = 'M16.500 11.800A6.800 6.800 0 118.200 3.500a5.300 5.300 0 008.300 8.300z',
  UNDO = 'M7 4L3.5 7.5 7 11M3.5 7.5H12a4.5 4.5 0 010 9H8', REDO = 'M13 4l3.5 3.5L13 11M16.5 7.5H8a4.5 4.5 0 000 9h4';
// effects can sit closer together than a button is wide: take the one nearest the pointer, and the next one when several share the spot
const nearestCue = (e: React.MouseEvent<HTMLButtonElement>) => {
  const all = [...e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('.cue')], far = all.map((b) => { const r = b.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - e.clientX); });
  const same = all.filter((_, i) => far[i] < Math.min(...far) + 1);
  return same[(same.findIndex((b) => b.ariaPressed === 'true') + 1) % same.length];
};
const sceneAt = (f: number) => film.scenes.findLastIndex(([from]) => from <= f);

// ---------------- player controls + timeline ----------------
const Transport: React.FC<{ player: P; onSeek: (f: number) => void }> = ({ player, onSeek }) => {
  const frame = useFrame(player), [playing, setPlaying] = useState(false), [muted, setMuted] = useState(false);
  useEffect(() => {
    const p = player.current!, on = () => setPlaying(true), off = () => setPlaying(false);
    p.addEventListener('play', on); p.addEventListener('pause', off); p.addEventListener('ended', off);
    return () => { p.removeEventListener('play', on); p.removeEventListener('pause', off); p.removeEventListener('ended', off); };
  }, [player]);
  const at = sceneAt(frame), start = film.scenes[at][0], line = film.voice.find((v) => frame >= v.from && frame < v.from + v.length);
  const back = () => onSeek(frame - start > film.fps / 2 || at === 0 ? start : film.scenes[at - 1][0]);   // first press: start of this scene
  return <div className="transport">
    <button type="button" className="icon-button" aria-label="Previous scene" title="Previous scene" onClick={back}><Icon d={BACK} solid /></button>
    <button type="button" className="play" aria-label={playing ? 'Pause' : 'Play'} title="Space" onClick={(e) => player.current!.toggle(e)}><Icon d={playing ? PAUSE : PLAY} solid /></button>
    <button type="button" className="icon-button" aria-label="Next scene" title="Next scene" disabled={at === film.scenes.length - 1} onClick={() => onSeek(film.scenes[at + 1][0])}><Icon d={NEXT} solid /></button>
    <button type="button" className="icon-button" aria-label={muted ? 'Turn sound on' : 'Turn sound off'} title={muted ? 'Turn sound on' : 'Turn sound off'} onClick={() => { const p = player.current!; muted ? p.unmute() : p.mute(); setMuted(!muted); }}><Icon d={muted ? MUTE : SOUND} /></button>
    <span className="time"><strong>{clock(frame, film.fps)}</strong> / {clock(last(), film.fps)}</span>
    <p className="now"><strong>{film.scenes[at][1]}</strong>{line && <span>{line.text}</span>}</p>
  </div>;
};

const pct = (f: number) => `${(f / film.length) * 100}%`;
const Playhead: React.FC<{ player: P }> = ({ player }) => <div className="playhead" style={{ left: pct(useFrame(player)) }} />;
/** click = go there and choose the scene; drag = move the scene to another place */
const Scenes: React.FC<{ player: P; edits: Edits; chosen: string | null; onChoose: (name: string) => void; onSeek: (f: number) => void; onMove: (name: string, before: string | null) => void }> = ({ player, edits, chosen, onChoose, onSeek, onMove }) => {
  const now = sceneAt(useFrame(player)), row = useRef<HTMLDivElement>(null), [drag, setDrag] = useState<{ name: string; x: number; dx: number } | null>(null), held = useRef(drag); held.current = drag;
  const frame = (x: number) => { const r = row.current!.getBoundingClientRect(); return Math.max(0, Math.min(last(), Math.round(((x - r.left) / r.width) * film.length))); };
  const moving = drag !== null && Math.abs(drag.dx) > 6;
  /** the scene the dragged one would come before; undefined = nothing would change */
  const target = (d: NonNullable<typeof drag>) => {
    const f = frame(d.x + d.dx), i = sceneAt(f), [from, name] = film.scenes[i], to = film.scenes[i + 1]?.[0] ?? film.length, before = f < (from + to) / 2 ? name : film.scenes[i + 1]?.[1] ?? null, me = film.scenes.findIndex(([, n]) => n === d.name);
    return before === d.name || before === (film.scenes[me + 1]?.[1] ?? null) ? undefined : before;
  };
  const to = moving ? target(drag) : undefined, mark = to === undefined ? null : to === null ? film.length : film.scenes.find(([, n]) => n === to)![0];
  return <div className="row" ref={row}><span className="row-name">Scenes</span>{film.scenes.map(([from, name], i) => <div key={name} className={`scene-box${i === now ? ' is-now' : ''}${moving && drag.name === name ? ' is-moving' : ''}`} title={name}
    style={{ left: pct(from), width: pct((film.scenes[i + 1]?.[0] ?? film.length) - from), ...(moving && drag.name === name && { translate: `${drag.dx}px 0` }) }}><button type="button" className="scene" aria-pressed={chosen === name} aria-label={`Scene ${name}`}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ name, x: e.clientX, dx: 0 }); }} onPointerMove={(e) => { const d = held.current; if (d) setDrag({ ...d, dx: e.clientX - d.x }); }} onPointerCancel={() => setDrag(null)}
      onPointerUp={(e) => { const d = held.current; setDrag(null); if (!d) return; const x = e.clientX, dx = x - d.x; if (Math.abs(dx) <= 6) { onSeek(frame(x)); onChoose(name); return; } const before = target({ ...d, dx }); if (before !== undefined) onMove(name, before); onChoose(name); }}
      onClick={(e) => { if (e.detail === 0) { onSeek(from); onChoose(name); } }}><span>{name}</span>{edits.scenes?.set?.[name]?.enter && i > 0 && <i className="join" aria-hidden="true" />}</button></div>)}
    {mark !== null && <div className="drop-mark" style={{ left: pct(mark) }} />}</div>;
};
const Timeline: React.FC<{ player: P; notes: Note[]; chosen: number | null; onSeek: (f: number) => void; onNote: (n: Note) => void; edits: Edits; sound: Sound | null; onSound: (s: Sound) => void; scene: string | null; onScene: (name: string) => void; onMove: (name: string, before: string | null) => void }> = ({ player, notes, chosen, onSeek, onNote, edits, sound, onSound, scene, onScene, onMove }) => {
  const area = useRef<HTMLDivElement>(null), [hover, setHover] = useState<number | null>(null);
  const frameAt = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    return Math.max(0, Math.min(last(), Math.round(((e.clientX - r.left) / r.width) * film.length)));
  };
  // each row is one Tab stop; the arrow keys go through its items, but only after Tab, so a click leaves them for the film's frames
  const byTab = useRef(false);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Tab') byTab.current = true; }, point = () => { byTab.current = false; }; window.addEventListener('keydown', key, true); window.addEventListener('pointerdown', point, true); return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', point, true); }; }, []);
  useEffect(() => { area.current!.querySelectorAll('.row').forEach((row) => { const all = [...row.querySelectorAll<HTMLElement>('button')], on = all.find((b) => b === document.activeElement) ?? all.find((b) => b.ariaPressed === 'true') ?? all[0]; all.forEach((b) => { b.tabIndex = b === on ? 0 : -1; }); }); });
  const walkRow = (e: React.KeyboardEvent) => {
    const all = [...((e.target as Element).closest('.row')?.querySelectorAll<HTMLElement>('button') ?? [])], i = all.indexOf(e.target as HTMLElement), to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: all.length - 1 }[e.key];
    if (!byTab.current || i < 0 || to === undefined || e.shiftKey || e.altKey) return;
    e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, to))].focus();
  };
  const seconds = Math.floor(film.length / film.fps), audio = edits.audio ?? {};
  return <section className="timeline" aria-label="Timeline">
    <div className="rows" ref={area} onKeyDown={walkRow} onFocus={(e) => { const row = e.target.closest('.row'), b = e.target.closest<HTMLElement>('button'); if (b) row?.querySelectorAll<HTMLElement>('button').forEach((x) => { x.tabIndex = x === b ? 0 : -1; }); }} onPointerDown={(e) => { if ((e.target as Element).closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); onSeek(frameAt(e)); }}
      onPointerMove={(e) => { const f = frameAt(e); setHover((e.target as Element).closest('button:not(.scene)') ? null : f); if (e.currentTarget.hasPointerCapture(e.pointerId)) onSeek(f); }} onPointerLeave={() => setHover(null)}>
      <div className="ruler" aria-hidden="true">{Array.from({ length: Math.floor(seconds / 5) + 1 }, (_, i) => <span key={i} style={{ left: pct(i * 5 * film.fps) }}>{clock(i * 5 * film.fps, film.fps).slice(0, -2)}</span>)}</div>
      <Scenes player={player} edits={edits} chosen={scene} onChoose={onScene} onSeek={onSeek} onMove={onMove} />
      <div className="row row-sound"><span className="row-name">Music</span><button type="button" className={`voice${audio.music?.off ? ' is-off' : ''}`} aria-label="Music" aria-pressed={sound?.kind === 'music'} style={{ left: 0, width: '100%' }} onClick={() => onSound({ kind: 'music' })} /></div>
      <div className="row row-sound"><span className="row-name">Voice</span>{film.voice.map((v) => { const e = audio.lines?.[v.id]; return <button key={v.id} type="button" className={`voice${audio.voice?.off || e?.off ? ' is-off' : ''}`} title={v.text} aria-label={`Voice at ${clock(v.from, film.fps)}: ${v.text}`}
        aria-pressed={sound?.kind === 'line' && sound.id === v.id} style={{ left: pct(v.from), width: pct(e?.seconds ? e.seconds * film.fps : v.length) }} onClick={() => { onSound({ kind: 'line', id: v.id }); onSeek(v.from); }} />; })}</div>
      <div className="row row-sound"><span className="row-name">Effects</span>{film.cues.filter((c) => !c.typing).map((c) => { const e = { ...audio.cues?.[c.name], ...audio.cues?.[c.id] }; return <button key={c.id} type="button" className={`cue${audio.effects?.off || e.off ? ' is-off' : ''}`} title={`${clock(Math.round(c.at), film.fps)}  ${c.name}`} aria-label={`Effect ${c.name} at ${clock(Math.round(c.at), film.fps)}`}
        aria-pressed={sound?.kind === 'cue' && sound.id === c.id} style={{ left: pct(Math.max(0, c.at + (e.shift ?? 0) * film.fps)) }} onClick={(ev) => { const near = ev.detail && nearestCue(ev); if (near && near !== ev.currentTarget) return near.click(); onSound({ kind: 'cue', id: c.id }); onSeek(Math.max(0, Math.round(c.at + (e.shift ?? 0) * film.fps))); }} />; })}</div>
      <div className="row row-pins"><span className="row-name">Notes</span>{notes.map((n) => <button key={n.id} type="button" className={`pin${n.status === 'done' ? ' is-done' : ''}`} aria-pressed={n.id === chosen} aria-label={`Note ${n.id} at ${clock(n.frame, film.fps)}: ${n.text}`}
        title={n.text} style={{ left: `calc(${pct(n.frame)} + ${26 * notes.filter((o) => o.frame === n.frame && o.id < n.id).length}px)` }} onClick={() => onNote(n)}>{n.id}</button>)}</div>
      {hover !== null && <div className="hover-line" style={{ left: pct(hover) }}><span className="hover-time">{clock(hover, film.fps)}</span></div>}
      <Playhead player={player} />
    </div>
  </section>;
};

// ---------------- the Edit panel ----------------
/** every panel starts the same way: what it is, its name, and a way back */
const Head: React.FC<{ what: string; name: string; onClose: () => void }> = ({ what, name, onClose }) => <div className="about"><time>{what}</time><span className="label" title={name}>{name}</span><button type="button" className="icon-button close" aria-label="Close" title="Close (Esc)" onClick={onClose}><Icon d="M5 5l10 10M15 5L5 15" /></button></div>;
/** nothing chosen: the parts that belong to the whole film, each with how it is now */
const Overview: React.FC<{ edits: Edits; scene: string; onBackground: () => void; onScene: () => void; onSound: (s: Sound) => void }> = ({ edits, scene, onBackground, onScene, onSound }) => {
  const a = edits.audio ?? {}, b = edits.backgrounds?.film, cues = film.cues.filter((c) => !c.typing), count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const rows: [string, string, (() => void) | null][] = [['Background', b?.image ? 'Picture' : b?.pattern ? 'Pattern' : b?.color ?? 'Original', onBackground], ['Scene', scene, onScene], ['Music', a.music?.off ? 'Off' : nice(a.music?.file ?? film.song.file), () => onSound({ kind: 'music' })],
    ['Voice', a.voice?.off ? 'Off' : count(film.voice.length, 'line', 'lines'), film.voice.length ? () => onSound({ kind: 'line', id: film.voice[0].id }) : null], ['Effects', a.effects?.off ? 'Off' : count(cues.length, 'sound', 'sounds'), cues.length ? () => onSound({ kind: 'cue', id: cues[0].id }) : null]];
  return <div className="overview"><p className="empty">Click anything in the video to change it.</p><h2>Or choose a part</h2>
    <ul>{rows.map(([name, now, go]) => go && <li key={name}><button type="button" aria-label={name} onClick={go}><strong>{name}</strong><span className="label">{now}</span><Icon d="M8 6l4 4-4 4" /></button></li>)}</ul></div>;
};

// ---------------- the page ----------------
const Outline: React.FC<{ box: Box; hover?: boolean }> = ({ box, hover }) =>
  <div className={`outline${hover ? ' is-hover' : ''}`} style={{ left: `${(box.x / film.width) * 100}%`, top: `${(box.y / film.height) * 100}%`, width: `${(box.w / film.width) * 100}%`, height: `${(box.h / film.height) * 100}%` }} />;

const Help: React.FC = () => <div id="keys" className="keys" popover="auto" aria-label="Shortcuts"><h2>Shortcuts</h2><Keys /></div>;

const Theme: React.FC = () => { const now = useTheme(), other = now === 'dark' ? 'light' : 'dark'; return <button type="button" className="icon-button" aria-label={`Use the ${other} look`} title={`Use the ${other} look`} onClick={() => setTheme(other)}><Icon d={now === 'dark' ? SUN : MOON} /></button>; };

const Editor: React.FC<{ saved: Edits }> = ({ saved }) => {
  const player = useRef<PlayerRef>(null), stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);   // controls need the player to exist first
  const [stored, setNotes] = useState<Note[]>([]), [error, setError] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null), [text, setText] = useState(''), [chosenId, setChosenId] = useState<number | null>(null);
  // a note belongs to a moment of the film as it was made, so it moves along with its scene
  const notes = stored.map((n) => ({ ...n, frame: n.source === undefined ? n.frame : film.cut.at(n.source) ?? n.frame, hidden: n.source !== undefined && film.cut.at(n.source) === null }));
  const chosen = notes.find((n) => n.id === chosenId) ?? null;

  const [mode, setMode] = useState<'edit' | 'chat'>(sessionStorage.getItem('panel') === 'chat' ? 'chat' : 'edit'), modeNow = useRef(mode); modeNow.current = mode;   // the tab on the right
  useEffect(() => sessionStorage.setItem('panel', mode), [mode]);
  const write = useCallback((t: string) => { setText(t); if (t) setMode('chat'); }, []);   // a message that is being written stays in sight
  const [scenePick, setScenePick] = useState<string | null>(null), [part, setPlace] = useState<Place>('film'), partNow = useRef(part); partNow.current = part;   // scenePick: the scene chosen on the timeline
  const [sound, setSoundOnly] = useState<Sound | null>(null), setSound = useCallback((s: Sound | null) => { setSoundOnly(s); setScenePick(null); if (s) { setDraft(null); setMode('edit'); } }, []), { sizes, set: resize } = useSizes();   // sound: what the Sound tab shows; null = nothing of the sound
  // ---- edits: shown at once, saved a moment later, every step can be undone ----
  const [edits, setEdits] = useState(saved), [starts, setStarts] = useState(0), [saving, setSaving] = useState<'saved' | 'saving' | 'failed'>('saved');
  const past = useRef<Edits[]>([]), future = useRef<Edits[]>([]), lastStep = useRef({ tag: '', at: 0 }), pending = useRef<Edits | null>(null), timer = useRef(0), current = useRef(edits);
  const show = useCallback((next: Edits): string | null => {
    try { if (needsStart(current.current, next)) { startFilm(next); setStarts((n) => n + 1); } else showEdits(next); } catch (e) { return (e as Error).message; }
    current.current = next; setEdits(next); setHoverBox(null);
    return null;
  }, []);
  const save = useCallback((next: Edits) => {
    pending.current = next; setSaving('saving'); clearTimeout(timer.current);
    timer.current = window.setTimeout(() => api.saveEdits(next).then(() => { if (pending.current === next) { pending.current = null; setSaving('saved'); setError(''); } }, (e) => { setSaving('failed'); setError(e.message); }), 400);
  }, []);
  const change = useCallback((next: Edits, tag: string) => {
    const before = current.current, problem = show(next);
    if (problem) return problem;
    const now = Date.now();
    if (tag !== lastStep.current.tag || now - lastStep.current.at > 1000) past.current.push(before);   // one slider drag is one step
    lastStep.current = { tag, at: now }; future.current = []; save(next);
    return null;
  }, [show, save]);
  const step = useCallback((from: React.RefObject<Edits[]>, to: React.RefObject<Edits[]>) => {
    const next = from.current.pop(), before = current.current;
    if (!next) return;
    const problem = show(next);
    if (problem) { setError(problem); return; }
    to.current.push(before); lastStep.current.tag = ''; save(next);
  }, [show, save]);
  const undo = useCallback(() => step(past, future), [step]), redo = useCallback(() => step(future, past), [step]);
  useEffect(() => {
    const leave = () => { if (pending.current) void fetch('/api/edits', { method: 'PUT', body: JSON.stringify(pending.current), keepalive: true }); };
    const refresh = () => { if (!pending.current) void api.edits().then((e) => { if (!pending.current && JSON.stringify(e) !== JSON.stringify(current.current)) show(e); }, () => undefined); };   // an agent may have edited them
    window.addEventListener('pagehide', leave); window.addEventListener('focus', refresh);
    return () => { window.removeEventListener('pagehide', leave); window.removeEventListener('focus', refresh); };
  }, [show]);

  /** saves what is still waiting, before the server uses the saved file */
  const saveNow = useCallback(async () => { clearTimeout(timer.current); const next = pending.current; if (!next) return; await api.saveEdits(next); if (pending.current === next) { pending.current = null; setSaving('saved'); setError(''); } }, []);
  // new code from the agent: open the film again at the same moment, but never throw away a note that is being written
  const [newCode, setNewCode] = useState(false), busyNow = useRef(false); busyNow.current = Boolean(text.trim()) || part !== 'film';
  const showNew = useCallback(() => { sessionStorage.setItem('frame', String(player.current!.getCurrentFrame())); void saveNow().then(() => location.reload()); }, [saveNow]);
  useEffect(() => { const f = sessionStorage.getItem('frame'); sessionStorage.removeItem('frame'); if (f) player.current!.seekTo(Math.min(Number(f), last())); }, []);
  const play = useCallback((from: number) => { player.current!.seekTo(from); player.current!.play(); }, []);
  const goTo = useCallback((p: Place) => { player.current!.pause(); setPlace(p); }, []);
  const chooseScene = useCallback((name: string) => { setDraft(null); setSoundOnly(null); setChosenId(null); setScenePick(name); setMode('edit'); }, []);
  const toBoard = async (i: LibraryItem) => { const b = await api.board(); await api.saveBoard({ ...b, cards: [...b.cards, { ...cardOf(i), id: `c${Date.now().toString(36)}`, ...place(b.cards) }] }); };
  const load = useCallback(() => api.list().then((n) => { setNotes(n); setError(''); }, (e) => setError(e.message)), []);
  const run = useCallback(async (work: () => Promise<unknown>) => { try { await work(); await load(); return true; } catch (e) { setError((e as Error).message); return false; } }, [load]);
  useEffect(() => { setReady(true); void load(); window.addEventListener('focus', load); return () => window.removeEventListener('focus', load); }, [load]);   // focus: picks up an agent's replies

  // moving to another moment keeps the typed text but drops the outline, which belongs to the old frame
  const seek = useCallback((f: number) => { player.current!.seekTo(f); setHoverBox(null); setDraft((d) => (!d || d.frame === f ? d : d.items.length && modeNow.current === 'edit' ? null : { frame: f, items: [], at: 0 })); setChosenId(null); }, []);
  const openNote = useCallback((n: Note) => { player.current!.pause(); player.current!.seekTo(Math.min(n.frame, last())); setDraft(null); setSound(null); setChosenId(n.id); setMode('chat'); }, []);
  const [hoverBox, setHoverBox] = useState<Box | null>(null), waiting = useRef(0);
  const under = (x: number, y: number) => pickAt(stage.current!, film.width, film.height, x, y, (key) => current.current.texts[key]?.scale);
  const hover = ({ clientX, clientY }: React.PointerEvent) => {   // shows what a click would choose; off while playing
    cancelAnimationFrame(waiting.current);
    waiting.current = requestAnimationFrame(() => setHoverBox(player.current!.isPlaying() ? null : under(clientX, clientY)[0]?.box ?? null));
  };
  const leave = () => { cancelAnimationFrame(waiting.current); setHoverBox(null); };
  const pick = (e: React.MouseEvent) => {
    const p = player.current!; p.pause();
    const items = under(e.clientX, e.clientY), frame = p.getCurrentFrame();
    leave(); setSound(null); setChosenId(null); setDraft({ frame, items, at: 0 });
  };

  // ---- full screen, and the keys that work on the film itself ----
  const main = useRef<HTMLElement>(null), [full, setFull] = useState(false);
  const fullScreen = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen(); else void main.current!.requestFullscreen().catch((e) => setError(`Full screen did not open: ${e.message}`)); }, []);
  useEffect(() => { const on = () => { setFull(document.fullscreenElement === main.current); setHoverBox(null); }; document.addEventListener('fullscreenchange', on); return () => document.removeEventListener('fullscreenchange', on); }, []);
  const walked = useRef<{ frame: number; edits: Edits; items: Item[] } | null>(null);   // finding them takes a moment, so once per picture
  const walk = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget || full) return;
    const p = player.current!, frame = p.getCurrentFrame(), way = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!way && e.key !== 'Enter') return;
    e.preventDefault(); if (!way && item) { document.querySelector<HTMLElement>('.side > :not([hidden]) :is(textarea, .dialkit-root button)')?.focus(); return; }
    p.pause(); setSound(null); setChosenId(null); setScenePick(null);
    if (way && (walked.current?.frame !== frame || walked.current.edits !== edits)) walked.current = { frame, edits, items: everything(stage.current!, under) };
    const items = way ? walked.current!.items : [], now = items.findIndex((i) => i.box.x === item?.box.x && i.box.y === item.box.y && i.label === item.label);
    setDraft({ frame, items: items.length ? [items[(now + way! + items.length + (now < 0 && way! < 0 ? 1 : 0)) % items.length]] : [], at: 0, walked: Boolean(way) });
  };

  useEffect(() => {
    const p = player.current!, clear = () => { setChosenId(null); setHoverBox(null); };
    p.addEventListener('play', clear);
    const key = (e: KeyboardEvent) => {
      if (partNow.current !== 'film') return;   // the board and the library have their own keys
      const field = (e.target as Element).closest('textarea, input:not([type="range"], [type="color"]), select'), z = e.key.toLowerCase();
      if (!field && (e.ctrlKey || e.metaKey) && (z === 'z' || z === 'y')) { e.preventDefault(); (z === 'y' || e.shiftKey ? redo : undo)(); return; }
      if (e.key === 'Escape' && !(e.target as Element).closest('.dialkit-root input') && !document.querySelector('[popover]:popover-open, dialog[open], .dialkit-select-dropdown')) { if ((e.target as Element).closest('.side')) document.querySelector<HTMLElement>('.cover')?.focus({ preventScroll: true }); setDraft(null); setSound(null); setChosenId(null); return; }
      if ((e.target as Element).closest('textarea, input:not(.seek), select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '?') { e.preventDefault(); document.getElementById('keys')!.togglePopover(); return; }
      if (z === 'f' && !e.repeat) { e.preventDefault(); fullScreen(); return; }
      if (e.key === ' ') { if ((e.target as Element).closest('button:not(.voice, .cue, .scene), a, summary, audio, video')) return; e.preventDefault(); p.toggle(); }
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step && e.defaultPrevented) return;   // the timeline used it to go to the next item
      if (step && !(e.target as Element).closest('.dialkit-root, [role="separator"]')) { e.preventDefault(); p.pause(); seek(Math.max(0, Math.min(last(), p.getCurrentFrame() + step * (e.shiftKey ? film.fps : 1)))); }
    };
    window.addEventListener('keydown', key);
    return () => { p.removeEventListener('play', clear); window.removeEventListener('keydown', key); };
  }, [seek, undo, redo, fullScreen]);

  const watchFrame = useCallback((cb: () => void) => { const p = player.current; p?.addEventListener('frameupdate', cb); return () => p?.removeEventListener('frameupdate', cb); }, [ready]);   // ready: the player exists
  const inputs = useMemo(() => ({ edits }), [edits]);   // a new object makes the film draw again
  const view = useMemo(() => <Player ref={player} inputProps={inputs} component={film.component} durationInFrames={film.length} fps={film.fps} compositionWidth={film.width} compositionHeight={film.height}
    style={{ width: '100%', height: '100%' }} numberOfSharedAudioTags={48} acknowledgeRemotionLicense
    errorFallback={({ error: e }) => <p className="film-error">The video stopped here: {e.message}</p>} />, [inputs, starts]);
  const item = itemOf(draft), empty = draft?.items.length === 0, key = item?.text?.key, editing = (empty || Boolean(key)) && mode === 'edit', scene = useSyncExternalStore(watchFrame, () => film.scenes[Math.max(0, sceneAt(player.current?.getCurrentFrame() ?? 0))][1]);
  const [spot, setSpot] = useState<{ box: Box; outside: boolean } | null>(null);
  useEffect(() => {   // follow the text after an edit; fonts and a restarted film need a moment
    if (!key || !item) { setSpot(null); return; }
    const look = () => setSpot(findText(stage.current!, film.width, key, item.box)), timers = [0, 150, 600].map((ms) => window.setTimeout(look, ms));
    return () => timers.forEach(clearTimeout);
  }, [key, item, edits, starts]);
  useEffect(() => { const p = player.current; if (p && p.getCurrentFrame() > last()) p.seekTo(last()); }, [edits]);   // hiding a scene makes the film shorter
  const box = (item && spot?.box) ?? item?.box ?? chosen?.item?.box;

  const now = () => player.current!.getCurrentFrame(), chat = mode === 'chat' || (draft !== null && !editing), [agentWorks, setAgentWorks] = useState(false);   // chat: also for something that has no settings of its own
  const background = () => { setSound(null); setChosenId(null); setMode('edit'); setDraft({ frame: now(), items: [], at: 0 }); };
  const next = draft && draft.items.length > 1 ? { say: `${draft.at + 1} of ${draft.items.length}`, go: () => setDraft({ ...draft, at: (draft.at + 1) % draft.items.length }) } : undefined;
  const pin: Pin | null = draft && { at: draft.frame, label: (key && edits.texts[key]?.text) ?? item?.label ?? 'This moment', next,
    save: (words, images) => api.add({ frame: draft.frame, source: film.cut.source(draft.frame), scene: film.scenes[Math.max(0, sceneAt(draft.frame))][1], text: words, item, images }) };
  const ask = <p className="empty">Need something else? <button type="button" className="link" onClick={() => { if (!draft) setDraft({ frame: now(), items: [], at: 0 }); setMode('chat'); }}>Ask for it in Chat</button></p>;
  const cue = sound?.kind === 'cue' ? film.cues.find((c) => c.id === sound.id) : null, line = sound?.kind === 'line' ? film.voice.find((v) => v.id === sound.id) : null;

  return <div className={`editor is-${part}`} style={{ '--side': `${sizes.side}px`, '--foot': sizes.foot ? `min(${sizes.foot}px, 420px, 50dvh)` : 'auto' } as React.CSSProperties}>
    <header><FilmMenu ready={saveNow} /><nav className="places" aria-label="Parts of the editor">{(['film', 'board', 'library'] as const).map((p) => <button key={p} type="button" aria-current={part === p || undefined} onClick={() => goTo(p)}>{{ film: 'Video', board: 'Board', library: 'Library' }[p]}</button>)}</nav><span className="status" role="status">{{ saved: '', saving: 'Saving…', failed: 'Not saved' }[saving]}</span>
      <button type="button" className="icon-button for-film" aria-label="Undo" title="Undo (Ctrl + Z)" disabled={past.current.length === 0} onClick={undo}><Icon d={UNDO} /></button>
      <button type="button" className="icon-button for-film" aria-label="Redo" title="Redo (Ctrl + Shift + Z)" disabled={future.current.length === 0} onClick={redo}><Icon d={REDO} /></button><Help /><Theme /><button type="button" className="icon-button" aria-label="Settings" title="Settings and help" aria-current={part === 'settings' || undefined} onClick={() => goTo('settings')}><Icon d={GEAR} /></button><ExportMenu ready={saveNow} frame={() => player.current!.getCurrentFrame()} /></header>
    {part === 'board' && <Board />}{part === 'library' && <Library onBoard={toBoard} />}{part === 'settings' && <Settings onOpen={goTo} />}
    <main ref={main} className={full ? 'is-full' : undefined} inert={part !== 'film'}><div className="stage" ref={stage}>{view}</div>
      <div className="cover" role="group" tabIndex={0} aria-label="The video. Up and down choose an item in this picture, Enter goes to its panel." onClick={(e) => (full ? player.current!.toggle() : pick(e))} onKeyDown={walk} onPointerMove={full ? undefined : hover} onPointerLeave={leave}>{!full && hoverBox && <Outline box={hoverBox} hover />}{!full && box && <Outline box={box} />}
        {!full && <button type="button" className="full-button" aria-label="Full screen" title="Full screen (F)" onClick={(e) => { e.stopPropagation(); fullScreen(); }}><Icon d={FULL} /></button>}</div>
      {full && <FullBar player={player} frame={useFrame} />}</main>
    <aside aria-label="Edits and notes" inert={part !== 'film'}><Splitter part="side" label="Resize the side panel" value={sizes.side} onSize={(px) => resize('side', px)} /><div className="side">
      <div className="modes tabs"><button type="button" aria-pressed={!chat} onClick={() => { setMode('edit'); if (item && !key) setDraft(null); }}>Edit</button><button type="button" aria-pressed={chat} onClick={() => setMode('chat')}>Chat{agentWorks && <i className="busy" role="img" aria-label="Your agent is working" />}</button></div>
      <div className="panel" hidden={chat}>
        {sound ? <><Head what={{ music: 'Music', line: 'Voice', cue: 'Effect' }[sound.kind]} name={cue ? title(cue.name) : line?.text ?? nice(edits.audio?.music?.file ?? film.song.file)} onClose={() => setSound(null)} /><AudioPanel sound={sound} onSound={setSound} onSeek={seek} edits={edits} change={change} /></>
          : scenePick ? <><Head what="Scene" name={scenePick} onClose={() => setScenePick(null)} /><ScenePanel key={scenePick} scene={scenePick} edits={edits} change={change} onScene={setScenePick} onPlay={play} />{ask}</>
          : draft && editing ? <><Head what={empty ? 'Background' : 'Text'} name={empty ? (edits.backgrounds?.[`scene:${scene}`] ? scene : 'Whole video') : (key && edits.texts[key]?.text) ?? item!.label} onClose={() => setDraft(null)} />
            {next && <button type="button" className="link" onClick={next.go}>Not this? Choose the next item here ({next.say})</button>}
            {empty ? <BackgroundPanel key={scene} scene={scene} edits={edits} change={change} /> : <TextPanel key={`${key}/${draft.frame}`} info={item!.text!} edits={edits} outside={spot?.outside ?? false} change={change} findStart={() => film.cut.source(firstShown(key!, item!.box, draft.frame))} onPlay={play} />}{ask}</>
          : <Overview edits={edits} scene={scene} onBackground={background} onScene={() => chooseScene(scene)} onSound={setSound} />}
      </div>
      <Chat hidden={!chat} notes={notes} chosen={chosenId} pin={pin} focus={chat && draft && !draft.walked ? draft : null} text={text} setText={write} onUnpin={() => setDraft(null)} onOpen={openNote} onKept={() => { setDraft(null); void load(); }} run={run} ready={saveNow} onNotes={load} onReady={() => (busyNow.current ? setNewCode(true) : showNew())} onSettings={() => goTo('settings')} onState={setAgentWorks} newCode={newCode} onShowNew={showNew} />
      {error && <p className="error" role="alert">{error}</p>}
    </div>
    </aside>
    <footer inert={part !== 'film'}><Splitter part="foot" label="Resize the timeline" value={sizes.foot} onSize={(px) => resize('foot', px)} />{ready && <><Transport player={player} onSeek={seek} /><Timeline player={player} notes={notes.filter((n) => !n.hidden)} chosen={chosenId} onSeek={seek} onNote={openNote} edits={edits} sound={sound} onSound={setSound} scene={scenePick} onScene={chooseScene} onMove={(name, before) => { if (change(moveScene(current.current, name, before), `scene/${name}/move`) === null) player.current!.seekTo(film.scenes.find(([, n]) => n === name)![0]); }} /></>}</footer>
  </div>;
};
const app = document.getElementById('app')!;
loadFilm().then((saved) => createRoot(app).render(<Editor saved={saved} />), (e) => { app.textContent = `The video could not start:\n\n${e.message}`; });
