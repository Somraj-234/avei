/* Identity film. One dot thinks out loud: it asks a question, becomes a shape, a pattern, a letter, a palette, and at the end a wall of posters. White spec sheet, hairlines, small labels.
   Change first: the words and COLOURS. The big letter is the first letter of the name. Beats: 120 a minute, b(1) = 15 frames. */
import React from 'react';
import { t } from 'film-edit';
import { cueList, Dot, hop, io, keyCues, lin, makeComponent, Name, nameFits, SANS, spring, squash, stopOf, tw, useF, wide, Words } from './kit';
import { made } from './film';

const INK = '#111214', SOFT = '#7b7b78', HAIR = '#c9c9c5', PAPER = '#fbfbfa';
const COLOURS: [string, string][] = [['#1f5eff', t('Signal')], ['#8fd0ff', t('Sky')], ['#f3c33c', t('Sun')], ['#17352b', t('Forest')]];
const QUESTION = t('What do we stand for?'), VALUES = [t('Simple'), t('Open'), t('Precise'), t('Alive')], WEIGHTS = [t('Regular'), t('Medium'), t('Semibold')], NAME = t('Your product');
const b = (n: number) => n * 15;
const T = { type: b(1.5), wipe: b(6), shape: b(8), field: b(13), letter: b(21), solid: b(23.5), weights: b(26), palette: b(29.5), wall: b(34.5), fold: b(40), name: b(42.5), tag: b(44.5), cta: b(46.5) };
export const LEN = b(52);
export const SCENES: [number, string][] = [[0, 'Question'], [T.shape, 'Shape'], [T.field, 'Pattern'], [T.letter, 'Letter'], [T.palette, 'Palette'], [T.wall, 'Posters'], [T.fold, 'Name']];
const step = Math.min(3, (T.wipe - 16 - T.type) / QUESTION.length), SIZE = 92;
const LABELS: [number, string][] = [[0, 'Question'], [T.shape, 'Shape'], [T.field, 'Pattern'], [T.letter, 'Letter'], [T.weights, 'Weight'], [T.palette, 'Colour']];

const Label: React.FC<{ f: number }> = ({ f }) => { const i = LABELS.findLastIndex(([at]) => at <= f), g = tw(f, T.wall - 14, T.wall - 6, 1, 0, lin); return <div style={{ opacity: g, fontSize: 20, color: SOFT }}><div style={{ position: 'absolute', left: 64, top: 48 }}>{String(i + 1).padStart(2, '0')}</div><div style={{ position: 'absolute', left: 0, width: 1920, top: 48, textAlign: 'center' }}>{LABELS[i][1]}</div><div style={{ position: 'absolute', left: 64, right: 64, bottom: 44, height: 1.5, background: HAIR }} /><div style={{ position: 'absolute', left: 64, bottom: 43, height: 3, width: 1792 * Math.min(1, f / T.wall), background: INK }} /></div>; };

/** rings of dots; the size of every dot depends on the value that is shown */
const RINGS = Array.from({ length: 11 }, (_, r) => Array.from({ length: r ? r * 6 : 1 }, (_, i) => ({ r, i, a: (i / Math.max(1, r * 6)) * Math.PI * 2 + r * 0.13 }))).flat();
const sizeOf = (v: number, r: number, i: number) => [r === 0 ? 30 : r === 5 ? 11 : 4, r < 5 ? 0 : 6 + (r - 5) * 1.6, 7, (i * 7 + r * 5) % 4 === 0 ? 17 : 8][v];
const Field: React.FC<{ f: number; cx: number; cy: number; s?: number; v: number; prev?: number; k?: number; at?: number; colour?: boolean; ink?: string }> = ({ f, cx, cy, s = 1, v, prev = v, k = 1, at = -1e9, colour, ink = INK }) => <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{RINGS.map(({ r, i, a }) => {
  const grow = tw(f, at + r * 1.6, at + r * 1.6 + 16), d = (sizeOf(prev, r, i) + (sizeOf(v, r, i) - sizeOf(prev, r, i)) * k) * grow * s, turn = a + (v === 3 || prev === 3 ? 0.12 * k * (r % 2 ? 1 : -1) : 0), far = r * 36 * grow * s;
  return d < 0.2 ? null : <circle key={`${r}-${i}`} cx={cx + Math.cos(turn) * far} cy={cy + Math.sin(turn) * far} r={d} fill={colour && (i * 7 + r * 5) % 4 === 0 ? COLOURS[(Math.floor(i / 4) + r) % 4][0] : ink} />; })}</svg>;
