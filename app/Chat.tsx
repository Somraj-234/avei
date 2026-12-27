import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { film } from './film';
import { type AgentState, api, clock, type Models, type Note, readImage, type Turn } from './notes';
import type { Box } from './pick';

const Icon: React.FC<{ d: string; solid?: boolean }> = ({ d, solid }) => <svg className={`icon${solid ? ' is-solid' : ''}`} viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d={d} /></svg>;
const CLIP = 'M15.500 9.500l-5.300 5.300a3.400 3.400 0 01-4.800-4.800l5.700-5.700a2.200 2.200 0 013.200 3.200l-5.600 5.600a1 1 0 01-1.500-1.500l5-5', UP = 'M10 15.500v-11M5.500 9L10 4.500 14.500 9', STOP = 'M6 6h8v8H6z', DOWN = 'M6 8l4 4 4-4';
const EFFORT: Record<string, string> = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' };

const Images: React.FC<{ srcs: string[]; onRemove?: (i: number) => void }> = ({ srcs, onRemove }) => srcs.length === 0 ? null :
  <ul className="images">{srcs.map((s, i) => <li key={i}>
    {onRemove ? <img src={s} alt={`Reference ${i + 1}`} /> : <a href={s} target="_blank" rel="noreferrer"><img src={s} alt={`Reference ${i + 1}`} /></a>}
    {onRemove && <button type="button" aria-label={`Remove reference ${i + 1}`} onClick={() => onRemove(i)}>×</button>}</li>)}</ul>;

/** the part of the frame around the item, never smaller than a quarter of the film's width */
const closeUp = (box?: Box) => {
  if (!box) return undefined;
  const w = Math.min(film.width, Math.max(film.width / 4, box.w * 1.3, (box.h * 1.3 * film.width) / film.height)), h = (w * film.height) / film.width;
  const x = Math.max(0, Math.min(film.width - w, box.x + box.w / 2 - w / 2)), y = Math.max(0, Math.min(film.height - h, box.y + box.h / 2 - h / 2));
  return `inset(${y}px ${film.width - x - w}px ${film.height - y - h}px ${x}px)`;
};
type Shown = Note & { hidden?: boolean };
const NoteRow: React.FC<{ note: Shown; chosen: boolean; waiting: boolean; onOpen: () => void; run: (work: () => Promise<unknown>) => Promise<boolean> }> = ({ note, chosen, waiting, onOpen, run }) => {
  const [edit, setEdit] = useState<string | null>(null), row = useRef<HTMLDivElement>(null), done = note.status === 'done';
  useEffect(() => { if (chosen) row.current?.scrollIntoView({ block: 'nearest' }); }, [chosen]);
  return <div ref={row} className={`note${chosen ? ' is-chosen' : ''}${done ? ' is-done' : ''}`}>
    <div className="said">
      <button type="button" className="note-open" onClick={onOpen} aria-label={`Go to note ${note.id}`}><span className="num">{note.id}</span><time>{clock(note.frame, film.fps)}</time><span className="label">{note.hidden ? `In the hidden scene ${note.scene}` : note.item?.label ?? 'Whole frame'}</span></button>
      {edit === null ? <div className="note-body"><p className="text">{note.text}</p>{note.picture && <a href={`/notes/${note.picture}`} target="_blank" rel="noreferrer"><img className="frame" style={{ objectViewBox: closeUp(note.item?.box) } as React.CSSProperties} src={`/notes/${note.picture}`} alt={`The video at ${clock(note.frame, film.fps)}`} /></a>}</div> : <form onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.change(note.id, { text: edit }))) setEdit(null); }}>
        <label className="sr" htmlFor={`edit-${note.id}`}>Edit note {note.id}</label>
        <textarea id={`edit-${note.id}`} rows={3} autoFocus value={edit} onChange={(e) => setEdit(e.target.value)} />
        <div className="actions"><button type="submit" className="primary" disabled={!edit.trim()}>Save</button><button type="button" className="quiet" onClick={() => setEdit(null)}>Cancel</button></div></form>}
      <Images srcs={note.images.map((i) => `/notes/${i}`)} />
    </div>
    {note.reply && <p className="reply"><span className="sr">Answer: </span>{note.reply}</p>}
    {edit === null && <div className="note-tools">{waiting ? <span>Not sent yet</span> : done && <span>Done</span>}
      <button type="button" className="link" onClick={() => void run(() => api.change(note.id, { status: done ? 'open' : 'done' }))}>{done ? 'Reopen' : 'Mark done'}</button>
      <button type="button" className="link" aria-label={`Edit note ${note.id}`} onClick={() => setEdit(note.text)}>Edit</button>
      <button type="button" className="link" aria-label={`Delete note ${note.id}`} onClick={() => { if (confirm(`Delete note ${note.id}?`)) void run(() => api.remove(note.id)); }}>Delete</button></div>}
  </div>;
};

