// Makes the preview videos (and, where presets.json has "picture": seconds, the picture) of the presets again: node presets/make-previews.mjs [id ...]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(import.meta.dirname), made = path.join(root, '.test-previews');
fs.rmSync(made, { recursive: true, force: true });
Object.assign(process.env, { FILMS_DIR: made, NO_WINDOWS: '1' });
const { newFilm, openFilm } = await import('../server/films.mjs'), { exportState, exporting, startExport } = await import('../server/render.mjs'), all = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'presets.json'), 'utf8')), ids = process.argv.slice(2);
/** the guide's preview shows the made-up site of the tests */
const guide = async () => {
  const { fakeAgent, openSite } = await import('../test/site.mjs'), { guideState, startGuide } = await import('../server/guide.mjs'), bin = path.join(made, '.bin'), site = await openSite(); fakeAgent(bin); process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
  startGuide({ link: site.url, save: true }); const { job } = guideState(); while (job.state === 'working') await new Promise((r) => setTimeout(r, 100)); site.close(); if (job.state !== 'done') throw new Error(job.error); openFilm(job.film);
};
try {
  for (const p of all.filter((x) => x.id !== 'empty' && (!ids.length || ids.includes(x.id)))) {
    if (p.link) await guide(); else newFilm({ title: p.title, preset: p.id });
    startExport({ quality: 'draft' }); while (exporting()) await new Promise((r) => setTimeout(r, 100));
    const job = exportState(); if (job.state !== 'done') throw new Error(`${p.id}: ${job.error}`);
    const { F: film } = await import('../server/films.mjs'), from = path.join(film.out, job.file), to = path.join(import.meta.dirname, 'pictures', p.id);
    fs.copyFileSync(from, `${to}.mp4`); if (p.picture) execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(p.picture), '-i', from, '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '3', `${to}.jpg`]);
    console.log(p.id, `${job.seconds} s`, `${(fs.statSync(from).size / 1e6).toFixed(1)} MB`);
  }
} finally { fs.rmSync(made, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
process.exit(0);
