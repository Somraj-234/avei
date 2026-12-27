// Pictures and video files of the open film.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { drawFilm } from './draw.mjs';
import { F, HttpError, ROOT } from './films.mjs';
import { browser, show } from './needs.mjs';

// Remotion's own small Chrome is faster (10 s against 47 s for an 11 s film) but is a download of 130 MB, so it is used only where it already is
const CHROME = fs.existsSync(path.join(ROOT, 'node_modules/.remotion/chrome-headless-shell')) ? {} : { browserExecutable: browser(), chromeMode: 'chrome-for-testing' };

const run = promisify(execFile);
// no gl setting: measured 14 frames a second against 7.5 with "angle", and the picture is the same to the eye (SSIM 0.997). A film with WebGL needs { chromiumOptions: { gl: 'angle' } }
const newest = (dir) => (fs.existsSync(dir) ? Math.max(0, ...fs.readdirSync(dir, { recursive: true }).map((f) => fs.statSync(path.join(dir, f)).mtimeMs)) : 0);
let bundled = null, users = 0, line = Promise.resolve();
const drop = (b) => { if (b && path.dirname(b.dir) === path.resolve(os.tmpdir())) fs.rmSync(b.dir, { recursive: true, force: true }); };
process.on('exit', () => drop(bundled));
const makeBundle = async (film) => {
  const at = `${film.name}/${Math.max(newest(film.src), newest(film.public), newest(path.join(ROOT, 'edit')), fs.statSync(film.edits).mtimeMs)}`;
  if (bundled?.at === at) return bundled.dir;
  const { bundle } = await import('@remotion/bundler');
  const alias = { 'film-edit': path.join(ROOT, 'edit'), 'film-edits': film.edits };
  const dir = await bundle({ entryPoint: path.join(film.src, 'index.tsx'), publicDir: film.public, rspack: true, enableCaching: false, rspackOverride: (c) => ({ ...c, resolve: { ...c.resolve, modules: [...(c.resolve?.modules ?? ['node_modules']), path.join(ROOT, 'node_modules')], alias: { ...c.resolve?.alias, ...alias } } }) });
  const old = bundled; bundled = { at, dir: path.resolve(dir) };
  if (users === 1) drop(old);   // 1 = only this one is working
  return bundled.dir;
};
/** runs work with the film as it is now. Bundles are made one at a time */
const withFilm = async (film, work) => {
  users++;
  try {
    const next = line.then(() => makeBundle(film)); line = next.catch(() => undefined);
    const serveUrl = await next, { selectComposition } = await import('@remotion/renderer');
    return await work(serveUrl, await selectComposition({ serveUrl, id: 'Film', ...CHROME }));
  } finally { users--; }
};
const still = (film, at, output) => withFilm(film, async (serveUrl, composition) => {
  const frame = typeof at === 'number' ? at : Math.round(at.seconds * composition.fps);
  const { renderStill } = await import('@remotion/renderer');
  await renderStill({ ...CHROME, serveUrl, composition, frame: Math.min(frame, composition.durationInFrames - 1), output });
});

/** the frame of a note, with the item marked, for Claude to look at */
export const takePicture = async (film, note) => {
  const file = `frame-${note.id}-${Date.parse(note.createdAt)}.png`, output = path.join(film.notes, file);
  await still(film, note.frame, output);
  if (note.item) {
    const { x, y, w, h } = note.item.box, marked = `${output}.marked.png`;
    await run('ffmpeg', ['-y', '-v', 'error', '-i', output, '-vf', `drawbox=x=${x - 6}:y=${y - 6}:w=${w + 12}:h=${h + 12}:color=red:t=4`, marked]);
    fs.renameSync(marked, output);
  }
  return file;
};
const nextName = (film, kind, ext) => {
  fs.mkdirSync(film.out, { recursive: true });
  const start = `${film.name}${kind}-v`, n = 1 + Math.max(0, ...fs.readdirSync(film.out).filter((f) => f.startsWith(start) && f.endsWith(ext)).map((f) => parseInt(f.slice(start.length), 10) || 0));
  return `${start}${String(n).padStart(2, '0')}${ext}`;
};
/** gives a finished file its name; stops instead of replacing a file that is already there */
const finish = (part, film, kind, ext) => { const name = nextName(film, kind, ext); fs.linkSync(part, path.join(film.out, name)); fs.unlinkSync(part); return name; };
export const saveFrame = async ({ frame, seconds }) => {
  if (seconds === undefined ? !Number.isInteger(frame) || frame < 0 : !(seconds >= 0)) throw new HttpError(400, 'The picture has no valid time.');
  const film = F; fs.mkdirSync(film.out, { recursive: true });
  const part = path.join(film.out, `.frame-${Date.now()}.png`);
  await still(film, seconds === undefined ? frame : { seconds }, part);
  return { file: finish(part, film, '-picture', '.png') };
};

