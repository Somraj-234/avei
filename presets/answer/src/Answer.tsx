/* Answer film. White, no decoration: a headline is written out, then a small screen in a lot of space does exactly what it said. Hard cuts on white, no other transitions.
   Change first: the headlines, then the two requests and their answers. Beats: 120 a minute, b(1) = 15 frames. */
import React from 'react';
import { t } from 'film-edit';
import { between, Box, cueList, Dot, hop, io, keyCues, lin, makeComponent, Name, nameFits, type Rect, spring, squash, stopOf, tw, useF, wide, Words } from './kit';
import { made } from './film';

const INK = '#0d0d0d', SOFT = '#8b8b8b', LINE = '#e6e6e6', FILL = '#f4f4f4', RED = '#e2447c', GOLD = '#f0b429', SKY = '#1fb6d5';
const OLD = [t('By hand'), t('With a spreadsheet'), t('With five tools')], NAME = t('Your product');
const HEADS = [t('Say what it does, in plain words'), t('It thinks when the question is hard'), t('It is quick when the question is easy')];
const ASK1 = t('Show me what changes over a year if we answer every customer the same day'), THINK = [t('Thinking'), t('Reading the numbers'), t('Drawing the plan')], SAY1 = t('Here is the plan, with the three numbers that matter most.');
const FILE = t('notes.pdf'), ASK2 = t('Give me the three points I need for today'), SAY2 = [t('Start with the oldest request.'), t('Two answers can be sent as they are.'), t('One needs a phone call before noon.')];
const b = (n: number) => n * 15;
const T = { h1: b(6), h2: b(10), bar: b(14), send: b(18.5), answer: b(22), h3: b(28), bar2: b(32), send2: b(36), dot: b(41), name: b(42.5), tag: b(44.5), cta: b(46.5) };
export const LEN = b(52);
export const SCENES: [number, string][] = [[0, 'Choice'], [T.h1, 'Headline'], [T.h2, 'Hard question'], [T.answer, 'Answer'], [T.h3, 'Easy question'], [T.dot, 'Name']];
const step1 = Math.min(1.6, (T.send - 14 - T.bar - 8) / ASK1.length), step2 = Math.min(1.4, (T.send2 - 14 - T.bar2 - 22) / ASK2.length);

/** a text that is written word by word, as if it is thought of now. The words keep their places */
const Stream: React.FC<{ f: number; at: number; every?: number; style: React.CSSProperties; children: string }> = ({ f, at, every = 3, style, children }) => {
  const words = children.split(' '), n = (f - at) / every;
  return <div data-text={children} style={{ position: 'absolute', ...style }}>{words.map((w, i) => <span key={i} style={{ opacity: Math.max(0, Math.min(1, n - i + 0.4)) }}>{w}{i < words.length - 1 ? ' ' : ''}</span>)}</div>;
};
const Head: React.FC<{ f: number; at: number; end: number; children: string }> = ({ f, at, end, children }) => f < at || f >= end ? null
  : <Stream f={f} at={at + 1} every={4} style={{ left: 260, width: 1400, top: 540 - 112 * (wide(children, 100, 500, -0.035) > 1400 ? 1.16 : 0.58), textAlign: 'center', fontSize: 100, fontWeight: 500, lineHeight: 1.16, letterSpacing: '-0.035em', color: INK, textWrap: 'balance' } as React.CSSProperties}>{children}</Stream>;
