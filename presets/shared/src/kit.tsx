/* What every preset film is built with: one font, a few colours, movement, and the sound. Words stay plain text inside one element, so the film editor can change them. */
import { loadFont } from '@remotion/google-fonts/InterTight';
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, Easing, Html5Audio, staticFile, useCurrentFrame } from 'remotion';
import { styleOf } from 'film-edit';
import { type Cue, Effects, type Line, lineLength, type Song, songNow, Voice } from 'film-edit/Audio';
import { Background } from 'film-edit/Background';
import { cutCues, cutLines, cutOf, type Made, Picture } from 'film-edit/Cut';

export const FPS = 30, W = 1920, H = 1080;
export const C = { paper: '#f4f4f2', white: '#ffffff', ink: '#16181d', soft: '#6b6b66', faint: '#a3a39e', line: '#dcdcd7', fill: '#e9e9e5', blue: '#1f5eff', dark: '#141517' };
const FONT = loadFont('normal', { weights: ['400', '500', '600'], subsets: ['latin'] });
export const SANS = `"${FONT.fontFamily}", sans-serif`;

export const out = Easing.bezier(0.23, 1, 0.32, 1), io = Easing.bezier(0.77, 0, 0.175, 1), lin = (k: number) => k;
/** from one value to another between two frames */
export const tw = (f: number, a: number, b: number, from = 0, to = 1, ease: (k: number) => number = out) => from + (to - from) * ease(Math.max(0, Math.min(1, (f - a) / Math.max(1e-6, b - a))));
/** lands, goes a little too far, settles */
export const spring = (f: number, a: number, soft = 5) => (f < a ? 0 : 1 - Math.exp(-(f - a) / soft) * Math.cos((f - a) * 0.38));
export type Rect = { x: number; y: number; w: number; h: number; r: number };
export const between = (a: Rect, b: Rect, k: number): Rect => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k, r: a.r + (b.r - a.r) * k });

let ctx: CanvasRenderingContext2D | null = null;
/** the width of a text, with the editor's size, weight, font and spacing on it */
export const wide = (text: string, size: number, weight: number, spacing = 0) => {
  const e = styleOf(text), s = size * (e.scale ?? 1); ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = `${e.weight ?? weight} ${s}px "${e.font ?? FONT.fontFamily}"`;
  return ctx.measureText(text).width + (e.spacing ?? spacing) * s * text.length;
};
/** draws only when the font is there: texts are measured */
let loaded = false;   // the editor also draws the film once more, out of sight, and that copy must not wait
export const Ready: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(loaded), [wait] = useState(() => (loaded ? null : delayRender('font')));
  useEffect(() => { if (wait !== null) FONT.waitUntilDone().then(() => Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 100px "${FONT.fontFamily}"`)))).then(() => { loaded = true; setReady(true); continueRender(wait); }); }, [wait]);
  return ready ? <>{children}</> : null;
};

/** one line of text that rises in and leaves upwards. x, y = its middle (or its left edge) */
export const Words: React.FC<{ children: string; f: number; at: number; end?: number; x: number; y: number; size: number; weight?: number; color?: string; align?: 'center' | 'left'; width?: number; spacing?: number }> = ({ children, f, at, end = 1e9, x, y, size, weight = 500, color = C.ink, align = 'center', width = 1600, spacing = -0.03 }) => {
  if (f < at || f >= end) return null;
  const k = tw(f, at, at + 16), g = tw(f, end - 9, end, 0, 1, io);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - width / 2 : x, top: y - size * 0.6, width, fontSize: size, fontWeight: weight, lineHeight: 1.2, letterSpacing: `${spacing}em`, color, textAlign: align, textWrap: 'balance',
    opacity: tw(f, at, at + 8, 0, 1, lin) * (1 - g), transform: `translateY(${size * 0.35 * (1 - k) - size * 0.25 * g}px)`, filter: k < 0.98 || g > 0.02 ? `blur(${10 * (1 - k) + 8 * g}px)` : undefined } as React.CSSProperties}>{children}</div>;
};
export const Box: React.FC<{ b: Rect; style?: React.CSSProperties; children?: React.ReactNode }> = ({ b, style, children }) => <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.r, boxSizing: 'border-box', ...style }}>{children}</div>;
export const Dot: React.FC<{ x: number; y: number; r: number; color?: string; sx?: number; sy?: number }> = ({ x, y, r, color = C.blue, sx = 1, sy = 1 }) => <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${sx}, ${sy})` }} />;
/** a throw from a to b: straight across, up and down like a ball. lift = how high it goes */
export const hop = (f: number, t0: number, t1: number, a: { x: number; y: number }, b: { x: number; y: number }, lift: number) => { const k = Math.max(0, Math.min(1, (f - t0) / (t1 - t0))); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - lift * 4 * k * (1 - k) }; };
/** flatter when it lands, then round again */
export const squash = (f: number, hits: number[]) => { const c = hits.reduce((s, t) => { const u = f - t; return u >= 0 && u < 20 ? s + 0.2 * Math.exp(-u / 3.5) * Math.cos(u * 0.7) : s; }, 0); return { sx: 1 + c, sy: 1 - c }; };

