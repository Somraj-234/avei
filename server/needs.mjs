// What the editor needs on this computer, and how to get it. No packages here: this also runs before they are installed.
import { execFile, execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

export const ROOT = path.dirname(import.meta.dirname), HOME = process.env.EDITOR_HOME ?? path.join(os.homedir(), '.film-editor');
const WIN = process.platform === 'win32', MAC = process.platform === 'darwin', by = (win, mac, linux) => (WIN ? win : MAC ? mac : linux);

// ---------------- settings ----------------
const SETTINGS = path.join(HOME, 'settings.json');
/** what the agent may do: only the open film; also the web; or everything, with commands */
export const ACCESS = ['film', 'web', 'full'];
const FIRST = { provider: null, skills: [], models: {}, templates: [], access: 'web' };
export const settings = () => { try { return { ...FIRST, ...JSON.parse(fs.readFileSync(SETTINGS, 'utf8')) }; } catch { return { ...FIRST }; } };
export const saveSettings = (more) => { fs.mkdirSync(HOME, { recursive: true }); const now = { ...settings(), ...more }; fs.writeFileSync(`${SETTINGS}.tmp`, JSON.stringify(now, null, 2)); fs.renameSync(`${SETTINGS}.tmp`, SETTINGS); return now; };

// ---------------- programs ----------------
export const find = (name) => { for (const dir of [...(process.env.PATH ?? '').split(path.delimiter), path.join(os.homedir(), '.local/bin'), ...(WIN ? [] : ['/opt/homebrew/bin', '/usr/local/bin'])]) for (const end of WIN ? ['.exe', '.cmd'] : ['']) { const f = path.join(dir, name + end); if (dir && fs.existsSync(f)) return f; } };
/** programs that were installed while the editor runs are not in its PATH yet */
export const freshPath = async () => { if (WIN) { const { stdout } = await promisify(execFile)('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')"], { windowsHide: true }); process.env.PATH = [...new Set([...process.env.PATH.split(';'), ...stdout.trim().split(';')])].join(';'); } };
export const browser = () => (WIN ? ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].flatMap((f) => [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean).map((d) => path.join(d, f))).find((f) => fs.existsSync(f))
  : MAC ? ['Google Chrome', 'Microsoft Edge'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`).find((f) => fs.existsSync(f)) : ['google-chrome', 'google-chrome-stable', 'microsoft-edge'].map(find).find(Boolean));
/** opens an address or a folder the way this computer does it */
export const show = (what) => spawn(by('explorer', 'open', 'xdg-open'), Array.isArray(what) ? what : [what], { detached: true, stdio: 'ignore' }).on('error', () => undefined).unref();

process.env.PATH = `${process.env.PATH ?? ''}${path.delimiter}${path.dirname(process.execPath)}`;   // the installed editor brings its own Node and npm
const PACKAGES = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).dependencies, MODULES = path.join(ROOT, 'node_modules');
/** the exact versions, so an update of the editor also updates its parts */
export const packagesReady = () => Object.entries(PACKAGES).every(([p, v]) => { try { return JSON.parse(fs.readFileSync(path.join(MODULES, p, 'package.json'), 'utf8')).version === v; } catch { return false; } });
const npm = () => find('npm') ?? 'npm';
export const PROVIDERS = [{ id: 'claude', name: 'Claude Code', command: 'claude', get: 'npm install -g @anthropic-ai/claude-code', then: 'claude', url: 'https://code.claude.com/docs' }, { id: 'codex', name: 'Codex', command: 'codex', get: 'npm install -g @openai/codex', then: 'codex', url: 'https://developers.openai.com/codex' }];
export const providers = () => PROVIDERS.map((p) => ({ ...p, path: find(p.command) }));
export const provider = () => { const all = providers().filter((p) => p.path); return all.find((p) => p.id === settings().provider) ?? all[0] ?? null; };

export const needs = () => [
  { id: 'packages', name: 'Editor parts', why: 'Remotion, React and the other packages the editor is built with.', required: true, ok: packagesReady(), command: `npm install --omit=dev --prefix "${ROOT}"` },
  { id: 'ffmpeg', name: 'ffmpeg', why: 'Makes the video file and the sound.', required: true, ok: Boolean(find('ffmpeg')), command: by('winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements', 'brew install ffmpeg', 'sudo apt install ffmpeg'), url: 'https://ffmpeg.org/download.html' },
  { id: 'browser', name: 'Google Chrome', why: 'Draws the film. Microsoft Edge works too.', required: true, ok: Boolean(browser()), command: by('winget install --id Google.Chrome -e --accept-source-agreements --accept-package-agreements', 'brew install --cask google-chrome', undefined), url: 'https://www.google.com/chrome/' },
  { id: 'agent', name: 'An agent', why: 'Makes films and answers your notes. Claude Code or Codex, with your own account.', required: false, ok: Boolean(provider()), command: PROVIDERS[0].get, url: PROVIDERS[0].url },
  { id: 'earshot', name: 'Earshot', why: 'Makes sound effects from words on this computer. Free.', required: false, ok: Boolean(process.env.EARSHOT || find('earshot')) },
];
export const ready = () => needs().every((n) => n.ok || !n.required);
export const canInstall = () => { try { return !fs.lstatSync(MODULES).isSymbolicLink(); } catch { return true; } };   // a linked folder belongs to another project
/** what any agent needs to know to install the missing things */
export const installMessage = () => { const list = needs().filter((n) => n.required && !n.ok); return `Install what the film editor needs on this computer (${os.platform()}). Run only these commands, one after the other, and change nothing else:\n\n${list.map((n) => `- ${n.name}: ${n.command ? `\`${n.command}\`` : `see ${n.url}`}`).join('\n')}\n\nIf one fails, say why in one plain sentence and what the user should do. If a command asks for an administrator password, do not run it: give it to the user.`; };
/** the parts can be installed without an agent */
export const installParts = async () => { if (!canInstall()) throw new Error('The packages folder is a link to another project.'); const file = npm(); await promisify(execFile)(WIN ? `"${file}"` : file, ['install', '--omit=dev', '--no-audit', '--no-fund'], { cwd: ROOT, shell: WIN, windowsHide: true, maxBuffer: 1 << 26 }); };

// ---------------- who may talk to the editor ----------------
/** Other websites open in the browser must not be able to read or change anything. */
export const allowed = (req, port) => { const own = [`localhost:${port}`, `127.0.0.1:${port}`]; return own.includes(req.headers.host) && (!req.headers.origin || own.includes(req.headers.origin.replace('http://', ''))); };
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).homepage;
/** only our own website may show the editor inside its page; 4610 is that website on this computer (npm run site:dev) */
export const FRAME = { 'content-security-policy': `frame-ancestors 'self' http://localhost:4610${SITE ? ` ${new URL(SITE).origin}` : ''}` };
/** is an editor already answering on this port? */
export const running = (port) => fetch(`http://localhost:${port}/api/hello`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json()).then((r) => r.app === 'film-editor', () => false);
export const pidOnPort = (port) => Number(execFileSync('powershell', ['-NoProfile', '-Command', `Get-NetTCPConnection -LocalPort ${port} -State Listen | ForEach-Object { Get-CimInstance Win32_Process -Filter "ProcessId=$($_.OwningProcess)" } | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match '(server|film-editor)\\.mjs' } | ForEach-Object { $_.ProcessId }`], { windowsHide: true }).toString().trim());
