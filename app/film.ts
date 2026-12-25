// The open film. It is loaded apart from the editor, so new wording can start it again without losing your place.
import * as React from 'react';
import * as jsxDev from 'react/jsx-dev-runtime';
import * as remotion from 'remotion';
import type { Backdrop, Edits, TextEdit } from '../edit';
import type { Film } from '../edit/Cut';
import { plainUrl } from './notes';
export type { Backdrop, Edits, TextEdit };

type Loaded = { film: Film; scripted: Set<string>; FONTS: Record<string, number[]> };
const g = globalThis as unknown as { __shared: object; __filmEdits: Edits };
g.__shared = { react: React, 'react/jsx-dev-runtime': jsxDev, remotion: { ...remotion, staticFile: (f: string) => plainUrl(remotion.staticFile(f)) } };

let code = '';
export let film: Film, scripted: Set<string>, FONTS: Record<string, number[]>;
export const showEdits = (edits: Edits) => { g.__filmEdits = edits; };

/** starts the film with these edits; if they do not fit, the running film stays and the reason is thrown */
export const startFilm = (edits: Edits) => {
  const before = g.__filmEdits;
  g.__filmEdits = edits;
  try {
    const next = new Function(`${code}\nreturn __film;`)() as Loaded, problem = film ? next.film.check() : null;   // the first time, fonts are not there yet to measure with
    if (problem) throw new Error(problem);
    ({ film, scripted, FONTS } = next);
  } catch (e) { g.__filmEdits = before; throw e; }
};
export const loadFilm = async () => {
  const [js, saved] = await Promise.all(['/film.js', '/api/edits'].map((u) => fetch(u)));
  if (!js.ok) throw new Error((await js.json()).error);
  const edits = await saved.json();
  if (!saved.ok) throw new Error(edits.error);
  code = await js.text();
  startFilm(edits);
  return edits as Edits;
};

/** a change to one text; undefined removes that setting */
export const withEdit = (edits: Edits, key: string, change: Partial<TextEdit> | null): Edits => {
  const { [key]: old, ...rest } = edits.texts;
  const next = Object.fromEntries(Object.entries({ ...(change && old), ...change }).filter(([, v]) => v !== undefined));
  return { ...edits, texts: Object.keys(next).length ? { ...rest, [key]: next } : rest };
};
/** the whole background of the film or of one scene; null takes it away */
export const withBackground = (edits: Edits, key: string, next: Backdrop | null): Edits => {
  const { [key]: _, ...rest } = edits.backgrounds ?? {};
  return { ...edits, backgrounds: next ? { ...rest, [key]: Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined)) } : rest };
};
/** does going from a to b change wording that the film measures or types? */
export const needsStart = (a: Edits, b: Edits) => [...scripted].some((k) => a.texts[k]?.text !== b.texts[k]?.text);
