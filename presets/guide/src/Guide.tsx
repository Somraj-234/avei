/* A guide to a website. tour.json has the steps and public/tour the pictures of the real pages; this file moves the hand and the camera over them.
   Change first: the words in tour.json ("say" and "more"), the order or number of its steps, and the times under "one step after another". Every step is one scene. */
import React, { useEffect } from 'react';
import { Img, staticFile } from 'remotion';
import { type Cue } from 'film-edit/Audio';
import { C, cueList, FPS, io, keyCues, lin, makeComponent, tw, useF, Words } from './kit';
import { made } from './film';
import data from './tour.json';

/** box = the thing on the page (1440 x 810). strip = the page while it scrolls, still = before, hover = with the hand on it, shots = after (or while typing). field = a choice in a form, the page around it stays */
type Step = { do: 'show' | 'press' | 'type'; say: string; more: string; box: { x: number; y: number; w: number; h: number } | null; strip: string[]; still: string; hover?: string; shots?: string[]; text?: string; each?: number; enter?: string; field?: boolean };
const { title, site, steps } = data as { title: string; site: string; steps: Step[] };
const PAGE = { w: 1440, h: 810 }, WIN = { x: 176, y: 40, w: 1568, h: 882 }, FIT = WIN.w / PAGE.w;
const OPEN = 80, END = 105, MOVE = 28;   // frames: the title, the last card, one camera move

// ---------------- one step after another ----------------
type Look = { at: number; x: number; y: number; z: number };
const pictures: { at: number; file: string; soft: boolean }[] = [], camera: Look[] = [{ at: 0, x: PAGE.w / 2, y: PAGE.h / 2, z: 1 }], hands: { at: number; x: number; y: number }[] = [{ at: 0, x: 1010, y: 640 }], presses: number[] = [], sounds: Parameters<typeof cueList>[0] = [], typing: Cue[] = [];
const times: { from: number; to: number; mark: [number, number] | null; hand: boolean }[] = [];
const whole = (at: number) => { if (camera.at(-1)!.z !== 1) { camera.push({ at, x: PAGE.w / 2, y: PAGE.h / 2, z: 1 }); } };
/** close enough to see the thing, never so close that the page around it is lost */
const near = (at: number, b: Step['box'], most: number) => {
  const z = b ? Math.max(1, Math.min(most, (PAGE.w * 0.62) / b.w, (PAGE.h * 0.62) / b.h)) : 1; if (z < 1.12) return whole(at);
  const x = Math.max(PAGE.w / 2 / z, Math.min(PAGE.w - PAGE.w / 2 / z, b!.x + b!.w / 2)), y = Math.max(PAGE.h / 2 / z, Math.min(PAGE.h - PAGE.h / 2 / z, b!.y + b!.h / 2)); camera.push({ at, x, y, z });
};
/** the next step is in the same form and already in the picture: the camera stays where it is */
const stays = (i: number) => { const s = steps[i], b = steps[i + 1]?.box, c = camera.at(-1)!, w = PAGE.w / 2 / c.z, h = PAGE.h / 2 / c.z; return Boolean((s?.field || (s?.do === 'type' && !s.enter)) && b && steps[i + 1].do !== 'show' && !steps[i + 1].strip.length && c.z > 1 && b.x > c.x - w + 20 && b.x + b.w < c.x + w - 20 && b.y > c.y - h + 20 && b.y + b.h < c.y + h - 20); };
let now = OPEN;
steps.forEach((s, i) => {
  const from = now; let t = from, mark: [number, number] | null = null;
  if (s.strip.length) { whole(t); sounds.push([t + 8, 'slide', 0.1]); s.strip.forEach((file, k) => pictures.push({ at: i || k ? t + k : 0, file, soft: false })); t += s.strip.length; }
  pictures.push({ at: i || s.strip.length ? t : 0, file: s.still, soft: !s.strip.length }); t += 4;
  if (s.do === 'show') { near(t, s.box, 1.7); if (s.box && s.box.w < 1300 && s.box.h < 700) { mark = [t + MOVE - 8, 0]; } t += MOVE; }
  else {
    const b = s.box!; if (!stays(i - 1)) near(t, b, s.do === 'type' ? 1.6 : 1.45); hands.push({ at: t + 4, x: b.x + b.w / 2, y: b.y + b.h / 2 }); t += MOVE + 6;
    pictures.push({ at: t - 6, file: s.hover!, soft: false }); presses.push(t); sounds.push([t, 'click', 0.5]); t += 4;
    if (s.do === 'type') {
      const [first, ...rest] = s.shots!, last = rest.pop()!, pace = 5; pictures.push({ at: t, file: first, soft: false }); t += 10; const start = t;
      rest.forEach((file, k) => pictures.push({ at: t + k * pace, file, soft: false })); typing.push(...keyCues(s.text!, (n) => start + Math.floor(n / s.each!) * pace + (n % s.each!) * (pace / s.each!), 0.16, 2)); t += rest.length * pace + 6;
      pictures.push({ at: t, file: last, soft: true }); if (s.enter) { sounds.push([t + 14, 'key0', 0.3]); t += 16; pictures.push({ at: t, file: s.enter, soft: true }); } if (!stays(i)) whole(t + 6);
    } else { pictures.push({ at: t, file: s.shots![0], soft: true }); if (!stays(i)) whole(t + 4); }
    t += MOVE;
  }
  const read = Math.round((0.9 + (s.say.length + s.more.length) / 16) * FPS);   // long enough to read the words, and to see what happened
  now = Math.max(t + 34, from + read); if (mark) mark[1] = now - 6;
  times.push({ from, to: now, mark, hand: s.do !== 'show' });
});
whole(now); const LAST = now;
export const LEN = LAST + END;
const named = new Set<string>(), scene = (say: string) => { let n = say; for (let i = 2; named.has(n); i++) n = `${say} ${i}`; named.add(n); return n; };
export const SCENES: [number, string][] = [[0, scene('Title')], ...steps.map((s, i): [number, string] => [times[i].from, scene(s.say)]), [LAST, scene('End')]];
export const CUES: Cue[] = [...cueList([[46, 'whoosh_soft', 0.2], ...sounds, [LAST + 14, 'logo', 0.4]]), ...typing];

