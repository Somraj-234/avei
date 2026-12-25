/* The order of the scenes and how each one comes in, as chosen in the film editor.
   Source time = the film as it was made. Film time = what the viewer sees. Without changes the two are the same and the film is drawn exactly as before. */
import React, { createContext, useContext } from 'react';
import { Easing, Freeze, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Cue, Line, Song } from './Audio';
import { type SceneEdit, scenesEdit } from './index';

export type Scenes = [from: number, name: string][];
export type Part = { name: string; from: number; length: number; at: number; edit: SceneEdit };
export type Cut = { edited: boolean; parts: Part[]; length: number; scenes: Scenes; at: (source: number) => number | null; source: (frame: number) => number };

const make = (scenes: Scenes, length: number): Cut => {
  const { order = [], set = {} } = scenesEdit(), names = scenes.map(([, n]) => n), known = order.filter((n, i) => names.includes(n) && order.indexOf(n) === i);
  // a scene the saved order does not know yet stays behind the scene it was made to follow
  names.forEach((n, i) => { if (!known.includes(n)) known.splice(i ? known.indexOf(names[i - 1]) + 1 : 0, 0, n); });
  let at = 0;
  const all = known.map((name) => { const i = names.indexOf(name), from = scenes[i][0]; return { name, from, length: (scenes[i + 1]?.[0] ?? length) - from, edit: set[name] ?? {} }; });
  const shown = all.filter((p) => !p.edit.off), parts = (shown.length ? shown : all).map((p) => { const part = { ...p, at }; at += p.length; return part; });
  return { edited: parts.length !== scenes.length || parts.some((p, i) => p.name !== names[i] || p.edit.enter !== undefined), parts, length: at, scenes: parts.map((p) => [p.at, p.name]),
    at: (s) => { const p = parts.find((q) => s >= q.from && s < q.from + q.length); return p ? p.at + s - p.from : null; },
    source: (f) => { const p = parts.findLast((q) => q.at <= f) ?? parts[0]; return p.from + f - p.at; } };
};
const kept = new WeakMap<Scenes, { by: unknown; length: number; cut: Cut }>();
export const cutOf = (scenes: Scenes, length: number): Cut => {
  const by = scenesEdit(), old = kept.get(scenes);
  if (old && old.by === by && old.length === length) return old.cut;
  const cut = make(scenes, length); kept.set(scenes, { by, length, cut });
  return cut;
};
/** what every film gives the editor. check = why an edited text does not fit, or null */
export type Made = { title: string; component: React.FC; fps: number; length: number; width: number; height: number; background: string; scenes: Scenes; voice: Line[]; cues: Cue[]; song: Song; check: () => string | null };
export type Film = Made & { made: Made; cut: Cut };
/** the film as the editor and the render see it: length, scenes, voice and effects follow the chosen order */
export const withCut = (made: Made): Film => {
  const cut = () => cutOf(made.scenes, made.length);
  return { ...made, made, get cut() { return cut(); }, get length() { return cut().length; }, get scenes() { return cut().scenes; }, get voice() { return cutLines(made.voice, cut()); }, get cues() { return cutCues(made.cues, cut()); } };
};
/** a sound belongs to the scene it starts in and moves, or goes, with it */
export const cutLines = (lines: Line[], cut: Cut): Line[] => (cut.edited ? lines.flatMap((l) => { const from = cut.at(l.from); return from === null ? [] : [{ ...l, from }]; }).sort((a, b) => a.from - b.from) : lines);
export const cutCues = (cues: Cue[], cut: Cut): Cue[] => (cut.edited ? cues.flatMap((c) => { const at = cut.at(c.at); return at === null ? [] : [{ ...c, at }]; }).sort((a, b) => a.at - b.at) : cues);

/** the frame of the film as it was made: animations count from it, so they move along with their scene */
const Source = createContext(0);
export const useSource = () => useContext(Source);
const Here: React.FC<{ children: React.ReactNode }> = ({ children }) => <Source.Provider value={useCurrentFrame()}>{children}</Source.Provider>;

const ease = Easing.bezier(0.77, 0, 0.175, 1), out = Easing.bezier(0.23, 1, 0.32, 1), WAY = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
/** how the old and the new scene look at k (0 to 1) of a change */
const look = (e: SceneEdit, k: number, w: number, h: number): { old: React.CSSProperties; now: React.CSSProperties; white?: number } => {
  const [x, y] = WAY[e.way ?? 'left'], s = ease(k), far = (n: number) => `translate(${x * w * n}px, ${y * h * n}px)`;
  switch (e.enter) {
    case 'white': return { old: { opacity: k < 0.5 ? 1 : 0 }, now: { opacity: k < 0.5 ? 0 : 1 }, white: Math.sin(Math.PI * k) };
    case 'push': return { old: { transform: far(s) }, now: { transform: far(s - 1) } };
    case 'slide': return { old: { transform: far(0.25 * s) }, now: { transform: far(s - 1) } };
    case 'wipe': { const edge = s * 110; const mask = `linear-gradient(to ${{ left: 'left', right: 'right', up: 'top', down: 'bottom' }[e.way ?? 'left']}, #000 ${edge - 10}%, transparent ${edge}%)`; return { old: {}, now: { maskImage: mask, WebkitMaskImage: mask } }; }
    case 'zoom': return { old: { transform: `scale(${1 + 0.35 * s})`, opacity: 1 - s }, now: { transform: `scale(${0.86 + 0.14 * out(k)})`, opacity: Math.min(1, k * 1.6) } };
    case 'blur': { const b = 28 * Math.sin(Math.PI * k); return { old: { filter: `blur(${b}px)` }, now: { filter: `blur(${b}px)`, opacity: s } }; }
    default: return { old: {}, now: { opacity: s } };
  }
};
const FULL: React.CSSProperties = { position: 'absolute', inset: 0, overflow: 'hidden' };
/** the picture of the film. Wrap everything that is drawn, and nothing that sounds */
export const Picture: React.FC<{ cut: Cut; color: string; children: React.ReactNode }> = ({ cut, color, children }) => {
  const f = useCurrentFrame(), { width, height, fps } = useVideoConfig();
  if (!cut.edited) return <Here>{children}</Here>;
  const i = Math.max(0, cut.parts.findLastIndex((p) => p.at <= f)), p = cut.parts[i], before = cut.parts[i - 1], long = Math.max(2, Math.min(p.length, Math.round((p.edit.seconds ?? 0.6) * fps))), k = (f - p.at + 1) / long;
  const now = <Sequence key={p.name} from={p.at - p.from} layout="none"><Here>{children}</Here></Sequence>;
  if (!before || !p.edit.enter || k >= 1) return now;
  const l = look(p.edit, k, width, height);
  return <div style={{ ...FULL, background: color }}>
    <div style={{ ...FULL, ...l.old }}><Freeze frame={before.from + before.length - 1}><Here>{children}</Here></Freeze></div>
    <div style={{ ...FULL, ...l.now }}>{now}</div>
    {l.white !== undefined && <div style={{ ...FULL, background: '#fff', opacity: l.white }} />}
  </div>;
};
