/* The film's background, as chosen in the film editor. Everything is worked out from the frame, so preview and render are the same. */
import React from 'react';
import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { type Backdrop, backgrounds } from './index';

type Scenes = [from: number, name: string][];
const BLEND = 12;   // frames over which one scene's background becomes the next
const NONE: Backdrop = {};
const at = (i: number, scenes: Scenes): { own: boolean; from: number; b: Backdrop } => {
  const own = backgrounds()[`scene:${scenes[i][1]}`];
  return own ? { own: true, from: scenes[i][0], b: own } : { own: false, from: 0, b: backgrounds().film ?? NONE };
};
/** the background now, and the one it is blending from */
const layers = (f: number, scenes: Scenes) => {
  const i = Math.max(0, scenes.findLastIndex(([from]) => from <= f)), now = at(i, scenes), before = i > 0 ? at(i - 1, scenes) : now, k = Math.min(1, (f - scenes[i][0] + 1) / BLEND);
  return k < 1 && before.b !== now.b ? { now, before, k } : { now, before: null, k: 1 };
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** the plain background colour at a frame, as "r,g,b": for soft patches that must melt into it */
export const backdropRgb = (original: string, f: number, scenes: Scenes) => {
  const { now, before, k } = layers(f, scenes), a = rgb(now.b.color ?? original), b = rgb(before?.b.color ?? original);
  return a.map((v, i) => Math.round(before ? b[i] + (v - b[i]) * k : v)).join(',');
};

const W = 1920, H = 1080;
const Picture: React.FC<{ b: Backdrop; file: string; s: number }> = ({ b, file, s }) => {
  const src = staticFile(`backgrounds/${file}`), { fit = 'cover', move, size = 1, blur = 0, moveAngle = 0 } = b, turn = (s * (b.moveSpeed ?? 1) * Math.PI) / 20, a = (moveAngle * Math.PI) / 180;
  const drift = move === 'drift', far = 60 * Math.sin(turn), scale = (move === 'zoom' ? 1 + 0.06 * (1 - Math.cos(turn)) : drift && fit === 'cover' ? 1.12 : 1) * (1 + (fit === 'cover' ? blur / 250 : 0));
  const x = (b.x ?? 0) + (drift && fit !== 'tile' ? far * Math.cos(a) : 0), y = (b.y ?? 0) + (drift && fit !== 'tile' ? far * Math.sin(a) : 0);
  const style: React.CSSProperties = { position: 'absolute', inset: 0, width: W, height: H, opacity: b.opacity ?? 1, filter: blur ? `blur(${blur}px)` : undefined };
  if (fit !== 'tile') return <Img src={src} style={{ ...style, objectFit: fit, transform: `translate(${x}px,${y}px) scale(${scale * size})` }} />;
  const run = drift ? s * (b.moveSpeed ?? 1) * 30 : 0;   // tiles have no edge, so they keep moving one way
  return <div style={{ ...style, transform: `scale(${scale})`, backgroundImage: `url("${src}")`, backgroundSize: `${240 * size}px auto`, backgroundPosition: `${x + run * Math.cos(a)}px ${y + run * Math.sin(a)}px` }}>
    <Img src={src} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} /></div>;   // makes the render wait for the file
};
const Pattern: React.FC<{ b: Backdrop; id: string; s: number }> = ({ b, id, s }) => {
  const size = b.patternSize ?? 1, t = s * (b.patternSpeed ?? 1), color = b.patternColor ?? '#1f5eff', angle = b.patternAngle ?? 0, a = (angle * Math.PI) / 180;
  const cell = 48 * size, run = t * 24, tile = `translate(${run * Math.cos(a)} ${run * Math.sin(a)})`;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, opacity: b.patternOpacity ?? 0.2 }}>
    {b.pattern === 'soft' ? <>
      <defs><radialGradient id={id}>{Array.from({ length: 25 }, (_, i) => <stop key={i} offset={i / 24} stopColor={color} stopOpacity={(1 + Math.cos((Math.PI * i) / 24)) / 2} />)}</radialGradient></defs>
      {[[0.2, 0.25, 0.11, 0.07], [0.85, 0.4, -0.08, 0.1], [0.5, 0.95, 0.06, -0.09]].map(([x, y, vx, vy], i) =>
        <ellipse key={i} cx={W * (x + 0.14 * Math.sin(t * vx * 3 + i * 2))} cy={H * (y + 0.16 * Math.cos(t * vy * 3 + i))} rx={900 * size} ry={620 * size} fill={`url(#${id})`} />)}</>
      : b.pattern === 'waves' ? <g transform={`rotate(${angle} ${W / 2} ${H / 2})`} fill="none" stroke={color} strokeWidth={2}>
        {Array.from({ length: Math.min(80, Math.ceil(2400 / (90 * size))) }, (_, i) => <path key={i} d={Array.from({ length: 81 }, (_, k) => {
          const x = -400 + k * 34, y = -660 + i * 90 * size + 34 * size * Math.sin(x / (210 * size) - t * 0.6 + i * 0.5);
          return `${k ? 'L' : 'M'}${x} ${y.toFixed(2)}`; }).join('')} />)}</g>
        : <>
          <defs><pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse" patternTransform={b.pattern === 'lines' ? `${tile} rotate(${angle})` : tile}>
            {b.pattern === 'dots' ? <circle cx={cell / 2} cy={cell / 2} r={3 * Math.sqrt(size)} fill={color} /> : <path d={b.pattern === 'grid' ? `M0 0H${cell}M0 0V${cell}` : `M0 0V${cell}`} stroke={color} strokeWidth={3} />}</pattern></defs>
          <rect width={W} height={H} fill={`url(#${id})`} /></>}
  </svg>;
};

export const Background: React.FC<{ color: string; scenes: Scenes }> = ({ color, scenes }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), { now, before, k } = layers(f, scenes);
  if (!before && now.b === NONE) return null;   // nothing chosen: the film draws exactly what it always did
  return <>{[before, now].map((l, i) => l && <div key={i} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: l.b.color ?? color, opacity: i ? k : 1 }}>
    {l.b.image && <Picture b={l.b} file={l.b.image} s={(f - l.from) / fps} />}
    {l.b.pattern && <Pattern b={l.b} id={`backdrop${i}`} s={(f - l.from) / fps} />}</div>)}</>;
};
