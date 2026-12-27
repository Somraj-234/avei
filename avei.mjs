#!/usr/bin/env node
// The command: opens the editor, and gives agents the things they need. "node avei.mjs help" lists it all.
import { spawn } from 'node:child_process';
import path from 'node:path';

const [cmd = 'open', ...rest] = process.argv.slice(2), flag = (n) => rest.includes(`--${n}`), words = rest.filter((a) => !a.startsWith('--')), PORT = Number(process.env.PORT ?? 4600);
const HELP = `AVEI - Agentic video editor interface

  open [folder]          open the editor in its own window (videos are kept in the folder)
       --browser         open it in the browser instead
       --stay            keep this command running
  check                  what is installed and what is missing
  videos                 the videos, and which one is open
  presets                what a new video can start from
  new "<title>" <preset> make a video
  guide <link> ["what"]  make a video guide of a website, also one on this computer; "what" = what to show
       --save            it may save things on the site while it shows them
  export <video>         make the video; --draft is smaller and faster
  frame <video> <seconds> save one picture of the video, to look at it`;
if (Number(process.versions.node.split('.')[0]) < 22) { console.error(`AVEI needs Node 22 or newer. This is ${process.versions.node}. Get it from https://nodejs.org`); process.exit(1); }
const { needs, packagesReady, ready, running, show } = await import('./server/needs.mjs');
const fail = (m) => { console.error(m); process.exit(1); }, films = async () => { if (!packagesReady()) fail('Some parts are missing. Run: node avei.mjs check'); return import('./server/films.mjs'); };

if (cmd === 'open') {
  if (words[0]) process.env.FILMS_DIR = path.resolve(words[0]);
  if (!flag('stay')) {   // starts it on its own, so the terminal or the agent can go on
    if (!(await running(PORT)) || !flag('browser')) { const c = spawn(process.execPath, [import.meta.filename, 'open', '--stay', ...(flag('browser') ? ['--browser'] : [])], { detached: true, stdio: 'ignore', windowsHide: true, env: process.env }); c.unref(); for (let i = 0; i < 40 && !(await running(PORT)); i++) await new Promise((r) => setTimeout(r, 500)); if (!(await running(PORT))) fail('The editor did not start. Run it with --stay to see why.'); }
    else show(`http://localhost:${PORT}`);
    console.log(`AVEI is open: http://localhost:${PORT}`); process.exit(0);
  }
  if (!ready() && !(await running(PORT))) {
    const { waitForSetup } = await import('./server/setup.mjs'), { openApp, stopWithWindow } = await import('./server/window.mjs');
    await waitForSetup(PORT, () => { console.log(`AVEI needs a few things first: http://localhost:${PORT}`); if (process.env.NO_WINDOWS) return; if (flag('browser')) show(`http://localhost:${PORT}`); else if (openApp(PORT)) stopWithWindow(() => false); });
    process.env.EDITOR_AGAIN = '1';   // its window is already open
  }
  process.argv.push(flag('browser') ? '--open' : '--app'); await import('./server.mjs');
} else if (cmd === 'check') {
  for (const n of needs()) console.log(`${n.ok ? 'ready  ' : n.required ? 'MISSING' : 'missing'}  ${n.name}${n.required ? '' : ' (optional)'}${n.ok || !(n.command ?? n.url) ? '' : `\n         ${n.command ?? n.url}`}`);
  process.exit(ready() ? 0 : 1);
} else if (cmd === 'videos' || cmd === 'films') { const f = await films(), l = f.filmList(); console.log(l.films.map((n) => `${n === l.open ? '*' : ' '} ${path.join(f.FILMS, n)}`).join('\n')); process.exit(0); }
else if (cmd === 'presets') { const l = (await films()).filmList(); for (const p of l.presets) console.log(`${p.id.padEnd(10)} ${p.title}, ${p.seconds} s. ${p.text}`); for (const t of l.templates) console.log(`${t.id.padEnd(10)} An empty video led by this skill. ${t.text}`); process.exit(0); }
else if (cmd === 'new') { const f = await films(); try { console.log(path.join(f.FILMS, f.newFilm({ title: words[0], preset: words[1] ?? 'product' }).name)); process.exit(0); } catch (e) { fail(e.message); } }
else if (cmd === 'guide') {
  const f = await films(), g = await import('./server/guide.mjs'); try { g.startGuide({ link: words[0], show: words[1], save: flag('save') }); } catch (e) { fail(e.message); }
  const { job } = g.guideState(); for (let said = ''; job.state === 'working'; await new Promise((r) => setTimeout(r, 200))) if (job.step !== said) console.error(said = job.step);
  if (job.state !== 'done') fail(`The guide stopped: ${job.error}`); f.openFilm(job.film); console.log(path.join(f.FILMS, job.film)); process.exit(0);
}
else if (cmd === 'export' || cmd === 'frame') {
  const f = await films(); try { f.openFilm(words[0] ?? ''); } catch (e) { fail(`${e.message} Videos: ${f.listFilms().join(', ')}`); }
  const r = await import('./server/render.mjs');
  if (cmd === 'frame') { try { console.log(path.join(f.F.out, (await r.saveFrame({ seconds: Number(words[1] ?? 0) })).file)); process.exit(0); } catch (e) { fail(e.message); } }
  const job = r.startExport({ quality: flag('draft') ? 'draft' : 'full' }); while (r.exporting()) await new Promise((w) => setTimeout(w, 200));
  if (job.state !== 'done') fail(`The export stopped: ${job.error}`); console.log(path.join(f.F.out, job.file)); process.exit(0);
} else { console.log(HELP); process.exit(cmd === 'help' || cmd === '--help' ? 0 : 1); }
