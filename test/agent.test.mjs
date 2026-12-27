// Notes go to the agent and its answers come back; undo, stop, mistakes; settings; and who may talk to the editor.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { begin, ROOT } from './start.mjs';

const bin = path.join(ROOT, '.test-bin'), log = path.join(bin, 'log.txt'); fs.rmSync(bin, { recursive: true, force: true }); fs.mkdirSync(bin);
if (process.platform === 'win32') fs.writeFileSync(path.join(bin, 'claude.cmd'), `@node "${path.join(ROOT, 'test/fake-agent.mjs')}" %*\r\n`); else fs.writeFileSync(path.join(bin, 'claude'), `#!/bin/sh\nexec node "${path.join(ROOT, 'test/fake-agent.mjs')}" "$@"\n`, { mode: 0o755 });
const { films, errors, page, call, load, json, end, button } = await begin(4687, { PATH: `${bin}${path.delimiter}${process.env.PATH}`, FAKE_LOG: log, FILMS_DIR: path.join(os.tmpdir(), 'film-editor-test-4687') }), asked = () => fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), title = () => /title: "([^"]*)"/.exec(fs.readFileSync(path.join(films, 'spring-launch/src/film.ts'), 'utf8'))[1];
const until = async (state) => { for (let i = 0; i < 100; i++) { const { job } = (await call('/api/agent', 'GET')).data; if (job?.state === state) return job; assert.ok(!job || job.state === 'working', `${job?.state}: ${job?.error}`); await new Promise((r) => setTimeout(r, 100)); } throw new Error(`never ${state}`); };
try {
  await call('/api/films', 'POST', { title: 'Spring launch', preset: 'teaser' }); await load();
  assert.equal((await call('/api/agent', 'POST', { text: ' ' })).status, 400);

  // 1. a note is sent from the page; the film shows the new code, and the answer is under the note
  await call('/api/notes', 'POST', { frame: 30, source: 30, scene: 'Sun', text: 'Make the sun "bigger" & calmer' }); await load();
  await button('Chat').click(); await page.getByText('Not sent yet').waitFor(); await button('Send 1 note to Claude Code').click(); await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Changed by the agent')); await page.getByText('Did note 1.').waitFor();
  const [first] = asked(); assert.equal(path.resolve(first.cwd), path.join(films, 'spring-launch')); assert.ok(first.args.includes('--restricted') && first.args.includes('--strict-mcp-config') && first.args.includes('acceptEdits') && !first.args.some((a) => /bypass|dangerous/i.test(a))); assert.match(first.prompt, /Make the sun \\"bigger\\" & calmer/); assert.match(first.prompt, /How a video is made/);
  assert.equal(json('spring-launch/notes/notes.json')[0].status, 'open'); assert.equal(await page.getByRole('button', { name: /^Send \d/ }).count(), 0);   // answered: not sent twice

  // 2. undo puts the film back, and again brings the work back
  await page.locator('.turn-foot').getByRole('button', { name: 'Undo' }).click(); await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Spring launch')); assert.equal(title(), 'Spring launch'); await page.waitForTimeout(500);
  await page.locator('.turn-foot').getByRole('button', { name: 'Redo' }).click(); await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Changed by')); assert.equal(title(), 'Changed by the agent');

  // 3. a change that does not build goes back to the agent once, in the same talk
  assert.equal((await call('/api/agent', 'POST', { text: 'BREAK it' })).status, 202); await until('done'); const last = asked().slice(-2); assert.match(last[1].prompt, /does not build/); assert.ok(last[1].args.includes('talk-1')); assert.equal(title(), 'Mended'); assert.doesNotMatch(last[0].prompt, /How a video is made/);

  // 4. while it works: no second one, no export, no delete; stop works; a failure says why
  await call('/api/agent', 'POST', { text: 'WAIT' }); for (const [url, method, body] of [['/api/agent', 'POST', { text: 'more' }], ['/api/export', 'POST', { quality: 'draft' }], ['/api/films', 'DELETE', { name: 'spring-launch' }]]) assert.equal((await call(url, method, body)).status, 409, url);
  await call('/api/agent', 'DELETE'); await until('stopped'); await call('/api/agent', 'POST', { text: 'FAIL' }); await until('failed').then((j) => assert.equal(j.error, 'You are out of usage.'));

  // 5. a note that is changed or reopened is asked again
  await call('/api/notes/1', 'PATCH', { status: 'done' }); await call('/api/notes/1', 'PATCH', { status: 'open' }); assert.equal(json('spring-launch/notes/notes.json')[0].again, true); await call('/api/agent', 'POST', {}); await until('done'); assert.equal(json('spring-launch/notes/notes.json')[0].again, undefined);

  // 8. the chat keeps everything, with the model that answered; a question changes nothing and does not take the undo away
  const chat = () => call('/api/chat').then((r) => r.data), old = await chat(); assert.deepEqual(old.map((t) => t.state), ['done', 'done', 'stopped', 'failed', 'done']); assert.deepEqual([old[0].notes[0].text, old[0].answers[1], old[0].model, old[1].text], ['Make the sun "bigger" & calmer', 'Did note 1.', 'One 1.0', 'BREAK it']); assert.equal(old[3].error, 'You are out of usage.');
  await load(); await button('Chat').click(); await page.locator('#note-text').fill('QUESTION how long is it?'); await page.locator('.clip input').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }); await page.locator('.composer .images img').waitFor(); await page.locator('#note-text').press('Enter'); await until('done'); await page.locator('.turn').nth(5).getByText('I changed the name.').waitFor(); assert.equal(await page.locator('#note-text').inputValue(), '');
  const q = (await chat()).at(-1); assert.equal(q.changed, false); assert.ok(fs.existsSync(path.join(films, 'spring-launch/notes', q.images[0]))); assert.ok(asked().at(-1).prompt.includes(q.images[0])); assert.equal(await page.locator('.turn-foot').getByRole('button', { name: 'Undo' }).isVisible(), true);

  // 9. the model: the agent's own list, kept, used, and nothing else is accepted
  await page.getByRole('button', { name: /^Model: One 1.0/ }).click(); await page.getByRole('radio', { name: /^Two/ }).check(); await page.getByRole('button', { name: /^Model: Two 2.0/ }).waitFor(); await page.keyboard.press('Escape'); await call('/api/agent', 'POST', { text: 'hello' }); await until('done'); let a9 = asked().at(-1).args; assert.equal(a9[a9.indexOf('--model') + 1], 'two'); assert.ok(!a9.includes('--effort'));
  assert.equal((await call('/api/agent/models', 'PUT', { model: 'one', effort: 'high' })).status, 200); await call('/api/agent', 'POST', { text: 'hello' }); await until('done'); a9 = asked().at(-1).args; assert.equal(a9[a9.indexOf('--effort') + 1], 'high');
  for (const bad of [{ model: 'x" & calc' }, { model: 'two', effort: 'high' }, {}]) assert.equal((await call('/api/agent/models', 'PUT', bad)).status, 400);

  // 5b. what the agent may do: the web is on at first; every choice gives its own rights, and a wrong one is refused
  const says = async (access) => { await call('/api/settings', 'PUT', { access }); await call('/api/agent', 'POST', { text: 'hello' }); await until('done'); return asked().at(-1); };
  assert.ok(first.args.includes('WebFetch')); const locked = await says('film'), full = await says('full');
  assert.ok(locked.args.includes('--restricted') && !locked.args.includes('WebFetch')); assert.match(locked.prompt, /cannot run commands or use the web/); assert.ok(full.args.includes('bypassPermissions') && !full.args.includes('--restricted')); assert.match(full.prompt, /You can run commands/);
  assert.equal((await call('/api/settings', 'PUT', { access: 'root' })).status, 400); await call('/api/settings', 'PUT', { access: 'web' });

  // 6. settings: the agent and its skills, checked before they are saved
  const s = (await call('/api/settings', 'GET')).data; assert.equal(s.provider, 'claude'); assert.equal((await call('/api/settings', 'PUT', { skills: ['C:/secret'] })).status, 400); assert.equal((await call('/api/settings', 'PUT', { provider: 'x' })).status, 400);
  if (s.skills[0]) { await call('/api/settings', 'PUT', { skills: [s.skills[0].path] }); await call('/api/agent', 'POST', { text: 'hello' }); await until('done'); const a = asked().at(-1); assert.equal(a.args[a.args.indexOf('--add-dir') + 1], s.skills[0].path); assert.ok(a.args.some((r) => r.startsWith('Edit(//'))); }

  // 7. other websites get nothing, and cannot show the editor inside their page
  const raw = (headers, method = 'GET', p = '/api/notes') => new Promise((r) => { http.request({ port: 4687, host: '127.0.0.1', path: p, method, headers }, (res) => { res.resume(); r(res); }).end(); });
  for (const p of ['/api/notes', '/api/agent', '/api/needs/agent', '/api/needs/parts']) assert.equal((await raw({ host: 'localhost:4687', origin: 'https://bad.example' }, 'POST', p)).statusCode, 403, p); assert.equal((await raw({ host: 'bad.example' })).statusCode, 403);
  assert.match((await raw({ host: 'localhost:4687' }, 'GET', '/')).headers['content-security-policy'], /^frame-ancestors 'self'/);
  assert.deepEqual(errors, []);
} finally { await end(); fs.rmSync(bin, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
