// Film editor: a local page to play a film and pin notes on it. Runs only on this computer.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { build } from 'esbuild';
import { addBoardImage, readBoard, writeBoard } from './server/board.mjs';
import { deleteFilm, F, filmList, HttpError, newFilm, openFilm, ROOT } from './server/films.mjs';
import { library, libraryFile, readingPage } from './server/library.mjs';
import { engines, keepSound, makeSound, TRIES } from './server/make-sound.mjs';
import { agentState, chooseModel, modelState, readChat, sendToAgent, stopAgent, undoAgent, working } from './server/ask.mjs';
import { ACCESS, allowed, FRAME, pidOnPort, provider, providers, running, saveSettings, settings, show } from './server/needs.mjs';
import { setup } from './server/setup.mjs';
import { addTemplate, removeTemplate, skillList } from './server/skills.mjs';
import { guideState, guiding, openDoor, startGuide, stopGuide } from './server/guide.mjs';
import { openApp, stopWithWindow } from './server/window.mjs';
import { exporting, exportState, saveFrame, showFile, startExport, stopExport, takePicture } from './server/render.mjs';

const PORT = Number(process.env.PORT ?? 4600);
const MAX_BODY = 40 * 1024 * 1024;
const IMAGE = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', m4a: 'audio/mp4', ogg: 'audio/ogg', svg: 'image/svg+xml', png: 'image/png',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webm: 'video/webm', md: 'text/plain; charset=utf-8', tsx: 'text/plain; charset=utf-8', webp: 'image/webp', mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };


// ---------------- notes ----------------
// Read before every change, because Claude edits this file too.
const readNotes = (film = F) => (fs.existsSync(film.notesFile) ? JSON.parse(fs.readFileSync(film.notesFile, 'utf8')) : []);
const writeNotes = (notes, film = F) => {
  fs.writeFileSync(`${film.notesFile}.tmp`, JSON.stringify(notes, null, 2));
  fs.renameSync(`${film.notesFile}.tmp`, film.notesFile);
};
const cleanText = (v) => {
  if (typeof v !== 'string' || !v.trim()) throw new HttpError(400, 'Write something in the note first.');
  return v.trim();
};
const saveImage = (dataUrl, name, dir = F.notes, types = IMAGE) => {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/.exec(dataUrl);
  if (!m || !types[m[1]]) throw new HttpError(400, `Use a PNG, JPG${types === IMAGE ? '' : ', SVG'} or WebP image.`);
  const file = `${name}.${types[m[1]]}`;
  fs.writeFileSync(path.join(dir, file), Buffer.from(m[2], 'base64'));
  return file;
};
const addNote = ({ frame, source = frame, scene = null, text, item = null, images = [] }) => {
  if (!Number.isInteger(frame) || frame < 0) throw new HttpError(400, 'The note has no valid time.');
  if (!Number.isInteger(source) || source < 0 || (scene !== null && (typeof scene !== 'string' || scene.length > 200))) throw new HttpError(400, 'The note has no valid scene.');
  const notes = readNotes(), id = Math.max(0, ...notes.map((n) => n.id)) + 1, stamp = Date.now();
  const note = { id, status: 'open', frame, source, scene, text: cleanText(text), item, images: images.map((d, i) => saveImage(d, `ref-${id}-${stamp}-${i}`)), picture: null, reply: null, createdAt: new Date(stamp).toISOString() };
  writeNotes([...notes, note]);
  queuePicture(note);
  return note;
};
const changeNote = (id, { text, status }) => {
  const notes = readNotes(), note = notes.find((n) => n.id === id);
  if (!note) throw new HttpError(404, 'That note no longer exists.');
  if (text !== undefined) { note.text = cleanText(text); note.again = true; }   // a changed or reopened note is sent again; the old answer stays until the new one
  if (status !== undefined) {
    if (!['open', 'done'].includes(status)) throw new HttpError(400, 'Unknown status.');
    if (status === 'open' && note.status === 'done') note.again = true;
    note.status = status;
  }
  writeNotes(notes);
  return note;
};

