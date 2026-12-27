import React, { useEffect, useRef, useState } from 'react';
import { AddTemplate } from './AddTemplate';
import { film } from './film';
import { GuideDialog } from './GuideDialog';
import { api, plainUrl, type FilmList } from './notes';

const Icon: React.FC<{ d: string }> = ({ d }) => <svg className="icon" viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg>;
/** the open film's name; opens and deletes films, and starts a new one from a preset */
export const FilmMenu: React.FC<{ ready: () => Promise<unknown> }> = ({ ready }) => {
  const [list, setList] = useState<FilmList | null>(null), [title, setTitle] = useState(''), [preset, setPreset] = useState(''), [problem, setProblem] = useState(''), [busy, setBusy] = useState(false), dialog = useRef<HTMLDialogElement>(null), guide = useRef<HTMLDialogElement>(null), menu = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(''), preview = useRef<HTMLDialogElement>(null), [doomed, setDoomed] = useState(''), sure = useRef<HTMLDialogElement>(null), adding = useRef<HTMLDialogElement>(null), look = list?.presets.find((p) => p.id === shown), plain = (n: string) => n.replace(/-/g, ' ');
  const fresh = useRef('');   // the template that was just added: shown once, wherever it is in the list
  useEffect(() => { api.films().then((l) => { setList(l); setPreset(l.presets.find((p) => p.look && !p.link)?.id ?? ''); }, (e) => setProblem(e.message)); }, []);
  const go = async (work: () => Promise<unknown>) => { setBusy(true); setProblem(''); try { await ready(); await work(); location.reload(); } catch (e) { setProblem((e as Error).message); setBusy(false); } };
  const remove = async () => { setBusy(true); setProblem(''); try { await ready(); const l = await api.deleteFilm(doomed); if (doomed === list?.open) return location.reload(); setList(l); sure.current?.close(); } catch (e) { setProblem((e as Error).message); } setBusy(false); };
  return <>
    <h1><button type="button" className="film-name" popoverTarget="films" aria-label={`Video: ${film.title}. Change video`}><span>{film.title}</span><svg className="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 8l4 4 4-4" /></svg></button></h1>
    <div id="films" className="menu films" popover="auto" ref={menu}>
      <ul>{list?.films.map((n) => <li key={n}><button type="button" aria-current={n === list.open || undefined} disabled={busy} onClick={() => (n === list.open ? menu.current?.hidePopover() : void go(() => api.openFilm(n)))}>{plain(n)}</button>
        {list.films.length > 1 && <button type="button" className="icon-button" aria-label={`Delete ${plain(n)}`} title="Delete" disabled={busy} onClick={() => { menu.current?.hidePopover(); setProblem(''); setDoomed(n); sure.current?.showModal(); }}><Icon d="M4 6h12M8 6V4h4v2M5.500 6l.7 10h7.600l.7-10M8.500 9v4M11.500 9v4" /></button>}</li>)}</ul>
      {problem && <p className="error" role="alert">{problem}</p>}
    </div>
    <button type="button" className="quiet new-button" aria-label="New video" title="New video" onClick={() => { setProblem(''); dialog.current?.showModal(); api.films().then(setList, () => undefined); }}><Icon d="M10 4.500v11M4.500 10h11" /><span>New video</span></button>
    <dialog ref={sure} className="sure" aria-labelledby="sure" onClose={() => setProblem('')}>
      <h2 id="sure">Delete “{plain(doomed)}”?</h2><p>The video goes to the Recycle Bin with its notes, pictures and exports. You can restore it from there.</p>
      {problem && <p className="error" role="alert">{problem}</p>}
      <div className="actions"><button type="button" className="primary is-bad" disabled={busy} aria-busy={busy} onClick={() => void remove()}>Delete video</button><button type="button" className="quiet" autoFocus onClick={() => sure.current?.close()}>Cancel</button></div>
    </dialog>
    <dialog ref={dialog} className="new-film" aria-labelledby="new-film">
      <form onSubmit={(e) => { e.preventDefault(); if (title.trim()) void go(async () => { await api.newFilm(title, preset); sessionStorage.setItem('panel', preset === 'empty' || preset.startsWith('skill:') ? 'chat' : 'edit'); }); }}>
        <div className="dialog-head"><h2 id="new-film">New video</h2><button type="button" className="second" onClick={() => adding.current?.showModal()}>Add a template</button></div>
        <label htmlFor="film-title">Name</label><input id="film-title" type="text" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Spring launch" autoFocus />
        {list && list.templates.length > 0 && <fieldset><legend>Your templates</legend><div className="presets">{list.templates.map((t) => <div key={t.id} className="preset"><label><input type="radio" name="preset" value={t.id} checked={preset === t.id} ref={(e) => { if (e && fresh.current === t.id) { fresh.current = ''; e.scrollIntoView({ block: 'nearest' }); } }} onChange={() => setPreset(t.id)} /><span className="blank"><Icon d="M10 3l7 3.500-7 3.500-7-3.500zM3 10l7 3.500 7-3.500M3 13.500l7 3.500 7-3.500" /></span><span><strong>{t.title}</strong> <span className="tag">Added by you</span><br /><span className="cut" title={t.text}>{t.text}</span></span></label></div>)}</div></fieldset>}
        <fieldset><legend>{list?.templates.length ? 'Presets' : 'Start from'}</legend><div className="presets">{list?.presets.map((p) => <div key={p.id} className="preset">{p.link ? <button type="button" className="from-link" onClick={() => { dialog.current?.close(); guide.current?.showModal(); }}><Icon d="M8.5 11.5l3-3M9 6.5L10.5 5a3.2 3.2 0 0 1 4.5 4.5L13.5 11M11 13.5L9.5 15A3.2 3.2 0 0 1 5 10.5L6.5 9" /><img src={`/presets/${p.id}.jpg`} alt="" /><span><strong>{p.title}</strong> <span className="length">from a link</span><br />{p.text}</span></button> : <label><input type="radio" name="preset" value={p.id} checked={preset === p.id} onChange={() => setPreset(p.id)} />{p.look ? <img src={`/presets/${p.id}.jpg`} alt="" /> : <span className="blank"><Icon d="M10 4.500v11M4.500 10h11" /></span>}<span><strong>{p.title}</strong> <span className="length">{p.seconds} s</span><br />{p.text}</span></label>}{p.look && <button type="button" className="look" aria-label={`Preview ${p.title}`} onClick={() => { setShown(p.id); preview.current?.showModal(); }}><span>Preview</span></button>}</div>)}</div></fieldset>
        {problem && <p className="error" role="alert">{problem}</p>}
        <div className="actions"><button type="submit" className="primary" disabled={busy || !title.trim() || !preset} aria-busy={busy}>Make the video</button><button type="button" className="quiet" onClick={() => dialog.current?.close()}>Cancel</button></div>
      </form>
    </dialog>
    <AddTemplate dialog={adding} onAdded={(id) => void api.films().then((l) => { fresh.current = `skill:${id}`; setList(l); setPreset(`skill:${id}`); }, (e) => setProblem(e.message))} />
    <GuideDialog dialog={guide} busy={busy} open={(film) => void go(() => api.openFilm(film))} />
    <dialog ref={preview} className="preview" aria-label={look && `Preview of ${look.title}`} onClose={() => setShown('')}>
      {look && <><video src={plainUrl(`/presets/${look.id}.mp4`)} poster={`/presets/${look.id}.jpg`} controls autoPlay />
        <div className="actions"><button type="button" className="primary" onClick={() => { preview.current?.close(); if (look.link) { dialog.current?.close(); guide.current?.showModal(); } else setPreset(look.id); }}>Use this preset</button><button type="button" className="quiet" onClick={() => preview.current?.close()}>Close</button><strong>{look.title}</strong></div></>}
    </dialog></>;
};
