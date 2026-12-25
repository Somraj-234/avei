/* BASE WORKSHEET FILM: ONE CONTINUOUS TAKE.
   Read video-taste/references/flow.md first. For a full worked film see video-taste/examples/flow-example.tsx.
   For a hype or montage film (opt-in only), use SceneFilm.tsx instead.

   Paste the treatment block here:
ARCHETYPE   I. Flow film (default for product/launch) | J. Human film | A–H (opt-in)
THE IDEA    TODO
CHAIN       the carrier chain: dot → caret → "headline" → full stop → send button → pill → window → dot → logo detail. List EVERY link.
SPINE       TODO beats with frames (claim 2–4 s / proof 4–20 s; travel 0.5–1.5 s, hold 2–4 s)
TYPE        one sans 400–500; headline 9.5–13% H alone; macro input 15–30% H; one coloured word
COLOUR      one pale ground + ink + one accent; colour only as blooms from clicked elements
SOUND       quiet open (keys only) → music on first big move → out 0.4 s before the logo → 3 s quiet hold
HOOK        frame 0 moves (a dot growing in silence is fine)
ENDING      the carrier lands inside the logo; tagline; quiet tail
*/
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/InterTight';
import { CRAD, Composer, composerH } from './composer';
import { Blob, Camera, E, camBlur, keyObj, mixColor, spline, tw } from './flow-kit';

export const FPS = 30;
export const LEN = 420; // TODO
const FONT = loadFont('normal', { weights: ['400', '500', '600'] });
const SANS = FONT.fontFamily;
const W = 1920, H = 1080;
const C = { ground: '#f4f5f7', ink: '#0e1116', sub: '#6b7280', accent: '#1f5eff' }; // TODO brand accent