// ---------------- edits ----------------
const NUMBERS = { scale: [0.1, 10], weight: [100, 900], spacing: [-0.5, 2], line: [0.5, 5], x: [-4000, 4000], y: [-4000, 4000] };
const LOOK_NUMBERS = { size: [0.05, 10], opacity: [0, 1], blur: [0, 200], x: [-4000, 4000], y: [-4000, 4000], moveSpeed: [0, 10], moveAngle: [0, 360], patternOpacity: [0, 1], patternSize: [0.2, 10], patternSpeed: [0, 10], patternAngle: [0, 360] };
const LOOK_WORDS = { color: /^#[0-9a-f]{6}$/i, patternColor: /^#[0-9a-f]{6}$/i, image: /^[\w-]+\.(png|jpg|webp|svg)$/, fit: /^(cover|contain|tile)$/, move: /^(zoom|drift)$/, pattern: /^(soft|waves|dots|grid|lines)$/ };
const checkBackgrounds = (all) => {
  if (typeof all !== 'object' || Array.isArray(all) || !all) throw new HttpError(400, 'The backgrounds were not readable.');
  for (const [key, b] of Object.entries(all)) for (const [field, v] of Object.entries(b)) {
    const range = LOOK_NUMBERS[field], ok = range ? Number.isFinite(v) && v >= range[0] && v <= range[1] : typeof v === 'string' && LOOK_WORDS[field]?.test(v);
    if (!ok) throw new HttpError(400, `Background "${key.slice(0, 40)}": the ${field} value is not allowed.`);
  }
  return all;
};
const addBackground = ({ image }) => {
  fs.mkdirSync(F.backgrounds, { recursive: true });
  const n = 1 + Math.max(0, ...fs.readdirSync(F.backgrounds).map((f) => Number(/^picture-(\d+)\./.exec(f)?.[1] ?? 0)));   // never reuses a name
  return { file: saveImage(image, `picture-${n}`, F.backgrounds, { ...IMAGE, 'image/svg+xml': 'svg' }) };
};
// ---------------- sound ----------------
const SOUND = /^(music|sfx|audio)\/(?!.*\.\.)[\w./-]+\.(mp3|wav|m4a|ogg)$/i, YES = (v) => typeof v === 'boolean', within = (a, b) => (v) => Number.isFinite(v) && v >= a && v <= b, sound = (v) => typeof v === 'string' && SOUND.test(v);
const AUDIO = { music: { volume: within(0, 2), off: YES, file: sound, start: within(0, 3600), fadeIn: within(0, 60), fadeOut: within(0, 60), duck: within(0, 1) }, voice: { volume: within(0, 2), off: YES }, effects: { volume: within(0, 2), off: YES, typing: within(0, 2) } };
const EACH = { lines: { volume: within(0, 2), off: YES, file: sound, seconds: within(0, 600) }, cues: { volume: within(0, 2), off: YES, file: sound, speed: within(0.25, 4), shift: within(-10, 10) } };
const checkAudio = (all) => {
  const look = (rules, values) => { for (const [k, v] of Object.entries(values)) if (!Object.hasOwn(rules, k) || !rules[k](v)) throw new HttpError(400, `Sound: the ${k} value is not allowed.`); };
  if (typeof all !== 'object' || Array.isArray(all) || !all) throw new HttpError(400, 'The sound changes were not readable.');
  for (const [part, values] of Object.entries(all)) {
    if (Object.hasOwn(AUDIO, part)) look(AUDIO[part], values);
    else if (Object.hasOwn(EACH, part)) Object.values(values).forEach((v) => look(EACH[part], v));
    else throw new HttpError(400, `Sound: "${part.slice(0, 40)}" is not known.`);
  }
  return all;
};
const listSounds = () => [['music', path.join(F.public, 'music')], ['sfx', path.join(F.public, 'sfx')], ['audio', F.sounds]].flatMap(([name, dir]) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map((f) => `${name}/${f.replaceAll('\\', '/')}`) : []))
  .filter((f) => SOUND.test(f) && !f.startsWith('sfx/pan/')).sort();   // pan: left and right copies of the same sounds