/** seconds from a sound's start to its loudest moment, so that moment lands on the frame */
const PEAK: Record<string, number> = { whoosh: 0.06, whoosh_soft: 0.27, slide: 0.21, success: 0.09, shutter: 0.09, hit: 0.21, riser: 1.42, swell: 1.1, sting: 0.51 };   // printed by tools/make-sounds.mjs
export const cueList = (list: [at: number, name: string, volume: number, rate?: number][]): Cue[] => { const n: Record<string, number> = {}; return list.map(([at, name, v, rate = 1]) => { n[name] = (n[name] ?? 0) + 1; return { id: `${name}#${n[name]}`, name, at: Math.max(0, at - ((PEAK[name] ?? 0) * FPS) / rate), file: `sfx/${name}.wav`, v, rate }; }); };
export const keyCues = (text: string, at: (i: number) => number, v = 0.14, every = 2): Cue[] => [...text].flatMap((ch, i) => (ch === ' ' || i % every ? [] : [{ id: `typing#${i}@${Math.round(at(0))}`, name: 'typing', at: at(i), file: `sfx/key${(i * 3) % 4}.wav`, v, rate: 1, typing: true }]));

/** the finished film: background, picture, music under the voice, effects. quiet = how loud the music is at a moment of the film as made (0 to 1) */
export const makeComponent = (film: () => Omit<Made, 'component'>, Scenes: React.FC, quiet: (f: number) => number = () => 1): React.FC => function Film() {
  const m = film(), cut = cutOf(m.scenes, m.length), song = songNow(m.song), voice: Line[] = cutLines(m.voice, cut), said = voice.map((l) => [l.from, lineLength(l.id, l.length, FPS)]).filter(([, n]) => n > 0);
  const music = (f: number) => {
    const talk = said.reduce((k, [t, n]) => Math.max(k, tw(f, t - 6, t, 0, 1, lin) * (1 - tw(f, t + n, t + n + 10, 0, 1, lin))), 0);
    return Math.max(0, Math.min(1, 0.62 * song.gain * (1 - song.duck * talk) * quiet(cut.source(f)) * tw(f, 0, Math.max(1, song.fadeIn * FPS), 0, 1, lin) * (1 - tw(f, cut.length - 3 - Math.max(1, song.fadeOut * FPS), cut.length - 3, 0, 1, lin))));
  };
  return <div style={{ position: 'absolute', inset: 0, background: m.background, fontFamily: SANS }}>
    {song.file && <Html5Audio src={staticFile(song.file)} trimBefore={Math.round(song.start * FPS)} volume={music} />}<Voice lines={voice} /><Effects cues={cutCues(m.cues, cut)} />
    <Picture cut={cut} color={m.background}><Stage color={m.background} scenes={m.scenes}><Scenes /></Stage></Picture>
  </div>;
};
const Stage: React.FC<{ color: string; scenes: Made['scenes']; children: React.ReactNode }> = ({ color, scenes, children }) => <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: color, fontFamily: SANS }}><Background color={color} scenes={scenes} /><Ready>{children}</Ready></div>;
export const CALM: Song = { file: 'music/calm.mp3', start: 0, fadeIn: 0.05, fadeOut: 1.6, duck: 0.42 };           // 120 beats a minute: a beat is 15 frames, a bar 60
export const HOUSE: Song = { file: 'music/house.mp3', start: 0, fadeIn: 0.05, fadeOut: 1.4, duck: 0.42 };         // a beat is 14.63 frames
export const SILENT: Song = { file: '', start: 0, fadeIn: 0.4, fadeOut: 1.6, duck: 0.42 };                      // no music, until one is chosen
export const useF = useCurrentFrame;

/** the name at the end: big, with the dot landing as its full stop */
const NS = 190, NY = 520;
export const nameWide = (name: string) => wide(name, NS, 600, -0.045);
export const stopOf = (name: string) => ({ x: 960 + nameWide(name) / 2 + 14, y: NY });
export const Name: React.FC<{ f: number; at: number; color?: string; children: string }> = ({ f, at, color = C.ink, children }) => f < at - 14 ? null
  : <div style={{ position: 'absolute', left: 960 - nameWide(children) / 2 - 10, top: NY - 170, fontSize: NS, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.2, whiteSpace: 'pre', color, opacity: tw(f, at - 14, at, 0, 1, lin), transform: `translateY(${30 * (1 - tw(f, at - 14, at + 4))}px)` }}>{children}</div>;
export const nameFits = (name: string) => nameWide(name) > 1700 ? 'The name is too wide. Make it shorter.' : null;
