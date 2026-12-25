/* video-taste kit: drop-in Remotion building blocks measured from reference films.
   Copy this file into src/ of any Remotion 4 project. Only depends on `remotion` + React.
   Every component takes `f` = the frame local to its own clock (pass useCurrentFrame() - start),
   so pieces stay deterministic and composable. Default durations assume 30 fps; scale with `fps/30`.
   See ../references/transitions.md for where each move comes from and when to use it. */
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, interpolateColors, random } from 'remotion';

/* ───────────── timing ───────────── */
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const OUT = Easing.bezier(0.23, 1, 0.32, 1);        // arrivals (Emil ease-out)
export const IN = Easing.bezier(0.6, 0, 1, 1);             // exits, dives
export const IO = Easing.bezier(0.77, 0, 0.175, 1);        // camera, morphs
export const WAVE = Easing.out(Easing.poly(1.6));          // theme wave: 40% of distance in first 30% of time
export const PANEL = Easing.bezier(0.75, 0, 0.05, 1);      // panel wipe-up: hard accel, long soft tail (Whop)
/** guarded tween: never crashes on a zero/negative range. NOTE: eases with IO by default; pass LIN for linear (volume ramps, progress). */
export const T = (f: number, a: number, z: number, from = 0, to = 1, e: (t: number) => number = IO) =>
  z <= a ? (f >= z ? to : from) : interpolate(f, [a, z], [from, to], { ...C, easing: e });
export const LIN = (t: number) => t;
export const K = (f: number, xs: number[], ys: number[]) => interpolate(f, xs, ys, C);
/** beat grid: b(n) = frame of beat n. Measure bpm+offset from the track (tools/audio.py), never guess. */
export const beatGrid = (bpm: number, fps: number, offsetFrames = 0) => (n: number) => Math.round(offsetFrames + (n * fps * 60) / bpm);
/** 0→1 press pulse around a click frame (use for button scale 1→0.96 and accent fill) */
export const press = (f: number, at: number) => T(f, at - 3, at, 0, 1, OUT) * (1 - T(f, at + 1, at + 8, 0, 1, OUT));
export const rnd = (i: number, k = 0) => random(`tk-${i}-${k}`);

/* ───────────── fonts: measure only after they load (else words overlap) ───────────── */
export const useFontsReady = (specs: string[]) => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all(specs.map((s) => document.fonts.load(s))).then(() => continueRender(handle)); }, [handle]);
};
let _ctx: CanvasRenderingContext2D | null = null;
/** text width incl. letter-spacing (canvas ignores it). ls in em. */
export const measure = (t: string, size: number, weight: number, family: string, ls = 0) => {
  _ctx ??= document.createElement('canvas').getContext('2d')!;
  _ctx.font = `${weight} ${size}px ${family}`;
  return _ctx.measureText(t).width + ls * size * t.length;
};

