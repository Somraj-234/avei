/* SCENE-BASED FILM (opt-in: hype / montage / Sequence-per-scene). Default is Film.tsx (one continuous take).
   BASE WORKSHEET FILM — replace the TODOs, keep the structure.
   Paste the video-taste treatment block here first:

ARCHETYPE   TODO
THE IDEA    TODO
SPINE       TODO
TYPE        TODO
COLOUR      TODO
TRANSITIONS TODO
SOUND       TODO
HOOK        TODO
ENDING      TODO
*/
import React from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { BlurRise, Camera, Grain, LIN, OUT, T, TrackingReveal, WordBuild, beatGrid } from './taste-kit';

export const FPS = 30;
const SANS = loadFont('normal', { weights: ['400', '600', '800'] }).fontFamily;

/* ── world tokens (one ground, one ink, one accent) ── */
const W = { paper: '#f4f4f2', ink: '#16181d', charcoal: '#151618', accent: '#3b5bfd' };

/* ── music + grid: measure with video-taste/tools/audio.py; never guess ── */
const MUSIC: { file: string | null; bpm: number; firstBeatSec: number; trimBefore: number } =
  { file: null, bpm: 120, firstBeatSec: 0, trimBefore: 0 };          // TODO e.g. { file: 'music/track.mp3', bpm: 123.05, firstBeatSec: 0.16, trimBefore: 9 }
const b = beatGrid(MUSIC.bpm, FPS, Math.round(MUSIC.firstBeatSec * FPS) - MUSIC.trimBefore);

/* ── ONE timeline: every scene, cue and dip reads its frames from here ── */
const TL = {
  hook: { from: 0, len: b(8) },
  claim: { from: b(8), len: b(8) },
  end: { from: b(16), len: b(10) },
  silence: { from: b(15), to: b(16) },   // near-silence right before the payoff
};
export const LEN = TL.end.from + TL.end.len;

const vol = (f: number) =>
  f >= TL.silence.from && f < TL.silence.to ? 0.03                      // the dip (≤3%)
  : f > LEN - FPS ? T(f, LEN - FPS, LEN, 1, 0, LIN) : 1;                 // tail fade

/* ── scenes: each gets a LOCAL frame f ── */
const Hook: React.FC<{ f: number }> = ({ f }) => (
  // frame 0 moves: slow push + first word already arriving
  <Camera scale={1 + 0.0007 * f}>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 800, letterSpacing: '-0.04em' }}>
      <WordBuild f={f} ghost={false} words={[{ t: 'TODO', at: 0 }, { t: 'hook', at: 8 }, { t: 'line.', at: 16, accent: true }]} accent={W.accent} ink={W.ink} />
    </AbsoluteFill>
  </Camera>
);
const Claim: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: W.charcoal, color: W.paper, alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 600, letterSpacing: '-0.03em' }}>
    <TrackingReveal f={f}>TODO the claim, verbatim from the brand.</TrackingReveal>
  </AbsoluteFill>
);
const End: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 28 }}>
    <BlurRise f={f}><div style={{ fontSize: 84, fontWeight: 600, letterSpacing: '-0.03em' }}>TODO tagline, part one.</div></BlurRise>
    <BlurRise f={f - 12}><div style={{ fontSize: 84, fontWeight: 600, letterSpacing: '-0.03em', color: W.accent }}>TODO part two.</div></BlurRise>
    <div style={{ marginTop: 40, fontSize: 40, fontWeight: 600, opacity: T(f, 40, 52, 0, 1, OUT) }}>TODO logo</div>
  </AbsoluteFill>
);

export const SceneFilm: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: W.paper, color: W.ink, fontFamily: SANS }}>
      <Sequence from={TL.hook.from} durationInFrames={TL.hook.len}><Hook f={f - TL.hook.from} /></Sequence>
      <Sequence from={TL.claim.from} durationInFrames={TL.claim.len}><Claim f={f - TL.claim.from} /></Sequence>
      <Sequence from={TL.end.from} durationInFrames={TL.end.len}><End f={f - TL.end.from} /></Sequence>
      <Grain f={f} opacity={0.05} />
      {MUSIC.file && <Html5Audio src={staticFile(MUSIC.file)} trimBefore={MUSIC.trimBefore} volume={vol} />}
    </AbsoluteFill>
  );
};
