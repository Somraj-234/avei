// The skills on this computer, and the ones the user added as templates: from their agent's skills folder, or from GitHub.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { gunzip } from 'node:zlib';
import { HOME, saveSettings, settings } from './needs.mjs';

const no = (status, message) => { throw Object.assign(new Error(message), { status }); };
const PLACES = ['.claude/skills', '.agents/skills', '.codex/skills'].map((d) => path.join(os.homedir(), d)), COPIES = path.join(HOME, 'skills'), GITHUB = process.env.GITHUB_TAR ?? 'https://codeload.github.com';
const isSkill = (dir) => fs.existsSync(path.join(dir, 'SKILL.md'));
/** the skills on this computer the user can let their agent follow */
export const skillList = () => { const seen = new Set(); return PLACES.flatMap((dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).map((n) => path.join(dir, n)) : [])).filter((p) => isSkill(p) && !seen.has(path.basename(p)) && seen.add(path.basename(p))).map((p) => ({ path: p, name: path.basename(p) })).sort((a, b) => a.name.localeCompare(b.name)); };

/** name and description from the top of a SKILL.md */
const about = (md, folder) => {
  const top = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md)?.[1] ?? '', value = (key) => (new RegExp(`^${key}:[ \\t]*(.*(?:\\r?\\n[ \\t]+.*)*)`, 'm').exec(top)?.[1] ?? '').replace(/^[>|][+-]?(?=\s)/, '').replace(/\s+/g, ' ').trim().replace(/^(["'])(.*)\1$/, '$2');
  return { title: value('name').slice(0, 80) || folder, text: value('description').slice(0, 400) };
};
/** what new films can start from besides the presets. source = where on GitHub it came from; without it, it is a skill the agent already had */
export const templates = () => settings().templates.filter((t) => isSkill(t.path)).map((t) => ({ ...t, ...about(fs.readFileSync(path.join(t.path, 'SKILL.md'), 'utf8'), t.id) }));
const FILM = '.skill';   // in the film's folder: only the id, so nothing in there can point the agent at another folder
export const keepSkill = (dir, id) => fs.writeFileSync(path.join(dir, FILM), id);
export const filmSkill = (film) => { try { const id = fs.readFileSync(path.join(film.dir, FILM), 'utf8'); return templates().find((t) => t.id === id) ?? null; } catch { return null; } };

// ---------------- from GitHub ----------------
const link = (text) => {
  const m = /^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?([\w-]+)\/([\w.-]+?)(?:\.git)?(?:\/(?:tree|blob)\/([^/]+)(?:\/(.+?))?)?\/?$/i.exec(text.replace(/[?#].*$/, ''));   // shortcut: a branch with "/" in its name is not understood; ask GitHub for the branches when someone needs it
  return m && { repo: `${m[1]}/${m[2]}`, branch: m[3] ?? 'HEAD', folder: (m[4] ?? '').replace(/(^|\/)SKILL\.md$/i, '') };
};
const download = async ({ repo, branch }) => {
  const res = await fetch(`${GITHUB}/${repo}/tar.gz/${encodeURIComponent(branch)}`, { signal: AbortSignal.timeout(120000) }).catch(() => no(502, 'GitHub could not be reached. Check your connection and try again.'));
  if (!res.ok) no(res.status === 404 ? 404 : 502, res.status === 404 ? `“${repo}” was not found on GitHub. Is it public, and is the link right?` : `GitHub answered with an error (${res.status}). Try again later.`);
  const parts = []; let size = 0;
  try { for await (const p of res.body) { size += p.length; if (size > 100e6) break; parts.push(p); } } catch { no(502, 'The download stopped halfway. Try again.'); }
  if (size > 100e6) no(413, 'This repository is too big. Link to one with only the skill.');
  return promisify(gunzip)(Buffer.concat(parts), { maxOutputLength: 300e6 }).catch(() => no(502, 'This repository could not be unpacked.'));
};
const safe = (name) => name.split('/').every((p) => p && !/^\.+$|[. ]$|[<>:"|?*\\\x00-\x1f]/.test(p));
/** the normal files in a tar. Links are left out: they could lead out of the skill's folder */
export const untar = (tar) => {
  const out = new Map(); let long = null;
  for (let at = 0; at + 512 <= tar.length && tar[at];) {
    const text = (from, n) => tar.toString('utf8', at + from, at + from + n).replace(/\0[\s\S]*$/, ''), size = parseInt(text(124, 12), 8), type = text(156, 1) || '0', body = tar.subarray(at + 512, at + 512 + size);
    if (!(size >= 0)) no(502, 'This repository could not be unpacked.');
    if (type === 'x') long = /(?:^|\n)\d+ path=([^\n]+)\n/.exec(body.toString('utf8'))?.[1] ?? null;
    else { const name = (long ?? [text(345, 155), text(0, 100)].filter(Boolean).join('/')).split('/').slice(1).join('/'); if (type === '0' && safe(name)) out.set(name, body); if (type !== 'g') long = null; }
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
};
const fromGitHub = async (at, pick) => {
  const files = untar(await download(at)), folder = pick ?? at.folder, all = [...files.keys()].filter((f) => /(^|\/)SKILL\.md$/.test(f)).map((f) => f.slice(0, -9)), inside = all.filter((d) => !folder || d === folder || d.startsWith(`${folder}/`));
  if (!inside.length) no(404, all.length ? 'There is no skill in that folder.' : 'This repository has no skill in it: no SKILL.md was found.');
  const one = inside.includes(folder) ? folder : inside.length === 1 ? inside[0] : null, name = (d) => (d ? path.posix.basename(d) : at.repo.split('/')[1]);
  if (one === null) return { choose: inside.filter((d, i) => inside.findIndex((o) => name(o) === name(d)) === i).map((d) => ({ path: d, ...about(files.get(`${d}/SKILL.md`).toString('utf8'), name(d)) })).sort((a, b) => a.title.localeCompare(b.title)) };
  const source = one ? `${at.repo}/${one}` : at.repo, old = settings().templates.find((t) => t.source === source), id = old?.id ?? freeId(name(one)), to = path.join(COPIES, id);
  fs.rmSync(to, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });   // the same link again brings the newest version
  for (const [f, body] of files) if (!one || f.startsWith(`${one}/`)) { const file = path.join(to, one ? f.slice(one.length + 1) : f); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, body); }
  return add({ id, path: to, source });
};
const freeId = (name) => { const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'skill', taken = settings().templates.map((t) => t.id); let id = base; for (let i = 2; taken.includes(id); i++) id = `${base}-${i}`; return id; };
const add = (t) => { saveSettings({ templates: [...settings().templates.filter((o) => o.id !== t.id), t] }); return { added: t.id }; };

/** from = a GitHub link, "owner/repository", or the name of a skill on this computer. A repository with more skills gives { choose }; then folder says which one */
export const addTemplate = async ({ from, folder }) => {
  if (typeof from !== 'string' || !from.trim() || from.length > 500 || (folder !== undefined && typeof folder !== 'string')) no(400, 'Paste a GitHub link, or write the name of a skill.');
  const text = from.trim(), mine = skillList().find((s) => s.name.toLowerCase() === text.toLowerCase());
  if (mine) { const old = settings().templates.find((t) => t.path === mine.path); return old ? { added: old.id } : add({ id: freeId(mine.name), path: mine.path, source: null }); }
  const at = link(text); if (at) return fromGitHub(at, folder);
  return no(404, /[/.:]/.test(text) ? 'That is not a GitHub link. It looks like https://github.com/name/skill.' : `There is no skill called “${text}” on this computer. Paste its GitHub link instead.`);
};
/** a copy from GitHub is deleted; a skill the agent already had stays where it is */
export const removeTemplate = ({ id }) => {
  const t = settings().templates.find((o) => o.id === id); if (!t) no(404, 'That template was already removed.');
  saveSettings({ templates: settings().templates.filter((o) => o !== t && o.id !== id) });
  if (t.source) fs.rmSync(path.join(COPIES, t.id), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  return {};
};
