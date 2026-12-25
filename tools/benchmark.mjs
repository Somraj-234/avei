// Compares two ways to export the same film: Remotion's renderMedia, and the editor's own drawing (server/draw.mjs).
//   node tools/benchmark.mjs [rounds] [preset]      3 rounds of the explainer take about 10 minutes
// Every export runs in its own process, so nothing is warm from the one before. It works on a copy in .test-bench and removes it. Results: benchmark.json
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.dirname(import.meta.dirname), FILMS = path.join(ROOT, '.test-bench');
if (process.argv[2] === 'one') {
  const t0 = performance.now(), { openFilm } = await import('../server/films.mjs'), r = await import('../server/render.mjs');
  openFilm('film'); const job = r.startExport({ quality: 'full' }); while (r.exporting()) await new Promise((w) => setTimeout(w, 20));
  if (job.state !== 'done') throw new Error(job.error);
  console.log(JSON.stringify({ seconds: (performance.now() - t0) / 1000, drawn: job.drawn, all: job.all, file: job.file })); process.exit(0);
}
const rounds = Number(process.argv[2]) || 3, preset = process.argv[3] ?? 'explainer', env = { ...process.env, FILMS_DIR: FILMS, EDITOR_HOME: path.join(FILMS, '.home'), NO_WINDOWS: '1', NO_PICTURES: '1' };
const { copy } = JSON.parse(fs.readFileSync(path.join(ROOT, 'presets/presets.json'), 'utf8')).find((p) => p.id === preset), film = path.join(FILMS, 'film'), pieces = path.join(film, '.pieces'), edits = (texts) => fs.writeFileSync(path.join(film, 'edits.json'), JSON.stringify({ texts }));
fs.rmSync(FILMS, { recursive: true, force: true }); for (const from of copy) fs.cpSync(path.join(ROOT, 'presets', from), film, { recursive: true });
const change = /t\('([^']+)'\)/.exec(fs.readdirSync(path.join(film, 'src')).filter((f) => f !== 'kit.tsx').map((f) => fs.readFileSync(path.join(film, 'src', f), 'utf8')).join('\n'))?.[1];
if (!change) throw new Error(`The preset ${preset} has no text to change`);

// A laptop slows down when it is hot or busy. The same small job before and after an export shows how fast the computer was; a slow one means the export is done again.
const speed = () => { const t = performance.now(); execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=30', '-frames:v', '400', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-f', 'null', '-']); return 400000 / (performance.now() - t); };
const rest = (s) => new Promise((r) => setTimeout(r, s * 1000)), best = Math.max(speed(), speed(), speed()), quiet = 0.8 * best, runs = [];
const run = async (name, before, more = {}) => {
  for (let go = 1; ; go++) {
    before(); let start = 0; for (let i = 0; i < 6 && start < quiet; i++) { await rest(6); start = speed(); }
    const r = spawnSync(process.execPath, [import.meta.filename, 'one'], { env: { ...env, ...more }, encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr);
    if (!more.DRAW_WITH && /did not work/.test(r.stderr)) throw new Error(r.stderr);
    await rest(4); const clean = Math.min(start, speed()) >= quiet, out = { name, clean, ...JSON.parse(r.stdout.trim().split('\n').at(-1)) };
    console.log(`${name.padEnd(18)} ${out.seconds.toFixed(1).padStart(6)} s${out.drawn === undefined ? '' : `, ${out.drawn} of ${out.all} seconds drawn`}${clean ? '' : ', the computer was busy'}`); runs.push(out); if (clean || go >= 3) return out;
  }
};
try {
  let alike;
  for (let round = 1; round <= rounds; round++) {
    const remotion = () => run('Remotion', () => edits({}), { DRAW_WITH: 'remotion' }), own = () => run('First export', () => { edits({}); fs.rmSync(pieces, { recursive: true, force: true }); });
    let a, b; if (round % 2) { a = await remotion(); b = await own(); } else { b = await own(); a = await remotion(); }   // the order changes, so a warm computer does not always help the same side
    alike ??= Number(/All:([\d.]+)/.exec(spawnSync('ffmpeg', ['-i', path.join(film, 'out', a.file), '-i', path.join(film, 'out', b.file), '-filter_complex', '[0:v]settb=1/30,setpts=N[a];[1:v]settb=1/30,setpts=N[b];[a][b]ssim', '-an', '-f', 'null', '-'], { encoding: 'utf8' }).stderr)[1]);
    await run('One text changed', () => edits({ [change]: { text: `${change}.` } }));
    await run('Nothing changed', () => undefined);
  }
  const middle = (all) => { const s = all.toSorted((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, clean = (n) => runs.filter((r) => r.name === n && r.clean).map((r) => r.seconds);
  const table = Object.fromEntries(['Remotion', 'First export', 'One text changed', 'Nothing changed'].map((n) => [n, clean(n)]).filter(([, all]) => all.length).map(([n, all]) => [n, { seconds: Number(middle(all).toFixed(1)), faster: Number((middle(clean('Remotion')) / middle(all)).toFixed(1)), runs: all.length }]));
  console.table(table); console.log(`The two videos are ${(alike * 100).toFixed(2)} % alike (SSIM).`);
  fs.writeFileSync('benchmark.json', JSON.stringify({ preset, changed: change, cpu: os.cpus()[0].model, threads: os.cpus().length, system: `${os.type()} ${os.release()}`, node: process.version, alike, table, runs }, null, 2));
} finally { fs.rmSync(FILMS, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