/* ───────────── texture & punctuation ───────────── */
/** film grain: animated turbulence, 4–8% for paper, 8–14% for archival footage */
export const Grain: React.FC<{ f: number; opacity?: number; blend?: React.CSSProperties['mixBlendMode'] }> = ({ f, opacity = 0.06, blend = 'multiply' }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity, mixBlendMode: blend }}>
    <svg width="100%" height="100%"><filter id={`g${f % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter={`url(#g${f % 8})`} /></svg>
  </AbsoluteFill>
);
/** single-frame flash(es): chapter marker. frames = list of local frames that are solid colour. Keep ≤3 flashes/s. */
export const Flash: React.FC<{ f: number; frames: number[]; color?: string }> = ({ f, frames, color = '#f8f8f6' }) =>
  frames.includes(f) ? <AbsoluteFill style={{ background: color }} /> : null;
/** directional (horizontal) motion smear for whips/slams: amount in px */
export const Smear: React.FC<{ amount: number; children: React.ReactNode; vertical?: boolean }> = ({ amount, children, vertical }) => {
  const id = `sm${Math.round(amount)}${vertical ? 'v' : 'h'}`;
  if (amount < 0.3) return <>{children}</>;
  return (<>
    <svg width={0} height={0} style={{ position: 'absolute' }}><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={vertical ? `0 ${amount}` : `${amount} 0`} /></filter></svg>
    <div style={{ filter: `url(#${id})` }}>{children}</div>
  </>);
};

/* ───────────── type ───────────── */
/** premium line entrance: letter-spacing −0.12em→0, scaleX .8→1, blur 12→0 (Whop "You earned it") ~13f */
export const TrackingReveal: React.FC<{ f: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, dur = 13, children, style }) => {
  const p = T(f, 0, dur, 0, 1, Easing.out(Easing.exp));
  return <div style={{ letterSpacing: `${-0.12 * (1 - p)}em`, transform: `scaleX(${0.8 + 0.2 * p})`, filter: p < 1 ? `blur(${12 * (1 - T(f, 0, dur * 0.6, 0, 1, OUT))}px)` : undefined, opacity: T(f, 0, 3), whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
/** line rises from below out of a heavy blur (Whop tagline) ~8f */
export const BlurRise: React.FC<{ f: number; dur?: number; dist?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, dur = 8, dist = 0.25, children, style }) => {
  const p = T(f, 0, dur, 0, 1, OUT);
  return <div style={{ transform: `translateY(${(1 - p) * dist * 100}%)`, filter: p < 1 ? `blur(${30 * (1 - p)}px)` : undefined, opacity: T(f, 0, dur * 0.5), ...style }}>{children}</div>;
};
/** word-by-word on a fixed centre: each word gets {t, at}; ghost→ink fade over 2f (light) or hard (hype). */
export const WordBuild: React.FC<{ f: number; words: { t: string; at: number; accent?: boolean }[]; ink?: string; accent?: string; ghost?: boolean; gap?: string; style?: React.CSSProperties }> =
  ({ f, words, ink = '#16181d', accent = '#3b5bfd', ghost = true, gap = '0.26em', style }) => (
    <div style={{ display: 'flex', gap, justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>
      {words.map((w, i) => {
        const o = f < w.at ? 0 : ghost ? T(f, w.at, w.at + 2, 0.45, 1, (t) => t) : 1;
        return <span key={i} style={{ opacity: o, color: w.accent ? accent : ink }}>{w.t}</span>;
      })}
    </div>
  );
/** slot roll: same position, items swap by rolling up with vertical blur (name montage, odometer feel).
    items[i].at = frame item i lands. Each swap ~7f. */
export const SlotRoll: React.FC<{ f: number; items: { t: React.ReactNode; at: number; color?: string }[]; dur?: number; style?: React.CSSProperties }> = ({ f, items, dur = 7, style }) => {
  let cur = -1; items.forEach((it, i) => { if (f >= it.at) cur = i; });
  return (
    <span style={{ position: 'relative', display: 'inline-block', verticalAlign: 'bottom', overflow: 'hidden', paddingBottom: '0.12em', ...style }}>
      {items.map((it, i) => {
        if (i !== cur && i !== cur - 1) return null;
        const p = T(f, items[cur].at, items[cur].at + dur, 0, 1, OUT);
        const y = i === cur ? (1 - p) * 0.55 : -p * 0.55;
        const o = i === cur ? p : 1 - p;
        if (cur === 0 && i === cur && f >= it.at + dur) return <span key={i} style={{ color: it.color }}>{it.t}</span>;
        return <span key={i} style={{ position: i === cur ? 'relative' : 'absolute', left: 0, top: 0, display: 'inline-block', color: it.color, transform: `translateY(${y}em)`, opacity: o, filter: o < 1 ? `blur(${4 * (1 - o)}px)` : undefined }}>{it.t}</span>;
      })}
    </span>
  );
};
/** count-up landing on an honest number. ease in-out cubic, optional glow that clears in the first 6f. */
export const Counter: React.FC<{ f: number; from: number; to: number; dur?: number; decimals?: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> =
  ({ f, from, to, dur = 40, decimals = 0, prefix = '', suffix = '', style }) => {
    const v = T(f, 0, dur, from, to, Easing.inOut(Easing.cubic));
    const s = v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return <span style={{ fontVariantNumeric: 'tabular-nums', textShadow: `0 0 ${30 * (1 - T(f, 0, 6))}px currentColor`, ...style }}>{prefix}{s}{suffix}</span>;
  };
/** odometer: each digit rolls (old up + blur, new from below), digits change right→left with 2f stagger */
export const Odometer: React.FC<{ f: number; values: { v: string; at: number }[]; dur?: number; style?: React.CSSProperties }> = ({ f, values, dur = 8, style }) => {
  let cur = 0; values.forEach((x, i) => { if (f >= x.at) cur = i; });
  const now = values[cur].v, prev = values[Math.max(0, cur - 1)].v;
  return (
    <span style={{ display: 'inline-flex', fontVariantNumeric: 'tabular-nums', ...style }}>
      {now.split('').map((ch, i) => {
        const changed = cur > 0 && prev[i] !== ch;
        const st = values[cur].at + (now.length - 1 - i) * 2;
        const p = changed ? T(f, st, st + dur, 0, 1, OUT) : 1;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', paddingBottom: '0.1em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 100}%)`, filter: p < 1 ? `blur(${3 * (1 - p)}px)` : undefined }}>{ch}</span>
            {changed && p < 1 && <span style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${-p * 100}%)`, opacity: 1 - p, filter: `blur(${3 * p}px)` }}>{prev[i]}</span>}
          </span>
        );
      })}
    </span>
  );
};
/** typewriter with a grey ghost of the next letter (Yuddle). cps chars per second. */
export const Typewriter: React.FC<{ f: number; text: string; cps?: number; fps?: number; ghost?: string; caret?: boolean; style?: React.CSSProperties }> =
  ({ f, text, cps = 18, fps = 30, ghost = 'rgba(0,0,0,0.28)', caret = true, style }) => {
    const n = Math.max(0, Math.min(text.length, Math.floor((f * cps) / fps)));
    const done = n >= text.length;
    return (<span style={{ whiteSpace: 'pre', ...style }}>{text.slice(0, n)}{!done && <span style={{ color: ghost }}>{text[n]}</span>}
      {caret && <span style={{ opacity: done ? (Math.floor(f / (fps / 2)) % 2 ? 0 : 1) : 1, borderRight: '0.06em solid currentColor', marginLeft: '0.04em' }} />}</span>);
  };
