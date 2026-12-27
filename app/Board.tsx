import React, { useCallback, useEffect, useRef, useState } from 'react';
import { film } from './film';
import { api, type BoardData, type Card, type LibraryItem, readImage } from './notes';

const TYPES: Record<Card['type'], string> = { note: 'Note', prompt: 'Prompt', reference: 'Reference', image: 'Picture', sound: 'Sound', scene: 'Scene' };
const W = 240, id = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const cardOf = (i: LibraryItem): Omit<Card, 'id' | 'x' | 'y'> => ({ type: i.kind === 'image' ? 'image' : i.kind === 'sound' ? 'sound' : 'reference', title: i.title, text: [i.kind === 'image' || i.kind === 'sound' ? '' : i.text, i.path].filter(Boolean).join('\n'), ...(i.url ? { src: i.url } : ['image', 'sound', 'page', 'video'].includes(i.kind) ? { src: `/library/${i.id}` } : {}) });
/** the next free place, so a new card never covers another one */
export const place = (cards: Card[], near = { x: 40, y: 40 }) => { let { x, y } = near; while (cards.some((c) => Math.abs(c.x - x) < W + 16 && Math.abs(c.y - y) < 180)) { x += W + 32; if (x > near.x + 4 * (W + 32)) { x = near.x; y += 200; } } return { x, y }; };

