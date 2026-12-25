// Finds the frame where a text first shows, by drawing the film out of sight, frame by frame, backwards from now.
import { Thumbnail } from '@remotion/player';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { film } from './film';
import { type Box, findText } from './pick';

export const firstShown = (key: string, near: Box, now: number): number => {
  const host = document.createElement('div'); host.style.cssText = `position:fixed;left:0;top:0;width:${film.width}px;height:${film.height}px;visibility:hidden;pointer-events:none;z-index:-1`; document.body.append(host);
  const root = createRoot(host);
  const shows = (f: number) => { flushSync(() => root.render(createElement(Thumbnail, { component: film.component, frameToDisplay: f, durationInFrames: film.length, fps: film.fps, compositionWidth: film.width, compositionHeight: film.height, style: { width: film.width, height: film.height }, noSuspense: true }))); const inside = host.querySelector<HTMLElement>('.__remotion-player');   // the box around it stays see-through until Remotion has measured it
    return inside !== null && findText(inside, film.width, key, near) !== null; };
  try {
    if (!shows(now)) return now;
    let on = now, off = -1;
    for (let f = now - 8; f >= 0 && now - f < film.fps * 60; f -= 8) { if (!shows(f)) { off = f; break; } on = f; }
    if (off < 0 && !shows(Math.max(0, on - 8))) off = Math.max(0, on - 8);
    if (off < 0) return 0;
    while (on - off > 1) { const mid = (on + off) >> 1; if (shows(mid)) on = mid; else off = mid; }
    return on;
  } finally { root.unmount(); host.remove(); }
};