const letterStyle = (size: number): React.CSSProperties => ({ position: 'absolute', fontFamily: SANS, fontSize: size, fontWeight: 600, lineHeight: 1, letterSpacing: 0, whiteSpace: 'pre' });

/** one poster of the wall. Every poster uses only what the film has shown */
const Poster: React.FC<{ f: number; n: number; w: number; h: number }> = ({ f, n, w, h }) => {
  const L = NAME[0], [blue, sky, sun, forest] = COLOURS.map(([c]) => c), box = (bg: string, inside: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>{inside}</div>, circle = (x: number, y: number, r: number, c: string) => <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c }} />;
  const word = (c: string, size = 44): React.ReactNode => <div aria-hidden style={{ position: 'absolute', left: 28, bottom: 24, fontSize: size, fontWeight: 600, letterSpacing: '-0.04em', color: c, whiteSpace: 'nowrap' }}>{NAME}</div>;
  switch (n) {
    case 0: return box(blue, <><div style={{ ...letterStyle(h * 1.25), left: -h * 0.06, top: -h * 0.16, color: '#fff' }}>{L}</div></>);
    case 1: return box('#fff', <><div style={{ position: 'absolute', left: w / 2 - 960 * 0.27, top: h * 0.38 - 540 * 0.27, width: 1920, height: 1080, transformOrigin: '0 0', transform: 'scale(0.27)' }}><Field f={f} cx={960} cy={540} v={3} colour /></div>{word(INK)}</>);
    case 2: return box(sun, <>{circle(w * 0.62, h * 0.4 + 6 * Math.sin(f / 14), h * 0.3, INK)}{word(INK)}</>);
    case 3: return box(forest, <><div style={{ position: 'absolute', left: 28, top: 22, fontSize: 40, lineHeight: 1.12, fontWeight: 500, letterSpacing: '-0.03em', color: '#eef3ea' }}>{VALUES.map((v) => <div key={v} aria-hidden>{v}</div>)}</div>{circle(w - 60, h - 56, 26, sun)}</>);
    case 4: return box(sky, <>{[0.44, 0.33, 0.22, 0.11].map((r, i) => <div key={r} style={{ position: 'absolute', left: w / 2 - h * r, top: h / 2 - h * r, width: h * 2 * r, height: h * 2 * r, borderRadius: '50%', border: `3px solid ${INK}`, transform: `translateX(${10 * i * Math.sin(f / 20)}px)`, boxSizing: 'border-box' }} />)}</>);
    case 5: return box('#fff', <><div style={{ ...letterStyle(h * 1.05), left: w * 0.26, top: -h * 0.06, color: 'transparent', WebkitTextStroke: `2.5px ${INK}` }}>{L}</div>{[0.12, 0.8].map((y) => <div key={y} style={{ position: 'absolute', left: 0, right: 0, top: h * y, height: 1.5, background: HAIR }} />)}</>);
    case 6: return box(INK, <>{COLOURS.map(([c], i) => circle(70 + i * (w - 140) / 3, h * 0.42, 38, c === '#17352b' ? '#fff' : c))}{word('#fff')}</>);
    case 7: return box('#ecebe6', <>{WEIGHTS.map((x, i) => <div key={x} aria-hidden style={{ position: 'absolute', left: 28, top: 26 + i * 74, fontSize: 60, fontWeight: 400 + i * 100, letterSpacing: '-0.03em', color: INK, whiteSpace: 'nowrap' }}>Aa {400 + i * 100}</div>)}</>);
    default: return box(blue, <>{circle(w / 2, h / 2, h * 0.2 + 8 * Math.sin(f / 12), '#fff')}</>);
  }
};
const Scenes: React.FC = () => {
  const f = useF(), n = Math.max(0, Math.min(QUESTION.length, Math.floor((f - T.type) / step))), cut = Math.max(0, Math.min(QUESTION.length, Math.floor((f - T.wipe) / 0.9))), now = QUESTION.slice(f >= T.wipe ? cut : 0, n), typed = wide(now, SIZE, 500, -0.035), typing = f >= T.type && f < T.wipe + 0.9 * QUESTION.length;
  const pop = spring(f, T.shape, 5), small = tw(f, T.field - 10, T.field, 0, 1, io), big = f < T.shape ? 17 : 17 + 263 * Math.min(1.12, pop) * (1 - small), lines = (i: number) => tw(f, T.shape + 15 * (i + 1) - 4, T.shape + 15 * (i + 1) + 12, 0, 1, io) * (1 - tw(f, T.field - 14, T.field - 6, 0, 1, lin)), hollow = tw(f, T.shape + 12, T.shape + 26, 0, 1, lin) * (1 - small);
  const v = Math.max(0, Math.min(3, Math.floor((f - T.field - 14) / 24))), vk = tw(f, T.field + 14 + v * 24, T.field + 14 + v * 24 + 12, 0, 1, io), shrink = tw(f, T.letter - 14, T.letter - 1, 0, 1, io), L = NAME[0], LS = 1010, lw = wide(L, LS, 600, 0), lx = 960 - lw / 2, ly = 540 - LS * 0.51, draw = tw(f, T.letter, T.letter + 22, 0, 1, io), fill = tw(f, T.solid, T.solid + 18, 0, 1, io), gone = tw(f, T.weights - 10, T.weights, 0, 1, io);
  const take = tw(f, T.wall - 16, T.wall + 1, 0, 1, io), COLS = 3, PW = 620, PH = 340, zoom = 3.18 - 2.18 * tw(f, T.wall, T.wall + 38, 0, 1, io) + 0.02 * ((f - T.wall) / 60), fold = tw(f, T.fold - 14, T.fold + 4, 0, 1, io), end = stopOf(NAME), sq = squash(f, [b(1), T.name]), start = { x: 960, y: 540 };
  const dot = f < b(1) ? hop(f, -4, b(1), { x: 960, y: 120 }, start, 0) : typing ? { x: 960 + typed / 2 + 24, y: 540 + 26 } : start, home = hop(f, T.fold + 4, T.name, start, end, 230);
  return <>
    {typing && <div data-text={QUESTION} style={{ position: 'absolute', left: 960 - typed / 2 - 20, top: 540 - SIZE * 0.6, fontSize: SIZE, fontWeight: 500, lineHeight: 1.2, letterSpacing: '-0.035em', whiteSpace: 'pre', color: INK }}>{now}</div>}
    {f < T.field && <>
      <Dot x={dot.x} y={dot.y} r={big} color={hollow > 0.5 ? 'transparent' : INK} sx={sq.sx} sy={sq.sy} />
      {f >= T.shape + 8 && <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }} fill="none" stroke={INK} strokeWidth={2}>
        <circle cx={960} cy={540} r={big} fill={INK} fillOpacity={1 - hollow} strokeWidth={3} />
        <g stroke={SOFT}>{[[680, 260, 1240, 260], [1240, 260, 1240, 820], [1240, 820, 680, 820], [680, 820, 680, 260], [680, 260, 1240, 820], [1240, 260, 680, 820], [960, 200, 960, 880], [620, 540, 1300, 540]].map(([a, c, d, e], i) => <path key={i} d={`M${a} ${c}L${d} ${e}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lines(0)} />)}</g>
        {[233, 186, 140, 93, 47].map((r, i) => <circle key={r} cx={960} cy={540} r={r} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lines(1 + i * 0.12)} />)}
        {[0, 60, 120, 180, 240, 300].map((a, i) => <circle key={a} cx={960 + 140 * Math.cos((a * Math.PI) / 180)} cy={540 + 140 * Math.sin((a * Math.PI) / 180)} r={140} stroke={COLOURS[0][0]} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lines(2 + i * 0.1)} />)}</svg>}</>}
    {f >= T.field && f < T.letter && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `translateX(${-330 * tw(f, T.field, T.field + 18, 0, 1, io) * (1 - shrink)}px) scale(${1 - 0.96 * shrink})` }}><Field f={f} cx={960} cy={540} v={v} prev={Math.max(0, v - 1)} k={v ? vk : 1} at={T.field - 4} colour={v === 3} /></div>}
    {f >= T.field && f < T.letter && VALUES.map((x, i) => { const on = i === v && f >= T.field + 14, k = tw(f, T.field + 8 + i * 3, T.field + 22 + i * 3); return <div key={i} style={{ position: 'absolute', left: 1240, top: 372 + i * 86, fontSize: 60, fontWeight: 500, lineHeight: 1.2, letterSpacing: '-0.03em', color: on ? INK : '#c4c4c0', opacity: tw(f, T.field + 8 + i * 3, T.field + 14 + i * 3, 0, 1, lin) * (1 - shrink), transform: `translateX(${26 * (1 - k)}px)`, whiteSpace: 'nowrap' }}>{x}</div>; })}
    {f >= T.field + 14 && f < T.letter && <Dot x={1204} y={410 + 86 * (Math.max(0, v - 1) + (v ? vk : 0))} r={9 * (1 - shrink)} color={COLOURS[0][0]} />}
    {f >= T.letter && f < T.weights && <div style={{ position: 'absolute', inset: 0, opacity: 1 - gone, transformOrigin: '960px 540px', transform: `scale(${1 + 0.03 * ((f - T.letter) / 60) - 0.5 * gone})` }}>
      {[540 - LS * 0.36, 540 + LS * 0.363].map((y, i) => <div key={i} style={{ position: 'absolute', left: 300, top: y, height: 1.5, width: 1320 * draw, background: HAIR }} />)}{[lx, lx + lw].map((x, i) => <div key={i} style={{ position: 'absolute', left: x, top: 110, width: 1.5, height: 860 * draw, background: HAIR }} />)}
      <div aria-hidden style={{ ...letterStyle(LS), left: lx, top: ly, color: 'transparent', WebkitTextStroke: `3px ${INK}`, clipPath: `inset(0 0 ${100 - 100 * draw}% 0)` }}>{L}</div>
      <div aria-hidden style={{ ...letterStyle(LS), left: lx, top: ly, color: INK, clipPath: `inset(0 ${100 - 100 * fill}% 0 0)` }}>{L}</div>
      {draw > 0.5 && fill < 1 && <div style={{ position: 'absolute', left: lx + lw * fill, top: 110, width: 3, height: 860, background: COLOURS[0][0], opacity: f >= T.solid ? 1 : 0 }} />}</div>}
    {f >= T.weights && f < T.palette + 6 && WEIGHTS.map((x, i) => { const at = T.weights + i * 8, k = tw(f, at, at + 18), g = tw(f, T.palette - 8 + i * 2, T.palette + 2 + i * 2, 0, 1, io); return <div key={i} style={{ position: 'absolute', left: 220, top: 210 + i * 216, fontSize: 196, fontWeight: 400 + i * 100, lineHeight: 1.1, letterSpacing: '-0.045em', color: INK, whiteSpace: 'nowrap', clipPath: `inset(-10% ${100 - 104 * k + 104 * 0}% -14% -2%)`, opacity: 1 - g, transform: `translateX(${-60 * g}px)` }}>{x}</div>; })}
    {f >= T.palette && f < T.wall + 2 && COLOURS.map(([c, name], i) => { const at = T.palette + i * 5, k = spring(f, at, 5), x = 390 + i * 380, main = i === 0, r = 175 * Math.min(1.08, k) + (main ? 1700 * take : 0); return <React.Fragment key={i}><Dot x={x} y={500} r={r} color={c} /><div style={{ position: 'absolute', left: x - 175, width: 350, top: 716, textAlign: 'center', fontSize: 34, fontWeight: 500, letterSpacing: '-0.02em', color: INK, opacity: tw(f, at + 8, at + 16, 0, 1, lin) * (1 - take) }}>{name}</div><div style={{ position: 'absolute', left: x - 175, width: 350, top: 766, textAlign: 'center', fontSize: 24, color: SOFT, opacity: tw(f, at + 12, at + 20, 0, 1, lin) * (1 - take) }}>{c.toUpperCase()}</div></React.Fragment>; }).reverse()}
    {f >= T.wall && f < T.fold + 4 && <div style={{ position: 'absolute', inset: 0, background: fold > 0 ? undefined : PAPER, transformOrigin: '960px 540px', transform: `scale(${zoom * (1 - 0.985 * fold)})`, borderRadius: 40 }}>{Array.from({ length: 9 }, (_, i) => { const p = [1, 0, 2, 3, 8, 4, 7, 5, 6][i], x = 960 + ((i % COLS) - 1) * (PW + 16) - PW / 2, y = 540 + (Math.floor(i / COLS) - 1) * (PH + 16) - PH / 2; return <div key={i} style={{ position: 'absolute', left: x, top: y, width: PW, height: PH, borderRadius: fold ? PW * fold : 0, overflow: 'hidden' }}><Poster f={f} n={p} w={PW} h={PH} /></div>; })}</div>}
    <Label f={f} />
    {f >= T.fold + 4 && <><Name f={f} at={T.name} color={INK}>{NAME}</Name>
      <Words f={f} at={T.tag} x={960} y={650} size={46} weight={400} color={SOFT} spacing={-0.01}>The promise, in a few words.</Words>
      <Words f={f} at={T.cta} x={960} y={770} size={32} color={COLOURS[0][0]} spacing={0}>yourproduct.com</Words>
      <Dot x={home.x} y={home.y} r={17 - 2 * tw(f, T.fold, T.name)} color={COLOURS[0][0]} sx={sq.sx} sy={sq.sy} /></>}
  </>;
};
export const Identity = makeComponent(() => made, Scenes, (f) => tw(f, b(1), T.shape, 0.35, 1, lin) * (f >= T.fold && f < T.name ? 0.3 : 1) * (1 - 0.4 * tw(f, T.name + 6, LEN, 0, 1, lin)));
export const CUES = [...cueList([[b(1), 'drop', 0.35], [T.shape + 2, 'pop', 0.3], ...[1, 2, 3].map((i): [number, string, number, number] => [T.shape + 15 * i, 'tick', 0.2, 1 + i * 0.05]), [T.field + 8, 'whoosh_soft', 0.18], ...[1, 2, 3].map((i): [number, string, number, number] => [T.field + 14 + i * 24, 'tick', 0.2, 1 + i * 0.04]), [T.letter + 6, 'whoosh_soft', 0.16], [T.solid + 10, 'slide', 0.25], ...[0, 1, 2].map((i): [number, string, number, number] => [T.weights + i * 8, 'tick', 0.18, 1 + i * 0.05]), ...[0, 1, 2, 3].map((i): [number, string, number, number] => [T.palette + i * 5, 'pop', 0.18, 1 + i * 0.07]), [T.wall - 2, 'whoosh', 0.28], [T.fold, 'whoosh_soft', 0.2], [T.name, 'logo', 0.45]]), ...keyCues(QUESTION, (i) => T.type + i * step)];
export const check = (): string | null => {
  if (wide(QUESTION, SIZE, 500, -0.035) > 1600) return 'The question must fit on one line. Make it shorter.';
  if (VALUES.some((x) => wide(x, 60, 500, -0.03) > 600)) return 'A value is too wide. Make it shorter.';
  if (WEIGHTS.some((x) => wide(x, 196, 600, -0.045) > 1600)) return 'A weight name is too wide. Make it shorter.';
  return nameFits(NAME);
};
