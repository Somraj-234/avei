// Our own drawing for exports: Chrome draws the film into a canvas (draw.tsx), ffmpeg makes the video, one file for each second. A second that looks the same as last time is not drawn again.
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { build } from 'esbuild';
import { ROOT } from './films.mjs';

const SOUND = /\.(mp3|wav|m4a|ogg)$/i, hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 24), stamp = (file) => { const s = fs.statSync(file); return s.isFile() ? `${s.size} ${s.mtimeMs}` : ''; };
/** the pictures of the film: the page only has their names */
const pictures = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).filter((f) => !SOUND.test(f)).sort().map((f) => `${f} ${stamp(path.join(dir, f))}`).join('\n') : '');
const pageCode = (film) => build({ absWorkingDir: ROOT, bundle: true, write: false, define: { 'process.env.NODE_ENV': '"production"' }, format: 'esm', logLevel: 'silent', entryPoints: ['server/draw.tsx'], loader: { '.json': 'json' }, tsconfigRaw: { compilerOptions: { jsx: 'react-jsx', jsxImportSource: 'film-edit' } },
  nodePaths: [path.join(ROOT, 'node_modules')], alias: { 'film-edit': path.join(ROOT, 'edit'), 'film-edits': film.edits, 'current-film': path.join(film.src, 'film.ts') } }).then((r) => r.outputFiles[0].contents);