const addSound = ({ name, data }) => {
  const type = /\.(mp3|wav|m4a|ogg)$/i.exec(String(name))?.[1].toLowerCase(), body = /^data:[^,]*;base64,(.+)$/.exec(String(data))?.[1];
  if (!type || !body) throw new HttpError(400, 'Use an MP3, WAV, M4A or OGG file.');
  fs.mkdirSync(F.sounds, { recursive: true });
  const base = name.slice(0, -type.length - 1).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'sound';
  let file = `${base}.${type}`; for (let i = 2; fs.existsSync(path.join(F.sounds, file)); i++) file = `${base}-${i}.${type}`;
  fs.writeFileSync(path.join(F.sounds, file), Buffer.from(body, 'base64'));
  return { file: `audio/${file}` };
};
const oneOf = (...all) => (v) => all.includes(v), EASES = oneOf('smooth', 'even', 'linear', 'bounce'), WAYS = oneOf('up', 'down', 'left', 'right');
const ANIM = { kind: oneOf('fade', 'slide', 'grow', 'blur', 'wipe', 'turn', 'float', 'pulse', 'sway'), start: within(0, 1e6), delay: within(-60, 60), speed: within(0.05, 20), amount: within(0, 10), way: WAYS, each: oneOf('letter', 'word'),
  ease: (v) => EASES(v) || (Array.isArray(v) && v.length === 4 && v.every((n, i) => within(i % 2 ? -3 : 0, i % 2 ? 4 : 1)(n))) };
const SCENE = { off: YES, enter: oneOf('fade', 'white', 'push', 'slide', 'wipe', 'zoom', 'blur'), way: WAYS, seconds: within(0.05, 10) };
const each = (rules, values, what) => { for (const [k, v] of Object.entries(values)) if (!Object.hasOwn(rules, k) || !rules[k](v)) throw new HttpError(400, `${what}: the ${k} value is not allowed.`); };
const checkAnims = (all) => { if (!Array.isArray(all) || all.length > 2) return false; all.forEach((a) => each({ ...ANIM }, a, 'Animation')); return all.every((a) => a.kind); };
const checkScenes = (all) => {
  const name = (v) => typeof v === 'string' && v.length <= 200;
  if (typeof all !== 'object' || !all || Object.keys(all).some((k) => k !== 'order' && k !== 'set') || (all.order !== undefined && !(Array.isArray(all.order) && all.order.every(name)))) throw new HttpError(400, 'The scenes were not readable.');
  Object.values(all.set ?? {}).forEach((s) => each(SCENE, s, 'Scene'));
  return all;
};
const checkEdits = ({ texts, backgrounds, audio, scenes }) => {
  if (!texts || typeof texts !== 'object' || Array.isArray(texts)) throw new HttpError(400, 'The edits were not readable.');
  for (const [key, e] of Object.entries(texts)) for (const [field, v] of Object.entries(e)) {
    const range = NUMBERS[field];
    const ok = field === 'anims' ? checkAnims(v) : range ? Number.isFinite(v) && v >= range[0] && v <= range[1] : field === 'text' ? typeof v === 'string' && v.trim() && v.length <= 2000
      : field === 'color' ? /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) : field === 'font' && /^[\w ]{1,60}$/.test(v);
    if (!ok) throw new HttpError(400, `"${key.slice(0, 40)}": the ${field} value is not allowed.`);
  }
  return { texts, ...(backgrounds !== undefined && { backgrounds: checkBackgrounds(backgrounds) }), ...(audio !== undefined && { audio: checkAudio(audio) }), ...(scenes !== undefined && { scenes: checkScenes(scenes) }) };
};
const writeEdits = (edits) => {
  fs.writeFileSync(`${F.edits}.tmp`, `${JSON.stringify(checkEdits(edits), null, 2)}\n`);
  fs.renameSync(`${F.edits}.tmp`, F.edits);
  return edits;
};

