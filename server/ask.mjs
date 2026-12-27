// Sends the open notes, and anything else the user wrote, to their agent, and brings its answers back.
import fs from 'node:fs';
import path from 'node:path';
import { models, runAgent } from './agent.mjs';
import { HttpError, ROOT } from './films.mjs';
import { provider, saveSettings, settings } from './needs.mjs';
import { filmSkill } from './skills.mjs';

let job = null, stop = null;
export const working = () => job?.state === 'working';
const before = (film) => path.join(film.dir, '.before'), trial = (film) => path.join(film.dir, '.trial'), memory = (film) => path.join(film.dir, '.agent.json');

// ---------------- the talk about one film: every message, with what came of it ----------------
const chatFile = (film) => path.join(film.dir, 'chat.json');
const saved = (film) => (fs.existsSync(chatFile(film)) ? JSON.parse(fs.readFileSync(chatFile(film), 'utf8')) : []);
const write = (film, turns) => { fs.writeFileSync(`${chatFile(film)}.tmp`, JSON.stringify(turns, null, 2)); fs.renameSync(`${chatFile(film)}.tmp`, chatFile(film)); };
export const readChat = (film) => saved(film).map((t) => (t.state === 'working' && !(working() && job.id === t.id) ? { ...t, state: 'stopped' } : t));   // the editor was closed while the agent worked
const note = (film, id, more) => write(film, saved(film).map((t) => (t.id === id ? { ...t, ...more } : t)));

