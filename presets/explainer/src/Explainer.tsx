/* Explainer. One line draws the whole story: the dot pulls it, the camera follows, each step is a shape in that line.
   Change first: STEPS and the shapes in LINE. Beats: 120 a minute, b(1) = 15 frames. */
import React from 'react';
import { t } from 'film-edit';
import { C, cueList, Dot, hop, io, lin, makeComponent, Name, nameFits, squash, stopOf, tw, useF, wide, Words } from './kit';
import { made } from './film';

const TITLE = t('How it works'), NAME = t('Your product');
const STEPS = [[t('Tell it what you need'), t('Say what the person does first.')], [t('It does the work'), t('Say what happens without them.')], [t('You get it back, done'), t('Say what they have at the end.')]];
const b = (n: number) => n * 15;
const T = { go: b(5), first: b(7), step: b(12), name: b(45), tag: b(47), cta: b(49) };
export const LEN = b(58);
const at = (i: number) => T.first + i * T.step;
export const SCENES: [number, string][] = [[0, 'Title'], [T.go, 'Step 1'], [at(1) - b(2), 'Step 2'], [at(2) - b(2), 'Step 3'], [at(3) - b(1), 'Name']];

// the line, one screen of 1920 for each step, on the ground at y = 610
const Y = 610, X = (i: number) => 960 + 1920 * (i + 1);
const SHAPES = [`V${Y - 380}Q${X(0) - 150} ${Y - 400} ${X(0) - 130} ${Y - 400}H${X(0) + 70}L${X(0) + 150} ${Y - 320}V${Y}H${X(0) - 150}`, `a190 190 0 1 0 -1 0`, `V${Y - 340}q0 -40 40 -40h300q40 0 40 40v300q0 40 -40 40H${X(2) - 190}`];
const LINE = [`M700 ${Y}H${X(0) - 150}${SHAPES[0]}`, `H${X(1)}${SHAPES[1]}`, `H${X(2) - 190}${SHAPES[2]}`];
const D = LINE.join('');
let lens: number[] | null = null, path: SVGPathElement | null = null;
const measure = () => { if (!lens) { const len = (d: string) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); path = p; return p.getTotalLength(); }; const before = [len(`M700 ${Y}H${X(0) - 150}`), len(LINE[0]), len(`${LINE[0]}H${X(1)}`), len(LINE[0] + LINE[1]), len(`${LINE[0]}${LINE[1]}H${X(2) - 190}`), len(D)]; lens = before; } return { lens: lens!, path: path! }; };

const Scenes: React.FC = () => {
  const f = useF(), { lens: L, path: p } = measure();
  // travel, draw, wait, travel…
  let drawn = 0; for (let i = 0; i < 3; i++) { const from = i ? L[i * 2 - 1] : 0, t0 = i ? at(i) - b(2) : T.go; if (f >= t0) drawn = tw(f, t0, at(i), from, L[i * 2], io); if (f >= at(i)) drawn = tw(f, at(i), at(i) + b(3), L[i * 2], L[i * 2 + 1], io); }
  const pen = p.getPointAtLength(drawn), pan = [0, 1, 2].reduce((x, i) => x + 1920 * tw(f, i ? at(i) - b(2) : T.go, at(i) + 6, 0, 1, io), 0), out = tw(f, at(3) - b(1), at(3), 0, 1, io);
  const titleW = wide(TITLE, 150, 600, -0.045), rest = { x: 960 + titleW / 2 + 20, y: 532 }, land = b(2), sq = squash(f, [land, T.name]), stop = stopOf(NAME), tip = { x: pen.x - pan, y: pen.y };
  const dot = f < land ? hop(f, 0, land, { x: rest.x - 420, y: 120 }, rest, 90) : f < T.go - 8 ? rest : f < T.go ? hop(f, T.go - 8, T.go, rest, { x: 700, y: Y }, 60) : f < at(3) ? tip : hop(f, at(3), T.name, tip, stop, 330);
  const inside = (i: number, d: string, delay: number) => { const k = tw(f, at(i) + delay, at(i) + delay + 18, 0, 1, io); return k > 0 && <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} stroke={C.faint} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />; };
  return <>
    <Words f={f} at={2} end={T.go + 6} x={960} y={520} size={150} weight={600} spacing={-0.045}>{TITLE}</Words>
    <Words f={f} at={land + 4} end={T.go + 3} x={960} y={650} size={40} weight={400} color={C.soft} spacing={0}>in three steps</Words>
    {f >= T.go && f < at(3) && <svg width={1920} height={1080} viewBox={`${pan} 0 1920 1080`} style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
      <path d={D} strokeDasharray={`${drawn} 99999`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {[0, 1, 2, 3].map((i) => inside(0, `M${X(0) - 90} ${Y - 290 + i * 66}h${[110, 170, 170, 90][i]}`, b(2) + i * 7))}
      <g transform={`rotate(${tw(f, at(1), at(1) + T.step, 0, 330, (k) => k)} ${X(1)} ${Y - 190})`}>{[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a} ${X(1)} ${Y - 190})`}>{inside(1, `M${X(1)} ${Y - 300}v42`, b(3) + a / 15)}</g>)}</g>
      {f >= at(2) + b(3) - 4 && <path d={`M${X(2) - 90} ${Y - 190}l64 66 122 -138`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tw(f, at(2) + b(3) - 4, at(2) + b(3) + 10, 0, 1, io)} stroke={C.blue} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
    </svg>}
    {STEPS.map(([head, sub], i) => <React.Fragment key={i}>
      <Words f={f} at={at(i) - 4} end={at(i) + T.step - b(2) + 4} x={960} y={750} size={76} weight={600} spacing={-0.035}>{head}</Words>
      <Words f={f} at={at(i) + 6} end={at(i) + T.step - b(2) + 2} x={960} y={840} size={36} weight={400} color={C.soft} spacing={0}>{sub}</Words></React.Fragment>)}
    <Name f={f} at={T.name}>{NAME}</Name>
    <Words f={f} at={T.tag} x={960} y={650} size={46} weight={400} color={C.soft} spacing={-0.01}>The promise, in a few words.</Words>
    <Words f={f} at={T.cta} x={960} y={770} size={32} color={C.blue} spacing={0}>yourproduct.com</Words>
    <Dot x={dot.x} y={dot.y} r={f < T.go - 8 ? 14 : f < at(3) ? 17 : 15} sx={sq.sx} sy={sq.sy} />
  </>;
};
export const Explainer = makeComponent(() => made, Scenes, (f) => 1 - 0.4 * tw(f, T.name + 4, LEN, 0, 1, lin));
export const CUES = cueList([[b(2), 'drop', 0.35], ...[0, 1, 2].flatMap((i): [number, string, number, number?][] => [[at(i) - 8, 'whoosh_soft', 0.22], [at(i) + b(1), 'slide', 0.16]]), ...[0, 1, 2, 3].map((i): [number, string, number, number] => [at(0) + b(2) + i * 7, 'tick', 0.2, 1 + i * 0.05]), [at(1) + b(3), 'glint', 0.18], [at(2) + b(3), 'success', 0.35], [T.name, 'logo', 0.45]]);
export const check = (): string | null => (STEPS.some(([a, c]) => wide(a, 76, 600, -0.035) > 1560 || wide(c, 36, 400) > 1560) ? 'A step is too wide for one line. Make it shorter.' : wide(TITLE, 150, 600, -0.045) > 1600 ? 'The title is too wide. Make it shorter.' : nameFits(NAME));
