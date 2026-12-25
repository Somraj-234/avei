/* Ask film. One sentence keeps being rewritten, and each time it unfolds into the screen that proves it. Airy grey, small type, four soft colours only on edges and words.
   Change first: the words, then what Sheet and the three cards show. Beats: 120 a minute, b(1) = 15 frames. */
import React from 'react';
import { t } from 'film-edit';
import { between, Box, cueList, Dot, hop, io, keyCues, lin, makeComponent, Name, nameFits, type Rect, spring, squash, stopOf, tw, useF, wide, Words } from './kit';
import { made } from './film';

const INK = '#1d2026', SOFT = '#6d737d', LINE = '#dfe3e9', FILL = '#e9edf2', BLUE = '#2f6bff', RED = '#f2604f', GOLD = '#f7b32b', GREEN = '#23a566';
const ASKS: [string, string, string][] = [[t('Ask'), t('anything.'), BLUE], [t('Ask it to'), t('compare.'), GREEN], [t('Ask it to'), t('finish the job.'), RED]];
const QUERY = t('What would a customer type here first?'), STEPS = [t('Reading your question'), t('Checking what matters'), t('Putting it together')], ANSWER = t('Here is the short answer'), CARDS = [t('First option'), t('Second option'), t('Third option')], NAME = t('Your product');
const b = (n: number) => n * 15;
const T = { bar: b(4), type: b(5.5), send: b(12), read: b(18), two: b(23), cards: b(26), pick: b(30), three: b(33), button: b(36), press: b(37.5), shapes: b(38), dot: b(42), name: b(44), tag: b(46), cta: b(48) };
export const LEN = b(53);
export const SCENES: [number, string][] = [[0, 'Ask'], [T.bar, 'Question'], [T.send, 'Answer'], [T.two, 'Compare'], [T.three, 'Finish'], [T.dot, 'Name']];
const step = Math.min(2.4, (T.send - 20 - T.type) / QUERY.length);
const EDGE = `conic-gradient(from 210deg, ${BLUE}, ${GREEN}, ${GOLD}, ${RED}, ${BLUE})`;

/** the sentence: words rise one after the other, and leave from left to right */
const Sentence: React.FC<{ f: number; at: number; end: number; n: number }> = ({ f, at, end, n }) => {
  if (f < at || f >= end) return null;
  const [lead, word, color] = ASKS[n], size = 104, w1 = wide(lead, size, 500, -0.03), gap = size * 0.27, w = w1 + gap + wide(word, size, 500, -0.03);
  const part = (text: string, i: number, x: number, c: string) => { const a = at + i * 10, k = tw(f, a, a + 18), g = tw(f, end - 14 + i * 4, end - 4 + i * 4, 0, 1, io); return <div style={{ position: 'absolute', left: x, top: 540 - size * 0.6, fontSize: size, fontWeight: 500, lineHeight: 1.2, letterSpacing: '-0.03em', whiteSpace: 'pre', color: c, opacity: tw(f, a, a + 10, 0, 1, lin) * (1 - g), transform: `translateY(${26 * (1 - k)}px)`, filter: k < 0.98 || g > 0.02 ? `blur(${12 * (1 - k) + 12 * g}px)` : undefined }}>{text}</div>; };
  return <>{part(lead, 0, 960 - w / 2, INK)}{part(word, 1, 960 - w / 2 + w1 + gap, color)}</>;
};
/** the soft four colours behind the edge of a thing */
const Glow: React.FC<{ r: Rect; k: number; turn: number }> = ({ r, k, turn }) => <div style={{ position: 'absolute', left: r.x - 5, top: r.y - 5, width: r.w + 10, height: r.h + 10, borderRadius: r.r + 5, overflow: 'hidden', opacity: k, filter: 'blur(14px)' }}><div style={{ position: 'absolute', left: '50%', top: '50%', width: 2600, height: 2600, margin: '-1300px 0 0 -1300px', background: EDGE, transform: `rotate(${turn}deg)` }} /></div>;