const Arrow: React.FC<{ s: number }> = ({ s }) => <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 19V5.500M6 11l6-6 6 6" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** the box a request is written in */
const Composer: React.FC<{ f: number; text: string; from: number; step: number; send: number; file?: boolean }> = ({ f, text, from, step, send, file }) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((f - from) / step))), press = tw(f, send - 5, send) - tw(f, send, send + 6), chip = spring(f, T.bar2 + 17, 4), h = file ? 128 + 92 * tw(f, T.bar2 + 12, T.bar2 + 24) : 176;
  return <Box b={{ x: 440, y: 540 - h / 2, w: 1040, h, r: 40 }} style={{ background: '#fff', border: `2px solid ${LINE}`, boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
    {file && f >= T.bar2 + 17 && <div style={{ position: 'absolute', left: 28, top: 22, height: 64, borderRadius: 18, background: FILL, display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px 0 10px', opacity: Math.min(1, chip), transform: `scale(${0.9 + 0.1 * chip})` }}><div style={{ width: 44, height: 44, borderRadius: 12, background: RED, display: 'grid', placeItems: 'center' }}><svg width={22} height={22} viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" /></svg></div><div style={{ fontSize: 26, color: INK, whiteSpace: 'nowrap' }}>{FILE}</div></div>}
    <div data-text={text} data-lock="box" style={{ position: 'absolute', left: 36, bottom: file ? 38 : undefined, top: file ? undefined : 34, width: 850, fontSize: 34, lineHeight: '50px', letterSpacing: '-0.01em', color: INK }}>{text.slice(0, n)}<span style={{ display: 'inline-block', width: 3, height: 38, marginLeft: 3, verticalAlign: -7, background: INK, opacity: n < text.length || Math.floor(f / 9) % 2 ? 1 : 0 }} /></div>
    <div style={{ position: 'absolute', right: 26, bottom: 26, width: 72, height: 72, borderRadius: 36, background: INK, display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.14 * press})` }}><Arrow s={34} /></div></Box>;
};
const Bubble: React.FC<{ f: number; at: number; y: number; children: string }> = ({ f, at, y, children }) => <div style={{ position: 'absolute', left: 860, top: y, width: 660, display: 'flex', justifyContent: 'flex-end', opacity: tw(f, at, at + 6, 0, 1, lin), transform: `translateY(${30 * (1 - tw(f, at, at + 16))}px)` }}><div style={{ background: FILL, borderRadius: 32, padding: '22px 30px', fontSize: 28, lineHeight: 1.4, color: INK }}>{children}</div></div>;
/** the proof: three lines that draw themselves. Use your own numbers here */
const Chart: React.FC<{ f: number; at: number; y: number }> = ({ f, at, y }) => {
  const k = tw(f, at + 6, at + 48, 0, 1, io), lines: [string, number[]][] = [[GOLD, [0.86, 0.72, 0.6, 0.5, 0.42, 0.35, 0.3]], [RED, [0.86, 0.78, 0.7, 0.63, 0.57, 0.52, 0.48]], [SKY, [0.86, 0.84, 0.82, 0.81, 0.8, 0.8, 0.8]]];
  return <Box b={{ x: 400, y, w: 1120, h: 480, r: 28 }} style={{ background: '#fff', border: `2px solid ${LINE}`, opacity: tw(f, at, at + 8, 0, 1, lin) }}><svg width={1116} height={476} viewBox="0 0 1116 476">
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M60 ${70 + i * 105}H1056`} stroke={LINE} strokeWidth={2} />)}
    {lines.map(([c, v]) => <path key={c} d={v.map((p, i) => `${i ? 'L' : 'M'}${60 + i * 160} ${400 - p * 340}`).join('')} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} stroke={c} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    {lines.map(([c, v], i) => <circle key={c} cx={1020} cy={400 - v[6] * 340} r={11 * spring(f, at + 46 + i * 3, 4)} fill={c} />)}</svg></Box>;
};
const ROW: Rect = { x: 660, y: 490, w: 600, h: 100, r: 28 };
const Scenes: React.FC = () => {
  const f = useF(), grow = tw(f, b(1), b(1) + 14, 0, 1, io) - tw(f, b(4.5), b(4.5) + 12, 0, 1, io), mark = f < b(1.8) ? 0 : f < b(2.4) ? 1 : f < b(3) ? 2 : 3, rows = [...OLD, NAME], list = between(ROW, { x: 660, y: 340, w: 600, h: 400, r: 32 }, grow), end = stopOf(NAME), sq = squash(f, [T.name]);
  const up = tw(f, T.answer + 16, T.answer + 46, 0, 1, io), p = f < T.dot + 6 ? { x: 960, y: 540 } : hop(f, T.dot + 6, T.name, { x: 960, y: 540 }, end, 200);
  return <>
    {f < T.h1 && <Box b={list} style={{ border: `2px solid ${LINE}`, background: '#fff', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', transform: `scale(${0.96 + 0.04 * tw(f, -4, 12)})` }}>{rows.map((r, i) => { const last = f >= b(4.5), y = i * 100 - (last ? 300 * tw(f, b(4.5), b(4.5) + 12, 0, 1, io) : 0), on = i === mark; return <div key={i} style={{ position: 'absolute', left: 0, top: y - 2, width: 600, height: 100, background: on && grow > 0.3 ? FILL : undefined }}>
      <div style={{ position: 'absolute', left: 36, top: 28, fontSize: 34, lineHeight: '40px', letterSpacing: '-0.01em', fontWeight: i === 3 ? 600 : 400, color: i === 3 || (i === 0 && f < b(1)) ? INK : on ? INK : SOFT, whiteSpace: 'nowrap' }}>{r}</div>
      {i === 3 && f >= b(3.6) && <svg width={34} height={34} viewBox="0 0 24 24" style={{ position: 'absolute', right: 34, top: 32 }}><path d="M5 12.500l4.500 4.500L19 7.500" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tw(f, b(3.6), b(3.6) + 10)} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>; })}</Box>}
    <Head f={f} at={T.h1} end={T.h2}>{HEADS[0]}</Head>
    <Head f={f} at={T.h2} end={T.bar}>{HEADS[1]}</Head>
    {f >= T.bar && f < T.send + 3 && <Composer f={f} text={ASK1} from={T.bar + 8} step={step1} send={T.send} />}
    {f >= T.send + 3 && f < T.answer && THINK.map((x, i) => { const at = T.send + 3 + i * 17, s = ((f - at) / 34) * 160 - 30; return f < at || (i < 2 && f >= at + 17) ? null : <div key={i} style={{ position: 'absolute', left: 460, width: 1000, top: 508, textAlign: 'center', fontSize: 52, fontWeight: 500, letterSpacing: '-0.02em', color: '#b4b4b4' }}><span style={{ color: 'transparent', backgroundImage: `linear-gradient(100deg, #b9b9b9 ${s - 24}%, ${INK} ${s}%, #b9b9b9 ${s + 24}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text' }}>{x}</span></div>; })}
    {f >= T.answer && f < T.h3 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-64 * up - 8 * ((f - T.answer) / 30)}px)` }}>
      <Bubble f={f} at={T.answer} y={130}>{ASK1}</Bubble>
      <Stream f={f} at={T.answer + 8} every={2} style={{ left: 400, width: 1100, top: 320, fontSize: 44, lineHeight: 1.35, letterSpacing: '-0.02em', color: INK, fontWeight: 500 }}>{SAY1}</Stream>
      <Chart f={f} at={T.answer + 28} y={500} />
      {[1080, 940, 1010].map((w, i) => <div key={i} style={{ position: 'absolute', left: 400, top: 1026 + i * 40, height: 16, borderRadius: 8, background: '#ededed', width: w * tw(f, T.answer + 60 + i * 5, T.answer + 78 + i * 5) }} />)}</div>}
    <Head f={f} at={T.h3} end={T.bar2}>{HEADS[2]}</Head>
    {f >= T.bar2 && f < T.send2 + 3 && <><Composer f={f} text={ASK2} from={T.bar2 + 22} step={step2} send={T.send2} file />
      {f < T.bar2 + 30 && (() => { const k = tw(f, T.bar2, T.bar2 + 15, 0, 1, io), g = tw(f, T.bar2 + 18, T.bar2 + 28); return <div style={{ position: 'absolute', left: 1240 - 640 * k + 260 * g, top: 930 - 430 * k + 330 * g, opacity: 1 - g }}>{f < T.bar2 + 17 && <div style={{ position: 'absolute', left: -46, top: -56, width: 64, height: 64, borderRadius: 16, background: RED, boxShadow: '0 14px 30px rgba(0,0,0,0.16)', transform: 'rotate(-7deg)' }} />}<svg width={60} height={60} viewBox="0 0 24 24" style={{ position: 'absolute' }}><path d="M4 2l15 11-7 1.200L8.400 21z" fill={INK} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" /></svg></div>; })()}</>}
    {f >= T.send2 + 3 && f < T.dot && <>
      <Bubble f={f} at={T.send2 + 3} y={220}>{ASK2}</Bubble>
      {SAY2.map((x, i) => { const at = T.send2 + 10 + i * 11; return <React.Fragment key={i}><div style={{ position: 'absolute', left: 400, top: 402 + i * 104, width: 56, height: 56, borderRadius: 28, background: FILL, display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 600, color: INK, opacity: tw(f, at, at + 5, 0, 1, lin) }}><span>{i + 1}</span></div>
        <Stream f={f} at={at} every={1.6} style={{ left: 484, top: 398 + i * 104, width: 1040, fontSize: 46, lineHeight: '64px', letterSpacing: '-0.02em', fontWeight: 500, color: INK, whiteSpace: 'nowrap' }}>{x}</Stream></React.Fragment>; })}</>}
    {f >= T.dot && <><Name f={f} at={T.name} color={INK}>{NAME}</Name>
      <Words f={f} at={T.tag} x={960} y={650} size={46} weight={400} color={SOFT} spacing={-0.01}>The promise, in a few words.</Words>
      <Words f={f} at={T.cta} x={960} y={770} size={32} color={INK} spacing={0}>yourproduct.com</Words>
      <Dot x={p.x} y={p.y} r={36 - 21 * tw(f, T.dot, T.name)} color={INK} sx={sq.sx} sy={sq.sy} /></>}
  </>;
};
export const Answer = makeComponent(() => made, Scenes, (f) => (f >= T.send + 3 && f < T.answer ? 0.45 : tw(f, 0, b(6), 0.35, 1, lin) * (1 - 0.5 * tw(f, T.name + 4, LEN, 0, 1, lin))));
export const CUES = [...cueList([[b(1), 'slide', 0.16], ...[1, 2, 3].map((i): [number, string, number, number] => [b(1.2 + i * 0.6), 'tick', 0.18, 1 + i * 0.05]), [b(3.6) + 3, 'pop', 0.2], [T.send, 'click', 0.45], [T.answer, 'whoosh_soft', 0.18], [T.answer + 74, 'pop', 0.16], [T.bar2 + 17, 'drop', 0.3], [T.send2, 'click', 0.45], ...[0, 1, 2].map((i): [number, string, number, number] => [T.send2 + 10 + i * 11, 'tick', 0.18, 1 + i * 0.05]), [T.dot, 'pop', 0.25], [T.name, 'logo', 0.45]]),
  ...keyCues(ASK1, (i) => T.bar + 8 + i * step1, 0.12, 3), ...keyCues(ASK2, (i) => T.bar2 + 22 + i * step2, 0.12, 3)];
export const check = (): string | null => {
  if (HEADS.some((x) => wide(x, 100, 500, -0.035) > 2600)) return 'A headline must fit on two lines. Make it shorter.';
  if (wide(ASK1, 34, 400) > 1650) return 'The first request must fit on two lines. Make it shorter.';
  if (wide(ASK2, 34, 400) > 830) return 'The second request must fit on one line. Make it shorter.';
  if ([...OLD, NAME].some((x) => wide(x, 34, 600) > 480)) return 'A line of the list is too wide. Make it shorter.';
  if (SAY2.some((x) => wide(x, 46, 500, -0.02) > 1040)) return 'A point is too wide. Make it shorter.';
  return nameFits(NAME);
};
