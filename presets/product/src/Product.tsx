/* Product film, one take. The blue dot writes the promise, becomes the input, the input becomes the product, and the dot ends as the full stop of the name.
   Change first: the words, then what Screen draws. Beats: 120 a minute, b(1) = 15 frames. */
import React from 'react';
import { t } from 'film-edit';
import { between, Box, C, cueList, Dot, hop, io, keyCues, lin, makeComponent, Name, nameFits, type Rect, spring, squash, stopOf, tw, useF, wide, Words } from './kit';
import { made } from './film';

const HEAD = t('Say the one thing it does'), ASK = t('Type a real request, in the words a customer would use'), NAME = t('Your product');
const b = (n: number) => n * 15;
const T = { type: b(2), clear: b(10), box: b(11), ask: b(13), send: b(20), open: b(21), built: b(25), near: b(29), far: b(38), fold: b(41), name: b(43), tag: b(45), cta: b(47) };
export const LEN = b(56);
export const SCENES: [number, string][] = [[0, 'Promise'], [T.clear, 'Request'], [T.send, 'Result'], [T.near, 'Detail'], [T.fold, 'Name']];
const step = Math.min(3, (T.clear - 40 - T.type) / HEAD.length), askStep = Math.min(1.6, (T.send - 24 - T.ask) / ASK.length);
const count = (f: number, from: number, s: number, text: string) => Math.max(0, Math.min(text.length, Math.floor((f - from) / s)));

const SIZE = 128, PILL: Rect = { x: 960 - 520, y: 540 - 60, w: 1040, h: 120, r: 60 }, WIN: Rect = { x: 960 - 620, y: 132, w: 1240, h: 760, r: 24 };
const SEND = { x: PILL.x + PILL.w - 60, y: 540 };

/** the product. Draw your own screen here: outlines come first, then they fill */
const Screen: React.FC<{ f: number }> = ({ f }) => {
  const at = (i: number) => T.open + 14 + i * 5, bar = (i: number, x: number, y: number, w: number, h: number, color = C.fill, r = 6) => { const k = tw(f, at(i), at(i) + 14); return <div key={i} style={{ position: 'absolute', left: x, top: y, width: w * k, height: h, borderRadius: r, background: color, opacity: tw(f, at(i), at(i) + 6, 0, 1, lin) }} />; };
  const card = (i: number, x: number, y: number, w: number, h: number, children?: React.ReactNode) => { const k = tw(f, at(i), at(i) + 18); return <div key={`c${i}`} style={{ position: 'absolute', left: x, top: y + 20 * (1 - k), width: w, height: h, borderRadius: 16, boxSizing: 'border-box', border: `1.5px solid ${C.line}`, background: C.white, opacity: tw(f, at(i), at(i) + 8, 0, 1, lin) }}>{children}</div>; };
  const points = [0.35, 0.3, 0.48, 0.42, 0.6, 0.55, 0.74, 0.86], draw = tw(f, at(6), at(6) + 34, 0, 1, io);
  return <>
    {bar(0, 32, 30, 180, 20)}{bar(1, 32, 96, 200, 14)}{bar(2, 32, 128, 160, 14)}{bar(3, 32, 160, 184, 14)}<div style={{ position: 'absolute', left: 264, top: 0, width: 1.5, height: 760, background: C.line, opacity: tw(f, at(0), at(0) + 10, 0, 1, lin) }} />
    {bar(2, 296, 34, 360, 34, C.ink, 8)}{bar(3, 296, 84, 520, 14)}
    {card(4, 296, 130, 912, 330, <svg viewBox="0 0 912 330" width={912} height={330} style={{ position: 'absolute', left: -1.5, top: -1.5 }}>{[80, 150, 220].map((y) => <path key={y} d={`M32 ${y}H880`} stroke={C.line} strokeWidth={1.5} />)}
      <path d={points.map((p, i) => `${i ? 'L' : 'M'}${32 + i * 121} ${290 - p * 250}`).join('')} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} stroke={C.blue} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>)}
    {card(5, 296, 488, 440, 230, <><div style={{ position: 'absolute', left: 28, top: 30, width: 180, height: 14, borderRadius: 6, background: C.fill }} />{[0, 1, 2].map((i) => { const k = tw(f, at(8) + i * 6, at(8) + i * 6 + 20); return <div key={i} style={{ position: 'absolute', left: 28, top: 76 + i * 46, width: (380 - i * 70) * k, height: 22, borderRadius: 6, background: i ? C.fill : C.blue }} />; })}</>)}
    {card(6, 768, 488, 440, 230, <><div style={{ position: 'absolute', left: 28, top: 30, width: 140, height: 14, borderRadius: 6, background: C.fill }} />{[0, 1, 2].map((i) => { const k = spring(f, at(9) + i * 5, 4); return <div key={i} style={{ position: 'absolute', left: 28 + i * 98, top: 84, width: 72, height: 72, borderRadius: 36, background: [C.line, C.fill, C.fill][i], transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k) }} />; })}</>)}
  </>;
};

