/*
ARCHETYPE   E. Match-cut teaser (v05). Borrowed move: shared element to the end card (v10) — the dot becomes the logo's tittle.
THE IDEA    Every note starts as one drop of ink: the same ink dot holds frame centre through every world
            (planet, full stop, bullet, i-dot, dot-grid, a field of notes) until it is the full stop of
            "Write it down." and turns into the lens of "Find it later." — then the dot on the i of inkwell.
SPINE       0.0–2.0  hook: tiny human on an ink planet; camera pulls back until the planet is a 120px dot (b0–b4)
            2.0–3.5  match cut: the dot is the full stop of a giant "this." on ruled paper (b4)
            3.5–5.0  match cut: charcoal; the dot is the bullet of "Book notes" (b7)
            5.0–6.0  match cut: the dot is the tittle of "ideas" (b10)
            6.0–7.0  quick cuts, 1 beat each: dot-grid page → charcoal underline end (b12, b13)
            7.0–8.0  the dot sits in a field of many notes; slow pull back (b14)
            8.0–11.4 tagline: "Write it down." hard-on (b16), "Find it later." joins (b19), full stop → accent lens
            11.4–15  logo: the dot morphs into the tittle of "inkwell" (b24), quiet tail
TYPE        editorial: Instrument Serif 400, title 150px (14% H); Inter 600 only for the UI bullet crop.
            Emphasis device: the dot itself; it is ink everywhere and becomes an accent lens once, on the payoff.
COLOUR      paper #f4f4f2 / ink #16181d / charcoal #151618; accent ink-blue #2f4fe0 on the lens only.
TRANSITIONS signature = graphic match cut (hard cut on a beat, dot fixed at centre, colour or scale flips each cut);
            exponential camera pull (hook); shared-element morph dot → tittle (end). Title: hard-on / soft-off 9f.
SOUND       house 123.05 BPM (beat 14.63f), master −12..−14 LUFS. Cuts on b4 b7 b10 b12 b13 b14 b16;
            T2 on b19; music dips to 8% from b20 (293) to b24 (351) = ~2s near-silence; returns on the logo; fade tail.
HOOK        frame 0: the camera is already pulling back off a curved ink horizon with a 18px human on it (scale + puzzle).
ENDING      "Write it down. / Find it later." → inkwell wordmark on paper → 1.5s quiet tail.

SCRIPT
| frames   | on screen                                   | text                 | sound            | transition into next      |
|----------|---------------------------------------------|----------------------|------------------|---------------------------|
| 0–59     | ink planet + tiny human, exponential pull   | —                    | music in         | hard cut b4 (scale held)  |
| 59–102   | giant serif "this" on a ruled line, dot=.   | (fragment)           | hit              | hard cut b7, → charcoal   |
| 102–146  | charcoal list crop, dot=bullet              | Book notes           |                  | hard cut b10, → paper     |
| 146–176  | giant "ideas", dot=tittle                   | (fragment)           | hit              | hard cut b12, scale flip  |
| 176–190  | dot-grid page, dot = one grid dot, enlarged | —                    |                  | hard cut b13, → charcoal  |
| 190–205  | charcoal underline ending in the dot        | —                    |                  | hard cut b14, → paper     |
| 205–234  | field of ink dots (notes), pull back        | —                    |                  | hard cut b16, scale flip  |
| 234–346  | dot = full stop                             | Write it down.       | hit b16          | (T2 joins)                |
| 278–346  | second line, full stop → accent lens        | Find it later.       | hit b19, dip b20 | soft-off 9f + dot morph   |
| 351–450  | inkwell wordmark, dot = tittle              | inkwell              | music back, fade | end                       |
*/
import React from 'react';
import { AbsoluteFill, Easing, Html5Audio, staticFile, useCurrentFrame } from 'remotion';
import { loadFont as serif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as inter } from '@remotion/google-fonts/Inter';
import { Camera, Grain, IO, OUT, T, beatGrid, lerpRect, measure, rnd, useFontsReady } from './taste-kit';