/** QuiverAI karaoke: words wait as dashed outlines on a dashed guide and fill solid at their frame.
    Needs fonts loaded before render (useFontsReady). size in px. */
export const KaraokeLine: React.FC<{ f: number; words: { t: string; at: number; accent?: boolean }[]; size: number; family: string; weight?: number; ink?: string; outline?: string; accent?: string; ls?: number }> =
  ({ f, words, size, family, weight = 400, ink = '#16181d', outline = '#9a9ca3', accent = '#3b5bfd', ls = -0.02 }) => {
    const gap = size * 0.27; let x = 0;
    const lay = words.map((w) => { const wd = measure(w.t, size, weight, family, ls); const r = { x, wd }; x += wd + gap; return r; });
    const total = x - gap, g = T(f, 0, 12, 0, 1, OUT);
    return (
      <svg width={total} height={size * 1.4} style={{ overflow: 'visible' }}>
        <line x1={total / 2 - (total / 2 + 24) * g} x2={total / 2 + (total / 2 + 24) * g} y1={size * 1.16} y2={size * 1.16} stroke={outline} strokeDasharray="4 6" opacity={0.7} />
        {words.map((w, i) => {
          const p = T(f, w.at, w.at + 9, 0, 1, OUT);
          return <text key={i} x={lay[i].x} y={size} fontFamily={family} fontWeight={weight} fontSize={size} style={{ letterSpacing: `${ls}em` }}
            fill={w.accent ? accent : ink} fillOpacity={p} stroke={outline} strokeOpacity={(1 - p) * g} strokeWidth={1.1} strokeDasharray="3 3.5"
            transform={`translate(0 ${(1 - p) * size * 0.05})`}>{w.t}</text>;
        })}
      </svg>
    );
  };
/** object INSIDE the sentence: parts are strings or nodes. Resets type metrics on the slot so UI inside
    big type isn't crushed (inherit letter-spacing/weight bug). */
