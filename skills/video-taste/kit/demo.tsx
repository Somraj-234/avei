import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { loadFont as inter } from '@remotion/google-fonts/Inter';
import { loadFont as serif } from '@remotion/google-fonts/InstrumentSerif';
import {
  BlurSwap, BloomWipe, Counter, Cursor, Flash, Grain, HighlightBox, InlineSentence, KaraokeLine, Odometer, PanelWipe,
  PixelWipe, FlyThrough, SelectSweep, SelectionBox, SlotRoll, SplitShuffle, T, ThemeWave, TrackingReveal, Typewriter, WordBuild, ZoomWhip, press, useFontsReady,
} from './taste-kit';

const F = inter('normal', { weights: ['400', '600', '800'] }).fontFamily;
const S = serif().fontFamily;
const PAPER = '#f4f4f2', INK = '#16181d', BLUE = '#3b5bfd', CHAR = '#151618';
const W = 1920, H = 1080;

const Paper: React.FC<{ children: React.ReactNode; bg?: string; fg?: string }> = ({ children, bg = PAPER, fg = INK }) => (
  <AbsoluteFill style={{ background: bg, color: fg, fontFamily: F, alignItems: 'center', justifyContent: 'center' }}>{children}</AbsoluteFill>
);
const Label: React.FC<{ t: string }> = ({ t }) => <div style={{ position: 'absolute', left: 40, top: 30, fontSize: 22, opacity: 0.5, fontFamily: 'monospace' }}>{t}</div>;

/* each section 60 frames; stills sample mid-transition and settled */
export const Demo: React.FC = () => {
  useFontsReady([`400 120px "${S}"`, `400 40px "${F}"`, `800 40px "${F}"`]);
  const fr = useCurrentFrame();
  const sec = Math.floor(fr / 60), f = fr % 60;
  const A = <Paper><div style={{ fontSize: 160, fontWeight: 800, letterSpacing: '-0.04em' }}>Before.</div></Paper>;
  const B = <Paper bg={CHAR} fg="#f4f4f2"><div style={{ fontSize: 160, fontWeight: 800, letterSpacing: '-0.04em' }}>After.</div></Paper>;
  switch (sec) {
    case 0: return <Paper><Label t="TrackingReveal + Slot + Highlight" />
      <div style={{ fontSize: 150, fontWeight: 600, letterSpacing: '-0.04em' }}><TrackingReveal f={f}>You earned it.</TrackingReveal></div>
      <div style={{ fontSize: 90, fontWeight: 600, marginTop: 30, display: 'flex', gap: '0.25em' }}>Built for <SlotRoll f={f} items={[{ t: 'founders', at: 0 }, { t: 'studios', at: 15 }, { t: 'you', at: 30, color: BLUE }]} /></div>
      <div style={{ fontSize: 60, marginTop: 30 }}>One place, <HighlightBox f={f} at={40}>everything</HighlightBox> in order</div>
    </Paper>;
    case 1: return <Paper><Label t="KaraokeLine + WordBuild + SelectSweep" />
      <KaraokeLine f={f} size={120} family={S} words={[{ t: 'Draw', at: 6 }, { t: 'with', at: 14 }, { t: 'intent.', at: 22, accent: true }]} />
      <div style={{ fontSize: 80, fontWeight: 800, marginTop: 40 }}><WordBuild f={f} words={[{ t: 'Pages', at: 0 }, { t: 'that', at: 8 }, { t: 'stay', at: 14 }, { t: 'in order.', at: 20, accent: true }]} /></div>
      <div style={{ fontSize: 90, fontWeight: 600, marginTop: 40 }}>You make <SelectSweep f={f} ink={INK}>the call</SelectSweep></div>
    </Paper>;
    case 2: return <Paper><Label t="Counter + Odometer + Typewriter + InlineSentence" />
      <div style={{ fontSize: 140, fontWeight: 800 }}><Counter f={f} from={0} to={1} dur={30} /> <Odometer f={f} values={[{ v: '0019', at: 0 }, { v: '0020', at: 20 }, { v: '0100', at: 36 }]} /></div>
      <div style={{ fontSize: 70, marginTop: 20 }}><Typewriter f={f} text="Ask anything" /></div>
      <InlineSentence style={{ fontSize: 110, fontWeight: 800, letterSpacing: '-0.05em', marginTop: 30 }} parts={['You', { key: 'c', node: <span style={{ fontSize: 32, padding: '18px 26px', borderRadius: 14, background: '#fff', boxShadow: '0 6px 24px rgba(0,0,0,.08)' }}>New site ✓</span> }, 'it.']} />
    </Paper>;
    case 3: { const s = press(f, 30); return <Paper><Label t="SelectionBox + Cursor press" />
      <div style={{ position: 'relative', width: 700, height: 300 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 20, background: s > 0.4 ? BLUE : '#fff', transform: `scale(${1 - 0.04 * s})`, display: 'grid', placeItems: 'center', fontSize: 60, fontWeight: 600, color: s > 0.4 ? '#fff' : INK }}>Publish</div>
        <SelectionBox x={-12} y={-12} w={724} h={324} opacity={T(f, 0, 6)} />
        <Cursor x={T(f, 0, 26, 900, 420)} y={T(f, 0, 26, 500, 170)} s={s} />
      </div></Paper>; }
    case 4: return <Paper><Label t="BlurSwap (inline)" /><div style={{ fontSize: 160, fontWeight: 800, letterSpacing: '-0.04em' }}><BlurSwap f={f} at={10} from={<span>Before.</span>} to={<span style={{ color: BLUE }}>After.</span>} /></div></Paper>;
    case 5: return <><PanelWipe f={f} at={5} from={A} to={B} /><Label t="PanelWipe" /></>;
    case 6: return <><ThemeWave f={f} at={5} ox={1700} oy={90} w={W} h={H} from={A} to={B} /><Label t="ThemeWave" /></>;
    case 7: return <><BloomWipe f={f} at={8} w={W} h={H} from={A} to={B} /><Label t="BloomWipe" /></>;
    case 8: return <><PixelWipe f={f} at={5} w={W} h={H} from={A} to={B} /><Label t="PixelWipe" /></>;
    case 9: return <><SplitShuffle f={f} at={5} from={A} to={B} /><Label t="SplitShuffle" /></>;
    case 10: return <><ZoomWhip f={f} at={5} from={A} to={B} /><Flash f={f} frames={[40]} /><Grain f={f} opacity={0.08} /><Label t="ZoomWhip + Flash + Grain" /></>;
    case 11: return <><FlyThrough f={f} at={5} dur={22} x={1028} y={568} r={19} w={W} h={H} toBg={INK}
      from={<Paper><div style={{ fontSize: 300, fontWeight: 800, letterSpacing: '-0.04em' }}>Go.</div></Paper>}
      to={<Paper bg={INK} fg={PAPER}><div style={{ fontSize: 120, fontWeight: 600 }}>Inside.</div></Paper>} /><Label t="FlyThrough" /></>;
    default: return null;
  }
};