const S = serif('normal', { weights: ['400'], subsets: ['latin', 'latin-ext'] }).fontFamily;
const F = inter('normal', { weights: ['600'], subsets: ['latin'] }).fontFamily;
const PAPER = '#f4f4f2', INK = '#16181d', CHAR = '#151618', ACCENT = '#2f4fe0';
const W = 1920, H = 1080, CX = 960, CY = 540;
const MUSIC: string | null = null; // TODO e.g. 'music/track.mp3'; then set its BPM and first beat below
const b = beatGrid(123.05, 30); // music trimmed to its first beat (0.16s) so beat 0 = frame 0
const CUT = { m1: b(4), m2: b(7), m3: b(10), grid: b(12), line: b(13), field: b(14), t1: b(16), t2: b(19), dip: b(20), logo: b(24) };

/* ink dot with a slightly bled edge (turbulence displacement in screen px, so it reads the same at any scale) */
const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <filter id="bleed" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={4} />
      <feDisplacementMap in="SourceGraphic" scale={7} />
    </filter>
  </svg>
);
const Dot: React.FC<{ cx: number; cy: number; r: number; color?: string; blur?: number; opacity?: number }> = ({ cx, cy, r, color = INK, blur = 0, opacity = 1 }) => (
  <circle cx={cx} cy={cy} r={r} fill={color} opacity={opacity} filter={r > 6 ? 'url(#bleed)' : undefined} style={blur ? { filter: `blur(${blur}px)` } : undefined} />
);
const Frame: React.FC<{ bg: string; children: React.ReactNode; f: number; grain?: number; drift?: number }> = ({ bg, children, f, grain = 0.06, drift = 0.02 }) => (
  <AbsoluteFill style={{ background: bg }}>
    <Camera scale={1 + (drift * f) / 30} origin={`${CX}px ${CY}px`}>{children}</Camera>
    <Grain f={f} opacity={grain} blend={bg === CHAR ? 'screen' : 'multiply'} />
  </AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={W} height={H} style={{ position: 'absolute', overflow: 'visible' }}>{children}</svg>;

/* 0. hook: an ink planet with a tiny human on its horizon; zoom about the apex (960,480) so the apex never moves */
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const zs = (x: number) => Math.exp(Math.log(46) * (1 - T(x, 0, 58, 0, 1, Easing.bezier(0.45, 0, 0.25, 1))));
  const s = zs(f), v = Math.abs(Math.log(zs(f + 1)) - Math.log(s));
  const r = 60 * s, cy = 480 + 60 * s, hh = 0.42 * s; // human: 19px tall at s=46 (<2% H)
  return (
    <Frame bg={PAPER} f={f} drift={0} grain={0.07}>
      <AbsoluteFill style={{ filter: v > 0.01 ? `blur(${Math.min(5, v * 60)}px)` : undefined }}>
        <Svg>
          <Dot cx={CX} cy={cy} r={r} />
          {hh > 1.5 && (
            <g transform={`translate(${CX + 0.3 * s} 480) scale(${hh / 20})`} fill={INK}>
              <circle cx={0} cy={-17.5} r={2.4} />
              <path d="M-2.6 -14.5 h5.2 l0.9 8 h-1.6 l-0.6 6.5 h-1.3 l-0.3 -6 h-0.4 l-0.3 6 h-1.3 l-0.6 -6.5 h-1.6 z" />
            </g>
          )}
        </Svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,.07))' }} />
    </Frame>
  );
};

/* text placed so its glyph run ends just left of the centre dot (dot = full stop) */
const EndText: React.FC<{ t: string; size: number; base: number; endX: number; color?: string; family?: string; weight?: number; ls?: number }> = ({ t, size, base, endX, color = INK, family = S, weight = 400, ls = 0 }) => (
  <text x={endX} y={base} textAnchor="end" fontFamily={family} fontWeight={weight} fontSize={size} fill={color} style={{ letterSpacing: `${ls}em` }}>{t}</text>
);