export const InlineSentence: React.FC<{ parts: (string | { node: React.ReactNode; key: string })[]; gap?: string; style?: React.CSSProperties }> = ({ parts, gap = '0.25em', style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>
    {parts.map((p, i) => typeof p === 'string' ? <span key={i}>{p}</span>
      : <span key={p.key} style={{ display: 'inline-flex', letterSpacing: 'normal', fontWeight: 400, lineHeight: 1.2, fontSize: 'initial' }}>{p.node}</span>)}
  </div>
);
/** caret blinks twice, then a selection fill sweeps over the word and inverts it (Grok "You make the call") */
export const SelectSweep: React.FC<{ f: number; children: string; color?: string; ink?: string; on?: string; caretFrames?: number; sweep?: number }> =
  ({ f, children, color = '#0b69fc', ink = '#16181d', on = '#fff', caretFrames = 16, sweep = 10 }) => {
    const p = T(f, caretFrames, caretFrames + sweep, 0, 1, OUT);
    const caretOn = f < caretFrames && Math.floor(f / 4) % 2 === 0;
    return (
      <span style={{ position: 'relative', display: 'inline-block' }}>
        <span style={{ position: 'absolute', left: '-0.04em', top: '-0.06em', bottom: '-0.06em', width: `calc(${p * 100}% + 0.08em)`, background: color, borderRadius: '0.06em' }} />
        {caretOn && <span style={{ position: 'absolute', left: '-0.06em', top: '0.02em', bottom: '0.02em', width: '0.05em', background: color }} />}
        <span style={{ position: 'relative', color: p > 0.5 ? on : ink, transition: 'none' }}>{children}</span>
      </span>
    );
  };
/** solid accent box behind one keyword, snapped on (no tween) `delay` frames after the line settles (dusk bot) */
export const HighlightBox: React.FC<{ f: number; at: number; color?: string; on?: string; children: React.ReactNode }> = ({ f, at, color = '#3b5bfd', on = '#fff', children }) => (
  <span style={{ background: f >= at ? color : 'transparent', color: f >= at ? on : undefined, padding: '0 0.12em', margin: '0 -0.04em', borderRadius: '0.05em' }}>{children}</span>
);

/* ───────────── UI gestures ───────────── */
/** design-tool selection: 1px accent border + 4 square corner handles. Animate x/y/w/h to make it a transition
    (grow it to fill frame and swap its fill = the QuiverAI selection zoom-through). */
export const SelectionBox: React.FC<{ x: number; y: number; w: number; h: number; color?: string; handle?: number; fill?: string; opacity?: number }> =
  ({ x, y, w, h, color = '#4f7ce7', handle = 8, fill = 'transparent', opacity = 1 }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `1px solid ${color}`, background: fill, opacity }}>
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: `calc(${a * 100}% - ${handle / 2}px)`, top: `calc(${b * 100}% - ${handle / 2}px)`, width: handle, height: handle, background: '#fff', border: `1px solid ${color}` }} />
      ))}
    </div>
  );
