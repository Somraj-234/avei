import React, { useEffect, useRef, useState } from 'react';
import { ButtonGroup, ColorControl, Folder, SelectControl, Slider } from '../vendor/dialkit/index.js';
import { AnimPanel } from './AnimPanel';
import { type Edits, FONTS, type TextEdit, withEdit } from './film';
import type { TextInfo } from './pick';
import { useTheme } from './theme';

/** any colour DialKit gives, as #rrggbb, or #rrggbbaa when it is see-through */
export const toHex = (css: string) => {
  if (/^#([\da-f]{6}|[\da-f]{8})$/i.test(css)) return css.toLowerCase();
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!; c.fillStyle = css; c.fillRect(0, 0, 1, 1);
  const p = [...c.getImageData(0, 0, 1, 1).data]; return `#${(p[3] === 255 ? p.slice(0, 3) : p).map((n) => n.toString(16).padStart(2, '0')).join('')}`;
};

/** a DialKit panel in the editor's theme */
export const Dial: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useTheme();
  return <div className="dialkit-root" data-mode="inline" data-theme={theme}><div className="dialkit-panel" data-mode="inline"><div className="dialkit-panel-wrapper"><Folder title="Controls" isRoot inline>{children}</Folder></div></div></div>;
};
/** the settings most people never need: closed until opened once, then it stays as the user left it. A closed group says when something in it was changed */
export const More: React.FC<{ title: string; changed?: boolean; children: React.ReactNode }> = ({ title, changed = false, children }) => {
  const id = `more/${title}`, [open, setOpen] = useState(() => localStorage.getItem(id) === 'open');
  return <Folder title={changed && !open ? `${title} · changed` : title} open={open} onOpenChange={(o) => { setOpen(o); localStorage.setItem(id, o ? 'open' : ''); }}>{children}</Folder>;
};
const WEIGHTS: Record<number, string> = { 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold' };
const LOCKS = {
  box: 'The size, font and position belong to the box around this text. To change those, ask for it in Chat.',
  logo: 'This is the logo. The blue dot is placed from its letters, so only its colour can change here.',
};
export const TextPanel: React.FC<{ info: TextInfo; edits: Edits; outside: boolean; change: (next: Edits, tag: string) => string | null; findStart: () => number; onPlay: (from: number) => void }> = ({ info, edits, outside, change, findStart, onPlay }) => {
  const { key, lock, fixed } = info, e = edits.texts[key] ?? {}, now = e.text ?? key;
  const [words, setWords] = useState(now), [problem, setProblem] = useState(''), timer = useRef(0), waiting = useRef<string | null>(null);
  useEffect(() => { setWords(now); setProblem(''); }, [now, key]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const set = (c: Partial<TextEdit>) => setProblem(change(withEdit(edits, key, c), `${key}/${Object.keys(c)[0]}`) ?? '');
  const latest = useRef(set); latest.current = set;
  const apply = () => { clearTimeout(timer.current); const v = waiting.current; waiting.current = null; if (v !== null) latest.current({ text: v === key ? undefined : v }); };
  const type = (value: string) => {
    setWords(value); setProblem(''); clearTimeout(timer.current); waiting.current = null;
    if (!value.trim()) { setProblem('Write at least one letter. To remove a text, ask for it in Chat.'); return; }
    waiting.current = value; timer.current = window.setTimeout(apply, 350);
  };
  const px = info.size / (info.scaleThen ?? 1), scale = e.scale ?? 1, weight = e.weight ?? info.weight, weights = e.font ? FONTS[e.font] ?? [400] : [400, 500, 600];
  const pickFont = (font: string) => { const w = font ? FONTS[font] : null; set({ font: font || undefined, ...(w && !w.includes(weight) && { weight: w[0] }) }); };
  const free = lock === undefined;
  return <>
    {fixed || lock === 'logo' ? <p className="empty">{lock === 'logo' ? LOCKS.logo : 'This wording is built in several pieces. To change it, ask for it in Chat.'}</p>
      : <div className="wording"><label htmlFor="words">Wording</label>
        <textarea id="words" rows={1} value={words} aria-invalid={problem !== ''} aria-describedby={problem ? 'words-problem' : undefined} onChange={(ev) => type(ev.target.value)} onBlur={apply} /></div>}
    {problem && <p id="words-problem" className="error" role="alert">{problem}</p>}
    <Dial>
        <ColorControl label="Colour" value={e.color ?? toHex(info.color)} allowGradient={false} onChange={(c) => set({ color: toHex(c) })} />
        {free && <Slider label="Size" unit="px" min={Math.round(px * 0.3)} max={Math.round(px * 3)} step={1} value={px * scale} onChange={(n) => set({ scale: n / px })} />}
        {free && <More title="Font and spacing" changed={[e.font, e.weight, e.spacing, e.line].some((v) => v !== undefined)}>
          <SelectControl label="Font" value={e.font ?? ''} options={[{ value: '', label: 'Original' }, ...Object.keys(FONTS).map((f) => ({ value: f, label: f }))]} onChange={pickFont} />
          <SelectControl label="Weight" value={String(weight)} options={[...new Set([...weights, weight])].sort((a, b) => a - b).map((w) => ({ value: String(w), label: WEIGHTS[w] ?? String(w) }))} onChange={(w) => set({ weight: Number(w) })} />
          <Slider label="Letter space %" min={-10} max={30} step={0.5} value={(e.spacing ?? info.spacing) * 100} onChange={(n) => set({ spacing: n / 100 })} />
          <Slider label="Line height" min={0.8} max={2.5} step={0.05} value={e.line ?? info.line} onChange={(n) => set({ line: n })} />
        </More>}
        {free && <More title="Position" changed={Boolean(e.x || e.y)}>
          <Slider label="Left / right" unit="px" min={-600} max={600} step={1} value={e.x ?? 0} onChange={(n) => set({ x: n })} />
          <Slider label="Up / down" unit="px" min={-600} max={600} step={1} value={e.y ?? 0} onChange={(n) => set({ y: n })} />
        </More>}
        {lock !== 'logo' && <AnimPanel anims={e.anims ?? []} pieces={!fixed && !lock} findStart={findStart} onPlay={onPlay} onChange={(anims, tag) => setProblem(change(withEdit(edits, key, { anims }), `${key}/${tag}`) ?? '')} />}
        {edits.texts[key] && <ButtonGroup buttons={[{ label: 'Reset this text', onClick: () => setProblem(change(withEdit(edits, key, null), `${key}/reset`) ?? '') }]} />}
    </Dial>
    {outside && <p className="error" role="status">This text now runs past the edge of the video.</p>}
    {lock === 'box' && <p className="empty">{LOCKS.box}</p>}
    <p className="empty">Changes this text everywhere the video shows it.</p>
  </>;
};