/* 1. the dot is the full stop of a giant "this" on a ruled line */
const M1: React.FC<{ f: number }> = ({ f }) => (
  <Frame bg={PAPER} f={f} grain={0.08}>
    <Svg>
      <line x1={0} x2={W} y1={CY + 62} y2={CY + 62} stroke="#9fb0c8" strokeWidth={3} opacity={0.6} />
      <line x1={0} x2={W} y1={CY + 62 - 560} y2={CY + 62 - 560} stroke="#9fb0c8" strokeWidth={3} opacity={0.6} />
      <EndText t="remember this" size={560} base={CY + 58} endX={CX - 70} />
      <Dot cx={CX} cy={CY} r={60} />
    </Svg>
  </Frame>
);
/* 2. charcoal list crop: the dot is a bullet */
const M2: React.FC<{ f: number }> = ({ f }) => (
  <Frame bg={CHAR} f={f} grain={0.05}>
    <Svg>
      {[-1, 1].map((k) => <g key={k} opacity={0.22}><circle cx={CX} cy={CY + k * 230} r={36} fill={PAPER} /><rect x={CX + 90} y={CY + k * 230 - 40} width={k < 0 ? 760 : 1100} height={80} rx={14} fill={PAPER} /></g>)}
      <text x={CX + 90} y={CY + 50} fontFamily={F} fontWeight={600} fontSize={150} fill={PAPER} style={{ letterSpacing: '-0.03em' }}>Book notes</text>
      <Dot cx={CX} cy={CY} r={36} color={PAPER} />
    </Svg>
  </Frame>
);
/* 3. the dot is the tittle of a giant "ideas" (dotless ı + our dot) */
const M3: React.FC<{ f: number }> = ({ f }) => {
  const size = 760, wi = measure('ı', size, 400, S), base = CY + 470;
  return (
    <Frame bg={PAPER} f={f} grain={0.08}>
      <Svg>
        <text x={CX - wi / 2} y={base} fontFamily={S} fontSize={size} fill={INK}>ıdeas</text>
        <Dot cx={CX} cy={CY} r={40} />
      </Svg>
    </Frame>
  );
};
/* 4. dot-grid notebook page: the dot is one grid dot that is heavier than the rest */
const Grid: React.FC<{ f: number }> = ({ f }) => {
  const g = 54, dots: React.ReactNode[] = [];
  for (let y = CY % g; y < H; y += g) for (let x = CX % g; x < W; x += g) if (x !== CX || y !== CY) dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill="#b9bcc2" />);
  return <Frame bg={PAPER} f={f} drift={0.06}><Svg>{dots}<Dot cx={CX} cy={CY} r={26} /></Svg></Frame>;
};
/* 5. charcoal: a hand-drawn underline that ends in the dot */
const Underline: React.FC<{ f: number }> = ({ f }) => {
  const p = T(f, 0, 9, 0.55, 1, OUT);
  return (
    <Frame bg={CHAR} f={f} grain={0.05}>
      <Svg>
        <path d={`M ${CX - 1500} ${CY + 40} C ${CX - 1000} ${CY - 30}, ${CX - 400} ${CY + 30}, ${CX} ${CY}`} stroke={PAPER} strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} filter="url(#bleed)" />
        <Dot cx={CX} cy={CY} r={22} color={PAPER} />
      </Svg>
    </Frame>
  );
};
/* 6. the dot among a field of notes (other ink dots), some defocused for depth */
const FIELD = Array.from({ length: 140 }, (_, i) => {
  const a = rnd(i, 1) * Math.PI * 2, d = 120 + Math.pow(rnd(i, 2), 0.7) * 1100;
  return { x: CX + Math.cos(a) * d * 1.25, y: CY + Math.sin(a) * d * 0.75, r: 3 + Math.pow(rnd(i, 3), 2.2) * 16, blur: rnd(i, 4) < 0.3 ? 2 + rnd(i, 5) * 5 : 0, o: 0.35 + rnd(i, 6) * 0.65 };
});
const Field: React.FC<{ f: number }> = ({ f }) => (
  <Frame bg={PAPER} f={f} drift={0}>
    <Camera scale={T(f, 0, 29, 1.35, 1, OUT)} origin={`${CX}px ${CY}px`}>
      <Svg>{FIELD.map((d, i) => <Dot key={i} cx={d.x} cy={d.y} r={d.r} blur={d.blur} opacity={d.o} />)}<Dot cx={CX} cy={CY} r={18} /></Svg>
    </Camera>
  </Frame>
);