export const Board: React.FC = () => {
  const [board, setBoard] = useState<BoardData | null>(null), [view, setView] = useState({ x: 0, y: 0, z: 1 }), [chosen, setChosen] = useState<string | null>(null), [line, setLine] = useState<{ from: string; x: number; y: number } | null>(null), [state, setState] = useState('');
  const area = useRef<HTMLDivElement>(null), drag = useRef<{ id: string | null; x: number; y: number; ox: number; oy: number } | null>(null), timer = useRef(0), now = useRef<BoardData | null>(null), unsaved = useRef(false), [sizes, setSizes] = useState<Record<string, number>>({});
  now.current = board;
  const past = useRef<BoardData[]>([]), [undone, setUndone] = useState(''), [linking, setLinking] = useState<string | null>(null), fresh = useRef<string | null>(null);   // linking: the card a new line starts from, by click or Enter
  const step = useRef(''), keep = (what: string, key = '') => { if (!key || key !== step.current) past.current.push(now.current!); step.current = key; setUndone(what); };   // typing in or moving one card is one step
  const save = useCallback(async () => { clearTimeout(timer.current); if (!unsaved.current || !now.current) return; unsaved.current = false; try { await api.saveBoard(now.current); setState(''); } catch (e) { unsaved.current = true; setState(`Not saved: ${(e as Error).message}`); } }, []);
  const change = (next: BoardData) => { now.current = next; setBoard(next); unsaved.current = true; clearTimeout(timer.current); timer.current = window.setTimeout(() => void save(), 400); };
  useEffect(() => {
    const load = () => { if (!unsaved.current) api.board().then((b) => { if (unsaved.current) return; if (JSON.stringify(b) !== JSON.stringify(now.current)) { past.current = []; setUndone(''); } setBoard(b); }, (e) => setState(e.message)); };   // Claude may have added cards
    load(); window.addEventListener('focus', load); window.addEventListener('pagehide', save); return () => { window.removeEventListener('focus', load); window.removeEventListener('pagehide', save); void save(); };
  }, [save]);
  useEffect(() => { const el = area.current; if (!el) return; const o = new ResizeObserver((all) => setSizes((s) => ({ ...s, ...Object.fromEntries(all.map((e) => [(e.target as HTMLElement).dataset.card!, (e.target as HTMLElement).offsetHeight])) }))); el.querySelectorAll('[data-card]').forEach((c) => o.observe(c)); return () => o.disconnect(); }, [board?.cards.length]);
  useEffect(() => {
    const el = area.current; if (!el) return;
    const wheel = (e: WheelEvent) => { if ((e.target as Element).closest('textarea:focus')) return; e.preventDefault(); setView((v) => { if (!e.ctrlKey) return { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }; const r = el.getBoundingClientRect(), z = Math.max(0.3, Math.min(2, v.z * Math.exp(-e.deltaY / 400))), px = e.clientX - r.left, py = e.clientY - r.top; return { z, x: px - ((px - v.x) * z) / v.z, y: py - ((py - v.y) * z) / v.z }; }); };
    el.addEventListener('wheel', wheel, { passive: false }); return () => el.removeEventListener('wheel', wheel);
  }, [board !== null]);
  if (!board) return <div className="board">{state ? <p className="empty">{state}</p> : <p className="empty spins wait" role="status">Loading…</p>}</div>;
  const point = (e: { clientX: number; clientY: number }) => { const r = area.current!.getBoundingClientRect(); return { x: (e.clientX - r.left - view.x) / view.z, y: (e.clientY - r.top - view.y) / view.z }; };
  const middle = () => ({ x: Math.round((60 - view.x) / view.z), y: Math.round((90 - view.y) / view.z) });
  const add = (c: Omit<Card, 'id' | 'x' | 'y'>, near = middle()) => { keep('Card added.'); const card = { ...c, id: id(), ...place(now.current!.cards, near) }; change({ ...now.current!, cards: [...now.current!.cards, card] }); setChosen(card.id); fresh.current = card.id; };
  const set = (cid: string, c: Partial<Card>) => { keep('', `${cid}${'x' in c}`); change({ ...now.current!, cards: now.current!.cards.map((k) => (k.id === cid ? { ...k, ...c } : k)) }); };
  const remove = (cid: string) => { keep('Card deleted.'); change({ cards: board.cards.filter((c) => c.id !== cid), links: board.links.filter((l) => !l.includes(cid)) }); setChosen(null); setLinking(null); area.current?.focus(); };
  const cut = (a: string, b: string) => { keep('Line removed.'); change({ ...board, links: board.links.filter((l) => !(l.includes(a) && l.includes(b))) }); };
  const join = (a: string, b: string) => { if (a !== b && !board.links.some((l) => l.includes(a) && l.includes(b))) { keep('Cards linked.'); change({ ...board, links: [...board.links, [a, b]] }); } };
  const undo = () => { const last = past.current.pop(); step.current = ''; if (last) { change(last); setChosen(null); setUndone(past.current.length ? 'Undone.' : ''); } };
  /** arrow keys move a card (Shift: further), or the board itself; Delete removes the card; Ctrl + Z brings it back */
  const keys = (e: React.KeyboardEvent) => {
    const el = e.target as HTMLElement, z = e.key.toLowerCase();
    if (e.key === 'Escape') { setLinking(null); if (el.matches('input, textarea')) el.closest<HTMLElement>('.card')?.focus(); return; }
    if (el.matches('input, textarea, select, audio')) return;
    if ((e.ctrlKey || e.metaKey) && z === 'z') { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const cid = el.dataset.card, by = e.shiftKey ? 96 : 24, d = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
    if (d && cid) { e.preventDefault(); const c = card(cid); set(cid, { x: c.x + d[0], y: c.y + d[1] }); }
    else if (d && el === area.current) { e.preventDefault(); setView((v) => ({ ...v, x: v.x - d[0] * 2, y: v.y - d[1] * 2 })); }
    else if (cid && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); remove(cid); }
    else if (cid && e.key === 'Enter') { e.preventDefault(); el.querySelector<HTMLElement>('input')?.focus(); }
  };
  const files = async (list: Iterable<File>, near?: { x: number; y: number }) => { for (const f of list) if (f.type.startsWith('image/')) try { add({ type: 'image', title: f.name, ...(await api.addBoardImage(await readImage(f))) }, near); } catch (e) { setState((e as Error).message); } };
  const down = (e: React.PointerEvent, cid: string | null) => { if ((e.target as Element).closest('textarea, input, button, audio, a')) return; e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); const c = board.cards.find((k) => k.id === cid); drag.current = { id: cid, x: e.clientX, y: e.clientY, ox: c?.x ?? view.x, oy: c?.y ?? view.y }; step.current = ''; setChosen(cid); if (cid) (e.currentTarget as HTMLElement).focus({ preventScroll: true }); };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (d.id) set(d.id, { x: Math.round(d.ox + dx / view.z), y: Math.round(d.oy + dy / view.z) }); else setView((v) => ({ ...v, x: d.ox + dx, y: d.oy + dy })); };
  const end = () => { drag.current = null; }, card = (cid: string) => board.cards.find((c) => c.id === cid)!, tall = (c: Card) => sizes[c.id] ?? 120;
  const path = (x1: number, y1: number, x2: number, y2: number) => { const k = Math.max(40, Math.abs(x2 - x1) / 2); return `M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`; };
  return <div className="board" onKeyDown={keys} onPaste={(e) => { if (e.clipboardData.files.length) { e.preventDefault(); void files(e.clipboardData.files); } }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void files(e.dataTransfer.files, point(e)); }}>
    <div className="board-bar">{(['note', 'prompt', 'reference'] as const).map((t) => <button key={t} type="button" className="second" onClick={() => add({ type: t, title: '', text: '' })}>Add {TYPES[t].toLowerCase()}</button>)}
      <label className="second file">Add picture<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple onChange={(e) => { void files([...e.target.files!]); e.target.value = ''; }} /></label>
      <select aria-label="Add a scene" value="" onChange={(e) => { if (e.target.value) add({ type: 'scene', title: e.target.value, text: '' }); }}><option value="">Add scene…</option>{film.scenes.map(([, n]) => <option key={n}>{n}</option>)}</select>
      <button type="button" className="quiet" title="Back to the start at normal size. Ctrl + scroll zooms." aria-label={`Zoom ${Math.round(view.z * 100)}%. Back to normal`} onClick={() => setView({ x: 0, y: 0, z: 1 })}>{Math.round(view.z * 100)}%</button>
      <span className="board-tip" role="status">{linking ? 'Now choose the dot of another card. Esc cancels.' : undone}</span>{!linking && undone && past.current.length > 0 && <button type="button" className="link" title="Ctrl + Z" onClick={undo}>Undo</button>}{state && <span className="error" role="alert">{state}</span>}</div>
    <div className="canvas" ref={area} tabIndex={0} role="group" aria-label="Board. Arrow keys move the view." onScroll={(e) => { const el = e.currentTarget, x = el.scrollLeft, y = el.scrollTop; if (x || y) { el.scrollTo(0, 0); setView((v) => ({ ...v, x: v.x - x, y: v.y - y })); } }} style={{ backgroundPosition: `${view.x}px ${view.y}px`, backgroundSize: `${24 * view.z}px ${24 * view.z}px` }} onPointerDown={(e) => down(e, null)} onPointerMove={(e) => { move(e); if (line) setLine({ ...line, ...point(e) }); }} onPointerUp={end} onPointerCancel={end}>
      {board.cards.length === 0 && <p className="empty board-empty">Collect everything for this video here: references, prompts, sounds and notes. Paste or drop a picture, or add things from the Library. Drag from the dot on a card to another card to link them. Claude reads this board.</p>}
      <div className="world" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}>
        <svg className="links" aria-hidden="true">{board.links.map(([a, b]) => { const p = card(a), q = card(b); return <g key={`${a}-${b}`} className="link-line" onClick={() => cut(a, b)}><path className="hit" d={path(p.x + W, p.y + tall(p) / 2, q.x, q.y + tall(q) / 2)} /><path d={path(p.x + W, p.y + tall(p) / 2, q.x, q.y + tall(q) / 2)} /></g>; })}
          {line && <path d={path(card(line.from).x + W, card(line.from).y + tall(card(line.from)) / 2, line.x, line.y)} />}</svg>
        {board.cards.map((c) => <section key={c.id} data-card={c.id} tabIndex={0} aria-label={`${TYPES[c.type]}: ${c.title || 'no title'}`} className={`card is-${c.type}${chosen === c.id ? ' is-chosen' : ''}`} style={{ left: c.x, top: c.y, width: W }} onFocus={() => setChosen(c.id)} onPointerDown={(e) => down(e, c.id)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          <div className="card-top"><span>{TYPES[c.type]}</span><button type="button" aria-label={`Delete ${c.title || TYPES[c.type]}`} onClick={() => remove(c.id)}>×</button></div>
          {c.type === 'image' && c.src && <img src={c.src} alt={c.title ?? ''} draggable={false} />}
          {c.type === 'sound' && c.src && <audio src={c.src} controls aria-label={c.title} />}
          <input type="text" aria-label="Title" ref={(el) => { if (el && fresh.current === c.id && c.type !== 'image') { fresh.current = null; el.focus(); } }} value={c.title ?? ''} placeholder="Title" onChange={(e) => set(c.id, { title: e.target.value })} />
          <textarea aria-label="Text" rows={c.type === 'image' || c.type === 'sound' ? 1 : 3} value={c.text ?? ''} placeholder={c.type === 'prompt' ? 'What your agent should do' : 'Write here'} onChange={(e) => set(c.id, { text: e.target.value })} />
          {c.src && c.type === 'reference' && <a href={c.src} target="_blank" rel="noreferrer">Open it</a>}
          <button type="button" className="port" aria-label={`Link ${c.title || TYPES[c.type]} to another card`} title="Drag to another card, or click both dots, to link them" aria-pressed={linking === c.id} onClick={() => { if (!linking || linking === c.id) { setLinking(linking ? null : c.id); return; } if (board.links.some((l) => l.includes(c.id) && l.includes(linking))) cut(c.id, linking); else join(linking, c.id); setLinking(null); }} onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.releasePointerCapture?.(e.pointerId); setLine({ from: c.id, ...point(e) });
            const up = (ev: PointerEvent) => { const to = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('[data-card]')?.dataset.card; if (to) join(c.id, to); setLine(null); }; window.addEventListener('pointerup', up, { once: true }); }} />
        </section>)}
      </div>
    </div>
  </div>;
};
