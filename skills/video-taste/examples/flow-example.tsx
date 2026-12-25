/* Flow example: one take, made-up product "Daily" (26.7 s). ONE world, ONE camera, ONE carrier (the blue dot).
   dot → caret → "Write. Send. Done." → its full stop becomes the send button → macro prompt (camera follows caret)
   → pill pulls back into a tilted site window that builds itself (outline → fill) → two theme reflows of the SAME content
   → window collapses to the dot → the dot leads "One idea. Many different looks." as its full stop
   → the dot arcs onto the tittle of "Daıly" in silence.
   Music: house.mp3 from tools/make-sounds.mjs, 123.05 BPM (presets/house/public/music). Sounds: presets/shared/public/sfx; bars every 58.5 f → 330 / 388 / 447 / 505 / 564 / 622 / 681. */
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/InterTight';
import { loadFont as loadSerif } from '@remotion/google-fonts/InstrumentSerif';
import { Blob, Camera, E, arc, camBlur, key, keyObj, mixColor, spline, tw } from './flow-kit';

const { fontFamily: SANS } = loadFont('normal', { weights: ['400', '500', '600'] });
const { fontFamily: SERIF } = loadSerif('normal');
const W = 1920, H = 1080;
const BLUE = '#1f5eff', INK = '#0e1116', SUB = '#6b7280', GROUND = '#f4f5f7';
export const LEN = 800;

let ctx: CanvasRenderingContext2D | null = null;
const mw = (t: string, size: number, weight: number, ls = 0, fam = SANS) => {
  ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = `${weight} ${size}px "${fam}"`;
  return ctx.measureText(t).width + ls * size * t.length;
};
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...[400, 500, 600].map((w) => document.fonts.load(`${w} 100px "${SANS}"`)), document.fonts.load(`400 100px "${SERIF}"`)]).then(() => continueRender(h));
  }, [h]);
};

// ---------- A: typed headline (OpenAI: ~133 ms/char, re-centred every frame, colour-on-arrival) ----------
const HL = 'Write. Send. Done.', HL_SIZE = 136, HL_LS = -0.03;
const HL_T: number[] = (() => { const t: number[] = []; let x = 50; for (const ch of HL) { t.push(x); x += ch === '.' ? 14 : ch === ' ' ? 3 : 4; } return t; })();
const hlCount = (f: number) => HL_T.filter((t) => t <= f).length;

// ---------- B: macro prompt ----------
const PROMPT = 'A website for my bakery', P_SIZE = 64, PILL_L = 260, PILL_H = 120, P_TX = PILL_L + 64;
const P_START = 240;
const P_T: number[] = (() => { const t: number[] = []; let x = P_START; PROMPT.split('').forEach((ch, i) => { t.push(x); x += ch === ' ' ? 4 : 1.6 + ((i * 7919) % 10) / 7; }); return t; })();
const pCount = (f: number) => P_T.filter((t) => t <= f).length;

// ---------- C/D: the site window and its three themes (same blocks, different layouts) ----------
const WIN = { x: 960, y: 560, w: 1500, h: 900, r: 28 };
type R = { x: number; y: number; w: number; h: number };
type Theme = { bg: string; ink: string; sub: string; card: string; img: [string, string]; head: number; serif: number; align: number; blocks: Record<string, R> };
const T1: Theme = { bg: '#ffffff', ink: INK, sub: SUB, card: '#f5f5f3', img: ['#f1d9bb', '#c98d55'], head: 76, serif: 0, align: 0, blocks: {
  head: { x: 90, y: 190, w: 620, h: 180 }, sub: { x: 90, y: 400, w: 600, h: 40 }, cta: { x: 90, y: 480, w: 230, h: 64 },
  img: { x: 780, y: 150, w: 630, h: 430 }, c0: { x: 90, y: 640, w: 420, h: 190 }, c1: { x: 540, y: 640, w: 420, h: 190 }, c2: { x: 990, y: 640, w: 420, h: 190 } } };
