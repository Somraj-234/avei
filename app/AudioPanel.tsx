import React, { useEffect, useRef, useState } from 'react';
import { ButtonGroup, SelectControl, Slider, Toggle } from '../vendor/dialkit/index.js';
import type { AudioEdit } from '../edit';
import { type Edits, film } from './film';
import { api, clock, plainUrl, readImage as readFile } from './notes';
import { SoundMaker } from './SoundMaker';
import { Dial, More } from './TextPanel';

/** what was clicked on the timeline: a voice line or a sound effect */
export type Sound = { kind: 'music' } | { kind: 'line' | 'cue'; id: string };
type Part = keyof AudioEdit;
const clean = <T extends object>(o: T): T | undefined => { const e = Object.entries(o).filter(([, v]) => v !== undefined); return e.length ? Object.fromEntries(e) as T : undefined; };
/** changes one part of the sound; undefined removes that setting */
const withAudio = (edits: Edits, part: Part, change: object | null, id?: string): Edits => {
  const all = edits.audio ?? {}, old = (all[part] ?? {}) as Record<string, object | undefined>;
  const next = id === undefined ? change && clean({ ...old, ...change }) : clean({ ...old, [id]: change ? clean({ ...old[id], ...change }) : undefined });
  return { ...edits, audio: clean({ ...all, [part]: next ?? undefined }) };
};
export const nice = (file: string) => { if (!file) return 'None'; const [name, ...dirs] = file.replace(/\.\w+$/, '').split('/').slice(1).reverse(); return [name.replace(/[-_]+/g, ' '), ...(dirs.length ? [dirs.reverse().join('/')] : [])].join(' · '); };
const length = (src: string) => new Promise<number>((ok, no) => { const a = new Audio(src); a.onloadedmetadata = () => ok(a.duration); a.onerror = () => no(new Error('This sound could not be opened. Try an MP3 or WAV file.')); });
const NEW = '+new';
const NAMES: Record<string, string> = { tick_001: 'tick' };
export const title = (n: string) => NAMES[n] ?? n.replace(/[-_]/g, ' ');

/** what our effect names mean, in words earshot understands */
const WORDS: Record<string, string> = { land: 'a soft landing thump', pop: 'a small soft pop', whoosh: 'a soft whoosh', whoosh_soft: 'a very soft airy whoosh', swoosh: 'a quick light swoosh', tick_001: 'a tiny dry tick', click: 'a soft button click', card: 'a card laid on a table', bounce: 'a soft rubber bounce',
  'pop-through': 'a small soft pop', riser: 'a rising swell', sub: 'a deep soft low hit', drop: 'a deep impact', bloom: 'a soft shimmer', think: 'a soft double blip', chip: 'a light tap on glass', chime: 'a small clear chime', hit: 'a soft deep hit', type: 'a key press' };

