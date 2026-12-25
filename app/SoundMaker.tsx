import React, { useEffect, useId, useRef, useState } from 'react';
import { plainUrl, api } from './notes';

type Made = { id: string; name: string; also: string[]; missing: string[] };
/** type what you want to hear, listen, then use it. ElevenLabs shows what it costs and spends nothing until you confirm */
export const SoundMaker: React.FC<{ kind: 'voice' | 'effect'; words: string; onUse: (file: string) => void }> = ({ kind, words, onUse }) => {
  const [has, setHas] = useState({ earshot: false, elevenlabs: false }), [engine, setEngine] = useState<'earshot' | 'elevenlabs'>(kind === 'voice' ? 'elevenlabs' : 'earshot'), [text, setText] = useState(words), [seconds, setSeconds] = useState(2);
  const [made, setMade] = useState<Made | null>(null), [busy, setBusy] = useState(false), [problem, setProblem] = useState(''), [sure, setSure] = useState(false), seed = useRef(0), id = useId(), alive = useRef(true);
  useEffect(() => { alive.current = true; api.engines().then(setHas, (e) => setProblem(e.message)); return () => { alive.current = false; }; }, []);
  useEffect(() => { setText(words); setMade(null); setSure(false); setProblem(''); }, [words]);
  const paid = engine === 'elevenlabs', credits = kind === 'voice' ? text.trim().length : Math.ceil(seconds * 40);
  const make = async (sound?: string) => {
    if (busy || !text.trim()) return;
    if (paid && !sure) { setSure(true); return; }
    setBusy(true); setProblem('');
    try { const m = await api.makeSound({ engine, kind, text, seconds, sound, seed: seed.current++, ...(paid && { credits }) }); if (alive.current) setMade(m); } catch (e) { if (alive.current) setProblem((e as Error).message); }
    if (alive.current) { setBusy(false); setSure(false); }
  };
  const use = async () => { try { onUse((await api.keepSound(made!.id, kind === 'voice' ? text : made!.name)).file); setMade(null); } catch (e) { setProblem((e as Error).message); } };
  return <form className="maker" onSubmit={(e) => { e.preventDefault(); void make(); }}>
    <label htmlFor={id}>{kind === 'voice' ? 'Say this line in a new voice-over' : 'What should it sound like?'}</label>
    <textarea id={id} rows={2} value={text} placeholder={kind === 'voice' ? 'The words to say' : 'A soft thump when a card lands'} onChange={(e) => { setText(e.target.value); setSure(false); seed.current = 0; }} />
    {kind === 'effect' && <div className="modes"><button type="button" aria-pressed={!paid} onClick={() => { setEngine('earshot'); setSure(false); }}>Earshot, free</button><button type="button" aria-pressed={paid} onClick={() => { setEngine('elevenlabs'); setSure(false); }}>ElevenLabs</button></div>}
    {paid && kind === 'effect' && <label className="seconds">Length in seconds <input type="number" min={0.5} max={22} step={0.5} value={seconds} onChange={(e) => { setSeconds(Math.max(0.5, Math.min(22, Number(e.target.value) || 0.5))); setSure(false); }} /></label>}
    {paid && !has.elevenlabs && <p className="empty">To use ElevenLabs, save your key on this computer as the user variable ELEVENLABS_API_KEY, then start the editor again.</p>}
    {!paid && !has.earshot && <p className="empty">Earshot is not installed on this computer.</p>}
    {sure && <p className="cost" role="alert">This uses about {credits} of your ElevenLabs credits. The free plan has 10,000 a month and does not allow commercial use.</p>}
    <div className="actions"><button type="submit" className={sure ? 'primary' : 'second'} disabled={busy || !text.trim() || !has[engine]} aria-busy={busy}>{sure ? `Spend ${credits} credits` : made ? 'Make another' : 'Make it'}</button>{sure && !busy && <button type="button" className="quiet" onClick={() => setSure(false)}>Cancel</button>}</div>
    {made && <div className="made"><audio key={made.id} controls autoPlay src={plainUrl(`/tries/${made.id}`)} aria-label="The new sound" /><button type="button" className="primary" onClick={() => void use()}>Use it</button>
      {made.missing.length > 0 && <p className="empty">Not in this sound: {made.missing.join(', ')}. It is only the nearest one.</p>}
      {made.also.length > 0 && <p className="also">Close to it: {made.also.map((s) => <button key={s} type="button" className="link" onClick={() => void make(s)}>{s.replace('/', ', ')}</button>)}</p>}</div>}
    {problem && <p className="error" role="alert">{problem}</p>}
  </form>;
};