/** macOS arrow cursor; s = press amount (0..1) shrinks it slightly. Drive x/y with T() between waypoints (IO ease). */
export const Cursor: React.FC<{ x: number; y: number; s?: number; size?: number; opacity?: number }> = ({ x, y, s = 0, size = 34, opacity = 1 }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 20 26" style={{ position: 'absolute', left: x, top: y, opacity, transform: `scale(${1 - 0.12 * s})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.25))' }}>
    <path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.5 22.6 L10 15.3 L17 15.3 Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
/** depth-of-field focus: wrap unrelated UI; amount 0..1 → blur 6px + dim to 35% (u2 dossier hover) */
export const Defocus: React.FC<{ amount: number; children: React.ReactNode; blur?: number }> = ({ amount, children, blur = 6 }) =>
  <div style={{ filter: amount > 0 ? `blur(${blur * amount}px) brightness(${1 - 0.65 * amount})` : undefined }}>{children}</div>;

/* ───────────── state swaps & transitions ───────────── */
/** INLINE only (wraps text/UI, sizes to content; for full-frame scenes use PushBlurCut). never-both-sharp state swap: old blurs up + fades, new arrives from blur. ~12f @30. Same centre, no movement. */
export const BlurSwap: React.FC<{ f: number; at: number; dur?: number; from: React.ReactNode; to: React.ReactNode }> = ({ f, at, dur = 10, from, to }) => {
  const a = T(f, at, at + dur * 0.7, 0, 1, IN), b = T(f, at + dur * 0.4, at + dur, 0, 1, OUT);
  return (
    <div style={{ position: 'relative', display: 'grid' }}>
      {a < 1 && <div style={{ gridArea: '1/1', filter: a > 0 ? `blur(${14 * a}px)` : undefined, opacity: 1 - a }}>{from}</div>}
      {b > 0 && <div style={{ gridArea: '1/1', filter: b < 1 ? `blur(${10 * (1 - b)}px)` : undefined, opacity: b }}>{to}</div>}
    </div>
  );
};
/** push-blur cut: old scene scales 1→1.15, blurs, fades (6f); new scene resolves from blur 20 (8f). */
export const PushBlurCut: React.FC<{ f: number; at: number; from: React.ReactNode; to: React.ReactNode }> = ({ f, at, from, to }) => {
  const o = T(f, at, at + 6, 0, 1, IN), n = T(f, at + 5, at + 13, 0, 1, OUT);
  return (<AbsoluteFill>
    {o < 1 && <AbsoluteFill style={{ transform: `scale(${1 + 0.15 * o})`, filter: o > 0 ? `blur(${10 * o}px)` : undefined, opacity: 1 - o }}>{from}</AbsoluteFill>}
    {f >= at + 5 && <AbsoluteFill style={{ filter: n < 1 ? `blur(${20 * (1 - n)}px)` : undefined, opacity: n }}>{to}</AbsoluteFill>}
  </AbsoluteFill>);
};
/** panel wipe-up carrying the next scene; curve measured from Whop (19f @25 ≈ 23f @30). */
export const PanelWipe: React.FC<{ f: number; at: number; dur?: number; from: React.ReactNode; to: React.ReactNode; dir?: 'up' | 'left' }> = ({ f, at, dur = 23, from, to, dir = 'up' }) => {
  const p = T(f, at, at + dur, 0, 1, PANEL);
  const tr = dir === 'up' ? `translateY(${(1 - p) * 100}%)` : `translateX(${(1 - p) * 100}%)`;
  return (<AbsoluteFill>{from}{f >= at && <AbsoluteFill style={{ transform: tr }}>{to}</AbsoluteFill>}</AbsoluteFill>);
};
/** theme wave (Blissful prism wave): new layer revealed by a disc growing from the clicked control.
    ox/oy in px. dur 26f@60 = 13f@30 (433ms). Halo = warm light ring riding the edge; grain = stipple on the edge.
    reverse=true plays the literal time-reverse (ease-in) to go back. */
export const ThemeWave: React.FC<{ f: number; at: number; dur?: number; ox: number; oy: number; w: number; h: number; from: React.ReactNode; to: React.ReactNode; halo?: string; reverse?: boolean; feather?: number }> =
  ({ f, at, dur = 13, ox, oy, w, h, from, to, halo = '#fde4c6', reverse = false, feather = 26 }) => {
    const R = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + feather * 4;
    const t = T(f, at, at + dur, 0, 1, (x) => x);
    const k = reverse ? 1 - Easing.in(Easing.poly(1.6))(t) : WAVE(t);
    const r = R * k;
    const live = t > 0 && t < 1;
    const mask = `radial-gradient(circle at ${ox}px ${oy}px, #000 ${Math.max(0, r - feather)}px, transparent ${r + feather}px)`;
    return (
      <AbsoluteFill>
        {from}
        {r > 0 && <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>{to}</AbsoluteFill>}
        {live && <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'multiply', background: `radial-gradient(circle at ${ox}px ${oy}px, transparent ${r}px, ${halo} ${r + feather * 2.5}px, transparent ${r + feather * 6}px)` }} />}
        {live && <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.5, WebkitMaskImage: `radial-gradient(circle at ${ox}px ${oy}px, transparent ${r - feather * 2}px, #000 ${r}px, transparent ${r + feather * 2}px)` }}><Grain f={f} opacity={1} blend="overlay" /></AbsoluteFill>}
      </AbsoluteFill>
    );
  };
/** iridescent bloom wipe (spec: theme-transition-spec). Spectral ring rises from below-centre; old blurs out behind
    the edge, new focus-pulls in. dur ≈ 0.75s of readable swap. Tint the ring toward the new state's accent. */