// ---------------- the picture ----------------
const last = <T extends { at: number }>(all: T[], f: number) => Math.max(0, all.findLastIndex((x) => x.at <= f));
const lookAt = (f: number): Look => {
  const i = last(camera, f), b = camera[i], a = camera[i - 1] ?? b, k = tw(f, b.at, b.at + MOVE, 0, 1, io), z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k);
  const w = Math.abs(a.z - b.z) < 0.001 ? k : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);   // the way over the page fits the zoom, so the camera goes straight to its place
  return { at: 0, z, x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w };
};
const handAt = (f: number) => { const i = last(hands, f), b = hands[i], a = hands[i - 1] ?? b, far = Math.hypot(b.x - a.x, b.y - a.y), k = tw(f, b.at, b.at + 24, 0, 1, io); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.min(40, far * 0.08) * Math.sin(Math.PI * k) }; };
const fill: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' };
const Scenes: React.FC = () => {
  const f = useF(), n = last(pictures, f), pic = pictures[n], before = pictures[n - 1], k = pic.soft && before ? tw(f, pic.at, pic.at + 7, 0, 1, lin) : 1;
  useEffect(() => { for (const p of pictures.slice(n, n + 40)) new Image().src = staticFile(`tour/${p.file}`); }, [n]);   // so they are there when the film plays
  const c = lookAt(f), s = FIT * c.z, x = WIN.w / 2 - c.x * s, y = WIN.h / 2 - c.y * s, i = times.findIndex((t) => f >= t.from && f < t.to), step = times[i], mark = step?.mark, box = steps[i]?.box, hand = handAt(f);
  const up = tw(f, 40, 78), away = tw(f, LAST, LAST + 22, 0, 1, io), sees = step?.hand ? tw(f, step.from, step.from + 8, 0, 1, lin) : i > 0 && times[i - 1].hand ? 1 - tw(f, step.from, step.from + 8, 0, 1, lin) : 0;
  const push = presses.reduce((v, p) => v + (f >= p - 3 && f < p + 5 ? Math.sin((Math.PI * (f - p + 3)) / 8) : 0), 0), pressed = presses.findLast((p) => f >= p && f < p + 16);
  return <>
    {f < 60 && <><Words f={f} at={-6} end={50} x={960} y={500} size={104} weight={600} spacing={-0.04}>{title}</Words>{site && <Words f={f} at={6} end={50} x={960} y={620} size={36} weight={400} color={C.soft} spacing={-0.01}>{site}</Words>}</>}
    {f >= 40 && away < 1 && <div style={{ position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 14, overflow: 'hidden', background: '#fff', boxShadow: '0 0 0 1px rgb(20 24 40 / .10), 0 24px 60px rgb(20 24 40 / .10)', opacity: tw(f, 40, 54, 0, 1, lin) * (1 - away), transform: `translateY(${220 * (1 - up) + 60 * away}px) scale(${0.96 + 0.04 * up - 0.03 * away})` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PAGE.w, height: PAGE.h, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${s})` }}>
        {k < 1 && <Img src={staticFile(`tour/${before.file}`)} style={fill} />}<Img src={staticFile(`tour/${pic.file}`)} style={{ ...fill, opacity: k }} />
        {mark && box && <div style={{ position: 'absolute', left: box.x - 6, top: box.y - 6, width: box.w + 12, height: box.h + 12, borderRadius: 12, boxShadow: `0 0 0 ${3 / c.z}px ${C.blue}`, opacity: tw(f, mark[0], mark[0] + 10, 0, 1, lin) * (1 - tw(f, mark[1] - 8, mark[1], 0, 1, lin)), transform: `scale(${1.03 - 0.03 * tw(f, mark[0], mark[0] + 16)})` }} />}
      </div>
      {pressed !== undefined && <div style={{ position: 'absolute', left: x + hand.x * s - 34, top: y + hand.y * s - 34, width: 68, height: 68, borderRadius: '50%', background: C.blue, opacity: 0.28 * (1 - tw(f, pressed, pressed + 16, 0, 1, lin)), transform: `scale(${0.35 + 0.65 * tw(f, pressed, pressed + 16)})` }} />}
      <svg viewBox="0 0 17 20" width={34} height={40} style={{ position: 'absolute', left: x + hand.x * s - 4, top: y + hand.y * s - 3, opacity: sees, transformOrigin: '4px 4px', transform: `scale(${1 - 0.14 * push})`, filter: 'drop-shadow(0 2px 3px rgb(0 0 0 / .25))' }}><path d="M2 1.5v14.2l3.7-3.3 2.5 5.7 2.7-1.2-2.5-5.5h5z" fill={C.ink} stroke="#fff" strokeWidth={1.3} strokeLinejoin="round" /></svg>
    </div>}
    {steps.map((p, n_) => { const t = times[n_], from = t.from + 4; return <React.Fragment key={n_}><Words f={f} at={from} end={t.to} x={960} y={974} size={40} spacing={-0.02}>{p.say}</Words>{p.more && <Words f={f} at={from + 5} end={t.to} x={960} y={1028} size={24} weight={400} color={C.soft} spacing={0}>{p.more}</Words>}</React.Fragment>; })}
    <Words f={f} at={LAST + 14} x={960} y={500} size={104} weight={600} spacing={-0.04}>{title}</Words>{site && <Words f={f} at={LAST + 22} x={960} y={620} size={36} weight={400} color={C.blue} spacing={-0.01}>{site}</Words>}
  </>;
};
export const Guide = makeComponent(() => made, Scenes, (f) => (f < OPEN || f > LAST ? 0.9 : 0.6));
