import React, { useEffect, useState } from 'react';
import { Bar } from './Bar';
import { api, type GuideState } from './notes';

/** asks for a link and makes a video guide of that site. The work goes on when this is closed */
export const GuideDialog: React.FC<{ dialog: React.RefObject<HTMLDialogElement | null>; open: (film: string) => void; busy: boolean }> = ({ dialog, open, busy }) => {
  const [link, setLink] = useState(''), [show, setShow] = useState(''), [save, setSave] = useState(false), [state, setState] = useState<GuideState | null>(null), [problem, setProblem] = useState(''), [mine, setMine] = useState(false);
  const job = state?.job, working = job?.state === 'working', look = () => api.guide().then(setState, (e) => setProblem(e.message));
  useEffect(() => { void look(); }, []);
  useEffect(() => { if (!working && !state?.signIn) return; const t = setInterval(look, 1000); return () => clearInterval(t); }, [working, state?.signIn]);
  useEffect(() => { if (mine && job?.state === 'done' && job.film && dialog.current?.open) { setMine(false); open(job.film); } }, [job?.state, mine]);   // closed in the meantime: the film waits in the list
  const run = async (work: () => Promise<GuideState>) => { setProblem(''); try { setState(await work()); return true; } catch (e) { setProblem((e as Error).message); return false; } };
  const make = async () => { if (await run(() => api.makeGuide(link, show, save))) setMine(true); };
  return <dialog ref={dialog} className="guide" aria-labelledby="guide">
    <h2 id="guide">Video guide from a link</h2>
    {working ? <>
      <p className="about">{job.link}</p><Bar label="Making the guide" /><p className="empty" role="status">{job.step}…</p>
      <p className="empty">This takes a minute or two. You can close this and keep working; the video will be in your list.</p>
      <div className="actions"><button type="button" className="second" onClick={() => void run(api.stopGuide)}>Stop</button><button type="button" className="quiet" onClick={() => dialog.current?.close()}>Close</button></div>
    </> : <form onSubmit={(e) => { e.preventDefault(); if (link.trim()) void make(); }}>
      <p className="about">Your agent looks at the site, chooses what to show, and makes a new video of it.</p>
      <label htmlFor="guide-link">Link</label><input id="guide-link" type="text" inputMode="url" autoComplete="url" spellCheck={false} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com or localhost:3000" autoFocus />
      <label htmlFor="guide-show">What to show (optional)</label><textarea id="guide-show" rows={2} maxLength={2000} value={show} onChange={(e) => setShow(e.target.value)} placeholder="How to make a project and invite the team" />
      <label className="tick"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /><span>It may save things on the site<small>For a test account. Without this, requests that would save or send something are held back.</small></span></label>
      <div className="door"><p>{state?.signIn ? 'Sign in there, leave that window open, then make the guide. It closes by itself.' : 'Does the site need a sign-in? Do it yourself first, in a separate Chrome window.'}</p><button type="button" className="second" disabled={!link.trim() || state?.signIn} onClick={() => void run(() => api.signIn(link))}>{state?.signIn ? 'Window is open' : 'Sign in first'}</button></div>
      {job?.state === 'failed' && !problem && <p className="error" role="alert">The guide stopped: {job.error}</p>}
      {job?.state === 'stopped' && !problem && <p className="empty" role="status">You stopped the guide. No video was made.</p>}
      {job?.state === 'done' && job.film && !mine && <p className="empty" role="status">The last guide is ready. <button type="button" className="link" disabled={busy} onClick={() => open(job.film!)}>Open it</button></p>}
      {problem && <p className="error" role="alert">{problem}</p>}
      <div className="actions"><button type="submit" className="primary" disabled={!link.trim() || busy || mine} aria-busy={busy || mine}>Make the guide</button><button type="button" className="quiet" onClick={() => dialog.current?.close()}>Cancel</button></div>
    </form>}
  </dialog>;
};