export const BloomWipe: React.FC<{ f: number; at: number; w: number; h: number; from: React.ReactNode; to: React.ReactNode; dur?: number; stops?: string[] }> =
  ({ f, at, w, h, from, to, dur = 18, stops = ['#3b5bfd', '#9db0ff', '#f4f4f2', '#fde4c6', '#f5a35c'] }) => {  // accent → paper → warm halo (house). The original Pinterest ring was violet/cyan/pink: only with explicit permission.
    const cx = w / 2, cy = h * 1.15, R = Math.hypot(w / 2, cy) * 1.05;
    const pre = T(f, at - 6, at, 0, 1, (x) => x);                 // anticipation: aberration + bottom blur
    const p = T(f, at, at + dur, 0, 1, Easing.bezier(0.55, 0, 0.25, 1));
    const r = R * p, band = h * 0.08;
    const focus = T(f, at + dur * 0.55, at + dur * 1.3, 0, 1, OUT);
    const ring = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${r - band * 1.6}px, ${stops[0]} ${r - band}px, ${stops[1]} ${r - band * 0.5}px, ${stops[2]} ${r}px, ${stops[3]} ${r + band * 0.5}px, ${stops[4]} ${r + band}px, transparent ${r + band * 1.8}px)`;
    const oldMask = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${r - band}px, #000 ${r + band}px)`;
    const newMask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${r - band}px, transparent ${r + band}px)`;
    const ab = 6 * pre * (1 - p);
    return (
      <AbsoluteFill>
        {p < 1 && <AbsoluteFill style={{ WebkitMaskImage: p > 0 ? oldMask : undefined, maskImage: p > 0 ? oldMask : undefined, filter: `blur(${28 * p + 3 * pre}px)`, textShadow: ab > 0.2 ? `${-ab}px 0 rgba(255,80,40,.55), ${ab}px 0 rgba(40,120,255,.55)` : undefined }}>{from}</AbsoluteFill>}
        {p > 0 && <AbsoluteFill style={{ WebkitMaskImage: p < 1 ? newMask : undefined, maskImage: p < 1 ? newMask : undefined, filter: focus < 1 ? `blur(${18 * (1 - focus)}px)` : undefined, transform: `scale(${1.015 - 0.015 * focus})` }}>{to}</AbsoluteFill>}
        {p > 0 && p < 1 && <AbsoluteFill style={{ background: ring, mixBlendMode: 'screen', filter: 'blur(20px)', opacity: Math.min(1, p * 4) * (1 - T(p, 0.8, 1)) }} />}
      </AbsoluteFill>
    );
  };
/** pixel-dissolve wipe (dusk bot): ~30px blocks, ragged dithered front, ease-in ~17f @30.
    dir: 'x' left→right, 'diag' top-right→bottom-left. Re-skin cells with a brand glyph for a branded wipe. */
export const PixelWipe: React.FC<{ f: number; at: number; w: number; h: number; from: React.ReactNode; to: React.ReactNode; dur?: number; cell?: number; dir?: 'x' | 'diag'; seed?: number }> =
  ({ f, at, w, h, from, to, dur = 17, cell = 30, dir = 'x', seed = 1 }) => {
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    const p = T(f, at, at + dur, -0.2, 1.2, Easing.in(Easing.cubic));
    if (f < at) return <AbsoluteFill>{from}</AbsoluteFill>;
    if (p >= 1.2) return <AbsoluteFill>{to}</AbsoluteFill>;
    const id = `pw${seed}`;
    const rects: React.ReactNode[] = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const base = dir === 'x' ? x / cols : ((cols - x) / cols + y / rows) / 2;
      const thr = base + (random(`${seed}-${x}-${y}`) - 0.5) * 0.35;
      if (p > thr) rects.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell + 0.5} height={cell + 0.5} fill="#fff" />);
    }
    return (
      <AbsoluteFill>
        {from}
        <svg width={0} height={0} style={{ position: 'absolute' }}><mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>{rects}</mask></svg>
        <AbsoluteFill style={{ mask: `url(#${id})`, WebkitMask: `url(#${id})` }}>{to}</AbsoluteFill>
      </AbsoluteFill>
    );
  };
