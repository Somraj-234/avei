// The first window: shows what is missing and installs it. Works before the packages are there.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { canDo, runAgent } from './agent.mjs';
import { allowed, canInstall, FRAME, freshPath, installMessage, installParts, needs, provider, ready, ROOT } from './needs.mjs';

let job = null;
const state = () => ({ needs: needs(), ready: ready(), message: installMessage(), agent: provider()?.name ?? null, canAsk: canDo('install') && canInstall(), job });
const start = (work) => { if (job?.busy) return; const me = { busy: true, step: 'Starting…', error: null, text: '' }; job = me; void work(me).then((text) => { me.text = text ?? ''; }, (e) => { me.error = String(e.stderr || e.message || e).trim().split('\n').at(-1).slice(0, 400); }).then(freshPath).catch(() => undefined).then(() => { me.busy = false; }); };
/** answers when the address belongs to the setup; otherwise gives false */
export const setup = async (req, res, url) => {
  const json = (v) => { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); return true; }, post = req.method === 'POST';
  if (url === '/api/hello') return json({ app: 'film-editor' });
  if (url === '/setup') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...FRAME }); res.end(fs.readFileSync(path.join(ROOT, 'app/setup.html'))); return true; }
  if (url === '/icon.png') { res.writeHead(200, { 'content-type': 'image/png' }); res.end(fs.readFileSync(path.join(ROOT, 'app/icon.png'))); return true; }
  if (url === '/api/needs') return json(state());
  if (url === '/api/needs/check' && post) { await freshPath().catch(() => undefined); return json(state()); }
  if (url === '/api/needs/agent' && post) { if (canDo('install') && canInstall() && !ready()) start(async (me) => (await runAgent({ kind: 'install', cwd: ROOT, prompt: installMessage(), onStep: (s) => { me.step = s; } }).done).text); return json(state()); }
  if (url === '/api/needs/parts' && post) { start((me) => { me.step = 'Installing the editor parts…'; return installParts(); }); return json(state()); }
  return false;
};
/** shows the setup until everything is there and the user goes on */
export const waitForSetup = (port, opened) => new Promise((go, no) => {
  const server = http.createServer(async (req, res) => {
    try {
      if (!allowed(req, port)) { res.writeHead(403); return res.end(); }
      const url = new URL(req.url, 'http://x').pathname;
      if (url === '/api/needs/go' && req.method === 'POST') { if (!ready()) { res.writeHead(409); return res.end('{}'); } res.end('{}'); server.close(() => go()); return server.closeAllConnections(); }
      if (await setup(req, res, url)) return;
      res.writeHead(302, { location: '/setup' }); res.end();
    } catch (e) { res.writeHead(500, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: e.message })); }
  });
  server.on('error', no); server.listen(port, '127.0.0.1', opened);
});
