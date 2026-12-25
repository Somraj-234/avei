/* Teaser. The dot never moves while the world around it changes on the beat. Then it falls and ends the name.
   Change first: WORLDS (small drawings around the dot) and the words. Beats: 120 a minute, b(1) = 15 frames. */
import React from 'react';
import { t } from 'film-edit';
import { C, cueList, Dot, hop, io, lin, makeComponent, Name, nameFits, squash, stopOf, tw, useF, Words } from './kit';
import { made } from './film';

const NAME = t('Your product');
const b = (n: number) => n * 15;
const T = { drop: b(12), name: b(13), tag: b(14), when: b(15) };
export const LEN = b(22);
export const SCENES: [number, string][] = [[0, 'Sun'], [b(3), 'Record'], [b(5), 'Message'], [b(7), 'Place'], [b(9), 'Idea'], [T.drop, 'Name']];
const X = 960, Y = 440, R = 54;
/** what is drawn around the dot, k = 0 to 1 while it draws itself, s = frames since the cut */
const WORLDS: { from: number; ground: string; ink: string; r: number; draw: (k: number, s: number) => React.ReactNode }[] = [
  { from: 0, ground: C.paper, ink: C.ink, r: R, draw: (k) => <><path d="M0 720C260 700 430 560 640 560S1010 770 1240 700 1640 520 1920 610V1080H0Z" fill={C.fill} transform={`translate(0 ${120 * (1 - k)})`} /><path d="M0 860C360 760 620 880 960 850S1600 720 1920 800V1080H0Z" fill="#dcdcd6" transform={`translate(0 ${200 * (1 - k)})`} /></> },
  { from: b(3), ground: C.dark, ink: C.white, r: R, draw: (k, s) => <>{[[420, 170, 1, 1], [1500, 170, -1, 1], [420, 910, 1, -1], [1500, 910, -1, -1]].map(([x, y, a, c]) => <path key={`${x}${y}`} d={`M${x} ${y + 110 * c}V${y}H${x + 110 * a}`} transform={`translate(${-a * 60 * (1 - k)} ${-c * 60 * (1 - k)})`} />)}<circle cx={X} cy={Y} r={R + 34 + 4 * Math.sin(s / 4)} /></> },
  { from: b(5), ground: C.white, ink: C.ink, r: R, draw: (k, s) => <><rect x={X - 620 * k} y={Y} width={620 * k} height={340 * k} rx={72} fill={C.paper} />{[380, 440, 240].map((w, i) => <path key={i} d={`M${X - 530} ${Y + 100 + i * 70}h${w}`} stroke={C.line} strokeWidth={24} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tw(s, 5 + i * 3, 17 + i * 3)} opacity={s > 5 + i * 3 ? 1 : 0} />)}</> },
  { from: b(7), ground: C.fill, ink: C.white, r: 40, draw: (k) => <><g strokeWidth={34}>{['M-40 300L700 420 1960 210', 'M300 -40L520 620 420 1120', 'M-40 830L820 760 1960 900', 'M1320 -40L1240 480 1500 1120', 'M700 420L820 760 760 1120'].map((d) => <path key={d} d={d} />)}</g><path d={`M${X} ${Y + 210}C${X - 70} ${Y + 120} ${X - 105} ${Y + 60} ${X - 105} ${Y}a105 105 0 0 1 210 0c0 60-35 120-105 210Z`} fill={C.ink} stroke="none" transform={`translate(0 ${-90 * (1 - k)})`} /></> },
  { from: b(9), ground: C.paper, ink: C.ink, r: R, draw: (k) => <rect x={X - 46} y={Y + 100} width={92} height={400 * k} rx={8} fill={C.ink} stroke="none" /> },
];
const Scenes: React.FC = () => {
  const f = useF(), w = [...WORLDS].reverse().find((x) => f >= x.from)!, s = f - w.from, end = f >= T.drop - 6, stop = stopOf(NAME), sq = squash(f, [...WORLDS.slice(1).map((x) => x.from), T.name]);
  const last = tw(f, T.drop - 6, T.drop, 0, 1, io), dot = f < T.drop ? { x: X, y: w.from ? Y : tw(f, 0, b(2), 900, Y) } : hop(f, T.drop, T.name, { x: X, y: Y }, stop, 210);
  return <>
    {f < T.drop && <div style={{ position: 'absolute', inset: 0, background: w.ground, opacity: 1 - last }}><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.0012 * s})`, transformOrigin: `${X}px ${Y}px` }} fill="none" stroke={w.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
      {w.from ? w.draw(tw(s, -3, 12), s) : <g stroke="none"><circle cx={dot.x} cy={dot.y} r={R} fill={C.blue} />{w.draw(tw(s, 0, 40), s)}</g>}</svg></div>}
    {w.from > 0 && <Dot x={dot.x} y={dot.y} r={end ? R - (R - 15) * tw(f, T.drop - 6, T.name, 0, 1, io) : w.r} sx={sq.sx} sy={sq.sy} />}
    <Name f={f} at={T.name}>{NAME}</Name>
    <Words f={f} at={T.tag} x={X} y={650} size={46} weight={400} color={C.soft} spacing={-0.01}>Something new is coming.</Words>
    <Words f={f} at={T.when} x={X} y={770} size={32} color={C.blue} spacing={0}>Your date</Words>
  </>;
};
export const Teaser = makeComponent(() => made, Scenes, (f) => (f < T.drop - 6 ? 1 : f < T.name ? 0.12 : 0.9));
export const CUES = cueList([[b(1), 'swell', 0.12], [b(3), 'shutter', 0.45], [b(5), 'pop', 0.4], [b(7), 'drop', 0.4], [b(9), 'pop', 0.35, 0.85], [T.drop, 'whoosh_soft', 0.2], [T.name, 'logo', 0.5]]);
export const check = (): string | null => nameFits(NAME);