const PAGE = '<!doctype html><meta charset="utf-8"><style>* { box-sizing: border-box } body { margin: 0; background: #fff }</style><script>window.remotion_puppeteerTimeout = 30000; window.remotion_staticBase = ""</script><body><script type="module" src="/draw.js"></script>';
// Chrome's colours into those of a video file. "scale" rounds light greys wrong (#f4f4f2 became #f5f5f5), but not every ffmpeg has "zscale"
const COLOURS = `${/^Filter zscale/.test(spawnSync('ffmpeg', ['-v', 'quiet', '-h', 'filter=zscale'], { encoding: 'utf8' }).stdout) ? 'zscale=range=limited' : 'scale=in_range=full:out_range=tv'},format=yuv420p,setparams=color_trc=bt709`;
const TABS = Math.max(1, Math.min(4, Math.floor(os.cpus().length / 4)));   // measured with 16 threads: 1 tab 24 frames a second, 2 29, 4 33, 6 33
const FLAGS = ['--enable-blink-features=CanvasDrawElement', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'];

/** draws the film. Gives the video (raw) and the sound (wav); both are in dir. onStop gets a function that ends it at once */
export const drawFilm = async ({ film, dir, draft, onProgress, onStop }) => {
  if (process.env.DRAW_WITH === 'remotion') throw new Error('Asked for Remotion');   // for tests and comparing
  const [{ chromium }, code] = await Promise.all([import('playwright-core'), pageCode(film)]);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.startsWith('new-')) fs.rmSync(path.join(dir, f), { force: true });
  const key = `/${randomUUID()}`, workers = new Set(); let size = null, todo = [], next = 0, done = 0, files = [];
  const colours = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  /** one second from the page, made into its part of the film. Every second starts with a full picture, so they fit together in any order */
  const encode = (from, to) => new Promise((r, no) => {
    const p = spawn('ffmpeg', ['-y', '-v', 'error', '-framerate', String(size.fps), '-f', 'h264', '-i', '-', '-vf', COLOURS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', draft ? '23' : '16', '-bf', '0', '-g', String(Math.round(size.fps)), '-sc_threshold', '0', ...colours, '-f', 'h264', to], { stdio: ['pipe', 'ignore', 'inherit'] });
    workers.add(p); p.once('error', no).once('exit', (c) => { workers.delete(p); if (c === 0) r(); else no(new Error(`ffmpeg stopped (${c})`)); }); p.stdin.on('error', () => undefined); from.pipe(p.stdin);
  });
  const answer = async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = path.resolve(film.public, `.${url}`), [, what, second] = url.startsWith(`${key}/`) ? url.slice(key.length).split('/') : [], say = (v) => res.end(JSON.stringify(v));
    if (what === 'next') return say(todo[next++] ?? null);
    if (what === 'piece') { const to = files[Number(second)]; await encode(req, `${to}.new`); fs.renameSync(`${to}.new`, to); onProgress(0.1 + 0.9 * (++done / todo.length)); return say(true); }
    if (url === key) { res.setHeader('content-type', 'text/html'); return res.end(PAGE); }
    if (url === '/draw.js') { res.setHeader('content-type', 'text/javascript'); return res.end(code); }
    if (!file.startsWith(path.resolve(film.public) + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; return res.end(); }
    res.setHeader('content-length', fs.statSync(file).size); if (file.endsWith('.svg')) res.setHeader('content-type', 'image/svg+xml'); pipeline(fs.createReadStream(file), res, () => undefined);
  };
  const server = http.createServer((req, res) => answer(req, res).catch((e) => { res.statusCode = 500; res.end(e.message); }));
  let browser = null, stop = false;
  onStop(() => { stop = true; for (const p of workers) p.kill(); void browser?.close(); });
  try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    for (const channel of ['chrome', 'msedge']) { try { browser = await chromium.launch({ channel, args: FLAGS }); break; } catch (e) { if (channel === 'msedge') throw e; } }
    if (stop) throw new Error('stopped');
    const url = `http://127.0.0.1:${server.address().port}${key}`, open = async () => { const p = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); let bad = null; p.on('pageerror', (e) => { bad ??= e.message; }); await p.goto(url); await p.waitForFunction('window.drawReady', null, { timeout: 15000 }).catch((e) => { throw new Error(bad ?? e.message); }); return p; };
    const pages = await Promise.all(Array.from({ length: TABS }, open)), scale = draft ? 0.5 : 1, film_ = await pages[0].evaluate(() => window.filmSize), each = Math.round(film_.fps); size = { fps: film_.fps, width: Math.round(film_.width * scale), height: Math.round(film_.height * scale) };
    const part = Math.ceil(film_.length / TABS), seen = await Promise.all(pages.map((p, i) => p.evaluate((o) => window.look(o), [i * part, Math.min(film_.length, (i + 1) * part)]).then(JSON.parse))), codes = seen.flatMap((s) => s.codes), heard = seen.flatMap((s) => s.heard); onProgress(0.1);
    // the name of a second is what it looks like, so a second that did not change is found by its name
    const look = hash([fs.readFileSync(path.join(ROOT, 'server/draw.tsx'), 'utf8'), fs.readFileSync(import.meta.filename, 'utf8'), browser.version(), JSON.stringify(size), draft, pictures(film.public)].join('\n'));
    files = Array.from({ length: Math.ceil(film_.length / each) }, (_, i) => { const all = codes.slice(i * each, (i + 1) * each); return path.join(dir, all.includes(null) ? `new-${i}.h264` : `${hash([look, ...all].join())}.h264`); });
    todo = files.flatMap((f, i) => (fs.existsSync(f) || files.indexOf(f) !== i ? [] : [i]));
    const sound = makeSound({ heard, film, film_, dir, origin: `http://127.0.0.1:${server.address().port}` }); sound.catch(() => undefined);
    if (todo.length) await Promise.all(pages.map((p) => p.evaluate((o) => window.draw(o), { scale, codes })));
    if (files.some((f) => !fs.existsSync(f))) throw new Error('Some seconds are missing');
    const video = path.join(dir, 'new-all.h264'); fs.writeFileSync(video, ''); for (const f of files) fs.appendFileSync(video, fs.readFileSync(f));
    const wav = await sound, used = new Set([...files, wav, video]); for (const f of fs.readdirSync(dir)) if (!used.has(path.join(dir, f))) fs.rmSync(path.join(dir, f), { force: true });   // only the last export's seconds are kept
    return { video, sound: wav, fps: film_.fps, seconds: film_.length / film_.fps, drawn: todo.length, count: files.length };
  } finally { for (const p of workers) p.kill(); await browser?.close().catch(() => undefined); server.closeAllConnections(); server.close(); }
};
/** the sound, mixed by Remotion as always; kept until a sound or its volume changes */
const makeSound = async ({ heard, film, film_, dir, origin }) => {  const text = JSON.stringify(heard).replaceAll(origin, ''), sources = [...new Set(heard.flat().map((a) => a.src.replace(origin, '')))];
  const file = path.join(dir, `${hash(`${film_.fps} ${film_.length} ${text} ${sources.map((s) => { const f = path.join(film.public, decodeURIComponent(s)); return fs.existsSync(f) ? stamp(f) : s; })}`)}.wav`);
  if (fs.existsSync(file)) return file;
  const { RenderInternals, stitchFramesToVideo } = await import('@remotion/renderer'), part = path.join(dir, 'new-sound.wav');
  const assets = Array.from({ length: film_.length }, (_, frame) => ({ frame, audioAndVideoAssets: heard[frame] ?? [], artifactAssets: [], inlineAudioAssets: [] }));
  await stitchFramesToVideo({ assetsInfo: { assets, imageSequenceName: '', firstFrameIndex: 0, downloadMap: RenderInternals.makeDownloadMap(), trimLeftOffset: 0, trimRightOffset: 0, chunkLengthInSeconds: film_.length / film_.fps, forSeamlessAacConcatenation: false }, fps: film_.fps, width: film_.width, height: film_.height, codec: 'wav', outputLocation: part, force: true, enforceAudioTrack: true });
  fs.renameSync(part, file); return file;
};
