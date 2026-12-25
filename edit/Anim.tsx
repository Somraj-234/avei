/* Animations chosen in the film editor for one text, on top of whatever the film already does with it. Worked out from the frame, so preview and render are the same. */
import { createElement, type CSSProperties, type ReactNode } from 'react';
import { Easing, useVideoConfig } from 'remotion';
import { useSource } from './Cut';
import type { Anim } from './index';

const EASE: Record<string, (k: number) => number> = { smooth: Easing.bezier(0.23, 1, 0.32, 1), even: Easing.bezier(0.77, 0, 0.175, 1), linear: (k) => k, bounce: (k) => 1 - Math.exp(-6 * k) * Math.cos(9 * k) * (1 - k) };
const WAY = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const SECONDS = 0.7;   // one entrance at speed 1
export const LOOPS = new Set(['float', 'pulse', 'sway']);
type Look = { o: number; x: number; y: number; s: number; r: number; b: number; clip?: string };
const still: Look = { o: 1, x: 0, y: 0, s: 1, r: 0, b: 0 };
const curve = (a: Anim) => (Array.isArray(a.ease) ? Easing.bezier(...a.ease) : EASE[a.ease ?? 'smooth']);

/** t = seconds since the animation's start */
const lookOf = (a: Anim, t: number): Look => {
  const speed = a.speed ?? 1, amount = a.amount ?? 1, [wx, wy] = WAY[a.way ?? 'up'];
  if (LOOPS.has(a.kind)) {
    const w = Math.sin((t * speed * Math.PI * 2) / 3);
    if (a.kind === 'float') return { ...still, x: wx * 10 * amount * w, y: wy * 10 * amount * w };
    return a.kind === 'pulse' ? { ...still, s: 1 + 0.03 * amount * (1 + w) } : { ...still, r: 2 * amount * w };
  }
  if (t < -1) return still;   // the same words in an earlier scene are left alone
  const raw = Math.max(0, Math.min(1, (t * speed) / SECONDS)), k = curve(a)(raw), shown = Math.min(1, raw * 2.5);
  switch (a.kind) {
    case 'slide': return { ...still, o: shown, x: -wx * 80 * amount * (1 - k), y: -wy * 80 * amount * (1 - k) };
    case 'grow': return { ...still, o: shown, s: 1 - 0.25 * amount * (1 - k) };
    case 'blur': return { ...still, o: shown, b: 24 * amount * Math.max(0, 1 - k) };
    case 'turn': return { ...still, o: shown, r: (wx || wy) * -14 * amount * (1 - k) };
    case 'wipe': { const left = `${(100 * Math.max(0, 1 - k)).toFixed(2)}%`, side = { right: `-20% ${left} -20% -5%`, left: `-20% -5% -20% ${left}`, down: `-20% -5% ${left} -5%`, up: `${left} -5% -20% -5%` }[a.way ?? 'right']; return { ...still, o: raw ? 1 : 0, clip: raw < 1 ? `inset(${side})` : undefined }; }
    default: return { ...still, o: raw };   // fade
  }
};
const join = (all: Look[]): Look => all.reduce((a, b) => ({ o: a.o * b.o, x: a.x + b.x, y: a.y + b.y, s: a.s * b.s, r: a.r + b.r, b: a.b + b.b, clip: a.clip ?? b.clip }), still);
const css = (l: Look, own: CSSProperties = {}): CSSProperties => {
  const [x, y] = String(own.translate ?? '0 0').split(' ').map(parseFloat);
  return { ...own, opacity: Number(own.opacity ?? 1) * l.o, translate: `${x + l.x}px ${(y || 0) + l.y}px`, scale: String(l.s), rotate: `${l.r}deg`, ...(l.b > 0.05 && { filter: `${own.filter ?? ''} blur(${l.b}px)`.trim() }), ...(l.clip && !own.clipPath && { clipPath: l.clip }) };
};

type Props = { as: string; anims: Anim[]; style?: CSSProperties; children?: ReactNode; [k: string]: unknown };
export const Animated = ({ as, anims, style, children, ...rest }: Props) => {
  const f = useSource(), { fps } = useVideoConfig(), at = (a: Anim) => (LOOPS.has(a.kind) ? f / fps : (f - (a.start ?? 0)) / fps - (a.delay ?? 0));
  const inline: CSSProperties = as === 'span' && !style?.display && !style?.position ? { display: 'inline-block' } : {};
  // one after another: every letter or word runs the entrances a little later than the one before it
  const split = typeof children === 'string' ? anims.find((a) => a.each) : undefined;
  if (!split) return createElement(as, { ...rest, style: css(join(anims.map((a) => lookOf(a, at(a)))), { ...inline, ...style }) }, children);
  const whole = anims.filter((a) => !a.each), parts = anims.filter((a) => a.each), gap = (a: Anim) => (a.each === 'letter' ? 0.03 : 0.09) / (a.speed ?? 1);
  let n = 0;
  const words = (children as string).split(/(\s+)/).map((w, i) => {
    if (!w.trim()) return w;
    const piece = (text: string, key: number) => { const k = n++; return createElement('span', { key, style: css(join(parts.map((a) => lookOf(a, at(a) - (LOOPS.has(a.kind) ? 0.15 * k : gap(a) * k)))), { display: 'inline-block', whiteSpace: 'pre' }) }, text); };
    return split.each === 'word' ? piece(w, i) : createElement('span', { key: i, style: { display: 'inline-block', whiteSpace: 'nowrap' } }, [...w].map(piece));
  });
  return createElement(as, { ...rest, 'data-pieces': '', style: css(join(whole.map((a) => lookOf(a, at(a)))), { ...inline, ...style }) }, words);
};
