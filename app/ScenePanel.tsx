import React from 'react';
import { ButtonGroup, SelectControl, Slider, Toggle } from '../vendor/dialkit/index.js';
import type { SceneEdit, ScenesEdit } from '../edit';
import { type Edits, film } from './film';
import { Dial } from './TextPanel';

const ENTER = [['', 'Straight cut'], ['fade', 'Fade'], ['white', 'Through white'], ['push', 'Push'], ['slide', 'Slide over'], ['wipe', 'Wipe'], ['zoom', 'Zoom'], ['blur', 'Blur']].map(([value, label]) => ({ value, label }));
const WAYS = [['left', 'Left'], ['right', 'Right'], ['up', 'Up'], ['down', 'Down']].map(([value, label]) => ({ value, label }));
const made = () => film.made.scenes.map(([, n]) => n);
const tidy = (edits: Edits, next: ScenesEdit): Edits => {
  const set = Object.fromEntries(Object.entries(next.set ?? {}).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined))]).filter(([, v]) => Object.keys(v as object).length)), order = next.order && next.order.join('\n') !== made().join('\n') ? next.order : undefined;
  const { scenes: _, ...rest } = edits;
  return order || Object.keys(set).length ? { ...rest, scenes: { ...(order && { order }), ...(Object.keys(set).length > 0 && { set }) } } : rest;
};
/** every scene in its order now, the hidden ones too */
export const allScenes = (edits: Edits) => {
  const all = [...(edits.scenes?.order ?? [])].filter((n) => made().includes(n));
  made().forEach((n, i) => { if (!all.includes(n)) all.splice(i ? all.indexOf(made()[i - 1]) + 1 : 0, 0, n); });
  return all;
};
/** puts a scene in front of another one; null = at the end */
export const moveScene = (edits: Edits, name: string, before: string | null): Edits => {
  const rest = allScenes(edits).filter((n) => n !== name); rest.splice(before === null ? rest.length : rest.indexOf(before), 0, name);
  return tidy(edits, { ...edits.scenes, order: rest });
};
export const ScenePanel: React.FC<{ scene: string; edits: Edits; change: (next: Edits, tag: string) => string | null; onScene: (name: string) => void; onPlay: (from: number) => void }> = ({ scene, edits, change, onScene, onPlay }) => {
  const e = edits.scenes?.set?.[scene] ?? {}, all = allScenes(edits), hidden = all.filter((n) => edits.scenes?.set?.[n]?.off), shown = film.scenes.map(([, n]) => n), at = shown.indexOf(scene), part = film.cut.parts[at];
  const set = (name: string, c: Partial<SceneEdit>) => change(tidy(edits, { ...edits.scenes, set: { ...edits.scenes?.set, [name]: { ...edits.scenes?.set?.[name], ...c } } }), `scene/${name}/${Object.keys(c)[0]}`);
  const lost = part && film.made.voice.filter((v) => v.from >= part.from && v.from < part.from + part.length && v.from + v.length > part.from + part.length + 5 && shown[at + 1] !== made()[made().indexOf(scene) + 1]);
  return <>
    <Dial>
      <Toggle label="Show this scene" checked={!e.off} onChange={(on) => { if (on || shown.length > 1) set(scene, { off: on ? undefined : true }); }} />
      {at > 0 && <SelectControl label="Comes in with" value={e.enter ?? ''} options={ENTER} onChange={(v) => set(scene, { enter: (v || undefined) as SceneEdit['enter'] })} />}
      {at > 0 && e.enter && <>
        {['push', 'slide', 'wipe'].includes(e.enter) && <SelectControl label="Moves to the" value={e.way ?? 'left'} options={WAYS} onChange={(v) => set(scene, { way: v as SceneEdit['way'] })} />}
        <Slider label="Seconds" min={0.1} max={2} step={0.05} value={e.seconds ?? 0.6} onChange={(seconds) => set(scene, { seconds })} />
        <ButtonGroup buttons={[{ label: 'Play the change', onClick: () => onPlay(Math.max(0, part.at - film.fps)) }]} /></>}
      {at >= 0 && <ButtonGroup buttons={[...(at > 0 ? [{ label: 'Earlier', onClick: () => change(moveScene(edits, scene, shown[at - 1]), `scene/${scene}/earlier`) }] : []), ...(at < shown.length - 1 ? [{ label: 'Later', onClick: () => change(moveScene(edits, scene, shown[at + 2] ?? null), `scene/${scene}/later`) }] : [])]} />}
      {edits.scenes && <ButtonGroup buttons={[{ label: 'Reset all scenes', onClick: () => change(tidy(edits, {}), 'scenes/reset') }]} />}
    </Dial>
    {lost && lost.length > 0 && <p className="error" role="status">The voice in this scene keeps talking into the next one.</p>}
    {hidden.length > 0 && <div className="hidden-scenes"><h2>Hidden scenes</h2><ul>{hidden.map((n) => <li key={n}><span>{n}</span><button type="button" className="link" onClick={() => { set(n, { off: undefined }); onScene(n); }}>Show</button></li>)}</ul></div>}
    <p className="empty">Drag a scene on the timeline to move it. Its voice and effects move with it; the music plays on.</p>
  </>;
};
