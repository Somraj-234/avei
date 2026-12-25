import type { PlayerRef } from '@remotion/player';
import React, { useEffect, useRef, useState } from 'react';
import { film } from './film';
import { clock } from './notes';

type P = React.RefObject<PlayerRef | null>;
/** the few controls over a full-screen film; they go away while it plays and nothing moves */
export const FullBar: React.FC<{ player: P; frame: (p: P) => number }> = ({ player, frame }) => {
  const now = frame(player), [quiet, setQuiet] = useState(false), playing = player.current?.isPlaying() ?? false, timer = useRef(0), button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus();
    const awake = () => { setQuiet(false); clearTimeout(timer.current); timer.current = window.setTimeout(() => setQuiet(true), 2000); };
    awake(); window.addEventListener('pointermove', awake); window.addEventListener('keydown', awake); return () => { clearTimeout(timer.current); window.removeEventListener('pointermove', awake); window.removeEventListener('keydown', awake); };
  }, []);
  return <div className={`full-bar${quiet && playing ? ' is-quiet' : ''}`}>
    <button ref={button} type="button" className="icon-button" aria-label={playing ? 'Pause' : 'Play'} onClick={(e) => player.current!.toggle(e)}><svg className="icon is-solid" viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? 'M6 4h3v12H6zM11 4h3v12h-3z' : 'M6 4l10 6-10 6z'} /></svg></button>
    <input type="range" className="seek" aria-label="Time" aria-valuetext={clock(now, film.fps)} min={0} max={film.length - 1} value={now} style={{ '--done': `${(now / (film.length - 1)) * 100}%` } as React.CSSProperties} onChange={(e) => player.current!.seekTo(Number(e.target.value))} />
    <span className="time">{clock(now, film.fps)} / {clock(film.length - 1, film.fps)}</span>
    <button type="button" className="icon-button" aria-label="Close full screen" title="Close full screen (F or Esc)" onClick={() => void document.exitFullscreen()}><svg className="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3.5V8H3.5M12 3.5V8h4.5M8 16.5V12H3.5M12 16.5V12h4.5" /></svg></button>
  </div>;
};
