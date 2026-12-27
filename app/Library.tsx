import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AddTemplate } from './AddTemplate';
import { api, type LibraryItem } from './notes';

const TABS = [['skills', 'Skills'], ['references', 'References'], ['resources', 'Resources'], ['assets', 'Assets'], ['glossary', 'Glossary'], ['storyboards', 'Storyboards']];
const seen = new Map<string, LibraryItem[]>();   // a tab you opened before shows at once, and is read again behind it
const Icon: React.FC<{ d: string; solid?: boolean }> = ({ d, solid }) => <svg className={`icon${solid ? ' is-solid' : ''}`} viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg>;
const time = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '');

let playing: HTMLAudioElement | null = null;   // one sound at a time
const SoundCard: React.FC<{ item: LibraryItem; added: boolean; onAdd: () => void }> = ({ item, added, onAdd }) => {
  const audio = useRef<HTMLAudioElement>(null), [on, setOn] = useState(false), [at, setAt] = useState(0), [length, setLength] = useState(NaN), [bad, setBad] = useState(false);
  useEffect(() => { if (!on) return; let id = 0; const go = () => { setAt(audio.current?.currentTime ?? 0); id = requestAnimationFrame(go); }; go(); return () => cancelAnimationFrame(id); }, [on]);
  const toggle = () => { const a = audio.current!; if (!a.paused) return a.pause(); if (playing !== a) playing?.pause(); playing = a; a.play().catch((e) => { if (e.name !== 'AbortError') setBad(true); }); };
  const name = item.title.replace(/\.\w+$/, '').replace(/[-_]+/g, ' '), folder = item.text?.split(' · ')[0].split('/').slice(1, -1).join(' ');   // two folders can hold a sound of the same name
  return <li className={`sound-card${on ? ' is-on' : ''}`}>
    <button type="button" className="sound-play" aria-label={`${on ? 'Pause' : 'Play'} ${name}`} title={item.title} onClick={toggle}>
      <span className="disc"><Icon d={on ? 'M6 4h3v12H6zM11 4h3v12h-3z' : 'M7 4l9 6-9 6z'} solid /></span><strong>{name}</strong><span className="meta">{bad ? 'Could not be played' : on || at ? `${time(at)} / ${time(length)}` : Number.isNaN(length) ? item.text?.split(' · ')[1] : length < 1 ? 'Under 1 s' : time(length)}{folder && ` · ${folder}`}</span></button>
    <button type="button" className="icon-button" aria-label={added ? `${name} is on the board` : `Put ${name} on the board`} title={added ? 'On the board' : 'Put on the board'} onClick={onAdd}><Icon d={added ? 'M4.5 10.5l3.5 3.5 7.5-8' : 'M10 4.5v11M4.5 10h11'} /></button>
    <input type="range" aria-label={`Place in ${name}`} min={0} max={length || 1} step={0.01} value={at} style={{ '--done': `${(at / (length || 1)) * 100}%` } as React.CSSProperties} onChange={(e) => { audio.current!.currentTime = Number(e.target.value); setAt(Number(e.target.value)); }} />
    <audio ref={audio} src={`/library/${item.id}`} preload="metadata" onLoadedMetadata={(e) => setLength(e.currentTarget.duration)} onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => { setOn(false); setAt(0); }} />
  </li>;
};
/** the font itself, loaded only while it is on the page */
const useFont = (i: LibraryItem) => {
  const family = `library-${i.id}`, [ready, setReady] = useState(false);
  useEffect(() => { let on = true; const f = new FontFace(family, `url(/library/${i.id})`); f.load().then(() => { if (on) { document.fonts.add(f); setReady(true); } }, () => undefined); return () => { on = false; document.fonts.delete(f); }; }, [i.id]);
  return { fontFamily: ready ? family : 'transparent', visibility: ready ? undefined : 'hidden' } as React.CSSProperties;
};
const FontLetters: React.FC<{ item: LibraryItem }> = ({ item }) => <span className="letters" style={useFont(item)} aria-hidden="true">{item.font?.letters || 'Abg'}</span>;
const FontPage: React.FC<{ item: LibraryItem }> = ({ item }) => {
  const [text, setText] = useState(item.font?.letters === 'Abg' ? 'The quick brown fox jumps over the lazy dog' : item.font?.letters ?? ''), font = useFont(item);
  return <div className="reader-text"><label htmlFor="try-font">Type to try it</label><input id="try-font" type="text" value={text} onChange={(e) => setText(e.target.value)} />
    <div className="specimen" style={font}>{[64, 40, 24, 16].map((s) => <p key={s} style={{ fontSize: s }}>{text}</p>)}{item.font?.letters === 'Abg' && <p style={{ fontSize: 24 }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz<br />0123456789 &amp; ! ? @ % ( )</p>}</div>
    {item.font?.letters !== 'Abg' && <p className="empty">This file holds only part of the font: it has no Latin letters.</p>}
    <p className="empty">{item.text}</p></div>;
};

export const Library: React.FC<{ onBoard: (i: LibraryItem) => Promise<void> }> = ({ onBoard }) => {
  const [tab, setTab] = useState(() => localStorage.getItem('library') ?? 'assets'), [items, setItems] = useState<LibraryItem[] | null>(seen.get(tab) ?? null), [find, setFind] = useState(''), [open, setOpen] = useState<LibraryItem | null>(null), [problem, setProblem] = useState(''), [added, setAdded] = useState<string[]>([]), [copied, setCopied] = useState(false);
  const shelf = useRef<HTMLElement>(null), name = TABS.find(([id]) => id === tab)![1], alone = tab === 'skills', adding = useRef<HTMLDialogElement>(null);   // skills open in their own row, not at the side
  useEffect(() => {
    let on = true; setItems(seen.get(tab) ?? null); setOpen(null); setProblem(''); setFind(''); localStorage.setItem('library', tab); shelf.current?.scrollTo(0, 0);
    api.library(tab).then((l) => { seen.set(tab, l); if (on) { setItems(l); if (tab === 'skills') setOpen(l[0] ?? null); } }, (e) => on && setProblem(e.message));
    return () => { on = false; playing?.pause(); };
  }, [tab]);
  const groups = useMemo(() => {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean), hit = (items ?? []).filter((i) => words.every((w) => `${i.title} ${i.text ?? ''} ${i.group}`.toLowerCase().includes(w)));
    return [...new Set(hit.map((i) => i.group))].map((g) => [g, hit.filter((i) => i.group === g)] as const);
  }, [items, find]);
  const src = (i: LibraryItem) => `/library/${i.id}${document.documentElement.dataset.theme === 'dark' ? '?dark' : ''}`, dark = document.documentElement.dataset.theme;
  const add = async (i: LibraryItem) => { try { await onBoard(i); setAdded((a) => [...a, i.id]); setProblem(''); } catch (e) { setProblem((e as Error).message); } };
  const copy = async (i: LibraryItem) => { try { await navigator.clipboard.writeText(i.path!); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setProblem('The path could not be copied.'); } };
  const close = () => { const id = open?.id; setOpen(null); shelf.current?.querySelector<HTMLElement>(`[data-item="${id}"]`)?.focus(); };
  /** up and down go through the list, "/" goes to the search, Esc closes what is open */
  const keys = (e: React.KeyboardEvent) => {
    const el = e.target as HTMLElement;
    if (e.key === 'Escape' && open && !alone) { e.preventDefault(); close(); return; }
    if (el.matches('input[type="text"], input[type="range"], textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/' && !el.matches('input')) { e.preventDefault(); shelf.current?.querySelector<HTMLElement>('#find')?.focus(); return; }
    const way = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!way) return;
    const list = [...el.closest('nav, .shelf')?.querySelectorAll<HTMLElement>('nav button, [data-item], .sound-play') ?? []], i = list.indexOf(el); if (!list.length) return;
    e.preventDefault(); if (i + way < 0 && el.closest('.shelf')) return shelf.current?.querySelector<HTMLElement>('#find')?.focus(); list[Math.max(0, Math.min(list.length - 1, i + way))].focus();
  };
  const detail = (i: LibraryItem) => <article className="reader" aria-label={i.title}>
    <header className="reader-head"><h2 title={i.title}>{i.title}</h2><button type="button" className="second" disabled={added.includes(i.id)} onClick={() => void add(i)}>{added.includes(i.id) ? 'On the board' : 'Put on the board'}</button>{i.path && <button type="button" className="quiet" onClick={() => void copy(i)} title={i.path}>{copied ? 'Copied' : 'Copy path'}</button>}
      <button type="button" className="icon-button" aria-label="Close" title="Close (Esc)" onClick={close}><Icon d="M5 5l10 10M15 5L5 15" /></button></header>
    {i.kind === 'page' ? <iframe key={i.id + dark} title={i.title} src={src(i)} sandbox="allow-scripts allow-popups" /> : i.kind === 'image' ? <div className="reader-media"><img src={src(i)} alt={i.title} /></div> : i.kind === 'video' ? <div className="reader-media"><video src={src(i)} controls /></div>
      : i.kind === 'font' ? <FontPage key={i.id} item={i} /> : <div className="reader-text"><p>{i.text}</p>{i.url && <p><a href={i.url} target="_blank" rel="noreferrer">{i.url}</a></p>}</div>}
  </article>;
  const again = (id?: string) => void api.library('skills').then((l) => { seen.set('skills', l); setItems(l); setOpen(l.find((i) => (id ? i.template === id : !i.template)) ?? null); setProblem(''); }, (e) => setProblem(e.message));
  const drop = async (i: LibraryItem) => { if (!confirm(`Remove “${i.title}” from your templates? Videos you made with it stay.`)) return; try { await api.removeTemplate(i.template!); again(); } catch (e) { setProblem((e as Error).message); } };
  const skill = (i: LibraryItem) => { const on = open?.id === i.id; return <li key={i.id} className={on ? 'is-open' : undefined}>
    <div className="skill-head"><h2><button type="button" data-item={i.id} aria-expanded={on} onClick={() => setOpen(on ? null : i)}><Icon d="M8 5l5 5-5 5" />{i.title}</button></h2><span className="tag">{i.group}</span>{i.source && <a href={`https://github.com/${i.source.split('/').slice(0, 2).join('/')}`} target="_blank" rel="noreferrer">{i.source.split('/').slice(0, 2).join('/')}</a>}
      {on && <div className="skill-tools"><button type="button" className="quiet" disabled={added.includes(i.id)} onClick={() => void add(i)}>{added.includes(i.id) ? 'On the board' : 'Put on the board'}</button><button type="button" className="quiet" onClick={() => void copy(i)} title={i.path}>{copied ? 'Copied' : 'Copy path'}</button>{i.template && <button type="button" className="quiet" onClick={() => void drop(i)}>Remove</button>}</div>}</div>
    {on && <iframe key={i.id + dark} title={i.title} src={src(i)} sandbox="allow-scripts allow-popups" />}</li>; };
  const row = (i: LibraryItem) => i.kind === 'sound' ? <SoundCard key={i.id} item={i} added={added.includes(i.id)} onAdd={() => void add(i)} />
    : <li key={i.id}><button type="button" data-item={i.id} aria-pressed={open?.id === i.id} onClick={() => setOpen(i)}>
      {i.kind === 'image' && <span className="thumb"><img src={src(i)} alt="" loading="lazy" /></span>}{i.kind === 'font' && <span className="thumb"><FontLetters item={i} /></span>}
      <strong>{i.title}</strong>{i.text && i.kind !== 'image' && i.kind !== 'font' && i.text !== i.title && <span>{i.text}</span>}</button></li>;
  const look = (list: LibraryItem[]) => (list.some((i) => i.kind === 'image' || i.kind === 'font') ? 'tiles' : list[0].kind === 'sound' ? 'sounds' : 'lines');
  return <div className={`library${alone ? ' is-alone' : ''}`} onKeyDown={keys}>
    <nav aria-label="Library"><ul>{TABS.map(([id, label]) => <li key={id}><button type="button" aria-current={tab === id || undefined} onClick={() => setTab(id)}>{label}</button></li>)}</ul></nav>
    {alone ? <section ref={shelf} aria-label={name} className="shelf is-skills"><div className="shelf-head"><h1>{name}</h1><button type="button" className="second" onClick={() => adding.current?.showModal()}>Add a template</button></div>
      <p className="empty">The default skill knows how videos are made here. A skill you add becomes a template for new videos.</p>{problem && <p className="error" role="alert">{problem}</p>}
      <ul className="skills">{items?.map(skill)}</ul><AddTemplate dialog={adding} onAdded={again} /></section> : <section ref={shelf} aria-label={name} className={`shelf${open ? ' has-open' : ''}`}><div className="shelf-head"><h1>{name}</h1><label className="sr" htmlFor="find">Search</label><input id="find" type="search" value={find} placeholder={`Search ${name.toLowerCase()}`} onChange={(e) => setFind(e.target.value)} /></div>
      {problem && <p className="error" role="alert">{problem}</p>}
      {items === null && !problem && <p className="empty spins wait" role="status">Loading…</p>}
      {items && groups.length === 0 && <p className="empty">{find ? `Nothing matches “${find}”.` : 'Nothing here yet.'}</p>}
      {groups.map(([group, list]) => <section key={group} className="group"><h2>{group} <span className="count">{list.length}</span></h2><ul className={look(list)}>{list.map(row)}</ul></section>)}
    </section>}
    {open && !alone && detail(open)}
  </div>;
};
