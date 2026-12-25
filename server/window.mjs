// The editor in a window of its own. The window has its own browser profile, so its process ends when it is closed, and the editor stops with it.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { browser, HOME, show } from './needs.mjs';

const PROFILE = path.join(HOME, 'window'), PID = path.join(HOME, 'window.pid');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const windows = () => (fs.existsSync(PID) ? fs.readFileSync(PID, 'utf8').split(' ').map(Number) : []).filter((n) => n && alive(n));
/** a window that is still open takes over the new one, whose process then ends at once: both are remembered */
export const openApp = (port) => {
  const exe = browser(), url = `http://localhost:${port}`;
  if (!exe) { console.log('Chrome or Edge was not found, so the editor opens in your browser.'); show(url); return false; }
  fs.mkdirSync(PROFILE, { recursive: true });
  const w = spawn(exe, [`--app=${url}`, `--user-data-dir=${PROFILE}`, '--window-size=1536,900', '--no-first-run', '--no-default-browser-check'], { detached: true, stdio: 'ignore' }); w.unref();
  fs.writeFileSync(PID, [...windows(), w.pid].join(' ')); return true;
};
let watching = 0;
export const stopWithWindow = (busy) => { const pids = windows(); clearInterval(watching); if (!pids.length) return; watching = setInterval(() => { if (!pids.some(alive) && !busy()) process.exit(0); }, 2000); };
