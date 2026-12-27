/* The film the tests click in: a typed prompt, a caption, three voice lines, and effects that sit close together. */
import React from 'react';
import { t } from 'film-edit';
import type { Cue, Line } from 'film-edit/Audio';
import { made } from './film';
import { Box, C, Dot, keyCues, makeComponent, Name, tw, useF, wide, Words } from './kit';

const PROMPT = t('Plan a quiet week in the mountains.'), TYPE = 150, ROOM = 900;
export const LEN = 1800;
export const SCENES: [number, string][] = [[0, 'Opening'], [120, 'Prompt'], [450, 'Base design'], [900, 'Details'], [1500, 'End card']];
export const VOICE: Line[] = [[20, 'One line of voice.'], [480, 'A second line.'], [960, 'And a third.']].map(([from, text], i) => ({ id: `v0${i + 1}`, from: from as number, length: 60, text: text as string, file: `vo/v0${i + 1}.wav` }));
const Scenes: React.FC = () => {
  const f = useF();
  return <>
    <Words f={f} at={0} end={120} x={960} y={540} size={120} weight={600}>A sample video</Words>
    {f >= 120 && f < 450 && <Box b={{ x: 460, y: 500, w: 1000, h: 120, r: 60 }} style={{ background: C.white, border: `2px solid ${C.line}` }}>
      <div style={{ position: 'absolute', left: 50, top: 36, fontSize: 36, lineHeight: '48px', whiteSpace: 'pre', color: C.ink }}>{PROMPT.slice(0, Math.max(1, Math.floor((f - TYPE) / 2)))}</div></Box>}
    {f >= 450 && f < 900 && <Box b={{ x: 560, y: 200, w: 800, h: 560, r: 24 }} style={{ background: C.fill }} />}
    {f >= 460 && f < 930 && <div style={{ position: 'absolute', left: 64, top: 922, width: 900, fontSize: 32, lineHeight: 1.4, color: '#21201c' }}>Under it is a plain base design.</div>}
    {[0, 1, 2].map((i) => <Words key={i} f={f} at={930 + i * 180} end={930 + i * 180 + 170} x={960} y={540} size={90}>{['First detail', 'Second detail', 'Third detail'][i]}</Words>)}
    <Name f={f} at={1530}>Sample</Name>
    <Dot x={960 + 300 * Math.sin(f / 40)} y={880 - 40 * tw(f, 0, 30)} r={14} />
  </>;
};
export const Sample = makeComponent(() => made, Scenes);
const cue = (name: string, sound: string) => (at: number, i: number): Cue => ({ id: `${name}#${i + 1}`, name, at, file: `sfx/${sound}.wav`, v: 0.4, rate: 1 });
export const CUES: Cue[] = [...[60, 460, 480, 500, 1530].map(cue('land', 'drop')), ...[470, 900].map(cue('slide', 'slide')), ...[930, 1110, 1290].map(cue('tick', 'tick')), ...keyCues(PROMPT, (i) => TYPE + i * 2)];
export const check = (): string | null => (wide(PROMPT, 36, 400) > ROOM ? 'The prompt is too wide. Make it shorter.' : null);