/** the model that answers, and how hard it thinks. The list comes from the agent itself */
const ModelMenu: React.FC<{ agent: string }> = ({ agent }) => {
  const [m, setM] = useState<Models | null>(null), [problem, setProblem] = useState('');
  useEffect(() => { api.models().then(setM, (e) => setProblem(e.message)); }, [agent]);
  const now = m?.models.find((x) => x.id === m.model), named = m?.models.find((x) => x.id !== 'default' && x.real === now?.real) ?? now;
  if (!m?.models.length) return <span className="model">{agent}</span>;
  const choose = (model: string, effort: string | null) => { const old = m; setM({ ...m, model, effort }); setProblem(''); api.chooseModel(model, effort).catch((e) => { setM(old); setProblem(e.message); }); };
  const row = (x: Models['models'][number]) => <label key={x.id}><input type="radio" name="model" checked={x.id === m.model} onChange={() => choose(x.id, m.effort && x.efforts.includes(m.effort) ? m.effort : null)} /><span><strong>{x.id === 'default' ? 'Default' : x.name}</strong>{x.text}</span></label>, old = m.models.filter((x) => x.old);
  return <><button type="button" className="model" popoverTarget="models" aria-label={`Model: ${named?.name}${m.effort ? `, ${EFFORT[m.effort] ?? m.effort}` : ''}. Change it`}><span>{named?.name}{m.effort && <em> {EFFORT[m.effort] ?? m.effort}</em>}</span><Icon d={DOWN} /></button>
    <div id="models" className="menu models" popover="auto" role="group" aria-label="Model">
      <div className="options">{m.models.filter((x) => !x.old).map(row)}</div>
      {old.length > 0 && <details open={now?.old || undefined}><summary>Older models</summary><div className="options">{old.map(row)}</div></details>}
      {now && now.efforts.length > 0 && <div className="effort"><label htmlFor="effort">Effort</label><select id="effort" value={m.effort ?? ''} onChange={(e) => choose(m.model, e.target.value || null)}><option value="">Default</option>{now.efforts.map((x) => <option key={x} value={x}>{EFFORT[x] ?? x}</option>)}</select></div>}
      {problem && <p className="error" role="alert">{problem}</p>}</div></>;
};

/** where a message is about: the moment, and what was clicked in it */
export type Pin = { at: number; label: string; save: (text: string, images: string[]) => Promise<Note>; next?: { say: string; go: () => void } };
type Props = { hidden: boolean; notes: Shown[]; chosen: number | null; pin: Pin | null; focus: unknown; text: string; setText: (t: string) => void; onUnpin: () => void; onOpen: (n: Note) => void; onKept: (n: Note) => void;
  run: (work: () => Promise<unknown>) => Promise<boolean>; ready: () => Promise<unknown>; onNotes: () => Promise<unknown>; onReady: () => void; onSettings: () => void; onState: (working: boolean) => void; newCode: boolean; onShowNew: () => void };