const T2: Theme = { bg: '#16181d', ink: '#f4f4f2', sub: '#a3a8b0', card: '#22252c', img: ['#e7c49d', '#8f5a2e'], head: 84, serif: 0, align: 0.5, blocks: {
  img: { x: 0, y: 56, w: 1500, h: 380 }, head: { x: 250, y: 480, w: 1000, h: 190 }, sub: { x: 300, y: 690, w: 900, h: 40 }, cta: { x: 635, y: 760, w: 230, h: 64 },
  c0: { x: 60, y: 860, w: 440, h: 30 }, c1: { x: 530, y: 860, w: 440, h: 30 }, c2: { x: 1000, y: 860, w: 440, h: 30 } } };
const T3: Theme = { bg: '#f3ece2', ink: '#2a1d12', sub: '#7a6553', card: '#e9dfd1', img: ['#e9c9a3', '#a86a36'], head: 118, serif: 1, align: 0, blocks: {
  head: { x: 90, y: 110, w: 1000, h: 250 }, sub: { x: 90, y: 380, w: 700, h: 40 }, cta: { x: 90, y: 450, w: 230, h: 64 },
  img: { x: 90, y: 560, w: 560, h: 300 }, c0: { x: 690, y: 560, w: 720, h: 88 }, c1: { x: 690, y: 666, w: 720, h: 88 }, c2: { x: 690, y: 772, w: 720, h: 88 } } };
const ORDER = ['head', 'sub', 'cta', 'img', 'c0', 'c1', 'c2'];
const CARDS = ['Breads', 'Cakes', 'Visit us'];
const BUILD0 = 338;                               // first outline; each block 5 f later; fill 6 f after its outline
const R1 = 447, R2 = 505, RDUR = 18;               // reflows on bar lines

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpR = (a: R, b: R, t: number): R => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const themeAt = (f: number, i: number) => {
  const t1 = tw(f, R1 + i * 2, R1 + RDUR + i * 2, 0, 1, E.inOut), t2 = tw(f, R2 + i * 2, R2 + RDUR + i * 2, 0, 1, E.inOut);
  return { t1, t2 };
};
const mixTheme = (f: number) => {
  // colours flip fast in the middle of the move (no muddy grey mid-state); the ground itself is swapped by a bloom (see Site)
  const t1 = tw(f, R1 + 7, R1 + 11), t2 = tw(f, R2 + 7, R2 + 11);
  const c = (k: 'bg' | 'ink' | 'sub' | 'card') => (t2 > 0 ? mixColor(T2[k], T3[k], t2) : mixColor(T1[k], T2[k], t1));
  const n = (k: 'head' | 'align' | 'serif') => (t2 > 0 ? lerp(T2[k], T3[k], t2) : lerp(T1[k], T2[k], t1));
  return { bg: c('bg'), ink: c('ink'), sub: c('sub'), card: c('card'), head: n('head'), align: n('align'), serif: n('serif'), t1, t2 };
};

// ---------- E: phrase led by the dot ----------
const PH = ['One', 'idea.', 'Many', 'different', 'looks'], PH_SIZE = 104, PH_LS = -0.03, PH_AT = 572, PH_GAP = 10;
// ---------- F: wordmark ----------
const WM = 190, WMT = 'Daıly';   // dotless ı: the carrier dot becomes its tittle
const LAND = 681;

const Sfx: React.FC<{ at: number; src: string; v?: number }> = ({ at, src, v = 0.5 }) =>
  <Sequence from={Math.round(at)} durationInFrames={60} layout="none"><Html5Audio src={staticFile(`sfx/${src}.wav`)} volume={v} /></Sequence>;

