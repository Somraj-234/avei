import React, { useEffect, useState } from 'react';
import { DocsPage, PARTS, type Place } from './Docs';
import { api, type Access, type SettingsState, type Need } from './notes';

const MAY: [Access, string, string][] = [
  ['film', 'Only the open video', 'It changes the files of this video. No web, no commands.'],
  ['web', 'The video and the web', 'It can also search the web and read websites.'],
  ['full', 'Everything', 'It can also run commands, install things, and open or change any file on this computer, without asking first. Some skills need this, for example to take pictures of a website. Choose it only if you trust the skills you added.'],
];
const Agent: React.FC = () => {
  const [s, setS] = useState<SettingsState | null>(null), [problem, setProblem] = useState(''), [find, setFind] = useState('');
  useEffect(() => { api.settings().then(setS, (e) => setProblem(e.message)); }, []);
  const save = (more: Partial<{ provider: string; skills: string[]; access: Access }>) => void api.saveSettings(more).then((n) => { setS(n); setProblem(''); }, (e) => setProblem(e.message));
  const chosen = new Set(s?.chosen), shown = s?.skills.filter((k) => k.name.includes(find.trim().toLowerCase())) ?? [];
  return <>
    <section><h2>Your agent</h2><p>It makes the changes you ask for in notes. It runs on this computer with your own account, and you choose what it may do.</p>
      <fieldset className="options"><legend className="sr">Agent</legend>{s?.providers.map((p) => <label key={p.id}><input type="radio" name="provider" checked={s.provider === p.id} disabled={!p.installed} onChange={() => save({ provider: p.id })} /><span><strong>{p.name}</strong> {p.installed ? 'Installed' : <>Not installed. Run <code>{p.get}</code>, then <code>{p.then}</code> once to sign in. <a href={p.url} target="_blank" rel="noreferrer">How it works</a></>}</span></label>)}</fieldset></section>
    <section><h2>What it may do</h2><p>This is for every video, from the next message on.</p>
      <fieldset className="options"><legend className="sr">What it may do</legend>{s && MAY.map(([id, name, text]) => <label key={id}><input type="radio" name="access" checked={s.access === id} onChange={() => save({ access: id })} /><span><strong>{name}</strong> {text}</span></label>)}</fieldset></section>
    <section><h2>Skills it should follow</h2><p>These are the skills on this computer. Chosen ones are read before every change, so each one makes the work slower and uses more of your plan.</p>
      {s && s.skills.length > 8 && <input type="search" aria-label="Find a skill" placeholder="Find a skill" value={find} onChange={(e) => setFind(e.target.value)} />}
      {s && !s.skills.length && <p>No skills were found.</p>}
      <fieldset className="options is-list"><legend className="sr">Skills</legend>{shown.map((k) => <label key={k.path} title={k.path}><input type="checkbox" checked={chosen.has(k.path)} onChange={(e) => save({ skills: e.target.checked ? [...chosen, k.path] : [...chosen].filter((c) => c !== k.path) })} /><span>{k.name}</span></label>)}</fieldset>
      {problem && <p className="error" role="alert">{problem}</p>}</section></>;
};
const Needs: React.FC = () => {
  const [list, setList] = useState<Need[]>([]), [ready, setReady] = useState(true), look = (again?: boolean) => void api.needs(again).then((n) => { setList(n.needs); setReady(n.ready); }, () => undefined);
  useEffect(() => look(), []);
  return <section><h2>What it needs</h2><p>Programs on this computer the editor works with.</p>
    <ul className="needs">{list.map((n) => <li key={n.id}><strong>{n.name}</strong><span>{n.ok ? 'Ready' : n.required ? 'Missing' : 'Not installed, optional'}</span><p>{n.why}</p>{!n.ok && n.command && <code>{n.command}</code>}</li>)}</ul>
    <div className="actions">{!ready && <a className="second" href="/setup?in">Install what is missing</a>}<button type="button" className="second" onClick={() => look(true)}>Check again</button></div></section>;
};
const TABS = { agent: ['Agent', <Agent />], needs: ['What it needs', <Needs />] } as const;

/** everything that is not about one film: the agent, what must be installed, and the help */
export const Settings: React.FC<{ onOpen: (p: Place) => void }> = ({ onOpen }) => {
  const [at, setAt] = useState<string>('agent'), tab = TABS[at as keyof typeof TABS], row = (id: string, name: string) => <li key={id}><button type="button" aria-current={at === id || undefined} onClick={() => setAt(id)}>{name}</button></li>;
  return <div className="library docs"><nav aria-label="Settings"><ul>{Object.entries(TABS).map(([id, [name]]) => row(id, name))}</ul><h2>Help</h2><ul>{PARTS.map((p) => row(p.id, p.title))}</ul></nav>
    {tab ? <div className="docs-page settings" tabIndex={0} role="region" aria-label={tab[0]}>{tab[1]}</div> : <DocsPage at={at} onOpen={onOpen} />}</div>;
};