/* 7–8. tagline + logo. The dot is the full stop of line 1, then flies to the tittle of the wordmark. */
const R1 = 11, BASE1 = CY + R1, BASE2 = BASE1 + 178, LENS = 24;
const Finale: React.FC<{ f: number }> = ({ f }) => {
  const t2 = CUT.t2 - CUT.t1, logo = CUT.logo - CUT.t1;
  const pan = T(f, t2, t2 + 16, 0, -89, IO);                             // centre the pair once line 2 arrives
  const off = T(f, logo - 19, logo - 10, 0, 1, (x) => x);                 // soft-off 9f, done before the wordmark sharpens
  const lensDraw = T(f, t2 + 2, t2 + 12, 0, 1, OUT);
  const ws = 230, wI = measure('ı', ws, 400, S), wAll = measure('ınkwell', ws, 400, S);
  const x0 = CX - wAll / 2, wb = CY + 70;                                 // wordmark start + baseline
  const tit: [number, number, number, number] = [x0 + wI / 2 + 3, wb - 156, 14, 0];
  const m = T(f, logo - 16, logo, 0, 1, IO);
  const [dx, dy, dr] = lerpRect(m, [CX, CY + pan, R1, 0], tit);
  const pop = 1 + 0.18 * T(f, logo, logo + 4, 0, 1, OUT) * (1 - T(f, logo + 4, logo + 12, 0, 1, OUT)); // payoff-only bounce
  const wm = T(f, logo - 8, logo + 4, 0, 1, OUT);
  return (
    <Frame bg={PAPER} f={f} drift={0.012}>
      <AbsoluteFill style={{ opacity: 1 - off, filter: off > 0 ? `blur(${10 * off}px)` : undefined }}>
        <Svg>
          <g transform={`translate(0 ${pan})`}>
            <EndText t="Write it down" size={150} base={BASE1} endX={CX - R1 - 6} />
            {f >= t2 && <>
              <EndText t="Find it later" size={150} base={BASE2} endX={CX - LENS - 12} />
              <circle cx={CX} cy={BASE2 - LENS - 4} r={LENS - 2} fill="none" stroke={ACCENT} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lensDraw} transform={`rotate(-45 ${CX} ${BASE2 - LENS - 4})`} />
              <line x1={CX + LENS * 0.72} y1={BASE2 - 4 - LENS * 0.28} x2={CX + LENS * 0.72 + 20 * lensDraw} y2={BASE2 - 4 - LENS * 0.28 + 20 * lensDraw} stroke={ACCENT} strokeWidth={8} strokeLinecap="round" />
            </>}
          </g>
        </Svg>
      </AbsoluteFill>
      {wm > 0 && <AbsoluteFill style={{ opacity: wm, filter: wm < 1 ? `blur(${12 * (1 - wm)}px)` : undefined }}>
        <Svg><text x={x0} y={wb} fontFamily={S} fontSize={ws} fill={INK} style={{ letterSpacing: '-0.01em' }}>ınkwell</text></Svg>
      </AbsoluteFill>}
      <AbsoluteFill><Svg><Dot cx={dx} cy={dy} r={dr * pop} /></Svg></AbsoluteFill>
    </Frame>
  );
};

export const Teaser: React.FC = () => {
  useFontsReady([`400 100px "${S}"`, `600 100px "${F}"`]);
  const fr = useCurrentFrame();
  const vol = (x: number) => (x < CUT.dip ? 1 : x < CUT.logo - 2 ? T(x, CUT.dip, CUT.dip + 7, 1, 0.08, (t) => t) : T(x, CUT.logo - 2, CUT.logo, 0.08, 1, (t) => t) * T(x, 395, 449, 1, 0, (t) => t));
  const scene = fr < CUT.m1 ? <Hook f={fr} /> : fr < CUT.m2 ? <M1 f={fr - CUT.m1} /> : fr < CUT.m3 ? <M2 f={fr - CUT.m2} /> : fr < CUT.grid ? <M3 f={fr - CUT.m3} />
    : fr < CUT.line ? <Grid f={fr - CUT.grid} /> : fr < CUT.field ? <Underline f={fr - CUT.line} /> : fr < CUT.t1 ? <Field f={fr - CUT.field} /> : <Finale f={fr - CUT.t1} />;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <InkDefs />
      {scene}
      {MUSIC && <Html5Audio src={staticFile(MUSIC)} trimBefore={5} volume={vol} />}
    </AbsoluteFill>
  );
};