/* measure text only after fonts load (canvas), or carriers land in the wrong place */
let ctx: CanvasRenderingContext2D | null = null;
const mw = (t: string, size: number, weight: number, ls = 0) => {
  ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = `${weight} ${size}px "${SANS}"`;
  return ctx.measureText(t).width + ls * size * t.length;
};
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  // wait for loadFont's own promise: document.fonts.load() alone resolves before the FontFaces exist (measured 6% too narrow)
  useEffect(() => { FONT.waitUntilDone().then(() => Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 100px "${SANS}"`)))).then(() => continueRender(h)); }, [h]);
};

/* ── ONE timeline (frames). Put big moves on bar lines: drop + k × (4 × 60/BPM × FPS) ── */
const K = { grow: 0, caret: 30, type: 44, clear: 150, pill: 166, window: 210, built: 260, collapse: 330, end: LEN };
const IN_W = 900, ASK = 'TODO a real, detailed prompt';
const HEAD = 'TODO verbatim headline.', HEAD_SIZE = 136, HEAD_LS = -0.03;
const typedN = (f: number) => Math.max(0, Math.min(HEAD.length, Math.floor((f - K.type) / 4))); // 133 ms/char
const MUSIC: { file: string | null; trimBefore: number } = { file: null, trimBefore: 0 }; // TODO measure with video-taste/tools/audio.py

export const Film: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const headW = (n: number) => mw(HEAD.slice(0, n), HEAD_SIZE, 500, HEAD_LS);
  const left = 960 - headW(typedN(f)) / 2; // re-centred every frame while typing

  // camera: splines only (no corners between moves); two speeds: slow push 12–20 f or fast snap 6–8 f
  const cam = (ff: number) => ({
    x: 960,
    y: 540,
    zoom: spline(ff, [[0, 1.08], [K.caret, 1], [K.pill, 1], [K.pill + 20, 1.8], [K.window, 1.8], [K.window + 36, 1], [K.collapse, 1.06], [K.end, 1.1]]),
  });
  const c = cam(f);

  // the carrier: dot → caret → (headline) → dot → pill → window → dot
  const carrier = keyObj(f, [
    [K.grow, { x: 960, y: 540, w: 14, h: 14, r: 7 }],
    [K.caret, { x: 960, y: 540, w: 14, h: 14, r: 7 }],
    [K.caret + 12, { x: 960, y: 540, w: 7, h: HEAD_SIZE, r: 3 }, E.out],
    [K.clear + 10, { x: 960, y: 540, w: 7, h: HEAD_SIZE, r: 3 }],
    [K.pill, { x: 960, y: 540, w: 18, h: 18, r: 9 }, E.inOut],
    [K.pill + 24, { x: 960, y: 540, w: IN_W, h: composerH(), r: CRAD }, E.out],
    [K.window, { x: 960, y: 540, w: IN_W, h: composerH(), r: CRAD }],
    [K.window + 36, { x: 960, y: 560, w: 1500, h: 880, r: 28 }, E.travel],
    [K.collapse, { x: 960, y: 560, w: 1500, h: 880, r: 28 }],
    [K.collapse + 18, { x: 960, y: 540, w: 18, h: 18, r: 9 }, E.in],
  ]);
  const solid = carrier.w < 40;
  const caretX = f >= K.caret && f < K.clear + 10 ? left + headW(typedN(f)) + 10 : 960;
  const clr = tw(f, K.clear, K.clear + 10); // clear text before UI arrives: blur 8 + 0.96

  return (
    <AbsoluteFill style={{ background: C.ground, fontFamily: SANS, color: C.ink }}>
      {MUSIC.file && <Html5Audio src={staticFile(MUSIC.file)} trimBefore={MUSIC.trimBefore} volume={(ff) => tw(ff, K.pill, K.pill + 14, 0, 0.9, E.lin) * (1 - tw(ff, K.collapse, K.collapse + 20, 0, 1, E.lin))} />}
      {/* TODO <Sequence from={t}><Html5Audio src={staticFile('sfx/key0.wav')} volume={0.25} /></Sequence> per typed char */}
      <AbsoluteFill style={{ background: `radial-gradient(55% 65% at ${28 + 6 * Math.sin(f / 80)}% 34%, rgba(31,94,255,.07), transparent 70%)` }} />
      <Camera w={W} h={H} x={c.x} y={c.y} zoom={c.zoom} blur={(() => { const b = camBlur(f, cam, 0.12); const l = Math.hypot(b.x, b.y); return l > 10 ? { x: (b.x * 10) / l, y: (b.y * 10) / l } : b; })()}>
        {f >= K.type && f < K.clear + 12 && (
          <div style={{ position: 'absolute', left, top: 540 - HEAD_SIZE * 0.62, fontSize: HEAD_SIZE, fontWeight: 500, letterSpacing: `${HEAD_LS}em`, lineHeight: 1.2, whiteSpace: 'nowrap',
            opacity: 1 - clr, filter: clr ? `blur(${8 * clr}px)` : undefined, transform: `scale(${1 - 0.04 * clr})` }}>
            {HEAD.slice(0, typedN(f)).split('').map((ch, i) => (
              <span key={i} style={{ color: mixColor(C.accent, C.ink, tw(f, K.type + i * 4 + 2, K.type + i * 4 + 10)) }}>{ch}</span> // colour-on-arrival
            ))}
          </div>
        )}
        <Blob x={solid ? caretX : carrier.x} y={carrier.y} w={carrier.w} h={carrier.h} r={carrier.r} fill={solid ? C.accent : '#ffffff'}
          shadow={solid ? 0 : 60} border={solid ? undefined : '1px solid rgba(14,17,22,.08)'}>
          {/* TODO real HTML UI inside the window: build outline → fill, keep it alive (streaming, values moving) */}
        </Blob>
        {/* idle input = the shared component; the Blob only morphs into and out of its exact box */}
        {f >= K.pill + 24 && f < K.window && <Composer right={960 + IN_W / 2} bottom={540 + composerH() / 2} w={IN_W} h={composerH()} text={ASK.slice(0, f - K.pill - 24)} caret />}
      </Camera>
      <AbsoluteFill style={{ opacity: 0.04, mixBlendMode: 'multiply' }}>
        <svg width="100%" height="100%"><filter id={`g${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#g${f % 6})`} /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
