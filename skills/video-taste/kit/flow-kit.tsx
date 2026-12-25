/* flow-kit: build a film as ONE continuous take, not scenes + transitions.
   Model: a world (big canvas in px), one camera that travels through it, and persistent objects whose
   shape/position/content are keyframed across the whole film. Things never "cut": they transform.
   All values are pure functions of the frame → deterministic in Remotion. */
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';

export type Ease = (t: number) => number;
export const E = {
  lin: (t: number) => t,
  out: Easing.bezier(0.16, 1, 0.3, 1),        // arrive fast, settle long (expo-ish)
  inOut: Easing.bezier(0.65, 0, 0.35, 1),     // move from rest to rest
  travel: Easing.bezier(0.45, 0, 0.15, 1),    // camera travel: soft start, long glide in
  in: Easing.bezier(0.7, 0, 0.84, 0),         // leave
  snap: Easing.bezier(0.2, 0.9, 0.1, 1),      // UI response
};
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** keyframes: [[frame, value, easeIntoThisKey?], ...]. Holds before first / after last. */
export type Key<V> = [number, V, Ease?];
export const key = (f: number, ks: Key<number>[]): number => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1, e = E.inOut] = ks[i];
    const [f0, v0] = ks[i - 1];
    if (f <= f1) return f1 <= f0 ? v1 : v0 + (v1 - v0) * e((f - f0) / (f1 - f0));
  }
  return ks[ks.length - 1][1];
};
/** keyframed objects (several numbers moving together, e.g. a rect) */
export const keyObj = <T extends Record<string, number>>(f: number, ks: Key<T>[]): T => {
  const out = {} as Record<string, number>;
  for (const k of Object.keys(ks[0][1])) out[k] = key(f, ks.map(([ff, v, e]) => [ff, v[k], e] as Key<number>));
  return out as T;
};
/** smooth path through points with no stops at the inner keys (Catmull-Rom on time-normalised segments).
    Use for camera and travelling objects: "two moves in a row meet without a corner". */
export const spline = (f: number, ks: [number, number][]): number => {
  if (f <= ks[0][0]) return ks[0][1];
  if (f >= ks[ks.length - 1][0]) return ks[ks.length - 1][1];
  let i = 1; while (f > ks[i][0]) i++;
  const p0 = ks[Math.max(0, i - 2)], p1 = ks[i - 1], p2 = ks[i], p3 = ks[Math.min(ks.length - 1, i + 1)];
  const dt = p2[0] - p1[0], t = (f - p1[0]) / dt;
  const m1 = i - 1 === 0 ? 0 : ((p2[1] - p0[1]) / (p2[0] - p0[0])) * dt;          // ease in at the very start
  const m2 = i === ks.length - 1 ? 0 : ((p3[1] - p1[1]) / (p3[0] - p1[0])) * dt;   // ease out at the very end
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
};
export const tw = (f: number, a: number, z: number, from = 0, to = 1, e: Ease = E.inOut) =>
  z <= a ? (f >= z ? to : from) : interpolate(f, [a, z], [from, to], { ...C, easing: e });
export const mixColor = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

/** the camera: `x,y` = world point at frame centre, `zoom`, `rot` (deg). Children use world px.
    blur = optional directional motion blur in px (pass camera speed). */
export const Camera: React.FC<{ x: number; y: number; zoom?: number; rot?: number; w: number; h: number; blur?: { x: number; y: number }; children: React.ReactNode }> =
  ({ x, y, zoom = 1, rot = 0, w, h, blur, children }) => {
    const b = blur && Math.hypot(blur.x, blur.y) > 0.6 ? blur : null;
    const id = b ? `cb${Math.round(b.x)}_${Math.round(b.y)}` : '';
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        {b && <svg width={0} height={0} style={{ position: 'absolute' }}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${Math.abs(b.x)} ${Math.abs(b.y)}`} /></filter></svg>}
        <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, filter: b ? `url(#${id})` : undefined,
          transform: `translate(${w / 2}px, ${h / 2}px) rotate(${rot}deg) scale(${zoom}) translate(${-x}px, ${-y}px)` }}>
          {children}
        </div>
      </AbsoluteFill>
    );
  };