// ---------------- a picture of the frame, for Claude to look at ----------------
let pictures = Promise.resolve();
const queuePicture = (note) => {
  if (process.env.NO_PICTURES) return;
  const film = F;
  pictures = pictures.then(async () => {
    const result = await takePicture(film, note).then((picture) => ({ picture }), (e) => { console.error(`Picture for note ${note.id} failed:`, e); return { pictureError: String(e.message ?? e) }; });
    const notes = readNotes(film), now = notes.find((n) => n.id === note.id && n.createdAt === note.createdAt);
    if (now) { delete now.pictureError; writeNotes(notes.map((n) => (n === now ? Object.assign(n, result) : n)), film); }
  }).catch((e) => console.error('Could not save the picture result:', e));
};

// ---------------- http ----------------
const send = (res, status, body, type = 'json') => { res.writeHead(status, { 'content-type': TYPES[type], 'cache-control': 'no-store' }); res.end(body); };
const sendJson = (res, status, value) => send(res, status, JSON.stringify(value));
const readBody = async (req) => {
  const parts = []; let size = 0;
  for await (const p of req) { size += p.length; if (size > MAX_BODY) throw new HttpError(413, 'This is too big. Keep files under 25 MB.'); parts.push(p); }
  try { return JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { throw new HttpError(400, 'The request was not readable.'); }
};
const give = (file, part, res) => pipeline(fs.createReadStream(file, part), res, () => undefined);   // closes the file when the page stops halfway; an open file cannot be deleted on Windows
const sendFile = (req, res, dir, name) => {
  const file = path.resolve(dir, name);
  if (!file.startsWith(path.resolve(dir) + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) throw new HttpError(404, 'Not found');
  const size = fs.statSync(file).size, type = TYPES[path.extname(file).slice(1).toLowerCase()];
  const quiet = /^(audio|video)/.test(type) && !path.extname(req.url);   // sounds and videos the page plays: no media type, so download managers leave them alone (see plainUrl)
  const head = { 'content-type': quiet || !type ? 'application/octet-stream' : type, 'accept-ranges': 'bytes', 'cache-control': 'no-cache', ...(name.endsWith('.svg') && { 'content-security-policy': "script-src 'none'" }), ...(name.endsWith('.html') && dir !== path.join(ROOT, 'app') && { 'content-security-policy': 'sandbox allow-scripts' }) };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');   // audio seeks need ranges
  if (!m) { res.writeHead(200, { ...head, 'content-length': size }); return give(file, {}, res); }
  const from = Number(m[1]), to = Math.min(m[2] ? Number(m[2]) : size - 1, size - 1);
  if (from > to) { res.writeHead(416, { 'content-range': `bytes */${size}` }); return res.end(); }
  res.writeHead(206, { ...head, 'content-length': to - from + 1, 'content-range': `bytes ${from}-${to}/${size}` });
  give(file, { start: from, end: to }, res);
};
// Built again only when one of its files changed, so a refresh always shows the latest film code and is quick when nothing changed.
// resolve, not join: a film on another drive has a full path
const built = new Map(), changedAt = (f) => { try { return fs.statSync(path.resolve(ROOT, f)).mtimeMs; } catch { return 0; } };
const page = async (key, options) => {
  const old = built.get(key); if (old?.files.every(([f, at]) => changedAt(f) === at)) return old;
  const started = Date.now(), r = await build({ absWorkingDir: ROOT, bundle: true, write: false, metafile: true, define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'silent', ...options });
  const now = { code: r.outputFiles[0].contents, tag: `"${r.outputFiles[0].hash}"`, files: Object.keys(r.metafile.inputs).filter((f) => fs.existsSync(path.resolve(ROOT, f))).map((f) => { const at = changedAt(f); return [f, at > started ? -1 : at]; }) };   // -1: changed while it was built
  built.set(key, now); return now;
};
const sendPage = (req, res, { code, tag }) => { const same = req.headers['if-none-match'] === tag; res.writeHead(same ? 304 : 200, { 'content-type': TYPES.js, 'cache-control': 'no-cache', etag: tag }); res.end(same ? undefined : code); };
const editorJs = () => page('editor', { entryPoints: ['app/Editor.tsx'], format: 'esm', tsconfig: 'app/tsconfig.json' });
// The film is separate, so the editor can start it again after a wording change. It must use the editor's own React and Remotion.
const shared = { name: 'shared', setup(b) {
  b.onResolve({ filter: /^(react|react\/jsx-dev-runtime|remotion)$/ }, (a) => ({ path: a.path, namespace: 'shared' }));
  b.onLoad({ filter: /.*/, namespace: 'shared' }, (a) => ({ contents: `module.exports = globalThis.__shared[${JSON.stringify(a.path)}]` }));
} };
const filmJs = (film = F) => page(`film ${film.name}`, { stdin: { contents: "export { film } from 'current-film'; export { FONTS, scripted } from 'film-edit';", resolveDir: ROOT }, format: 'iife', globalName: '__film', tsconfig: 'tsconfig.film.json',
  alias: { 'film-edit': path.join(ROOT, 'edit'), 'film-edits': film.edits, 'current-film': path.join(film.src, 'film.ts') }, loader: { '.json': 'json' }, plugins: [shared], nodePaths: [path.join(ROOT, 'node_modules')] });

const saveReplies = (film, replies) => writeNotes(readNotes(film).map((n) => (typeof replies[n.id] === 'string' ? { ...n, again: undefined, reply: replies[n.id].slice(0, 2000) } : n)), film);
const settingsState = (more) => {
  if (more) {
    const all = skillList();
    if (more.provider !== undefined && !providers().some((p) => p.id === more.provider)) throw new HttpError(400, 'Unknown agent.');
    if (more.skills !== undefined && !(Array.isArray(more.skills) && more.skills.every((s) => all.some((k) => k.path === s)))) throw new HttpError(400, 'Unknown skill.');
    if (more.access !== undefined && !ACCESS.includes(more.access)) throw new HttpError(400, 'Unknown choice.');
    saveSettings({ ...(more.access && { access: more.access }), ...(more.provider && { provider: more.provider }), ...(more.skills && { skills: more.skills }) });
  }
  return { provider: provider()?.id ?? null, providers: providers().map(({ path: p, ...rest }) => ({ ...rest, installed: Boolean(p) })), skills: skillList(), chosen: settings().skills, access: settings().access };
};
const handle = async (req, res) => {
  if (!allowed(req, PORT)) throw new HttpError(403, 'Only the editor itself may do this.');
  const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/~(mp3|wav|m4a|ogg|mp4|webm|mov)$/i, '.$1'), id = Number(/^\/api\/notes\/(\d+)$/.exec(url)?.[1]);
  if (await setup(req, res, url)) return;
  if (url === '/api/settings') return sendJson(res, 200, settingsState(req.method === 'PUT' ? await readBody(req) : null));
  if (url === '/api/agent' && req.method === 'POST') return sendJson(res, 202, sendToAgent({ ...(await readBody(req)), film: F, readNotes, keep: saveImage, pictures: () => pictures, saveReplies, build: filmJs, busy: exporting() }));
  if (url === '/api/agent' && req.method === 'DELETE') return sendJson(res, 200, stopAgent());
  if (url === '/api/agent/undo' && req.method === 'POST') return sendJson(res, 200, undoAgent(F));
  if (url === '/api/agent/models') return sendJson(res, 200, await (req.method === 'PUT' ? chooseModel(await readBody(req)) : modelState()));
  if (url === '/api/chat') return sendJson(res, 200, readChat(F));
  if (url === '/api/agent') return sendJson(res, 200, agentState(F));
  if (url === '/api/notes' && req.method === 'GET') return sendJson(res, 200, readNotes());
  if (url === '/api/notes' && req.method === 'POST') return sendJson(res, 201, addNote(await readBody(req)));
  if (id && req.method === 'PATCH') return sendJson(res, 200, changeNote(id, await readBody(req)));
  if (id && req.method === 'DELETE') { writeNotes(readNotes().filter((n) => n.id !== id)); return sendJson(res, 200, {}); }
  if (url === '/api/edits' && req.method === 'GET') return sendJson(res, 200, checkEdits(JSON.parse(fs.readFileSync(F.edits, 'utf8'))));
  if (url === '/api/edits' && req.method === 'PUT') return sendJson(res, 200, writeEdits(await readBody(req)));
  if (url === '/api/sounds' && req.method === 'POST') return sendJson(res, 201, addSound(await readBody(req)));
  if (url === '/api/sounds' && req.method === 'GET') return sendJson(res, 200, listSounds());
  if (url === '/api/backgrounds' && req.method === 'POST') return sendJson(res, 201, addBackground(await readBody(req)));
  if (url === '/api/backgrounds' && req.method === 'GET') return sendJson(res, 200, fs.existsSync(F.backgrounds) ? fs.readdirSync(F.backgrounds).filter((f) => LOOK_WORDS.image.test(f)) : []);
  if (url === '/api/films' && req.method === 'DELETE') {
    const { name } = await readBody(req);
    if (exporting() && exportState().film === name) throw new HttpError(409, 'This film is being exported. Wait until it is ready, or stop the export.');
    if (working() && agentState().film === name) throw new HttpError(409, 'Your agent is working on this film. Wait until it is ready, or stop it.');
    return sendJson(res, 200, await deleteFilm(name));
  }
  if (url === '/api/films') return sendJson(res, req.method === 'POST' ? 201 : 200, req.method === 'POST' ? newFilm(await readBody(req)) : filmList());
  if (url === '/api/films/open' && req.method === 'POST') return sendJson(res, 200, openFilm((await readBody(req)).name));
  if (url === '/api/templates' && req.method === 'POST') return sendJson(res, 200, await addTemplate(await readBody(req)));
  if (url === '/api/templates' && req.method === 'DELETE') return sendJson(res, 200, removeTemplate(await readBody(req)));
  if (url === '/api/guide' && req.method === 'POST') return sendJson(res, 202, startGuide(await readBody(req)));
  if (url === '/api/guide' && req.method === 'DELETE') return sendJson(res, 200, stopGuide());
  if (url === '/api/guide') return sendJson(res, 200, guideState());
  if (url === '/api/guide/sign-in' && req.method === 'POST') return sendJson(res, 201, openDoor(await readBody(req)));
  if (url === '/api/export' && req.method === 'POST' && working() && agentState().film === F.name) throw new HttpError(409, 'Your agent is changing this film. Export it when that is ready.');
  if (url === '/api/export' && req.method === 'POST') return sendJson(res, 202, startExport(await readBody(req)));
  if (url === '/api/export' && req.method === 'DELETE') return sendJson(res, 200, stopExport());
  if (url === '/api/export') return sendJson(res, 200, exportState());
  if (url === '/api/show' && req.method === 'POST') return sendJson(res, 200, showFile(await readBody(req)));
  if (url === '/api/frame' && req.method === 'POST') return sendJson(res, 201, await saveFrame(await readBody(req)));
  if (url === '/api/board' && req.method === 'PUT') return sendJson(res, 200, writeBoard(await readBody(req)));
  if (url === '/api/board' && req.method === 'POST') return sendJson(res, 201, addBoardImage(await readBody(req)));
  if (url === '/api/board') return sendJson(res, 200, readBoard());
  if (url === '/api/make-sound' && req.method === 'POST') return sendJson(res, 201, await makeSound(await readBody(req)));
  if (url === '/api/make-sound') return sendJson(res, 200, engines());
  if (url === '/api/keep-sound' && req.method === 'POST') return sendJson(res, 201, keepSound(await readBody(req)));
  if (req.method !== 'GET') throw new HttpError(405, 'Not allowed');
  if (url.startsWith('/api/library/')) return sendJson(res, 200, library(url.slice(13)));
  if (url.startsWith('/library/')) {
    const file = libraryFile(url.slice(9)), type = path.extname(file).slice(1).toLowerCase();
    if (['md', 'json', 'tsx'].includes(type)) { res.writeHead(200, { 'content-type': TYPES.html, 'cache-control': 'no-store', 'content-security-policy': 'sandbox allow-popups' }); return res.end(readingPage(file, new URL(req.url, 'http://localhost').searchParams.has('dark'))); }
    return sendFile(req, res, path.dirname(file), path.basename(file));
  }
  if (url.startsWith('/fonts-ui/')) return sendFile(req, res, path.join(ROOT, 'app/fonts'), url.slice(10));
  if (url.startsWith('/docs/')) return sendFile(req, res, path.join(ROOT, 'app/docs'), url.slice(6));
  if (url.startsWith('/presets/')) return sendFile(req, res, path.join(ROOT, 'presets/pictures'), url.slice(9));
  if (url.startsWith('/tries/')) return sendFile(req, res, TRIES, url.slice(7));
  if (url.startsWith('/board/')) return sendFile(req, res, F.boardFiles, url.slice(7));
  if (url.startsWith('/out/')) return sendFile(req, res, F.out, url.slice(5));
  if (url === '/') { for (const [k, v] of Object.entries(FRAME)) res.setHeader(k, v); return sendFile(req, res, path.join(ROOT, 'app'), 'index.html'); }
  if (url === '/editor.css') return sendFile(req, res, path.join(ROOT, 'app'), 'editor.css');
  if (url === '/dialkit.css') return sendFile(req, res, path.join(ROOT, 'vendor/dialkit'), 'styles.css');
  if (url === '/editor.js') return sendPage(req, res, await editorJs());
  if (url === '/film.js') return sendPage(req, res, await filmJs());
  if (url.startsWith('/audio/')) return sendFile(req, res, F.sounds, url.slice(7));
  if (url.startsWith('/backgrounds/')) return sendFile(req, res, F.backgrounds, url.slice(13));
  if (url.startsWith('/notes/')) return sendFile(req, res, F.notes, url.slice(7));
  return sendFile(req, res, F.public, url.slice(1));
};

const server = http.createServer((req, res) => handle(req, res).catch((e) => {
  if (!e.status) console.error(e);
  if (res.headersSent) return res.destroy();
  sendJson(res, e.status ?? 500, { error: e.status ? e.message : `Something went wrong: ${e.message}` });
}));
const APP = process.argv.includes('--app'), AGAIN = Boolean(process.env.EDITOR_AGAIN), busy = () => exporting() || working() || guiding();
// A second start replaces the running editor, which may be older than the files on disk. With a window of its own, it only opens the window.
let replaced = false;
server.on('error', async (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  const ours = !replaced && await running(PORT);
  if (ours && (APP || process.platform !== 'win32')) { if (APP) openApp(PORT); else show(`http://localhost:${PORT}`); console.log('The editor was already running. It is open now.'); return setTimeout(() => process.exit(0), 500); }
  const pid = replaced || process.platform !== 'win32' ? 0 : pidOnPort(PORT);
  if (!pid) { console.error(`Another program is using port ${PORT}. Close it and try again.`); process.exit(1); }
  replaced = true; process.kill(pid);
  console.log('Closed the editor that was already running.');
  setTimeout(() => server.listen(PORT, '127.0.0.1'), 500);
});
server.on('listening', () => {
  console.log(`Film editor: http://localhost:${PORT}\nKeep this window open while you work.`);
  readNotes().filter((n) => !n.picture && n.status === 'open').forEach(queuePicture);   // pictures a closed editor did not finish
  if (APP) { if (AGAIN || openApp(PORT)) stopWithWindow(busy); } else if (process.argv.includes('--open') && !AGAIN) show(`http://localhost:${PORT}`);
  editorJs().catch(() => undefined); filmJs().catch(() => undefined);   // ready before the page asks
});
server.listen(PORT, '127.0.0.1');
// New editor code needs a new start; "Open editor.cmd" starts it again when it stops with 75.
for (const f of ['server.mjs', ...fs.readdirSync(path.join(ROOT, 'server')).map((n) => `server/${n}`)]) fs.watchFile(path.join(ROOT, f), { interval: 2000 }, () => {
  const again = () => { if (busy()) return setTimeout(again, 1000); console.log('The editor was updated. Starting it again.'); process.exit(75); };
  if (process.env.EDITOR_CMD) again(); else console.log('The editor was updated. Close this window and start it again.');
});