let job = null, stop = null;
export const exportState = () => job;
export const exporting = () => job !== null && !['done', 'failed', 'stopped'].includes(job.state);
export const startExport = ({ quality = 'full' }) => {
  if (exporting()) throw new HttpError(409, 'An export is already running.');
  if (!['full', 'draft'].includes(quality)) throw new HttpError(400, 'Unknown quality.');
  const film = F, me = { film: film.name, quality, state: 'preparing', progress: 0, startedAt: Date.now(), file: null, error: null }, draft = quality === 'draft';
  job = me;
  const part = path.join(film.out, '.export.mp4'), ready = path.join(film.out, '.export-sound.mp4');
  void (async () => {
    const { makeCancelSignal, renderMedia } = await import('@remotion/renderer'), { cancelSignal, cancel } = makeCancelSignal();
    let stopped = false, end = () => undefined; stop = () => { stopped = true; cancel(); end(); };
    const step = (k) => { me.progress = Math.max(me.progress, k); }, checkStop = () => { if (stopped) throw new Error('stopped'); };
    try {
      fs.mkdirSync(film.out, { recursive: true });
      let made;
      try {
        me.state = 'drawing';
        const own = await drawFilm({ film, dir: path.join(film.pieces, quality), draft, onProgress: step, onStop: (f) => { end = f; } });
        made = { seconds: own.seconds, input: ['-framerate', String(own.fps), '-f', 'h264', '-i', own.video, '-i', own.sound] }; me.drawn = own.drawn; me.all = own.count;
      } catch (e) {   // our own drawing needs a new Chrome and does not know every kind of film: Remotion draws those, slower
        checkStop(); console.error(`Our own drawing did not work, Remotion draws this video: ${e.message}`);
        made = await withFilm(film, async (serveUrl, composition) => {
          checkStop();
          await renderMedia({ ...CHROME, serveUrl, composition, codec: 'h264', outputLocation: part, cancelSignal, overwrite: true, colorSpace: 'bt709', audioCodec: 'aac', audioBitrate: '320k', enforceAudioTrack: true,
            concurrency: Math.max(2, Math.floor(os.cpus().length / 2)), jpegQuality: draft ? 80 : 95, crf: draft ? 23 : 16, scale: draft ? 0.5 : 1, onProgress: ({ progress }) => step(progress) });
          return { seconds: composition.durationInFrames / composition.fps, input: ['-i', part] };
        });
      }
      checkStop();
      me.state = 'sound';
      // the same loudness as the approved films: -14 LUFS for the web, never clipping. The picture is copied, not made again
      await run('ffmpeg', ['-y', '-v', 'error', ...made.input, '-t', String(made.seconds), '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-2:LRA=9,alimiter=limit=0.7:level=false', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', ready]);
      checkStop();
      me.file = finish(ready, film, draft ? '-draft' : '', '.mp4');
      Object.assign(me, { state: 'done', progress: 1 });
    } catch (e) { if (!stopped) console.error('Export failed:', e); Object.assign(me, stopped ? { state: 'stopped' } : { state: 'failed', error: String(e.message ?? e).split('\n')[0] }); }
    finally { me.seconds = Math.round((Date.now() - me.startedAt) / 1000); stop = null; for (const f of [part, ready]) fs.rmSync(f, { force: true }); }
  })();
  return job;
};
export const stopExport = () => { stop?.(); return job ?? {}; };
/** opens the folder with the file selected */
export const showFile = ({ file }) => {
  if (typeof file !== 'string' || path.basename(file) !== file || !fs.existsSync(path.join(F.out, file))) throw new HttpError(404, 'That file is no longer there.');
  const it = path.join(F.out, file); if (!process.env.NO_WINDOWS) show(process.platform === 'win32' ? `/select,${it}` : process.platform === 'darwin' ? ['-R', it] : F.out);
  return {};
};