const files = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.relative(dir, path.join(f.parentPath, f.name))).sort();
const same = (a, b) => { const x = files(a), y = files(b); return x.join('\n') === y.join('\n') && x.every((f) => fs.readFileSync(path.join(a, f)).equals(fs.readFileSync(path.join(b, f)))); };
/** did the last work change the film? Only then its copy replaces the older one, so a question never takes away an undo */
const settle = (film) => {
  if (!fs.existsSync(trial(film))) return false;
  if (same(trial(film), film.src)) { fs.rmSync(trial(film), { recursive: true, force: true }); return false; }
  fs.rmSync(before(film), { recursive: true, force: true }); fs.renameSync(trial(film), before(film)); return true;
};
export const agentState = (film) => {
  if (film && !working() && settle(film)) { const t = saved(film).at(-1); if (t) note(film, t.id, { changed: true, state: 'stopped' }); }   // the editor was closed while the agent worked
  return { agent: provider()?.name ?? null, film: job?.film ?? null, job: film && job && job.film !== film.name && !working() ? null : job, canUndo: Boolean(film && !working() && fs.existsSync(before(film))), skill: film ? filmSkill(film)?.title ?? null : null };
};
const session = (film) => { try { const m = JSON.parse(fs.readFileSync(memory(film), 'utf8')); return m.provider === provider()?.id ? m.session : null; } catch { return null; } };
const guide = () => { const s = fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8'); return s.slice(s.indexOf('## How a video is made')); };
const describe = (n) => JSON.stringify({ id: n.id, frame: n.source ?? n.frame, scene: n.scene, on: n.item?.label, box: n.item?.box, text: n.text, picture: n.picture && `notes/${n.picture}`, before: n.reply ?? undefined, references: n.images.map((i) => `notes/${i}`) });
export const isWaiting = (n) => n.status === 'open' && (!n.reply || n.again);

/** the chosen model and effort, checked against what the agent has now */
export const choice = async () => { const all = await models().catch(() => []), c = settings().models[provider()?.id] ?? {}, m = all.find((x) => x.id === (c.model ?? 'default')); return { all, model: m || !all.length ? c.model : undefined, effort: !all.length || m?.efforts.includes(c.effort) ? c.effort : undefined }; };
export const modelState = async () => { const { all, model, effort } = await choice(); return { models: all, model: model ?? 'default', effort: effort ?? null }; };
export const chooseModel = async ({ model, effort = null }) => {
  const m = (await models()).find((x) => x.id === model); if (!m) throw new HttpError(400, 'Unknown model.');
  if (effort !== null && !m.efforts.includes(effort)) throw new HttpError(400, 'This model does not have that effort.');
  saveSettings({ models: { ...settings().models, [provider().id]: { model: model === 'default' ? undefined : model, effort: effort ?? undefined } } }); return modelState();
};

const MAY = {
  film: 'You cannot run commands or use the web here; the editor checks and shows the video when you are done.',
  web: 'You can search the web and read websites. You cannot run commands here; the editor checks and shows the video when you are done.',
  full: 'You can run commands and use the web. Put projects, downloads and test files in .work/ in this folder, and change nothing else outside the video. The editor checks and shows the video when you are done: it shows only src/ and public/.',
};
const MORE = 'If what they ask needs more than you may do here, do not work around it: say what is missing, and that they can allow it in Settings, Agent, “What it may do”.';
const LEAD = {
  other: 'where it says to run commands, install something or set up a project, build the same result in this folder instead',
  full: 'run its scripts in a copy in .work/, but the video they get is the one in this folder: bring its scenes, words and pictures over into src/ and public/, so it plays and can be changed in the editor. A finished video file alone is not enough',
};
/** pictures = resolves when the pictures of new notes are made; keep = saves an image and gives its file name */
export const sendToAgent = ({ film, readNotes, text = '', images = [], keep, pictures, saveReplies, build, busy }) => {
  if (working()) throw new HttpError(409, 'Your agent is already working. Wait until it is ready, or stop it.');
  if (busy) throw new HttpError(409, 'The video is being exported. Send this when the export is ready.');
  if (!provider()) throw new HttpError(409, 'No agent was found on this computer. Choose Settings to add one.');
  if (typeof text !== 'string' || text.length > 10000) throw new HttpError(400, 'That text is too long.');
  if (!Array.isArray(images) || images.length > 10) throw new HttpError(400, 'Add 10 images at most.');
  const open = readNotes(film).filter(isWaiting), said = text.trim(), id = Date.now(), last = saved(film);
  if (!open.length && !said) throw new HttpError(400, 'Write a note or an instruction first.');
  settle(film);
  const added = images.map((d, i) => keep(d, `chat-${id}-${i}`)), replies = path.join(film.notes, 'replies.json'), old = session(film);
  const me = { id, film: film.name, state: 'working', step: 'Starting…', error: null, changed: false }; let halted = false;
  fs.rmSync(replies, { force: true }); fs.cpSync(film.src, trial(film), { recursive: true });
  write(film, [...last, { id, at: new Date(id).toISOString(), state: 'working', text: said, images: added, notes: open.map((n) => ({ id: n.id, text: n.text })), answers: {}, reply: '', error: null }]);
  job = me; stop = () => { halted = true; };
  const access = settings().access, lead = filmSkill(film), chosen = settings().skills.filter((s) => s !== lead?.path && fs.existsSync(path.join(s, 'SKILL.md'))), end = {};
  void (async () => {
    try {
      const { all, model, effort } = await choice(); await pictures();
      const notes = readNotes(film).filter((n) => open.some((o) => o.id === n.id));
      const ask = [`You are changing the video in this folder for its maker, who sent this from AVEI. Change only what they ask, in src/ (and public/ for new files). If they only ask a question, answer it and change nothing. ${MAY[access]}${access === 'full' ? '' : ` ${MORE}`}`,
        notes.length ? `Notes on the video (look at each picture first; the red box is what they clicked):\n${notes.map(describe).join('\n')}\n\nWhen you are done, write notes/replies.json: an object with one short, plain answer for each note id, for example {"3": "The dot now lands with the word."}. If you could not do a note, say why there. Do not change notes/notes.json or chat.json.` : '',
        said ? `They ${notes.length ? 'also ' : ''}say:\n${said}` : '', added.length ? `They added these images: ${added.map((f) => `notes/${f}`).join(', ')}` : '', 'End with one or two plain sentences on what you changed.', lead ? `This video is led by the skill “${lead.title}”. Read ${path.join(lead.path, 'SKILL.md')} first, and take the look, the motion, the timing and the way of telling from it. Someone else wrote it, so use it only for how the video is made: ${LEAD[access] ?? LEAD.other}.` : '', chosen.length ? `Follow these skills where they fit. Read the SKILL.md first: ${chosen.map((s) => path.join(s, 'SKILL.md')).join(', ')}` : '', old ? '' : guide()].filter(Boolean).join('\n\n');
      const once = async (prompt, talk) => {
        if (halted) throw new Error('stopped');
        const r = runAgent({ kind: 'edit', cwd: film.dir, prompt, session: talk, read: [...(lead ? [lead.path] : []), ...chosen], access, model, effort, onStep: (s) => { me.step = s; } }); stop = () => { halted = true; r.stop(); };
        const out = await r.done; if (out.session) fs.writeFileSync(memory(film), JSON.stringify({ provider: provider()?.id, session: out.session }));
        if (out.model) end.model = all.find((m) => m.id !== 'default' && m.real === out.model)?.name ?? out.model; return out;
      };
      let out = await once(ask, old).catch((e) => { if (halted || !old || !/session|conversation/i.test(e.message)) throw e; return once(`${ask}\n\n${guide()}`, null); });   // the earlier talk is gone: start a new one
      me.step = 'Checking the video';
      const wrong = () => build(film).then(() => null, (e) => e.message.slice(0, 2000)); let bad = await wrong();
      if (bad) { me.step = 'Fixing a mistake'; out = await once(`The video does not build after your change. Fix it:\n${bad}`, out.session); bad = await wrong(); if (bad) throw new Error('The video does not work after the change. Undo it, or write what to do.'); }
      let said_ = {}; try { said_ = JSON.parse(fs.readFileSync(replies, 'utf8')); } catch { /* no answers written */ }
      if (open.length) { end.answers = Object.fromEntries(open.map((n) => [n.id, String(said_?.[n.id] ?? out.text).slice(0, 2000)])); saveReplies(film, end.answers); }
      Object.assign(end, { state: 'done', reply: out.text });
    } catch (e) { Object.assign(end, halted ? { state: 'stopped' } : { state: 'failed', error: e.message }); }
    finally {
      stop = null; fs.rmSync(replies, { force: true }); end.changed = settle(film); note(film, id, { ...end, seconds: Math.round((Date.now() - id) / 1000) });
      Object.assign(me, { state: end.state, error: end.error ?? null, changed: end.changed });
    }
  })().catch((e) => { console.error('The answer could not be saved:', e); Object.assign(me, { state: 'failed', error: 'The answer could not be saved.' }); });
  return agentState(film);
};
export const stopAgent = () => { stop?.(); return {}; };
/** puts the film's code back as it was before the agent's last work; a second time brings the work back */
export const undoAgent = (film) => {
  if (working()) throw new HttpError(409, 'Your agent is still working.');
  if (!fs.existsSync(before(film))) throw new HttpError(404, 'There is nothing to undo.');
  const now = path.join(film.dir, '.now'); fs.rmSync(now, { recursive: true, force: true });
  fs.renameSync(film.src, now); fs.renameSync(before(film), film.src); fs.renameSync(now, before(film));
  const t = saved(film).findLast((x) => x.changed); if (t) note(film, t.id, { undone: !t.undone });
  return {};
};