/** split-half shuffle cut: left/right halves flip old/new out of phase for ~12f (a stutter that previews the next scene) */
export const SplitShuffle: React.FC<{ f: number; at: number; from: React.ReactNode; to: React.ReactNode; step?: number }> = ({ f, at, from, to, step = 2 }) => {
  const pattern = [[1, 0], [1, 0], [0, 1], [0, 1], [0, 1], [1, 1]];
  if (f < at) return <AbsoluteFill>{from}</AbsoluteFill>;
  const k = Math.floor((f - at) / step);
  if (k >= pattern.length) return <AbsoluteFill>{to}</AbsoluteFill>;
  const [l, r] = pattern[k];
  return (<AbsoluteFill>
    <AbsoluteFill style={{ clipPath: 'inset(0 50% 0 0)' }}>{l ? to : from}</AbsoluteFill>
    <AbsoluteFill style={{ clipPath: 'inset(0 0 0 50%)' }}>{r ? to : from}</AbsoluteFill>
  </AbsoluteFill>);
};
/** zoom-blur whip: outgoing pushes 1→1.4 + 5° with growing blur; the cut lands inside the blur; incoming clears 20→0 in 2f */
export const ZoomWhip: React.FC<{ f: number; at: number; from: React.ReactNode; to: React.ReactNode; dur?: number }> = ({ f, at, from, to, dur = 6 }) => {
  if (f < at + dur) {
    const p = T(f, at, at + dur, 0, 1, Easing.in(Easing.cubic));
    return <AbsoluteFill style={{ transform: `scale(${1 + 0.4 * p}) rotate(${5 * p}deg)`, filter: p > 0 ? `blur(${30 * p}px)` : undefined }}>{from}</AbsoluteFill>;
  }
  const q = T(f, at + dur, at + dur + 3, 0, 1, OUT);
  return <AbsoluteFill style={{ filter: q < 1 ? `blur(${20 * (1 - q)}px)` : undefined }}>{to}</AbsoluteFill>;
};
/** shared-element morph helper: lerp a rect (x,y,w,h) between two layouts. Use for avatar→logo, selection→bg, card→fullscreen. */
export const lerpRect = (p: number, a: [number, number, number, number], b: [number, number, number, number]) =>
  a.map((v, i) => v + (b[i] - v) * p) as [number, number, number, number];
/** camera: one wrapper for push/drift/tilt. Never fully still: add drift (≈1–2%/s scale). */
export const Camera: React.FC<{ scale?: number; x?: number; y?: number; rx?: number; ry?: number; rz?: number; persp?: number; origin?: string; children: React.ReactNode }> =
  ({ scale = 1, x = 0, y = 0, rx = 0, ry = 0, rz = 0, persp = 1600, origin = '50% 50%', children }) => (
    <AbsoluteFill style={{ perspective: persp }}>
      <AbsoluteFill style={{ transformOrigin: origin, transform: `translate(${x}px, ${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
/** colour flip helper for words that land in accent then settle to ink (Whop slam: orange→white over 5f) */
export const settleColor = (f: number, at: number, from: string, to: string, dur = 5) => interpolateColors(f, [at, at + dur], [from, to]);

/** fly-through: camera dives exponentially into a circular "hole" at (x,y) (a letter counter, a dot, a lens, a logo zero); r must fit INSIDE the shape (use its smallest half-width) and x/y must be measured from a still, not guessed;
    the hole IS the next scene. p 0→1 over ~20f with IN. k = final scale (≥ frame diagonal / hole radius).
    Give `to` the same background the hole shows so the seam vanishes; align the next scene's key shape with the hole centre. */
export const FlyThrough: React.FC<{ f: number; at: number; dur?: number; x: number; y: number; r: number; w: number; h: number; from: React.ReactNode; to: React.ReactNode; toBg: string; k?: number }> =
  ({ f, at, dur = 20, x, y, r, w, h, from, to, toBg, k }) => {
    const K_ = k ?? (Math.hypot(w, h) / r) * 1.2;
    const p = T(f, at, at + dur, 0, 1, IN);
    if (p >= 1) return <AbsoluteFill>{to}</AbsoluteFill>;
    const s = Math.pow(K_, p);                       // exponential = constant perceived speed
    const R = r * s;
    const nx = x, ny = y;                            // zoom origin stays fixed on screen
    const inner = 1 / K_ * s;                        // next scene grows from 1/K to 1
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>{from}</AbsoluteFill>
        {p > 0 && <AbsoluteFill style={{ clipPath: `circle(${R}px at ${nx}px ${ny}px)`, background: toBg }}>{/* toBg hides the shrunken next-scene's edges */}
          <AbsoluteFill style={{ transform: `scale(${inner})`, transformOrigin: `${x}px ${y}px` }}>{to}</AbsoluteFill>
        </AbsoluteFill>}
      </AbsoluteFill>
    );
  };
/** constant-shape match cut (archetype E): one shape stays fixed on screen while worlds hard-cut around it on beats.
    cuts[i] = frame world i starts. Render the shape yourself on top so it never jumps. */
export const MatchCuts: React.FC<{ f: number; cuts: number[]; worlds: React.ReactNode[]; constant?: React.ReactNode }> = ({ f, cuts, worlds, constant }) => {
  let i = 0; cuts.forEach((c, j) => { if (f >= c) i = j; });
  return <AbsoluteFill>{worlds[i]}{constant}</AbsoluteFill>;
};
