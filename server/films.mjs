// The films in films/, and where each one keeps its files.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { keepSkill, templates } from './skills.mjs';

export const ROOT = path.dirname(import.meta.dirname);
const HERE = path.join(ROOT, 'films'), OLD = path.join(os.homedir(), 'Film editor');   // the folder's name before the editor was called AVEI: films that are there stay there
export const FILMS = process.env.FILMS_DIR ? path.resolve(process.env.FILMS_DIR) : [HERE, OLD].find((d) => fs.existsSync(d)) ?? path.join(os.homedir(), 'AVEI');   // an installed editor keeps films apart from its own files, so an update never touches them
fs.mkdirSync(FILMS, { recursive: true });
export const PRESETS = path.join(ROOT, 'presets');
export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

const NAME = /^[a-z0-9][a-z0-9-]{0,59}$/, OPEN = path.join(FILMS, '.open');
export const listFilms = () => fs.readdirSync(FILMS).filter((n) => NAME.test(n) && fs.existsSync(path.join(FILMS, n, 'src/film.ts'))).sort();
const at = (name) => {
  const dir = path.join(FILMS, name), in_ = (...p) => path.join(dir, ...p);
  const film = { name, dir, src: in_('src'), public: in_('public'), notes: in_('notes'), notesFile: in_('notes/notes.json'), edits: in_('edits.json'), backgrounds: in_('public/backgrounds'), sounds: in_('public/audio'), out: in_('out'), pieces: in_('.pieces'), board: in_('board.json'), boardFiles: in_('board') };
  fs.mkdirSync(film.notes, { recursive: true });
  if (!fs.existsSync(film.edits)) fs.writeFileSync(film.edits, '{\n  "texts": {}\n}\n');
  return film;
};
export let F = null;
export const openFilm = (name) => {
  if (!listFilms().includes(name)) throw new HttpError(404, 'That video no longer exists.');
  F = at(name); fs.writeFileSync(OPEN, name);
  return { name };
};
const presets = () => JSON.parse(fs.readFileSync(path.join(PRESETS, 'presets.json'), 'utf8'));
const start = () => { const all = listFilms(), last = fs.existsSync(OPEN) ? fs.readFileSync(OPEN, 'utf8').trim() : ''; openFilm(process.env.FILM ?? (all.includes(last) ? last : all[0])); };

/** moves a film to the Recycle Bin, with its notes, pictures and exports */
export const deleteFilm = async (name) => {
  const all = listFilms();
  if (!all.includes(name)) throw new HttpError(404, 'That video no longer exists.');
  if (all.length === 1) throw new HttpError(409, 'This is the only video. Make another one first.');
  const dir = path.join(FILMS, name), was = F.name;
  if (was === name) openFilm(all[all.indexOf(name) + 1] ?? all[all.indexOf(name) - 1]);
  try {
    if (process.env.NO_WINDOWS) { fs.mkdirSync(path.join(FILMS, '.deleted'), { recursive: true }); fs.renameSync(dir, path.join(FILMS, '.deleted', `${name}-${Date.now()}`)); }
    else if (process.platform === 'darwin') fs.renameSync(dir, path.join(os.homedir(), '.Trash', `${name}-${Date.now()}`));
    else if (process.platform === 'linux') await promisify(execFile)('gio', ['trash', dir]);
    else await promisify(execFile)('powershell', ['-NoProfile', '-Command', "$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($env:FILM_DIR, 'OnlyErrorDialogs', 'SendToRecycleBin')"], { env: { ...process.env, FILM_DIR: dir }, windowsHide: true });
  } catch (e) { console.error(e); if (was === name && listFilms().includes(name)) openFilm(name); throw new HttpError(500, 'The video could not be moved to the Recycle Bin. Close programs that use its files and try again.'); }
  return filmList();
};

export const filmList = () => ({ films: listFilms(), open: F.name, presets: presets().map(({ id, title, text, seconds, link }) => ({ id, title, text, seconds, link, look: fs.existsSync(path.join(PRESETS, 'pictures', `${id}.mp4`)) })), templates: templates().map(({ id, title, text, source }) => ({ id: `skill:${id}`, title, text, source })) });
/** a new film from a preset, or an empty one led by a skill the user added ("skill:<id>"): its own copy, so changing it never touches the preset or another film. fill = adds the film's own files; such a film is not opened */
export const newFilm = ({ title, preset }, fill = null) => {
  const skill = templates().find((t) => `skill:${t.id}` === preset), p = presets().find((x) => x.id === (skill ? 'empty' : preset));
  if (!p) throw new HttpError(400, 'Choose a preset.');
  if (p.link && !fill) throw new HttpError(400, 'A video guide starts from a link.');
  if (typeof title !== 'string' || !title.trim() || title.length > 80) throw new HttpError(400, 'Give the video a name.');
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'film';
  let name = base; for (let i = 2; fs.existsSync(path.join(FILMS, name)); i++) name = `${base}-${i}`;
  const to = path.join(FILMS, name);
  try {
    for (const from of p.copy) fs.cpSync(path.join(PRESETS, from), to, { recursive: true });
    fill?.(to); if (skill) keepSkill(to, skill.id);
    const file = path.join(to, 'src/film.ts'), code = fs.readFileSync(file, 'utf8'), named = code.replace(/title: '[^']*'/, () => `title: ${JSON.stringify(title.trim())}`);
    if (named === code) throw new Error(`Preset ${p.id} has no title in film.ts`);
    fs.writeFileSync(file, named);
  } catch (e) { fs.rmSync(to, { recursive: true, force: true }); throw e; }
  return fill ? { name } : openFilm(name);
};
if (listFilms().length) start(); else newFilm({ title: 'My first video', preset: 'product' });