export const FlowExample: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();

  // ---- measurements (world px) ----
  const hlW = (n: number) => mw(HL.slice(0, n), HL_SIZE, 500, HL_LS);
  const hlFull = hlW(HL.length);
  const hlLeftAt = (ff: number) => 960 - hlW(hlCount(ff)) / 2;            // re-centred every frame while typing
  const hlLeft = hlLeftAt(f);
  const periodX = 960 - hlFull / 2 + hlW(HL.length - 1) + mw('.', HL_SIZE, 500, HL_LS) / 2 - HL_SIZE * HL_LS * 0.5;
  const periodY = 540 + HL_SIZE * 0.29;
  const caretX = (ff: number) => P_TX + mw(PROMPT.slice(0, pCount(ff)), P_SIZE, 400, -0.015);
  const pillR = (ff: number) => Math.max(1060, caretX(ff) + 230);
  const phW = PH.join(' ').length ? mw(PH.join(' ') + '.', PH_SIZE, 500, PH_LS) : 0;
  const phLeft = 960 - phW / 2;
  const phWordEnd = (i: number) => phLeft + mw(PH.slice(0, i + 1).join(' '), PH_SIZE, 500, PH_LS);
  const phDotX = phLeft + mw(PH.join(' '), PH_SIZE, 500, PH_LS) + mw('.', PH_SIZE, 500, PH_LS) / 2;
  const phDotY = 540 + PH_SIZE * 0.29;
  const wmW = mw(WMT, WM, 600, -0.045), wmLeft = 960 - wmW / 2;
  const iX = wmLeft + mw('Da', WM, 600, -0.045) + mw('ı', WM, 600, -0.045) / 2 - 2, iY = 540 - WM * 0.64;

  // ---- camera ----
  const follow = (ff: number) => { let s = 0, ws = 0; for (let k = 0; k < 12; k++) { const w = 12 - k; s += Math.max(caretX(ff - k) - 230, 600) * w; ws += w; } return s / ws; };
  const cam = (ff: number) => {
    const typingW = tw(ff, 206, 236) * (1 - tw(ff, 300, 322));
    const preX = spline(ff, [[0, 960], [186, 960], [236, 600], [300, 760], [322, 820], [364, 960], [800, 960]]);
    const x = ff < 206 || ff > 322 ? preX : lerp(preX, follow(ff), typingW);
    const y = spline(ff, [[0, 540], [186, 540], [236, 540], [322, 540], [364, 556], [548, 560], [572, 540], [800, 540]]);
    const zoom = spline(ff, [[0, 1.08], [40, 1.0], [186, 1.0], [236, 2.4], [300, 2.4], [322, 2.05], [364, 1.0], [440, 1.04], [548, 1.09], [572, 1.0], [LAND, 1.02], [800, 1.07]]);
    return { x, y, zoom };
  };
  const c = cam(f);
  const blur = camBlur(f, cam, 0.12);
  const bl = Math.hypot(blur.x, blur.y), cap = 10;
  const blurC = bl > cap ? { x: (blur.x * cap) / bl, y: (blur.y * cap) / bl } : blur;

  // ---- carrier: dot / caret ----
  const caretShape = keyObj(f, [[0, { w: 14, h: 14 }], [34, { w: 14, h: 14 }], [46, { w: 7, h: HL_SIZE * 0.98 }, E.out]]);
  const caretOn = f < 176;
  const caretBlink = f < 46 || f > HL_T[HL.length - 1] + 6 ? Math.floor(f / 15) % 2 === 0 || f < 46 : true;
  const caretXA = f < 46 ? 960 : hlLeft + hlW(hlCount(f)) + 8;

  // A → B: the full stop of "Done." becomes the send button
  const BTN = 92;
  const btnX = (ff: number) => pillR(ff) - 66;
  const dotTravel = tw(f, 190, 212, 0, 1, E.inOut);
  const [dtx, dty] = arc(dotTravel, [periodX, periodY], [btnX(f), 540], -0.2);
  const pillO = tw(f, 206, 230, 0, 1, E.out);
  const pillLeft = lerp(btnX(f) - BTN / 2, PILL_L, pillO);
  const pressP = tw(f, 314, 317, 0, 1, E.out) * (1 - tw(f, 318, 328, 0, 1, E.out));

  // B → C: pill → window (tilted sheet levelling out)
  const pull = tw(f, 324, 364, 0, 1, E.travel);
  const pillRect = { x: (pillLeft + pillR(f)) / 2, y: 540, w: pillR(f) - pillLeft, h: PILL_H, r: PILL_H / 2 };
  const collapse = tw(f, 548, 566, 0, 1, E.in);
  const winRect = keyObj(f, [[324, pillRect], [364, WIN, E.travel], [548, WIN], [566, { x: 960, y: 540, w: 18, h: 18, r: 9 }, E.in]]);
  const hero = f < 324 ? pillRect : winRect;
  const tilt = tw(f, 324, 352, 0, 1, E.out) * (1 - tw(f, 352, 430, 0, 1, E.inOut));
  const th = mixTheme(f);
  const winBg = f < 330 ? '#ffffff' : th.bg;

  // E: dot leads the phrase (sits right after the newest word, ends as the full stop)
  const phDot = (() => {
    const xs: [number, number][] = [[PH_AT - 4, 960]];
    PH.forEach((_, i) => xs.push([PH_AT + i * PH_GAP + 6, phWordEnd(i) + (i === PH.length - 1 ? 0 : 30)]));
    xs.push([PH_AT + (PH.length - 1) * PH_GAP + 12, phDotX]);
    return key(f, xs.map(([t, v], i) => [t, v, i ? E.out : undefined] as [number, number, typeof E.out]));
  })();
  // F: dot arcs onto the tittle
  const landP = tw(f, 656, LAND, 0, 1, E.inOut);
  const [lx, ly] = arc(landP, [phDotX, phDotY], [iX, iY], 0.22);

  // ---- music: silent open (keys only), in on the push to macro, out 0.4 s before the landing ----
  const music = (ff: number) => tw(ff, 188, 204, 0, 0.9, E.lin) * (1 - tw(ff, 640, 668, 0, 1, E.lin));

  const DOT = f < 190 ? null : f < 214 ? { x: dtx, y: dty, s: lerp(13, BTN, dotTravel) } : null;

  return (
    <AbsoluteFill style={{ fontFamily: SANS, color: INK, background: GROUND }}>
      <Html5Audio src={staticFile('music/house.mp3')} trimBefore={143} volume={music} />
      {HL_T.map((t, i) => HL[i] !== ' ' && <Sfx key={`a${i}`} at={t} src={`key${(i * 3) % 4}`} v={0.28} />)}
      {P_T.map((t, i) => PROMPT[i] !== ' ' && <Sfx key={`b${i}`} at={t} src={`key${(i * 5) % 4}`} v={0.22} />)}
      <Sfx at={206} src="pop" v={0.35} />
      <Sfx at={315} src="click" v={0.5} />
      <Sfx at={322} src="whoosh_soft" v={0.35} />
      {ORDER.map((_, i) => <Sfx key={`c${i}`} at={BUILD0 + i * 5 + 6} src="tick" v={0.12} />)}
      <Sfx at={R1} src="slide" v={0.3} /><Sfx at={R2} src="slide" v={0.3} />
      <Sfx at={548} src="drop" v={0.35} />
      <Sfx at={LAND} src="glint" v={0.45} />

      {/* living ground: pale fields that drift; a bloom grows from the window on each reflow */}
      <AbsoluteFill style={{ background: `radial-gradient(55% 65% at ${28 + 6 * Math.sin(f / 80)}% ${34 + 5 * Math.cos(f / 95)}%, rgba(31,94,255,.07), transparent 70%), radial-gradient(50% 60% at ${76 - 5 * Math.sin(f / 90)}% 72%, rgba(255,186,120,.08), transparent 70%)` }} />
      {[R1, R2].map((r) => { const p = tw(f, r, r + 40, 0, 1, E.out); const o = p * (1 - tw(f, r + 20, r + 58)); return o > 0 &&
        <AbsoluteFill key={r} style={{ background: `radial-gradient(${20 + 60 * p}% ${25 + 70 * p}% at 50% 52%, rgba(31,94,255,${0.12 * o}), transparent 70%)` }} />; })}

      <Camera w={W} h={H} x={c.x} y={c.y} zoom={c.zoom} blur={blurC}>
        {/* A: the typed headline, alone on the ground */}
        {f >= 46 && f < 192 && (() => {
          const clr = tw(f, 176, 188, 0, 1, E.inOut);
          return (
            <div style={{ position: 'absolute', left: hlLeft, top: 540 - HL_SIZE * 0.62, fontSize: HL_SIZE, fontWeight: 500, letterSpacing: `${HL_LS}em`, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
              {HL.slice(0, hlCount(f)).split('').map((ch, i) => {
                const last = i === HL.length - 1;
                const arrive = tw(f, HL_T[i] + 4, HL_T[i] + 14);
                return <span key={i} style={{ color: last ? BLUE : mixColor(BLUE, INK, arrive), opacity: last ? (f < 190 ? 1 : 0) : 1 - clr,
                  filter: !last && clr > 0 ? `blur(${clr * 8}px)` : undefined, display: 'inline-block', transform: last ? undefined : `scale(${1 - 0.04 * clr})` }}>{ch === ' ' ? '\u00a0' : ch}</span>;
              })}
            </div>
          );
        })()}
        {/* A: dot → caret */}
        {caretOn && (
          <div style={{ position: 'absolute', left: caretXA - caretShape.w / 2, top: 540 - caretShape.h / 2 + (f < 46 ? 0 : HL_SIZE * 0.02), width: caretShape.w, height: caretShape.h,
            borderRadius: Math.min(caretShape.w, caretShape.h) / 2, background: BLUE, opacity: caretBlink ? 1 : 0,
            transform: f < 34 ? `scale(${tw(f, 0, 14, 0.35, 1, E.out) * (1 + 0.08 * Math.sin(f / 4))})` : undefined }} />
        )}

        {/* B/C/D: the hero surface (pill → window → dot) */}
        {f >= 206 && f < 566 && (
          <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: `${hero.x}px ${hero.y}px`,
            transform: `perspective(2600px) rotateX(${13 * tilt}deg) rotateY(${-17 * tilt}deg) rotateZ(${-5 * tilt}deg)`,
            filter: collapse > 0 ? `blur(${collapse * 6}px)` : undefined }}>
            <Blob x={hero.x} y={hero.y} w={hero.w} h={hero.h} r={hero.r} fill={collapse > 0.85 ? BLUE : winBg} shadow={collapse > 0.85 ? 0 : 70}
              border={collapse > 0.85 ? undefined : '1px solid rgba(14,17,22,.08)'} style={{ boxShadow: collapse > 0.85 ? 'none' : `0 40px 90px rgba(31,94,255,${0.10 * (1 - collapse)}), 0 2px 6px rgba(16,24,40,.06)` }}>
              {/* prompt text */}
              {f < 336 && (
                <div style={{ position: 'absolute', left: P_TX - pillLeft, top: 0, height: PILL_H, display: 'flex', alignItems: 'center', fontSize: P_SIZE, letterSpacing: '-0.015em', whiteSpace: 'nowrap',
                  color: pCount(f) ? INK : '#a3a8b0', opacity: tw(f, 220, 232) * (1 - tw(f, 324, 334)) }}>
                  {pCount(f) ? PROMPT.slice(0, pCount(f)) : 'Describe your business'}
                </div>
              )}
              {f >= 330 && <Site f={f} th={th} o={1 - tw(f, 548, 558)} />}
            </Blob>
            {/* caret in the pill */}
            {f >= 228 && f < 318 && (
              <div style={{ position: 'absolute', left: caretX(f) + 4, top: 540 - P_SIZE * 0.55, width: 5, height: P_SIZE * 1.1, borderRadius: 3, background: BLUE,
                opacity: (f < P_T[0] || f > P_T[P_T.length - 1] + 3) && Math.floor(f / 14) % 2 ? 0 : 1 }} />
            )}
            {/* the send button = the carrier dot */}
            {f >= 212 && f < 336 && (
              <div style={{ position: 'absolute', left: btnX(f) - BTN / 2, top: 540 - BTN / 2, width: BTN, height: BTN, borderRadius: BTN / 2, background: BLUE, display: 'grid', placeItems: 'center',
                transform: `scale(${(1 - 0.1 * pressP) * (1 - tw(f, 324, 336, 0, 1, E.in))})` }}>
                <svg width={40} height={40} viewBox="0 0 24 24" style={{ opacity: tw(f, 214, 226) }}><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            )}
          </div>
        )}
        {DOT && <div style={{ position: 'absolute', left: DOT.x - DOT.s / 2, top: DOT.y - DOT.s / 2, width: DOT.s, height: DOT.s, borderRadius: '50%', background: BLUE }} />}

        {/* E: the phrase, words fade in 10 f apart; the dot runs ahead and becomes the full stop */}
        {f >= PH_AT - 2 && f < 664 && (
          <div style={{ position: 'absolute', left: phLeft, top: 540 - PH_SIZE * 0.62, fontSize: PH_SIZE, fontWeight: 500, letterSpacing: `${PH_LS}em`, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
            {PH.map((w, i) => {
              const p = tw(f, PH_AT + i * PH_GAP, PH_AT + i * PH_GAP + 12, 0, 1, E.out), clr = tw(f, 646 + i * 2, 656 + i * 2);
              return <span key={i} style={{ opacity: p * (1 - clr), color: i === 3 ? BLUE : INK, filter: clr > 0 ? `blur(${clr * 8}px)` : undefined }}>{w}{i < PH.length - 1 ? ' ' : ''}</span>;
            })}
          </div>
        )}
        {f >= 564 && (() => {
          const s = f < 656 ? 18 + (14 - 18) * tw(f, PH_AT, PH_AT + 50) : lerp(14, 0.13 * WM, landP);
          const x = f < 656 ? phDot : lx, y = f < 656 ? lerp(540, phDotY, tw(f, PH_AT, PH_AT + 50, 0, 1, E.out)) : ly;
          return <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: BLUE }} />;
        })()}

        {/* F: wordmark rises around the landing dot */}
        {f >= 662 && (
          <>
            <div style={{ position: 'absolute', left: wmLeft, top: 540 - WM * 0.8, fontSize: WM, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' }}>
              {WMT.split('').map((ch, i) => {
                const p = tw(f, 664 + i * 2, 686 + i * 2, 0, 1, E.out);
                return <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>{ch}</span>;
              })}
            </div>
            <div style={{ position: 'absolute', left: 0, width: 1920, top: 540 + 84, display: 'flex', justifyContent: 'center', gap: '0.24em', fontSize: 54, color: SUB, letterSpacing: '-0.015em' }}>
              {['Pages', 'that', 'stay', 'in', 'order.'].map((w, i) => {
                const p = tw(f, 700 + i * 3, 716 + i * 3, 0, 1, E.out);
                return <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 0.3}em)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>{w}</span>;
              })}
            </div>
          </>
        )}
      </Camera>

      {/* grain */}
      <AbsoluteFill style={{ opacity: 0.04, mixBlendMode: 'multiply', pointerEvents: 'none' }}>
        <svg width="100%" height="100%"><filter id={`g3${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#g3${f % 6})`} /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** the generated site: real HTML blocks, built outline → fill, then reflowed by theme (same content, new layout) */
const Site: React.FC<{ f: number; th: ReturnType<typeof mixTheme>; o: number }> = ({ f, th, o }) => {
  const live = tw(f, 388, 392, 0, 1, E.out);
  const rect = (id: string, i: number) => {
    const { t1, t2 } = themeAt(f, i);
    const a = lerpR(T1.blocks[id], T2.blocks[id], t1);
    return t2 > 0 ? lerpR(T2.blocks[id], T3.blocks[id], t2) : a;
  };
  const moving = (i: number) => { const { t1, t2 } = themeAt(f, i); return Math.max(Math.sin(Math.PI * t1), Math.sin(Math.PI * t2)); };
  const block = (id: string, i: number, body: React.ReactNode, fill?: string, radius = 14) => {
    const t0 = BUILD0 + i * 5, out = tw(f, t0, t0 + 2), filled = f >= t0 + 6;
    const settle = 0.94 + 0.06 * tw(f, t0, t0 + 12, 0, 1, E.out);
    const r = rect(id, i), mv = moving(i);
    if (out <= 0) return null;
    return (
      <div key={id} style={{ position: 'absolute', zIndex: id === 'img' ? 0 : 1, left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: radius, transform: `scale(${settle})`, transformOrigin: 'center',
        border: filled ? undefined : '1.5px dashed #b8bcc4', background: filled ? fill : undefined, opacity: out, filter: mv > 0.15 ? `blur(${mv * 3}px)` : undefined }}>
        {filled && body}
        {!filled && <><Handle x={-4} y={-4} /><Handle x={r.w - 4} y={-4} /><Handle x={-4} y={r.h - 4} /><Handle x={r.w - 4} y={r.h - 4} /></>}
      </div>
    );
  };
  const serifO = th.serif;
  const headStyle: React.CSSProperties = { fontSize: th.head, lineHeight: 1.02, fontWeight: 600, letterSpacing: '-0.04em', color: th.ink, textAlign: th.align > 0.5 ? 'center' : 'left', position: 'absolute', inset: 0 };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, background: T1.bg }}>
      {([[R1, T2.bg, 205, 512], [R2, T3.bg, 750, 792]] as const).map(([r, bg, ox, oy]) => {
        // the new ground blooms out of the CTA (the "clicked" element), fully covering before the ink flips
        const p = tw(f, r, r + 12, 0, 1, E.inOut);
        return p > 0 && <div key={r} style={{ position: 'absolute', inset: 0, background: bg, clipPath: `circle(${p * 1800}px at ${ox}px ${oy}px)` }} />;
      })}
      {/* browser chrome */}
      <div style={{ position: 'relative', zIndex: 2, height: 56, display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderBottom: `1px solid ${mixColor('#eceef1', '#2a2d35', th.t1 * (1 - th.t2))}`, opacity: tw(f, 334, 344) }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: mixColor('#e1e3e8', '#3a3e47', th.t1 * (1 - th.t2)) }} />)}
        <div style={{ marginLeft: 22, height: 32, width: 520, borderRadius: 16, background: mixColor('#f2f3f5', '#262a31', th.t1 * (1 - th.t2)), display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', fontSize: 17, color: th.sub }}>
          <div style={{ width: 9, height: 9, borderRadius: 5, background: BLUE, transform: `scale(${live})` }} />
          <span style={{ opacity: live }}>Live</span>
        </div>
      </div>
      {block('head', 0, <>
        <div style={{ ...headStyle, fontFamily: SANS, opacity: 1 - serifO }}>Fresh bread,<br />every morning.</div>
        <div style={{ ...headStyle, fontFamily: SERIF, fontWeight: 400, letterSpacing: '-0.02em', fontSize: th.head * 1.08, opacity: serifO }}>Fresh bread,<br />every morning.</div>
      </>)}
      {block('sub', 1, <div style={{ fontSize: 26, color: th.sub, textAlign: th.align > 0.5 ? 'center' : 'left', whiteSpace: 'nowrap' }}>Sourdough, pav and cakes, baked before sunrise.</div>)}
      {block('cta', 2, <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 24, fontWeight: 500 }}>Order ahead</div>, BLUE, 32)}
      {block('img', 3, <Loaves f={f} />, `linear-gradient(160deg, ${T1.img[0]}, ${T1.img[1]})`, 18)}
      {CARDS.map((t, i) => block(`c${i}`, 4 + i, <div style={{ padding: '0 26px', height: '100%', display: 'flex', alignItems: rect(`c${i}`, 4 + i).h > 120 ? 'flex-end' : 'center', paddingBottom: rect(`c${i}`, 4 + i).h > 120 ? 24 : 0,
        fontSize: 28, fontWeight: 500, color: th.ink }}>{t}</div>, th.card, 16))}
    </div>
  );
};
const Handle: React.FC<{ x: number; y: number }> = ({ x, y }) => <div style={{ position: 'absolute', left: x, top: y, width: 8, height: 8, background: '#fff', border: `1.5px solid ${BLUE}` }} />;
/** a simple drawn still life so the hero image isn't a flat swatch */
const Loaves: React.FC<{ f: number }> = ({ f }) => (
  <svg width="100%" height="100%" viewBox="0 0 630 430" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
    <defs><radialGradient id="lg" cx="45%" cy="35%" r="70%"><stop offset="0" stopColor="#f2cf9f" /><stop offset="1" stopColor="#a8682f" /></radialGradient>
      <radialGradient id="sun" cx="20%" cy="10%" r="80%"><stop offset="0" stopColor="rgba(255,240,220,.55)" /><stop offset="1" stopColor="rgba(255,240,220,0)" /></radialGradient></defs>
    <rect width="630" height="430" fill="url(#sun)" />
    <ellipse cx="315" cy="360" rx="260" ry="34" fill="rgba(70,40,15,.18)" />
    <g transform={`translate(${2 * Math.sin(f / 40)},0)`}>
      <ellipse cx="250" cy="280" rx="150" ry="86" fill="url(#lg)" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${185 + i * 50} 230 q 25 30 50 0`} stroke="rgba(255,235,200,.75)" strokeWidth={7} fill="none" strokeLinecap="round" />)}
      <circle cx="445" cy="300" r="66" fill="url(#lg)" />
      <path d="M415 290 q 30 -26 60 0" stroke="rgba(255,235,200,.7)" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  </svg>
);