const BAR: Rect = { x: 390, y: 474, w: 1140, h: 132, r: 66 }, SHEET: Rect = { x: 410, y: 96, w: 1100, h: 1180, r: 36 };
/** the answer. Put your own result here: status lines first, then the answer, then the proof */
const Sheet: React.FC<{ f: number }> = ({ f }) => {
  const s = T.send, bars = (at: number, x: number, y: number, ws: number[]) => ws.map((w, i) => <div key={`${y}${i}`} style={{ position: 'absolute', left: x, top: y + i * 34, height: 14, borderRadius: 7, background: FILL, width: w * tw(f, at + i * 4, at + i * 4 + 18) }} />);
  const a = [0.2, 0.3, 0.27, 0.45, 0.5, 0.68, 0.86], c = [0.42, 0.4, 0.46, 0.38, 0.42, 0.36, 0.4], path = (v: number[]) => v.map((p, i) => `${i ? 'L' : 'M'}${40 + i * 153} ${300 - p * 270}`).join(''), draw = tw(f, T.read - 4, T.read + 34, 0, 1, io);
  return <>
    <div data-text={QUERY} style={{ position: 'absolute', left: 64, top: 56, width: 960, fontSize: 46, fontWeight: 500, lineHeight: 1.25, letterSpacing: '-0.02em', color: INK, opacity: tw(f, s + 14, s + 22, 0, 1, lin) }}>{QUERY}</div>
    {STEPS.map((x, i) => { const at = s + 18 + i * 12; return <div key={i} style={{ position: 'absolute', left: 64, top: 196 + i * 46, fontSize: 27, color: SOFT, opacity: tw(f, at, at + 8, 0, 1, lin) * (f > at + 13 && i < 2 ? 0.55 : 1), transform: `translateY(${14 * (1 - tw(f, at, at + 14))}px)` }}>{x}</div>; })}
    <div style={{ position: 'absolute', left: 64, top: 380, fontSize: 52, fontWeight: 600, letterSpacing: '-0.03em', color: INK, opacity: tw(f, s + 58, s + 68, 0, 1, lin), transform: `translateY(${22 * (1 - tw(f, s + 58, s + 76))}px)` }}>{ANSWER}</div>
    {bars(s + 64, 64, 470, [930, 880, 640])}
    <div style={{ position: 'absolute', left: 56, top: 610, width: 988, height: 360, borderRadius: 24, background: '#f7f9fb', opacity: tw(f, s + 78, s + 90, 0, 1, lin) }}><svg width={988} height={360} viewBox="0 0 988 360">{[60, 140, 220, 300].map((y) => <path key={y} d={`M40 ${y}H948`} stroke={LINE} strokeWidth={2} />)}
      <path d={path(c)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} stroke={GOLD} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={path(a)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} stroke={BLUE} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={958} cy={300 - 0.86 * 270} r={12 * spring(f, T.read + 32, 4)} fill={BLUE} /></svg></div>
    {bars(s + 92, 64, 1010, [900, 760])}
  </>;
};
const Scenes: React.FC = () => {
  const f = useF(), open = tw(f, T.bar, T.bar + 22, 0, 1, io), un = tw(f, T.send + 2, T.send + 28, 0, 1, io), flat = tw(f, T.read - 14, T.read + 22, 0, 1, io), leave = tw(f, T.two - 16, T.two - 2, 0, 1, io), n = Math.max(0, Math.min(QUERY.length, Math.floor((f - T.type) / step)));
  const box = between(between({ ...BAR, x: 960 - 60, w: 120 }, BAR, open), SHEET, un), tilt = un * (1 - flat), press = tw(f, T.send - 5, T.send) - tw(f, T.send, T.send + 8), near = tw(f, T.read - 14, T.read + 22, 0, 1, io), drift = (f - T.send) / 60;
  const end = stopOf(NAME), sq = squash(f, [T.name]), low = { x: 960, y: 540 };
  // the ribbon at the start: soft colour that crosses the page once
  const rib = tw(f, -14, b(4), 0, 1, lin);
  const pressed = tw(f, T.press - 5, T.press) - tw(f, T.press, T.press + 8), btn = tw(f, T.button - 4, T.button + 12), round = tw(f, T.press + 2, T.press + 14, 0, 1, io);
  const shape = (i: number) => { const s = Math.max(0, Math.min(3, (f - T.shapes - 8 - i * 3) / 15)), step_ = Math.floor(s), k = io(Math.min(1, (s - step_) * 1.5)), R = [[50, 50, 50, 50], [50, 50, 50, 8], [22, 22, 22, 22], [50, 50, 50, 50]], from = R[(step_ + i) % 3], to = R[(step_ + i + 1) % 3]; return from.map((r, j) => `${r + (to[j] - r) * k}%`).join(' '); };
  const out_ = tw(f, T.shapes + 4, T.shapes + 20), back = tw(f, T.dot - 16, T.dot, 0, 1, io), turn = 90 * io(Math.max(0, Math.min(1, (f - T.shapes - 24) / 26)));
  return <>
    {f < b(4) + 12 && <div style={{ position: 'absolute', left: -900 + 1900 * rib, top: 640, width: 1400, height: 6, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${BLUE} 20%, ${GREEN} 45%, ${GOLD} 65%, ${RED} 82%, transparent)`, opacity: Math.sin(Math.PI * Math.min(1, rib)) }} />}
    <Sentence f={f} at={-6} end={T.bar + 4} n={0} />
    {f >= T.bar && f < T.two && <div style={{ position: 'absolute', inset: 0, perspective: 2200, opacity: 1 - leave, filter: leave > 0.02 ? `blur(${18 * leave}px)` : undefined }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 560px', transform: `translateY(${-40 * tilt - 270 * near - 14 * drift * un}px) scale(${1 - 0.05 * tilt + 0.16 * near}) rotateX(${(34 - 3 * drift) * tilt}deg) rotateZ(${(-13 + 2 * drift) * tilt}deg)` }}>
        <Glow r={box} k={(0.85 - 0.5 * near) * tw(f, T.bar, T.bar + 14, 0, 1, lin)} turn={f * 2.2} />
        <Box b={box} style={{ background: '#fff', overflow: 'hidden' }}>
          {un < 1 && <div style={{ position: 'absolute', left: 60, top: 40, opacity: (1 - tw(f, T.send + 1, T.send + 8, 0, 1, lin)) * tw(f, T.bar + 14, T.bar + 22, 0, 1, lin), whiteSpace: 'nowrap', fontSize: 40, lineHeight: '52px', color: INK }}><span data-text={QUERY} data-lock="box">{QUERY.slice(0, n)}</span><span style={{ display: 'inline-block', width: 3, height: 44, marginLeft: 4, verticalAlign: -9, background: BLUE, opacity: n < QUERY.length || Math.floor(f / 9) % 2 ? 1 : 0 }} /></div>}
          {un < 1 && open > 0.9 && <div style={{ position: 'absolute', right: 26, top: 26, width: 80, height: 80, borderRadius: 40, background: BLUE, display: 'grid', placeItems: 'center', opacity: 1 - tw(f, T.send + 2, T.send + 8, 0, 1, lin), transform: `scale(${spring(f, T.bar + 18, 4) * (1 - 0.14 * press)})` }}><svg width={36} height={36} viewBox="0 0 24 24"><path d="M5 12h14M12.500 5.500L19 12l-6.500 6.500" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
          {f >= T.send + 4 && <div style={{ position: 'absolute', left: 0, top: 0, width: SHEET.w, height: SHEET.h }}><Sheet f={f} /></div>}
        </Box></div></div>}
    <Sentence f={f} at={T.two} end={T.cards + 4} n={1} />
    {f >= T.cards && f < T.three && <div style={{ position: 'absolute', inset: 0, perspective: 2000 }}>{CARDS.map((name, i) => {
      const at = T.cards + i * 5, k = tw(f, at, at + 26), chosen = i === 1, p = tw(f, T.pick, T.pick + 20, 0, 1, io), g = tw(f, T.three - 14, T.three - 2, 0, 1, io), x = 270 + i * 470, r: Rect = { x, y: 250, w: 440, h: 580, r: 36 }, c = [GOLD, BLUE, RED][i], d = (f - T.cards) / 90;
      return <div key={i} style={{ position: 'absolute', inset: 0, transformOrigin: `${x + 220}px 540px`, opacity: tw(f, at, at + 10, 0, 1, lin) * (1 - (chosen ? 0 : 0.72) * p) * (1 - g), filter: k < 0.98 || g > 0.02 ? `blur(${14 * (1 - k) + 14 * g}px)` : undefined, transform: `translate(${(1 - i) * -120 * (1 - k)}px, ${170 * (1 - k) - (chosen ? 18 * p : -10 * p)}px) rotateY(${(1 - i) * (16 - 5 * d) * (1 - (chosen ? 1 : 0) * p)}deg) scale(${1 + (chosen ? 0.07 : -0.05) * p})` }}>
        {chosen && <Glow r={r} k={0.85 * p} turn={f * 2.2} />}
        <Box b={r} style={{ background: '#fff', boxShadow: `0 0 0 1.5px ${LINE}` }}>
          <div style={{ position: 'absolute', left: 36, top: 36, right: 36, height: 210, borderRadius: 22, background: `${c}1f`, overflow: 'hidden' }}><div style={{ position: 'absolute', left: '50%', top: '50%', width: 116, height: 116, margin: '-58px 0 0 -58px', background: c, borderRadius: ['50%', '50% 50% 50% 8%', '26%'][i], transform: `rotate(${f * 0.6}deg)` }} /></div>
          <div style={{ position: 'absolute', left: 36, top: 280, fontSize: 38, fontWeight: 600, letterSpacing: '-0.02em', color: INK, whiteSpace: 'nowrap' }}>{name}</div>
          {[0, 1, 2].map((j) => <React.Fragment key={j}><div style={{ position: 'absolute', left: 36, top: 362 + j * 52, width: 368, height: 12, borderRadius: 6, background: FILL }} /><div style={{ position: 'absolute', left: 36, top: 362 + j * 52, width: 368 * [[0.5, 0.4, 0.7], [0.9, 0.82, 0.88], [0.66, 0.72, 0.36]][i][j] * tw(f, at + 16 + j * 5, at + 44 + j * 5), height: 12, borderRadius: 6, background: c }} /></React.Fragment>)}
          {chosen && <div style={{ position: 'absolute', right: 30, bottom: 26, width: 52, height: 52, borderRadius: 26, background: BLUE, display: 'grid', placeItems: 'center', opacity: Math.min(1, spring(f, T.pick + 8, 4)), transform: `scale(${0.6 + 0.4 * spring(f, T.pick + 8, 4)})` }}><svg width={28} height={28} viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500" stroke="#fff" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
        </Box></div>; })}</div>}
    <Sentence f={f} at={T.three} end={T.button + 4} n={2} />
    {f >= T.button - 4 && f < T.shapes + 6 && <Box b={between({ x: 730, y: 474, w: 460, h: 132, r: 66 }, { x: 895, y: 475, w: 130, h: 130, r: 65 }, round)} style={{ background: BLUE, display: 'grid', placeItems: 'center', opacity: tw(f, T.button - 4, T.button + 4, 0, 1, lin), transform: `scale(${(0.9 + 0.1 * btn) * (1 - 0.08 * pressed)})` }}>
      <div style={{ color: '#fff', fontSize: 48, fontWeight: 500, letterSpacing: '-0.02em', opacity: 1 - tw(f, T.press + 1, T.press + 7, 0, 1, lin), whiteSpace: 'nowrap' }}>Yes, do it</div></Box>}
    {f >= T.shapes && f < T.dot && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `rotate(${turn}deg)` }}>{[BLUE, GREEN, GOLD, RED].map((c, i) => { const x = 960 + (i - 1.5) * 196 * out_ * (1 - back), s = (130 + 26 * out_) * (1 - back) + 44 * back; return i > 0 && f < T.shapes + 4 ? null : <div key={i} style={{ position: 'absolute', left: x - s / 2, top: 540 - s / 2, width: s, height: s, background: c, borderRadius: shape(i), opacity: i ? 1 - tw(f, T.dot - 5, T.dot, 0, 1, lin) : 1, zIndex: i ? 0 : 1 }} />; })}</div>}
    {f >= T.dot && <><Name f={f} at={T.name} color={INK}>{NAME}</Name>
      <Words f={f} at={T.tag} x={960} y={650} size={46} weight={400} color={SOFT} spacing={-0.01}>The promise, in a few words.</Words>
      <Words f={f} at={T.cta} x={960} y={770} size={32} color={BLUE} spacing={0}>yourproduct.com</Words>
      {(() => { const p = hop(f, T.dot, T.name, low, end, 240); return <Dot x={p.x} y={p.y} r={22 - 7 * tw(f, T.dot, T.name)} color={BLUE} sx={sq.sx} sy={sq.sy} />; })()}</>}
  </>;
};
export const Ask = makeComponent(() => made, Scenes, (f) => tw(f, 0, b(4), 0.4, 1, lin) * (1 - 0.5 * tw(f, T.dot - 8, T.dot, 0, 1, lin) * (1 - tw(f, T.name, T.name + 6, 0, 1, lin))));
export const CUES = [...cueList([[T.bar + 8, 'whoosh_soft', 0.2], [T.send, 'click', 0.45], [T.send + 14, 'whoosh_soft', 0.22], ...[0, 1, 2].map((i): [number, string, number, number] => [T.send + 18 + i * 12, 'tick', 0.18, 1 + i * 0.05]), [T.read + 4, 'whoosh_soft', 0.16, 1.1], [T.cards + 6, 'slide', 0.22], [T.pick + 8, 'pop', 0.25], [T.press, 'click', 0.5], ...[0, 1, 2].map((i): [number, string, number, number] => [T.shapes + 14 + i * 15, 'pop', 0.16, 1 + i * 0.08]), [T.dot - 4, 'slide', 0.16], [T.name, 'logo', 0.45]]), ...keyCues(QUERY, (i) => T.type + i * step, 0.12)];
export const check = (): string | null => {
  if (ASKS.some(([x, y]) => wide(`${x} ${y}`, 104, 500, -0.03) > 1700)) return 'A sentence is too wide. Make it shorter.';
  if (wide(QUERY, 40, 400) > 930) return 'The question must fit in its bar. Make it shorter.';
  if (CARDS.some((x) => wide(x, 38, 600, -0.02) > 368)) return 'An option is too wide for its card. Make it shorter.';
  return nameFits(NAME);
};
