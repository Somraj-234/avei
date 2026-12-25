/* Hype film. Big words on the beat, a button inside the sentence. The press fills the screen with blue, the blue falls back into a dot, the dot ends the name.
   Change first: the words. Beats: 123.05 a minute, b(1) = 14.63 frames. */
import React from 'react';
import { t } from 'film-edit';
import { C, cueList, Dot, hop, io, lin, makeComponent, Name, nameFits, spring, squash, stopOf, tw, useF, wide, Words } from './kit';
import { made } from './film';

const HOOK = [t('Still doing it'), t('the old way?')], BEFORE = t('Press'), BUTTON = t('Do it'), AFTER = t('and go home.'), LIST = [t('First good thing.'), t('Second good thing.'), t('Third good thing.')], NAME = t('Your product');
const b = (n: number) => Math.round(n * 14.63);
const T = { two: b(2), line: b(7), press: b(12), list: b(13), hush: b(23), name: b(25), tag: b(26), cta: b(28) };
export const LEN = b(35);
export const SCENES: [number, string][] = [[0, 'Question'], [T.line, 'Press'], [T.list, 'Reasons'], [T.hush, 'Name']];

/** a word that is thrown in from the side: long horizontal blur, stops dead */
const Whip: React.FC<{ f: number; at: number; end: number; from?: number; y: number; size: number; children: string }> = ({ f, at, end, from = 1, y, size, children }) => {
  if (f < at || f >= end) return null;
  const k = tw(f, at - 3, at + 9), g = tw(f, end - 6, end, 0, 1, io), blur = 60 * (1 - k) + 70 * g, id = `whip${at}`;
  return <><svg width={0} height={0} style={{ position: 'absolute' }}><filter id={id} x="-30%" width="160%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y - size * 0.6, textAlign: 'center', fontSize: size, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 1.2, whiteSpace: 'nowrap', color: C.white, filter: blur > 0.6 ? `url(#${id})` : undefined, transform: `translateX(${from * 620 * (1 - k) - from * 900 * g}px) scale(${1 + 0.0009 * (f - at)})`, opacity: 1 - g }}>{children}</div></>;
};
const S = 150, GAP = 44, BW = 400, BH = 168;
const Scenes: React.FC = () => {
  const f = useF(), w1 = wide(BEFORE, S, 600, -0.05), w2 = wide(AFTER, S, 600, -0.05), left = 960 - (w1 + w2 + BW + GAP * 2) / 2, bx = left + w1 + GAP + BW / 2;
  const press = tw(f, T.press - 4, T.press, 0, 1) - tw(f, T.press, T.press + 6), fill = tw(f, T.press + 1, T.list + 4, 0, 1, io), fall = tw(f, T.hush - 4, T.hush + 12, 0, 1, io), pop = spring(f, T.line + 8, 4);
  const end = stopOf(NAME), low = { x: 960, y: 760 }, dot = f < T.hush + 12 ? low : hop(f, T.hush + 12, T.name, low, end, 330), sq = squash(f, [T.name]), blue = T.press + 1;
  const word = (at: number): React.CSSProperties => ({ position: 'absolute', top: 540 - S * 0.6, fontSize: S, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 1.2, whiteSpace: 'pre', color: C.white, opacity: tw(f, at, at + 5, 0, 1, lin), transform: `translateY(${70 * (1 - tw(f, at, at + 12))}px)` });
  return <>
    <Whip f={f} at={0} end={T.two + 1} y={540} size={250}>{HOOK[0]}</Whip>
    <Whip f={f} at={T.two} end={T.line} from={-1} y={540} size={250}>{HOOK[1]}</Whip>
    {f >= T.line && f < T.list + 8 && <>
      <div style={{ ...word(T.line), left }}>{BEFORE}</div>
      <div style={{ ...word(b(9)), left: bx + BW / 2 + GAP }}>{AFTER}</div>
      <div style={{ position: 'absolute', left: bx - BW / 2, top: 548 - BH / 2, width: BW, height: BH, borderRadius: BH / 2, background: f >= T.press - 2 ? C.blue : C.white, color: f >= T.press - 2 ? C.white : C.ink, display: 'grid', placeItems: 'center', fontSize: 84, fontWeight: 600, letterSpacing: '-0.03em', transform: `scale(${(0.7 + 0.3 * pop) * (1 - 0.1 * press)})`, opacity: Math.min(1, pop * 2) }}><span>{BUTTON}</span></div>
      <svg width={92} height={92} viewBox="0 0 24 24" style={{ position: 'absolute', left: bx + 70 + 420 * (1 - tw(f, b(10), T.press - 5, 0, 1, io)), top: 580 + 380 * (1 - tw(f, b(10), T.press - 5, 0, 1, io)), opacity: tw(f, b(10), b(10) + 5, 0, 1, lin) }}><path d="M4 2l15 11-7 1.2L8.4 21z" fill={C.ink} stroke={C.white} strokeWidth={1.4} strokeLinejoin="round" /></svg></>}
    {f >= T.hush - 4 && <div style={{ position: 'absolute', inset: 0, background: C.paper }} />}
    {f >= blue && f < T.hush + 12 && <div style={{ position: 'absolute', inset: 0, background: C.blue, clipPath: f < T.hush - 4 ? `inset(${(548 - BH / 2) * (1 - fill)}px ${(1920 - bx - BW / 2) * (1 - fill)}px ${(1080 - 548 - BH / 2) * (1 - fill)}px ${(bx - BW / 2) * (1 - fill)}px round ${(BH / 2) * (1 - fill)}px)` : `circle(${22 + 1300 * (1 - fall)}px at ${low.x}px ${low.y}px)` }}>
      {LIST.map((line, i) => { const at = T.list + b(2 * i) + 3, k = tw(f, at, at + 12), now = i === 2 || f < T.list + b(2 * i + 2) + 3 || f > T.list + b(6.5); return <div key={i} style={{ position: 'absolute', left: 150, top: 232 + i * 200, fontSize: 164, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 1.2, whiteSpace: 'nowrap', color: C.white, opacity: f < at ? 0 : tw(f, at, at + 4, 0, 1, lin) * (now ? 1 : 0.45) * (1 - tw(f, T.hush - 5, T.hush + 1, 0, 1, lin)), clipPath: `inset(-20% ${100 * (1 - k)}% -20% -5%)`, transform: `translateX(${-60 * (1 - k)}px)` }}>{line}</div>; })}</div>}
    {f >= T.hush + 12 && <><Name f={f} at={T.name}>{NAME}</Name>
      <Words f={f} at={T.tag} x={960} y={650} size={46} weight={400} color={C.soft} spacing={-0.01}>The promise, in a few words.</Words>
      <Words f={f} at={T.cta} x={960} y={770} size={32} color={C.blue} spacing={0}>yourproduct.com</Words>
      <Dot x={dot.x} y={dot.y} r={22 - 7 * tw(f, T.hush + 12, T.name)} sx={sq.sx} sy={sq.sy} /></>}
  </>;
};
export const Hype = makeComponent(() => made, Scenes, (f) => (f < T.hush - 4 ? 1 : f < T.name ? tw(f, T.hush - 4, T.hush + 2, 1, 0.08, lin) : 1));
export const CUES = cueList([[1, 'whoosh', 0.35], [T.two, 'whoosh', 0.4, 0.9], [T.line, 'pop', 0.25], [T.press, 'click', 0.7], [T.list, 'impact', 0.45], [T.list + b(2) + 3, 'slide', 0.25], [T.list + b(4) + 3, 'slide', 0.25, 1.1], [T.hush + 10, 'drop', 0.4], [T.name, 'impact', 0.5], [T.name, 'logo', 0.35]]);
export const check = (): string | null => {
  if (HOOK.some((x) => wide(x, 250, 600, -0.05) > 1800)) return 'A line of the question is too wide. Make it shorter.';
  if (wide(BEFORE, S, 600, -0.05) + wide(AFTER, S, 600, -0.05) + BW + GAP * 2 > 1800) return 'The sentence with the button is too wide. Make it shorter.';
  if (wide(BUTTON, 84, 600, -0.03) > BW - 60) return 'The button text is too wide. Make it shorter.';
  if (LIST.some((x) => wide(x, 164, 600, -0.05) > 1650)) return 'A line of the list is too wide. Make it shorter.';
  return nameFits(NAME);
};
