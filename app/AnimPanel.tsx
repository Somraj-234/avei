import React from 'react';
import { ButtonGroup, SelectControl, Slider, TransitionControl } from '../vendor/dialkit/index.js';
import type { Anim } from '../edit';
import { film } from './film';
import { More } from './TextPanel';

const KINDS: [Anim['kind'], string][] = [['fade', 'Fade in'], ['slide', 'Slide in'], ['grow', 'Grow in'], ['blur', 'Blur in'], ['wipe', 'Wipe in'], ['turn', 'Turn in'], ['float', 'Float, all the time'], ['pulse', 'Pulse, all the time'], ['sway', 'Sway, all the time']];
const LOOPS = ['float', 'pulse', 'sway'], WAYS = [['up', 'Up'], ['down', 'Down'], ['left', 'Left'], ['right', 'Right']].map(([value, label]) => ({ value, label }));
const EASES = [['smooth', 'Smooth'], ['even', 'Slow, fast, slow'], ['bounce', 'Bounce'], ['linear', 'Steady'], ['own', 'Your own curve']].map(([value, label]) => ({ value, label }));

/** one or two animations of a text. start = where the text first shows, found when the first one is chosen */
export const AnimPanel: React.FC<{ anims: Anim[]; pieces: boolean; findStart: () => number; onChange: (next: Anim[] | undefined, tag: string) => void; onPlay: (from: number) => void }> = ({ anims, pieces, findStart, onChange, onPlay }) => {
  const put = (i: number, next: Anim | null, tag: string) => { const all = next ? [...anims.slice(0, i), next, ...anims.slice(i + 1)] : anims.filter((_, k) => k !== i); onChange(all.length ? all : undefined, `anim${i}/${tag}`); };
  const rows = (i: number) => {
    const a = anims[i], set = (c: Partial<Anim>) => put(i, Object.fromEntries(Object.entries({ ...a, ...c }).filter(([, v]) => v !== undefined)) as Anim, Object.keys(c)[0]), loop = a && LOOPS.includes(a.kind);
    return <>
      <SelectControl label={i ? 'Second' : 'Animation'} value={a?.kind ?? ''} options={[{ value: '', label: i ? 'None' : 'As in the video' }, ...KINDS.map(([value, label]) => ({ value, label }))]}
        onChange={(v) => put(i, v ? { ...a, kind: v as Anim['kind'], start: a?.start ?? anims[0]?.start ?? findStart(), way: a?.way ?? (v === 'wipe' ? 'right' : 'up') } : null, 'kind')} />
      {a && <>
        <Slider label="Speed" min={0.2} max={4} step={0.1} value={a.speed ?? 1} onChange={(speed) => set({ speed })} />
        {['slide', 'wipe', 'float'].includes(a.kind) && <SelectControl label="Direction" value={a.way ?? 'up'} options={WAYS} onChange={(v) => set({ way: v as Anim['way'] })} />}
        {a.kind !== 'fade' && a.kind !== 'wipe' && <Slider label="Amount %" min={10} max={300} step={5} value={(a.amount ?? 1) * 100} onChange={(n) => set({ amount: n / 100 })} />}
        {!loop && <Slider label="Earlier / later (s)" min={-1} max={3} step={0.05} value={a.delay ?? 0} onChange={(delay) => set({ delay })} />}
        {pieces && <SelectControl label="Move" value={a.each ?? ''} options={[{ value: '', label: 'All at once' }, { value: 'word', label: 'Word by word' }, { value: 'letter', label: 'Letter by letter' }]} onChange={(v) => set({ each: (v || undefined) as Anim['each'] })} />}
        {!loop && <SelectControl label="Feel" value={Array.isArray(a.ease) ? 'own' : a.ease ?? 'smooth'} options={EASES} onChange={(v) => set({ ease: v === 'own' ? [0.23, 1, 0.32, 1] : (v as Anim['ease']) })} />}
        {Array.isArray(a.ease) && !loop && <TransitionControl panelId="curve" path="curve" label="Curve" hideDuration value={{ type: 'easing', duration: 0.7, ease: a.ease }} onChange={(t) => set({ ease: t.type === 'easing' ? t.ease : 'bounce' })} />}
      </>}
    </>;
  };
  const first = anims.find((a) => !LOOPS.includes(a.kind)), from = first ? film.cut.at(first.start ?? 0) : null;
  return <More title="Animation" changed={anims.length > 0}>
    {rows(0)}{anims.length > 0 && rows(1)}
    {from !== null && <ButtonGroup buttons={[{ label: 'Play it', onClick: () => onPlay(Math.max(0, from - Math.round(film.fps / 2))) }]} />}
  </More>;
};