export const AudioPanel: React.FC<{ sound: Sound; onSound: (s: Sound) => void; onSeek: (f: number) => void; edits: Edits; change: (next: Edits, tag: string) => string | null }> = ({ sound, onSound, onSeek, edits, change }) => {
  const audio = edits.audio ?? {}, [files, setFiles] = useState<string[]>([]), [problem, setProblem] = useState(''), [one, setOne] = useState(false), [playing, setPlaying] = useState(false);
  const input = useRef<HTMLInputElement>(null), wanted = useRef<(file: string) => void>(() => undefined), heard = useRef<HTMLAudioElement | null>(null);
  const list = () => api.sounds().then(setFiles, (e) => setProblem(e.message));
  const stop = () => { heard.current?.pause(); heard.current = null; setPlaying(false); };
  useEffect(() => { void list(); return () => { heard.current?.pause(); }; }, []);
  useEffect(stop, [sound]);
  const set = (part: Part, c: object | null, id?: string) => setProblem(change(withAudio(edits, part, c, id), `sound/${part}/${id}/${Object.keys(c ?? {})[0]}`) ?? '');
  const listen = (file: string, volume: number, rate = 1, from = 0) => {
    if (playing) return stop();
    const a = new Audio(plainUrl(`/${file}`)); heard.current = a; a.volume = Math.max(0, Math.min(1, volume)); a.playbackRate = rate; a.currentTime = from; a.onended = stop; setPlaying(true);
    a.play().catch(() => { stop(); setProblem('This sound could not be played.'); });
  };
  const upload = async (file: File) => {
    try { const { file: saved } = await api.addSound(file.name, await readFile(file)); await list(); wanted.current(saved); } catch (e) { setProblem((e as Error).message); }
  };
  /** a list of the film's sounds, with "your own file" on top */
  const pick = (label: string, original: string, now: string | undefined, folder: string, use: (file: string | undefined) => void) =>
    <SelectControl label={label} value={now ?? original} options={[{ value: NEW, label: 'Add your own…' }, { value: original, label: original ? `${nice(original)} (original)` : 'None' },
      ...[...files.filter((f) => f.startsWith('audio/')), ...files.filter((f) => f.startsWith(folder))].filter((f) => f !== original).map((f) => ({ value: f, label: nice(f) }))]}
      onChange={(v) => { stop(); if (v === NEW) { wanted.current = use; input.current!.click(); } else use(v === original ? undefined : v); }} />;
  const percent = (label: string, value: number | undefined, first: number, max: number, use: (n: number) => void) => <Slider label={label} min={0} max={max} step={1} value={(value ?? first) * 100} onChange={(n) => use(n / 100)} />;
  const button = (label: string, onClick: () => void) => <ButtonGroup buttons={[{ label, onClick }]} />;

  const NO_LINE = { id: '', from: 0, length: 0, text: '', file: '' }, NO_CUE = { id: '', name: '', at: 0, file: '', v: 0, rate: 1 };   // a film can have no voice or no effects
  const m = audio.music ?? {}, song = film.song, line = film.voice.find((v) => sound.kind === 'line' && v.id === sound.id) ?? film.voice[0] ?? NO_LINE, l = audio.lines?.[line.id] ?? {};
  const cues = film.cues.filter((c) => !c.typing), cue = cues.find((c) => sound.kind === 'cue' && c.id === sound.id) ?? cues[0] ?? NO_CUE, same = cues.filter((c) => c.name === cue.name).length;
  const only = one || (cue.id in (audio.cues ?? {})), key = only ? cue.id : cue.name, c = { ...audio.cues?.[cue.name], ...audio.cues?.[cue.id] };
  useEffect(() => setOne(false), [cue.id]);
  const useLine = (file: string) => length(plainUrl(`/${file}`)).then((seconds) => set('lines', { file, seconds: Math.round(seconds * 1000) / 1000 }, line.id), (e) => setProblem(e.message));
  /** one new sound for every kind of effect, as a single change that can be undone */
  const [auto, setAuto] = useState(''), latest = useRef(edits); latest.current = edits;
  const remake = async () => {
    const names = [...new Set(cues.map((x) => x.name))], files: Record<string, string> = {}; setProblem('');
    try {
      const left = [...names], one = async () => { for (let n; (n = left.shift());) { setAuto(`Making sound ${names.length - left.length} of ${names.length}…`); const s = await api.makeSound({ engine: 'earshot', text: WORDS[n] ?? title(n) }); files[n] = (await api.keepSound(s.id, `new ${title(n)}`)).file; } };
      await Promise.all([one(), one(), one()]);
      await list(); setProblem(change(names.reduce((e, n) => withAudio(e, 'cues', { file: files[n] }, n), latest.current), 'sound/auto') ?? '');
    } catch (e) { setProblem((e as Error).message); }
    setAuto('');
  };
  return <>
    <input ref={input} type="file" accept=".mp3,.wav,.m4a,.ogg" hidden aria-label="Your own sound" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void upload(f); }} />
    <Dial>
      {sound.kind === 'music' && <>
        <Toggle label="Music" checked={!m.off} onChange={(on) => set('music', { off: on ? undefined : true })} />
        {pick('Song', song.file, m.file, 'music/', (file) => set('music', { file, start: file ? 0 : undefined }))}
        {percent('Volume %', m.volume, 1, 160, (volume) => set('music', { volume }))}
        {(m.file ?? song.file) && button(playing ? 'Stop' : 'Listen to the song', () => listen(m.file ?? song.file, 0.62 * (m.volume ?? 1), 1, m.start ?? song.start))}
        <More title="Start and fades" changed={[m.start, m.fadeIn, m.fadeOut, m.duck].some((v) => v)}>
        <Slider label="Start in the song (s)" min={0} max={120} step={0.1} value={m.start ?? song.start} onChange={(start) => set('music', { start })} />
        <Slider label="Fade in (s)" min={0} max={10} step={0.1} value={m.fadeIn ?? song.fadeIn} onChange={(fadeIn) => set('music', { fadeIn })} />
        <Slider label="Fade out (s)" min={0} max={10} step={0.1} value={m.fadeOut ?? song.fadeOut} onChange={(fadeOut) => set('music', { fadeOut })} />
        {percent('Quieter under voice %', m.duck, song.duck, 100, (duck) => set('music', { duck }))}
        </More>
        {audio.music && button('Reset music', () => set('music', null))}</>}
      {sound.kind === 'line' && line !== NO_LINE && <>
        <SelectControl label="Line" value={line.id} options={film.voice.map((v) => ({ value: v.id, label: `${clock(v.from, film.fps)}  ${v.text.length > 30 ? `${v.text.slice(0, 29)}…` : v.text}` }))} onChange={(id) => { onSound({ kind: 'line', id }); onSeek(film.voice.find((v) => v.id === id)!.from); }} />
        <Toggle label="This line" checked={!l.off} onChange={(on) => set('lines', { off: on ? undefined : true }, line.id)} />
        {percent('Line volume %', l.volume, 1, 100, (volume) => set('lines', { volume }, line.id))}
        {pick('Recording', line.file, l.file, 'audio/', (file) => { if (!file) set('lines', { file: undefined, seconds: undefined }, line.id); else useLine(file); })}
        {button(playing ? 'Stop' : 'Listen to this line', () => listen(l.file ?? line.file, (audio.voice?.volume ?? 1) * (l.volume ?? 1)))}
        {audio.lines?.[line.id] && button('Reset this line', () => set('lines', null, line.id))}
        <More title="All voice lines" changed={Boolean(audio.voice)}>
          <Toggle label="All voice" checked={!audio.voice?.off} onChange={(on) => set('voice', { off: on ? undefined : true })} />
          {percent('All voice volume %', audio.voice?.volume, 1, 100, (volume) => set('voice', { volume }))}
        </More></>}
      {sound.kind === 'cue' && cue !== NO_CUE && <>
        <SelectControl label="Effect" value={cue.id} options={cues.map((x) => ({ value: x.id, label: `${clock(Math.round(x.at), film.fps)}  ${title(x.name)}` }))} onChange={(id) => { onSound({ kind: 'cue', id }); onSeek(Math.max(0, Math.round(cues.find((x) => x.id === id)!.at))); }} />
        {same > 1 && <SelectControl label="Change" value={only ? 'one' : 'all'} options={[{ value: 'all', label: `All ${same}` }, { value: 'one', label: 'This one' }]} onChange={(v) => { if (v === 'one') setOne(true); else { setOne(false); if (audio.cues?.[cue.id]) set('cues', null, cue.id); } }} />}
        <Toggle label="This effect" checked={!c.off} onChange={(on) => set('cues', { off: on ? (only && audio.cues?.[cue.name]?.off ? false : undefined) : true }, key)} />
        {percent('Volume %', c.volume, 1, 200, (volume) => set('cues', { volume }, key))}
        {pick('Use sound', cue.file, c.file, 'sfx/', (file) => set('cues', { file }, key))}
        {button(playing ? 'Stop' : 'Listen to this effect', () => listen(c.file ?? cue.file, cue.v * (audio.effects?.volume ?? 1) * (c.volume ?? 1), cue.rate * (c.speed ?? 1)))}
        <More title="Speed and moment" changed={Boolean(c.speed || c.shift)}>
        <Slider label="Speed ×" min={0.5} max={2} step={0.05} value={c.speed ?? 1} onChange={(speed) => set('cues', { speed }, key)} />
        <Slider label="Earlier / later (s)" min={-1} max={1} step={0.02} value={c.shift ?? 0} onChange={(shift) => set('cues', { shift }, key)} />
        </More>
        <More title="All effects" changed={Boolean(audio.effects)}>
          <Toggle label="All effects" checked={!audio.effects?.off} onChange={(on) => set('effects', { off: on ? undefined : true })} />
          {percent('All effects volume %', audio.effects?.volume, 1, 200, (volume) => set('effects', { volume }))}
          {percent('Typing volume %', audio.effects?.typing, 1, 200, (typing) => set('effects', { typing }))}
        </More>
        {audio.cues?.[key] && button('Reset this effect', () => set('cues', null, key))}</>}
    </Dial>
    {problem && <p className="error" role="alert">{problem}</p>}
    {sound.kind === 'cue' && cue !== NO_CUE && <details className="more"><summary>Make a new sound</summary><SoundMaker key="effect" kind="effect" words={WORDS[cue.name] ?? title(cue.name)} onUse={(file) => { void list(); set('cues', { file }, key); }} />
      <button type="button" className={auto ? 'link spins' : 'link'} disabled={auto !== ''} onClick={() => void remake()}>{auto || 'Make new sounds for every effect, automatically'}</button></details>}
    {sound.kind === 'line' && line !== NO_LINE && <details className="more"><summary>Make a new voice-over</summary><SoundMaker key="voice" kind="voice" words={line.text} onUse={(file) => { void list(); useLine(file); }} /></details>}
    {l.seconds !== undefined && sound.kind === 'line' && line.from + l.seconds * film.fps > (film.voice[film.voice.indexOf(line) + 1]?.from ?? film.length) && <p className="error" role="status">This recording runs into the next line.</p>}
    {sound.kind === 'line' && <p className="empty">“{line.text}”</p>}
    <p className="empty">Play the video to hear a change together with the rest.</p>
  </>;
};