/** everything said about this film: messages, notes and answers, and the box to say more */
export const Chat: React.FC<Props> = ({ hidden, notes, chosen, pin, focus, text, setText, onUnpin, onOpen, onKept, run, ready, onNotes, onReady, onSettings, onState, newCode, onShowNew }) => {
  const [s, setS] = useState<AgentState | null>(null), [turns, setTurns] = useState<Turn[]>([]), [images, setImages] = useState<string[]>([]), [problem, setProblem] = useState(''), [busy, setBusy] = useState(false), [onlyOpen, setOnlyOpen] = useState(false);
  const was = useRef(false), field = useRef<HTMLTextAreaElement>(null), thread = useRef<HTMLDivElement>(null), job = s?.job, working = job?.state === 'working', name = s?.agent ?? 'your agent';
  const look = useCallback(async () => {
    try {
      const n = await api.agent(), now = n.job?.state === 'working';
      if (now !== was.current || !now) { setTurns(await api.chat()); if (was.current) await onNotes(); }
      setS(n); onState(now); if (was.current && !now && n.job?.changed) onReady();
      was.current = now;
    } catch { /* the editor is not running: the next message says so */ }
  }, [onReady, onNotes, onState]);
  useEffect(() => { void look(); window.addEventListener('focus', look); return () => window.removeEventListener('focus', look); }, []);
  useEffect(() => { if (!working) return; const t = setInterval(look, 1000); return () => clearInterval(t); }, [working, look]);
  useEffect(() => { if (!hidden && focus) field.current?.focus(); }, [hidden, focus]);

  const latest = new Map(turns.flatMap((t) => t.notes.map((n) => [n.id, t.id] as const))), running = turns.find((t) => t.state === 'working'), unsent = (n: Note) => n.status === 'open' && (!n.reply || Boolean(n.again)) && !running?.notes.some((x) => x.id === n.id), waiting = notes.filter(unsent), open = notes.filter((n) => n.status === 'open');
  /** a note stands with the message that answered it last; one that was never sent stands at its own time, or at the end while it waits */
  const alone = notes.filter((n) => !unsent(n) && !latest.has(n.id));
  const all = [...turns.map((t) => ({ at: Date.parse(t.at), t, n: null })), ...alone.map((n) => ({ at: Date.parse(n.createdAt), t: null, n }))].sort((a, b) => a.at - b.at);
  const row = (n: Shown) => <NoteRow key={n.id} note={n} chosen={n.id === chosen} waiting={unsent(n)} onOpen={() => onOpen(n)} run={run} />, undoAt = turns.findLast((t) => t.changed)?.id;
  const count = all.length + waiting.length; useLayoutEffect(() => { const e = thread.current; if (e && !hidden && chosen === null) e.scrollTop = e.scrollHeight; }, [count, hidden, working, onlyOpen]);

  const act = async (work: () => Promise<unknown>) => { setBusy(true); setProblem(''); try { await ready(); await work(); await look(); } catch (e) { setProblem((e as Error).message); } setBusy(false); };
  const clear = () => { setText(''); setImages([]); };
  const keep = async () => { const n = await pin!.save(text, images); clear(); onKept(n); return n; };
  const words = text.trim() !== '', canSend = !working && !busy && s?.agent != null && (words || waiting.length > 0);
  const send = () => { if (canSend) void act(async () => { if (pin && words) { await keep(); await api.sendToAgent(''); } else { await api.sendToAgent(text, images); clear(); } }); };
  const add = async (files: Iterable<File>) => { try { const more = await Promise.all([...files].filter((f) => f.type.startsWith('image/')).map(readImage)); setImages((old) => [...old, ...more]); } catch (e) { setProblem((e as Error).message); } };

  const turn = (t: Turn) => {
    const mine = t.notes.map((n) => { const live = notes.find((x) => x.id === n.id); return live && latest.get(n.id) === t.id && !unsent(live) ? row(live) : <div key={n.id} className="note"><div className="said"><p className="text"><span className="num">{n.id}</span> {n.text}</p></div>{t.answers[n.id] && <p className="reply">{t.answers[n.id]}</p>}</div>; });
    return <li key={t.id} className="turn">{mine}
      {(t.text || t.images.length > 0) && <div className="said"><p className="text">{t.text}</p><Images srcs={t.images.map((i) => `/notes/${i}`)} /></div>}
      {t.state === 'working' && <p className="doing" role="status">{job?.step ?? 'Working'}</p>}
      {t.reply && !Object.values(t.answers).includes(t.reply) && <p className="reply">{t.reply}</p>}
      {t.state === 'failed' && <p className="error" role="alert">{t.error}</p>}
      {t.state === 'stopped' && <p className="reply">Stopped.{t.changed && ' Changes it already made are still there.'}</p>}
      {t.state !== 'working' && <p className="turn-foot">{[t.model, t.seconds !== undefined && `${t.seconds} s`, t.undone && 'Undone'].filter(Boolean).join(' · ')}{t.id === undoAt && s?.canUndo && <button type="button" className="link" title={t.undone ? 'Brings this work back' : 'Puts the video back as it was before this'} disabled={busy} onClick={() => void act(async () => { await api.undoAgent(); onReady(); })}>{t.undone ? 'Redo' : 'Undo'}</button>}</p>}</li>;
  };
  return <section className="chat" hidden={hidden} aria-label="Chat">
    {open.length > 0 && <button type="button" className="link only" aria-pressed={onlyOpen} onClick={() => setOnlyOpen(!onlyOpen)}>{onlyOpen ? 'Show everything' : `Show only open notes (${open.length})`}</button>}
    <div className="thread" ref={thread} tabIndex={0} role="log" aria-label="Messages and notes">
      {onlyOpen && open.length ? <ul>{[...open].sort((a, b) => a.frame - b.frame).map((n) => <li key={n.id}>{row(n)}</li>)}</ul> : count === 0 ? <div className="nothing"><h2>{film.scenes.length === 1 && !film.cues.length ? 'What do you want to make?' : 'What should change?'}</h2><p>{film.scenes.length === 1 && !film.cues.length ? `Say what it is about, the words it must show and how long it should be.${s?.skill ? ` Your agent follows the skill “${s.skill}”.` : ''}` : 'Write about the whole video, or click something in it first to say it about that.'}</p></div>
        : <ul>{all.map((x) => (x.t ? turn(x.t) : <li key={`n${x.n!.id}`}>{row(x.n!)}</li>))}{waiting.map((n) => <li key={`w${n.id}`}>{row(n)}</li>)}</ul>}
    </div>
    {newCode && <p className="notice" role="status">The video changed. <button type="button" className="link" onClick={onShowNew}>Show the new version</button></p>}
    {problem && <p className="error" role="alert">{problem}</p>}
    {s && !s.agent && <p className="notice">Notes are kept here. To send them, <button type="button" className="link" onClick={onSettings}>add your agent</button>.</p>}
    <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(e.dataTransfer.files); }}>
      {pin && <div className="pinned"><time>{clock(pin.at, film.fps)}</time><span className="label">{pin.label}</span>{pin.next && <button type="button" className="link" title="Choose the next item under the click" onClick={pin.next.go}>{pin.next.say}</button>}<button type="button" className="icon-button" aria-label="Write about the whole video instead" title="Write about the whole video instead" onClick={onUnpin}><Icon d="M6 6l8 8M14 6l-8 8" /></button></div>}
      <Images srcs={images} onRemove={(i) => setImages(images.filter((_, k) => k !== i))} />
      <textarea id="note-text" ref={field} rows={2} maxLength={10000} aria-label={pin ? 'What should change here?' : `Message to ${name}`} value={text} onChange={(e) => setText(e.target.value)} placeholder={pin ? 'What should change here?' : waiting.length ? 'Add something, or just send the notes' : `Ask ${name} to change anything`} onPaste={(e) => { if (e.clipboardData.files.length) { e.preventDefault(); void add(e.clipboardData.files); } }}
        onKeyDown={(e) => { if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return; e.preventDefault(); if ((e.ctrlKey || e.metaKey) && pin) { if (words && !busy) void act(keep); } else send(); }} />
      <div className="composer-bar"><label className="icon-button clip" title="Add an image"><Icon d={CLIP} /><span className="sr">Add an image</span><input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={(e) => { void add([...e.target.files!]); e.target.value = ''; }} /></label>
        {s?.agent && <ModelMenu agent={s.agent} />}
        {pin && <button type="button" className="quiet later" title="Keeps it as a note, to send later with the others (Ctrl + Enter)" disabled={busy || !words} onClick={() => void act(keep)}>Add note</button>}
        {working ? <button type="button" className="send" aria-label="Stop" title="Stop" onClick={() => void api.stopAgent().then(look)}><Icon d={STOP} solid /></button>
          : <button type="submit" className="send" aria-label={waiting.length ? `Send ${waiting.length} ${waiting.length === 1 ? 'note' : 'notes'} to ${name}` : `Send to ${name}`} title="Send (Enter)" disabled={!canSend}><Icon d={UP} /></button>}</div>
    </form></section>;
};
