import React, { useState } from 'react';
const DEFAULT = { side: 344, foot: 0 }, MIN = { side: 296, foot: 84 };   // foot 0 = as tall as its content
/** the film always keeps most of the window; editor.css holds the same limits, for when the window itself gets smaller */
const most = (part: keyof typeof DEFAULT) => (part === 'side' ? Math.min(520, innerWidth * 0.4) : Math.min(420, innerHeight * 0.5));
type Sizes = typeof DEFAULT;
const read = (): Sizes => { try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem('sizes') ?? '{}') }; } catch { return DEFAULT; } };
/** side panel and timeline sizes, kept for the next visit */
export const useSizes = () => {
  const [sizes, setSizes] = useState(read);
  const set = (part: keyof Sizes, px: number) => {
    const next = { ...sizes, [part]: px === 0 ? DEFAULT[part] : Math.round(Math.max(MIN[part], Math.min(most(part), px))) };
    setSizes(next); localStorage.setItem('sizes', JSON.stringify(next));
  };
  return { sizes, set };
};
/** the line between two parts: drag, arrow keys, or double click for the normal size */
export const Splitter: React.FC<{ part: keyof Sizes; label: string; value: number; onSize: (px: number) => void }> = ({ part, label, value, onSize }) => {
  const now = (el: Element) => (part === 'side' ? el.parentElement!.getBoundingClientRect().width : el.parentElement!.getBoundingClientRect().height);
  const [start, setStart] = useState<{ at: number; size: number } | null>(null), at = (e: React.PointerEvent) => (part === 'side' ? e.clientX : e.clientY);
  return <div role="separator" tabIndex={0} aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={MIN[part]} aria-valuemax={Math.round(most(part))} aria-orientation={part === 'side' ? 'vertical' : 'horizontal'} title="Drag to resize. Double click for the normal size." className={`splitter is-${part}${start ? ' is-held' : ''}`}
    onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setStart({ at: at(e), size: now(e.currentTarget) }); }}
    onPointerMove={(e) => { if (start && at(e) !== start.at) onSize(start.size + start.at - at(e)); }} onPointerUp={() => setStart(null)} onPointerCancel={() => setStart(null)} onDoubleClick={() => onSize(0)}
    onKeyDown={(e) => { const d = { ArrowLeft: 16, ArrowUp: 16, ArrowRight: -16, ArrowDown: -16 }[e.key]; if (d) { e.preventDefault(); onSize(now(e.currentTarget) + d); } if (e.key === 'Enter') onSize(0); }} />;
};
