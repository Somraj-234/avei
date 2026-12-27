// Starts the editor on throwaway films, next to node_modules so they can be drawn. Every test file has its own port.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

export const ROOT = path.dirname(import.meta.dirname);
export const begin = async (port, env = {}) => {
  const films = env.FILMS_DIR ?? path.join(ROOT, `.test-${port}`), url = `http://localhost:${port}`, sample = path.join(films, 'sample'), errors = [];
  fs.rmSync(films, { recursive: true, force: true });
  for (const from of ['presets/shared', 'presets/calm', 'presets/house', 'test/film']) fs.cpSync(path.join(ROOT, from), sample, { recursive: true });
  fs.cpSync(path.join(ROOT, 'app/fonts'), path.join(sample, 'public/fonts'), { recursive: true }); fs.mkdirSync(path.join(sample, 'public/vo')); fs.mkdirSync(path.join(sample, 'storyboard')); fs.writeFileSync(path.join(sample, 'storyboard/first-idea.html'), '<!doctype html><title>First idea</title><h1>First idea</h1>');
  for (const n of [1, 2, 3]) fs.copyFileSync(path.join(ROOT, 'presets/shared/public/sfx/swell.wav'), path.join(sample, `public/vo/v0${n}.wav`));
  const start = async (more = {}) => { const s = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: port, FILMS_DIR: films, EDITOR_HOME: path.join(films, '.home'), SKILLS_DIR: path.join(ROOT, 'test/skills'), NO_PICTURES: '1', NO_WINDOWS: '1', EDITOR_CMD: '', ...env, ...more }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((r, no) => { s.stdout.once('data', r); s.once('exit', (c) => no(new Error(`The editor stopped (${c})`))); }); return s; };
  const stop = (s) => (s.exitCode !== null || s.killed ? undefined : new Promise((r) => { s.once('exit', r); s.kill(); }));
  const at = { server: await start() }, browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), page = await browser.newPage({ viewport: { width: 1536, height: 730 } });
  page.setDefaultTimeout(20000); page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (/\.(mp3|wav|m4a|ogg|mp4|webm|mov)$/i.test(new URL(r.url()).pathname) || /^(audio|video)/.test(r.headers()['content-type'] ?? '')) errors.push(`A download manager would grab ${r.url()}`); }); page.on('dialog', (d) => d.accept());
  const call = async (where, method = 'GET', body) => { const r = await fetch(url + where, { method, ...(body && { body: JSON.stringify(body) }) }); return { status: r.status, ...(r.headers.get('content-type')?.includes('json') && { data: await r.json() }) }; };
  const load = async () => { await page.goto(url); await page.waitForSelector('.scene'); await page.waitForTimeout(1200); };
  const json = (...p) => JSON.parse(fs.readFileSync(path.join(films, ...p), 'utf8'));
  const end = async () => { await browser.close(); await stop(at.server); fs.rmSync(films, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); };
  return { films, url, sample, errors, page, start, stop, at, call, load, json, end, button: (name, exact = true) => page.getByRole('button', { name, exact }), choose: async (row, option) => { await page.getByRole('button', { name: new RegExp(`^${row}`) }).first().click(); await page.locator('.dialkit-select-option', { hasText: option }).click(); await page.waitForTimeout(700); } };
};
