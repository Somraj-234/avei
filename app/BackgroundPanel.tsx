import React, { useEffect, useState } from 'react';
import { ButtonGroup, ColorControl, ImageControl, SelectControl, Slider } from '../vendor/dialkit/index.js';
import { type Backdrop, type Edits, film, withBackground } from './film';
import { api } from './notes';
import { Dial, More, toHex } from './TextPanel';

const PATH = '/backgrounds/';
const light = (hex: string) => [0.2126, 0.7152, 0.0722].reduce((sum, w, i) => sum + w * (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255) ** 2.2, 0);

/** scene = the scene the film is showing now */
export const BackgroundPanel: React.FC<{ scene: string; edits: Edits; change: (next: Edits, tag: string) => string | null }> = ({ scene, edits, change }) => {
  const all = edits.backgrounds ?? {}, own = `scene:${scene}`, [forScene, setForScene] = useState(own in all), [files, setFiles] = useState<string[]>([]), [problem, setProblem] = useState('');
  const key = forScene ? own : 'film', b: Backdrop = all[key] ?? all.film ?? {}, color = b.color ?? film.background;
  const list = () => api.backgrounds().then(setFiles, (e) => setProblem(e.message));
  useEffect(() => { void list(); }, []);
  const set = (c: Partial<Backdrop>) => setProblem(change(withBackground(edits, key, { ...b, ...c }), `${key}/${Object.keys(c)[0]}`) ?? '');
  const pickImage = async (value: string) => {
    if (!value) return set({ image: undefined });
    if (value.startsWith(PATH)) return set({ image: value.slice(PATH.length) });
    try { const { file } = await api.addBackground(value); set({ image: file }); await list(); } catch (e) { setProblem((e as Error).message); }
  };
  const num = (label: string, field: keyof Backdrop, first: number, min: number, max: number, step: number, unit = 1) =>
    <Slider label={label} min={min} max={max} step={step} value={((b[field] as number | undefined) ?? first) * unit} onChange={(n) => set({ [field]: n / unit })} />;
  return <>
    <Dial>
      <SelectControl label="Use for" value={forScene ? 'scene' : 'film'} options={[{ value: 'film', label: 'Video' }, { value: 'scene', label: 'Scene' }]} onChange={(v) => setForScene(v === 'scene')} />
      <ColorControl label="Colour" value={color} allowGradient={false} onChange={(c) => set({ color: toHex(c).slice(0, 7) })} />
      <More title="Picture or SVG" changed={Boolean(b.image)}>
        <ImageControl key={files.join()} label="Picture" value={b.image ? PATH + b.image : ''} options={files.map((f) => ({ value: PATH + f, label: f }))} onChange={(v) => void pickImage(v)} />
        {b.image && <>
          <SelectControl label="Fit" value={b.fit ?? 'cover'} options={[{ value: 'cover', label: 'Fill the frame' }, { value: 'contain', label: 'Show all of it' }, { value: 'tile', label: 'Repeat' }]} onChange={(v) => set({ fit: v as Backdrop['fit'] })} />
          {num('Size %', 'size', 1, 10, 300, 1, 100)}{num('Opacity %', 'opacity', 1, 0, 100, 1, 100)}{num('Blur', 'blur', 0, 0, 60, 1)}{num('Left / right', 'x', 0, -960, 960, 1)}{num('Up / down', 'y', 0, -540, 540, 1)}
          <SelectControl label="Movement" value={b.move ?? ''} options={[{ value: '', label: 'Still' }, { value: 'zoom', label: 'Slow zoom' }, { value: 'drift', label: 'Drift' }]} onChange={(v) => set({ move: (v || undefined) as Backdrop['move'] })} />
          {b.move && num('Speed', 'moveSpeed', 1, 0.1, 5, 0.1)}{b.move === 'drift' && num('Direction °', 'moveAngle', 0, 0, 360, 15)}</>}
      </More>
      <More title="Moving pattern" changed={Boolean(b.pattern)}>
        <SelectControl label="Pattern" value={b.pattern ?? ''} options={[{ value: '', label: 'None' }, { value: 'soft', label: 'Soft light' }, { value: 'waves', label: 'Waves' }, { value: 'dots', label: 'Dots' }, { value: 'grid', label: 'Grid' }, { value: 'lines', label: 'Lines' }]} onChange={(v) => set({ pattern: (v || undefined) as Backdrop['pattern'] })} />
        {b.pattern && <>
          <ColorControl label="Pattern colour" value={b.patternColor ?? '#1f5eff'} allowGradient={false} onChange={(c) => set({ patternColor: toHex(c).slice(0, 7) })} />
          {num('Opacity %', 'patternOpacity', 0.2, 0, 100, 1, 100)}{num('Size %', 'patternSize', 1, 30, 400, 5, 100)}{num('Speed', 'patternSpeed', 1, 0, 5, 0.1)}{b.pattern !== 'soft' && num('Direction °', 'patternAngle', 0, 0, 360, 15)}</>}
      </More>
      {all[key] && <ButtonGroup buttons={[{ label: forScene ? 'Remove this scene’s background' : 'Reset the background', onClick: () => setProblem(change(withBackground(edits, key, null), `${key}/reset`) ?? '') }]} />}
    </Dial>
    {problem && <p className="error" role="alert">{problem}</p>}
    {light(color) < 0.3 && <p className="error" role="status">The video’s captions are dark, so they are hard to read on this colour.</p>}
    <p className="empty">{forScene ? `Only the scene “${scene}” uses this.` : 'Every scene without its own background uses this.'}</p>
  </>;
};