const Scenes: React.FC = () => {
  const f = useF(), n = count(f, T.type, step, HEAD), full = wide(HEAD, SIZE, 500, -0.03), left = 960 - full / 2, typedW = wide(HEAD.slice(0, n), SIZE, 500, -0.03), gone = tw(f, T.clear, T.clear + 12, 0, 1, io);
  const grow = tw(f, T.box, T.box + 20, 0, 1, io), open = tw(f, T.send + 6, T.open + 14, 0, 1, io), fold = tw(f, T.fold, T.fold + 20, 0, 1, io);
  const win = between(between({ x: 951, y: 531, w: 18, h: 18, r: 9 }, PILL, grow), WIN, open), box = between(win, { x: 951, y: 531, w: 18, h: 18, r: 9 }, fold);
  const k = tw(f, T.near, T.near + 26, 0, 1, io) - tw(f, T.far, T.far + 26, 0, 1, io), zoom = 1 + 1.05 * k + 0.5 * (grow - open), cx = 960 - 104 * k, cy = 540 + 195 * k;
  const end = stopOf(NAME), start = { x: left - 20, y: 540 };
  // the dot: drops in, writes, becomes the box, comes back, lands at the end of the name
  const drop = hop(f, 0, b(1), { x: start.x - 260, y: 160 }, start, 60), sq = squash(f, [b(1), T.name]);
  const typing = f >= T.type && f < T.clear + 12, dot = f < b(1) ? drop : f < T.type ? start : f < T.clear ? { x: left + typedW + 26, y: 540 + 44 } : f < T.box ? hop(f, T.clear, T.box, { x: left + full + 26, y: 584 }, { x: 960, y: 540 }, 90) : hop(f, T.fold + 20, T.name, { x: 960, y: 540 }, end, 220);
  const press = tw(f, T.send - 4, T.send, 0, 1) - tw(f, T.send, T.send + 8), typed = count(f, T.ask, askStep, ASK);
  return <>
    <div data-text={HEAD} style={{ position: 'absolute', left, top: 540 - SIZE * 0.6, fontSize: SIZE, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.2, whiteSpace: 'pre', color: C.ink, opacity: typing ? 1 - gone : 0, transform: `translateY(${-40 * gone}px)`, filter: gone ? `blur(${10 * gone}px)` : undefined }}>{HEAD.slice(0, n)}</div>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${960 - 350 * k - cx * zoom}px, ${540 - cy * zoom}px) scale(${zoom})` }}>
      {f >= T.box && f < T.fold + 20 && <Box b={box} style={{ background: fold > 0.75 ? C.blue : grow < 0.2 ? C.blue : C.white, border: `1.5px solid ${grow < 0.2 || fold > 0.75 ? C.blue : C.line}`, boxShadow: `0 ${24 * open}px ${70 * open}px rgba(20,24,40,${0.1 * open * (1 - fold)})`, overflow: 'hidden' }}>
        {f >= T.open && <div style={{ position: 'absolute', left: 0, top: 0, width: WIN.w, height: WIN.h, opacity: 1 - tw(f, T.fold, T.fold + 8, 0, 1, lin) }}><Screen f={f} /></div>}</Box>}
      {f >= T.box + 12 && f < T.open + 6 && <div style={{ opacity: tw(f, T.box + 12, T.box + 22, 0, 1, lin) * (1 - tw(f, T.send + 4, T.send + 12, 0, 1, lin)) }}>
        <div data-text={ASK} data-lock="box" style={{ position: 'absolute', left: PILL.x + 44, top: 540 - 24, width: 860, fontSize: 34, lineHeight: '48px', color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden' }}>{ASK.slice(0, typed)}{Math.floor(f / 8) % 2 === 0 && <span style={{ display: 'inline-block', width: 2, height: 36, marginLeft: 3, verticalAlign: -7, background: C.ink }} />}</div>
        <div style={{ position: 'absolute', left: SEND.x - 38, top: SEND.y - 38, width: 76, height: 76, borderRadius: 38, background: C.blue, transform: `scale(${1 - 0.14 * press})`, display: 'grid', placeItems: 'center' }}><svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div></div>}
    </div>
    <Words f={f} at={T.built - 10} end={T.near + 6} x={960} y={976} size={44}>Show the result it gives back.</Words>
    {f >= T.near + 8 && f < T.far + 12 && <div style={{ position: 'absolute', left: 1240, top: 0, width: 680, height: 1080, background: `linear-gradient(90deg, rgba(244,244,242,0), ${C.paper} 18%)`, opacity: tw(f, T.near + 8, T.near + 24, 0, 1, lin) * (1 - tw(f, T.far, T.far + 12, 0, 1, lin)) }} />}
    <Words f={f} at={T.near + 16} end={T.far + 4} x={1400} y={470} size={64} align="left" width={430}>One detail that proves it.</Words>
    <Words f={f} at={T.near + 26} end={T.far + 4} x={1400} y={628} size={28} weight={400} color={C.soft} align="left" width={400} spacing={0}>Name something people can check for themselves.</Words>
    <Name f={f} at={T.name}>{NAME}</Name>
    <Words f={f} at={T.tag} x={960} y={650} size={46} weight={400} color={C.soft} spacing={-0.01}>The promise again, in a few words.</Words>
    <Words f={f} at={T.cta} x={960} y={770} size={32} color={C.blue} spacing={0}>yourproduct.com</Words>
    {(f < T.box || f >= T.fold + 20) && <Dot x={dot.x} y={dot.y} r={f >= T.fold ? 9 + 6 * tw(f, T.fold + 20, T.name, 0, 1) : typing ? 15 : tw(f, 0, 8, 6, 15)} sx={sq.sx} sy={sq.sy} />}
  </>;
};
export const Product = makeComponent(() => made, Scenes, (f) => tw(f, b(1), b(4), 0.35, 1, lin) * (1 - 0.4 * tw(f, T.name + 4, LEN, 0, 1, lin)));
export const CUES = [...cueList([[b(1), 'drop', 0.35], [T.clear + 4, 'whoosh_soft', 0.16], [T.box + 10, 'slide', 0.2], [T.send, 'click', 0.5], [T.open, 'whoosh_soft', 0.24], ...[0, 1, 2].map((i): [number, string, number, number] => [T.open + 34 + i * 6, 'tick', 0.2, 1 + i * 0.05]), [T.near + 10, 'whoosh_soft', 0.2, 0.9], [T.far + 10, 'whoosh_soft', 0.16, 1.1], [T.fold + 12, 'slide', 0.2], [T.name, 'logo', 0.45]]),
  ...keyCues(HEAD, (i) => T.type + i * step), ...keyCues(ASK, (i) => T.ask + i * askStep, 0.12)];
export const check = (): string | null => {
  if (HEAD.length > 34 || wide(HEAD, SIZE, 500, -0.03) > 1720) return 'The promise must fit on one line. Make it shorter.';
  if (wide(ASK, 34, 400) > 850) return 'The request must fit in its box. Make it shorter.';
  return nameFits(NAME);
};
