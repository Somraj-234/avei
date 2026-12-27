import React, { useEffect, useId, useState } from 'react';
import { api, type Added } from './notes';

/** adds a skill the user's agent can make films with: from GitHub, or one that is already on this computer */
export const AddTemplate: React.FC<{ dialog: React.RefObject<HTMLDialogElement | null>; onAdded: (id: string) => void }> = ({ dialog, onAdded }) => {
  const [from, setFrom] = useState(''), [mine, setMine] = useState<string[]>([]), [choose, setChoose] = useState<Added['choose']>(), [busy, setBusy] = useState(''), [problem, setProblem] = useState(''), id = useId();
  useEffect(() => { api.settings().then((s) => setMine(s.skills.map((k) => k.name)), () => undefined); }, []);
  const add = async (folder?: string) => {
    setBusy(folder ?? 'all'); setProblem('');
    try { const r = await api.addTemplate(from, folder); if (r.added) { onAdded(r.added); dialog.current?.close(); } else setChoose(r.choose); } catch (e) { setProblem((e as Error).message); }
    setBusy('');
  };
  return <dialog ref={dialog} className="add-template" aria-labelledby={`${id}-title`} onClose={() => { setFrom(''); setChoose(undefined); setProblem(''); }}>
    <form onSubmit={(e) => { e.preventDefault(); if (from.trim() && !busy) void add(); }}>
      <h2 id={`${id}-title`}>Add a template</h2>
      <p className="about">Use a video skill someone shared, or one you already have. Your agent follows it in every video you start from it.</p>
      <label htmlFor={`${id}-from`}>GitHub link or skill name</label><input id={`${id}-from`} type="text" list={`${id}-mine`} autoComplete="off" spellCheck={false} value={from} onChange={(e) => { setFrom(e.target.value); setChoose(undefined); }} placeholder="https://github.com/name/skill" autoFocus />
      <datalist id={`${id}-mine`}>{mine.map((n) => <option key={n} value={n} />)}</datalist>
      {choose && <><h3>This repository has {choose.length} skills. Which one?</h3><ul className="choices">{choose.map((c) => <li key={c.path}><button type="button" disabled={Boolean(busy)} aria-busy={busy === c.path} onClick={() => void add(c.path)}><strong>{c.title}</strong><span>{c.text}</span></button></li>)}</ul></>}
      {problem && <p className="error" role="alert">{problem}</p>}
      <p className="about">A skill tells your agent what to do. Add only skills from people you trust.</p>
      <div className="actions">{!choose && <button type="submit" className="primary" disabled={Boolean(busy) || !from.trim()} aria-busy={busy === 'all'}>Add template</button>}<button type="button" className="quiet" onClick={() => dialog.current?.close()}>Cancel</button></div>
    </form></dialog>;
};
