// Runs the user's own agent (Claude Code or Codex, with their own login) on this computer. No packages here: the setup uses it too.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { provider } from './needs.mjs';

const file = (f) => path.basename(String(f ?? ''));
const DOING = { Edit: (i) => `Changing ${file(i.file_path)}`, Write: (i) => `Writing ${file(i.file_path)}`, Read: (i) => `Looking at ${file(i.file_path)}`, Grep: () => 'Searching the video', Glob: () => 'Searching the video', Bash: (i) => i.description ?? 'Running a command', PowerShell: (i) => i.description ?? 'Running a command', WebFetch: () => 'Reading a website', WebSearch: () => 'Searching the web' };
const rule = (dir) => `Edit(//${dir.replaceAll('\\', '/').replace(/^(\w):/, (_, d) => d.toLowerCase())}/**)`;
const KINDS = {
  claude: {
    // --restricted: no commands, and files only inside the film's folder. The extra folders (skills) can be read, not changed. Only "full" goes without it; nothing is published in any of them
    edit: ({ session, read, model, effort, access }) => [...(access === 'full' ? ['--setting-sources', '', '--permission-mode', 'bypassPermissions'] : ['--restricted', '--permission-mode', 'acceptEdits', ...(access === 'web' ? ['--tools', 'Read,Edit,Write,Glob,Grep,WebSearch,WebFetch', '--allowedTools', 'WebSearch', 'WebFetch'] : [])]), ...(model ? ['--model', model] : []), ...(effort ? ['--effort', effort] : []), ...read.flatMap((d) => ['--add-dir', d]), '--disallowedTools', 'mcp__claude-artifacts', ...read.map(rule), ...(session ? ['--resume', session] : [])],
    install: () => ['--setting-sources', '', '--permission-mode', 'dontAsk', '--allowedTools', ...['npm install', 'winget install', 'brew install'].flatMap((c) => [`Bash(${c} *)`, `PowerShell(${c} *)`])],
    args: (more) => ['-p', '--output-format', 'stream-json', '--verbose', '--strict-mcp-config', ...more],
    read: (e) => (e.type === 'system' && e.model ? { model: e.model } : e.type === 'result' ? { session: e.session_id, text: e.result, bad: e.is_error ? e.result ?? e.errors?.[0] ?? e.subtype : null, end: true } : e.type === 'assistant' ? { step: e.message.content.map((c) => (c.type === 'tool_use' ? DOING[c.name]?.(c.input) : null)).filter(Boolean).at(-1) } : {}),
  },
  codex: {
    edit: ({ session, cwd, access }) => ['--sandbox', access === 'full' ? 'danger-full-access' : 'workspace-write', '-c', `web_search=${access === 'film' ? 'disabled' : 'live'}`, '-C', cwd, ...(session ? ['resume', session] : []), '-'],
    args: (more) => ['exec', '--json', '--skip-git-repo-check', ...more],
    read: (e) => (e.type === 'thread.started' ? { session: e.thread_id } : e.type === 'turn.completed' ? { end: true } : /failed|error/.test(e.type) ? { bad: e.error?.message ?? e.message ?? 'Codex stopped', end: true } : e.type === 'item.completed' && e.item?.type === 'agent_message' ? { text: e.item.text } : e.type === 'item.started' ? { step: e.item?.type === 'file_change' ? 'Changing the video' : 'Looking at the video' } : {}),
  },
};
export const canDo = (kind) => Boolean(KINDS[provider()?.id]?.[kind]);
const start = (p, args, cwd) => {
  const env = { ...process.env }; for (const k of ['CLAUDECODE', 'CLAUDE_CODE_ENTRYPOINT', 'CLAUDE_CODE_SSE_PORT', 'CLAUDE_CODE_SESSION_ID']) delete env[k];   // the editor may itself be started by an agent
  return p.path.endsWith('.cmd') ? spawn(`"${p.path}"`, args.map((a) => `"${a}"`), { cwd, env, shell: true, windowsHide: true }) : spawn(p.path, args, { cwd, env, windowsHide: true, detached: process.platform !== 'win32' });
};
const end = (child) => { if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true, stdio: 'ignore' }); else { try { process.kill(-child.pid); } catch { child.kill(); } } };

const lists = {};
/** the models this account can use, as Claude Code itself tells them. It only says hello, so it costs nothing. Codex has no such list: it uses its own default */
export const models = () => {
  const p = provider(); if (p?.id !== 'claude') return Promise.resolve([]);
  return (lists[p.id] ??= new Promise((r, no) => {
    const child = start(p, KINDS.claude.args(['--input-format', 'stream-json', '--restricted'])), late = setTimeout(() => stop(new Error('Claude Code did not answer.')), 20000); let rest = '', over = false;
    const stop = (e, list) => { if (over) return; over = true; clearTimeout(late); end(child); if (e) { delete lists[p.id]; no(e); } else r(list); };
    child.on('error', stop).on('close', () => stop(new Error('Claude Code did not give its models.'))); child.stdin.on('error', () => undefined);
    child.stdout.setEncoding('utf8').on('data', (d) => { const lines = (rest + d).split('\n'); rest = lines.pop(); for (const l of lines) { let e; try { e = JSON.parse(l); } catch { continue; } if (e.type === 'control_response') stop(null, (e.response?.response?.models ?? []).map((m) => ({ id: m.value, real: m.resolvedModel ?? m.value, name: m.displayName, text: m.description ?? '', old: Boolean(m.overflow), efforts: m.supportedEffortLevels ?? [] }))); } });
    child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: '1', request: { subtype: 'initialize' } })}\n`);
  }));
};
/** one run. access: see ACCESS; the smallest one if nothing is said. Gives { done, stop }; done becomes { text, session, model } or fails with a plain reason */
export const runAgent = ({ kind, prompt, cwd, session = null, read = [], access = 'film', model, effort, onStep = () => undefined }) => {
  const p = provider(), how = KINDS[p?.id]; if (!how?.[kind]) throw new Error('No agent on this computer can do this.');
  const args = how.args(how[kind]({ session, read, access, cwd, model, effort }));
  const child = start(p, args, cwd);
  let rest = '', wrong = '', stopped = false; const out = { text: '', session };
  const done = new Promise((r, no) => {
    child.stdout.setEncoding('utf8').on('data', (d) => { const lines = (rest + d).split('\n'); rest = lines.pop(); for (const l of lines) { let e; try { e = JSON.parse(l); } catch { continue; } const { step, text, bad, model: m, session: s } = how.read(e); if (m) out.model = m; if (s) out.session = s; if (text) out.text = text; if (bad) out.bad = String(bad); if (step) onStep(step); } });
    child.stderr.setEncoding('utf8').on('data', (d) => { wrong = (wrong + d).slice(-2000); });
    child.on('error', no).on('close', (code) => (stopped ? no(new Error('stopped')) : out.bad || code !== 0 ? no(new Error(String(out.bad ?? (wrong.trim().split('\n').at(-1) || `${p.name} stopped (${code})`)).slice(0, 400))) : r(out)));
  });
  child.stdin.on('error', () => undefined); child.stdin.end(prompt);
  return { done, stop: () => { stopped = true; end(child); } };
};
