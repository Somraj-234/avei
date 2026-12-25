/* The film's sound, with the changes made in the film editor. A volume never goes above full, because the preview cannot play louder than that. */
import React from 'react';
import { Html5Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { audio, type CueEdit, type LineEdit } from './index';

/** one sound effect. id = its name and count ("land#3"), so an edit stays with it when the timing changes */
export type Cue = { id: string; name: string; at: number; file: string; v: number; rate: number; typing?: boolean };
export type Line = { id: string; from: number; length: number; text: string; file: string };
export type Song = { file: string; start: number; fadeIn: number; fadeOut: number; duck: number };   // seconds; duck = how much it drops under the voice
const cap = (v: number) => Math.max(0, Math.min(1, v));

export const cueEdit = (c: Cue): CueEdit => ({ ...audio().cues?.[c.name], ...audio().cues?.[c.id] });
export const lineEdit = (id: string): LineEdit => audio().lines?.[id] ?? {};
/** the song and its settings now */
export const songNow = (original: Song): Song & { gain: number } => { const { volume = 1, off, ...rest } = audio().music ?? {}; return { ...original, ...rest, gain: off ? 0 : volume }; };
/** how long a voice line is heard, in frames; 0 when it is off */
export const lineLength = (id: string, original: number, fps: number) => { const e = lineEdit(id); return e.off || audio().voice?.off ? 0 : e.seconds ? e.seconds * fps : original; };

export const Effects: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const { fps } = useVideoConfig(), all = audio().effects ?? {};
  return <>{cues.map((c) => {
    const e = c.typing ? {} : cueEdit(c), gain = all.off || e.off ? 0 : (all.volume ?? 1) * (c.typing ? all.typing ?? 1 : e.volume ?? 1);
    return <Sequence key={c.id} from={Math.max(0, Math.round(c.at + (e.shift ?? 0) * fps))} durationInFrames={e.file ? 300 : 80} layout="none">
      <Html5Audio src={staticFile(e.file ?? c.file)} volume={cap(c.v * gain)} playbackRate={c.rate * (e.speed ?? 1)} /></Sequence>; })}</>;
};
export const Voice: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const { fps } = useVideoConfig(), all = audio().voice ?? {};
  return <>{lines.map((l) => { const e = lineEdit(l.id);
    return <Sequence key={l.id} from={l.from} durationInFrames={(e.seconds ? Math.ceil(e.seconds * fps) : l.length) + 10} layout="none">
      <Html5Audio src={staticFile(e.file ?? l.file)} volume={all.off || e.off ? 0 : cap((all.volume ?? 1) * (e.volume ?? 1))} /></Sequence>; })}</>;
};