/** camera speed in screen px/frame from a position function, for motion blur (scaled down; 0.35 ≈ 180° shutter look) */
export const camBlur = (f: number, pos: (f: number) => { x: number; y: number; zoom: number }, k = 0.35) => {
  const a = pos(f - 0.5), b = pos(f + 0.5);
  const z = (a.zoom + b.zoom) / 2;
  return { x: (b.x - a.x) * z * k, y: (b.y - a.y) * z * k };
};

/** the persistent hero object: a rounded rect that can be a dot, a pill, a field, a card, a window, a full ground.
    Keyframe x,y (centre), w,h, r (radius) and colour; put content inside and fade it by its own clock. */
export const Blob: React.FC<{ x: number; y: number; w: number; h: number; r: number; fill: string; shadow?: number; border?: string; children?: React.ReactNode; clip?: boolean; style?: React.CSSProperties }> =
  ({ x, y, w, h, r, fill, shadow = 0, border, children, clip = true, style }) => (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: Math.min(r, w / 2, h / 2), background: fill,
      overflow: clip ? 'hidden' : undefined, border,
      boxShadow: shadow ? `0 ${shadow * 0.4}px ${shadow}px rgba(16,24,40,${0.06 + shadow * 0.0012}), 0 1px 2px rgba(16,24,40,.06)` : undefined, ...style }}>
      {children}
    </div>
  );

/** typing that looks human: variable per-char timing from a seed, caret blink when idle */
export const typed = (f: number, start: number, text: string, cps = 22, fps = 30) => {
  if (f < start) return 0;
  let t = start, n = 0;
  while (n < text.length) {
    const ch = text[n];
    const d = (fps / cps) * (ch === ' ' ? 1.5 : 0.7 + ((n * 7919) % 10) / 16);
    if (t + d > f) break;
    t += d; n++;
  }
  return n;
};
export const Caret: React.FC<{ f: number; on: boolean; color?: string; h?: string }> = ({ f, on, color = '#1f5eff', h = '1.05em' }) =>
  <span style={{ display: 'inline-block', width: '0.07em', height: h, background: color, marginLeft: '0.04em', verticalAlign: '-0.16em', opacity: on && Math.floor(f / 15) % 2 === 0 ? 1 : on ? 0 : 0 }} />;

/** words that rise out of a soft blur one by one, sharing one baseline (the line never jumps) */
export const Rise: React.FC<{ f: number; at: number; words: string[]; stagger?: number; dur?: number; style?: React.CSSProperties; accent?: number; accentColor?: string }> =
  ({ f, at, words, stagger = 3, dur = 16, style, accent = -1, accentColor }) => (
    <div style={{ display: 'flex', gap: '0.24em', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const p = tw(f, at + i * stagger, at + i * stagger + dur, 0, 1, E.out);
        return <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 0.35}em)`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, color: i === accent ? accentColor : undefined }}>{w}</span>;
      })}
    </div>
  );

/** macOS-style pointer; moves on an arc between waypoints; press 0..1 */
export const Pointer: React.FC<{ x: number; y: number; press?: number; scale?: number; opacity?: number }> = ({ x, y, press = 0, scale = 1, opacity = 1 }) => (
  <svg width={28 * scale} height={36 * scale} viewBox="0 0 20 26" style={{ position: 'absolute', left: x, top: y, opacity, transform: `scale(${1 - 0.14 * press})`, transformOrigin: '3px 3px', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.22))' }}>
    <path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.5 22.6 L10 15.3 L17 15.3 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
/** stepped time: hold values for (fps/rate) frames. For DECORATION only (boiling outlines, frames, labels): never for read type or the camera. */
export const stepped = (f: number, rate = 10, fps = 30) => Math.floor(f / (fps / rate)) * (fps / rate);
/** a seed that changes `rate` times a second: feed feTurbulence seed or 1–3 px path jitter ("boil") */
export const boil = (f: number, rate = 8, fps = 30) => Math.floor(f / (fps / rate));
/** arc between two points (bulge as a fraction of distance, + = left of travel) */
export const arc = (p: number, a: [number, number], b: [number, number], bulge = 0.18): [number, number] => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const cx = mx - dy * bulge, cy = my + dx * bulge;
  const q = 1 - p;
  return [q * q * a[0] + 2 * q * p * cx + p * p * b[0], q * q * a[1] + 2 * q * p * cy + p * p * b[1]];
};
