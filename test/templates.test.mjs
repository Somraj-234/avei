// Community skills as templates: from GitHub or from this computer, in the Library and in the New film window, and read by the agent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { begin, ROOT } from './start.mjs';

const bin = path.join(ROOT, '.test-bin-templates'), log = path.join(bin, 'log.txt'), home = path.join(bin, 'home'); fs.rmSync(bin, { recursive: true, force: true }); fs.mkdirSync(path.join(home, '.claude/skills/my-look'), { recursive: true });
fs.writeFileSync(path.join(home, '.claude/skills/my-look/SKILL.md'), '---\nname: my-look\ndescription: >\n  Warm paper\n  and ink.\n---\n# My look\n');
if (process.platform === 'win32') fs.writeFileSync(path.join(bin, 'claude.cmd'), `@node "${path.join(ROOT, 'test/fake-agent.mjs')}" %*\r\n`); else fs.writeFileSync(path.join(bin, 'claude'), `#!/bin/sh\nexec node "${path.join(ROOT, 'test/fake-agent.mjs')}" "$@"\n`, { mode: 0o755 });

// a stand-in for GitHub: one repository with one skill (and files that try to leave the folder), one with two, one with none
const entry = (name, text, type = '0', to = '') => { const h = Buffer.alloc(512), body = Buffer.from(text); h.write(name, 0); h.write('0000644\0', 100); h.write(`${body.length.toString(8).padStart(11, '0')}\0`, 124); h.write(type, 156); h.write(to, 157); return Buffer.concat([h, body, Buffer.alloc((512 - (body.length % 512)) % 512)]); };
const skill = (name, text) => `---\nname: ${name}\ndescription: "${text}"\n---\n# ${name}\n\nBig words, hard cuts.\n`, long = `${'deep/'.repeat(30)}note.md`, pax = (p) => { const s = ` path=${p}\n`; let n = s.length + 2; if (`${n}${s}`.length !== n) n += 1; return entry('x', `${n}${s}`, 'x'); };
let version = 'one'; const REPOS = {
  'ana/launch-film': () => [entry('pax_global_header', '', 'g'), entry('r/SKILL.md', skill('launch-film', `Fast launch videos, version ${version}`)), entry('r/references/timing.md', '# Timing'), pax(`r/${long}`), entry('r/short', 'found'), entry('r/../../../escaped.txt', 'bad'), entry('r/C:\\escaped.txt', 'bad'), entry('r/secrets', '', '2', '../../../../')],
  'ben/skills': () => [entry('r/skills/quiet/SKILL.md', skill('quiet', 'Slow and calm')), entry('r/skills/quiet/kit.md', 'kit'), entry('r/skills/loud/SKILL.md', skill('loud', 'Fast and loud')), entry('r/README.md', 'x')],
  'cem/site': () => [entry('r/README.md', 'x')],
};
const github = http.createServer((req, res) => { const make = REPOS[req.url.split('/').slice(1, 3).join('/')]; if (!make) { res.statusCode = 404; return res.end(); } res.end(gzipSync(Buffer.concat([...make(), Buffer.alloc(1024)]))); }); await new Promise((r) => github.listen(0, '127.0.0.1', r));

const { films, errors, page, call, load, end, button } = await begin(4683, { PATH: `${bin}${path.delimiter}${process.env.PATH}`, FAKE_LOG: log, HOME: home, USERPROFILE: home, GITHUB_TAR: `http://127.0.0.1:${github.address().port}` });
const add = (from, folder) => call('/api/templates', 'POST', { from, folder }), list = async () => (await call('/api/films')).data.templates, copies = path.join(films, '.home/skills'), shot = async (name) => { if (process.env.SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }); } };
try {
  // 1. what can be added, and a plain answer for the rest; nothing is written outside the skill's own folder
  assert.equal((await add('https://github.com/ana/launch-film')).data.added, 'launch-film'); const copy = path.join(copies, 'launch-film');
  assert.deepEqual(fs.readdirSync(copy, { recursive: true, withFileTypes: true }).filter((f) => !f.isDirectory()).map((f) => path.relative(copy, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).sort(), ['SKILL.md', long, 'references/timing.md'].sort());
  assert.ok(!fs.readdirSync(films, { recursive: true }).some((f) => /escaped|secrets/.test(f)));
  version = 'two'; assert.equal((await add('ana/launch-film/')).data.added, 'launch-film'); assert.deepEqual((await list()).map((t) => [t.id, t.text]), [['skill:launch-film', 'Fast launch videos, version two']]);   // the same link again: the newest version, not a second one
  assert.deepEqual((await add('ben/skills')).data.choose.map((c) => c.path), ['skills/loud', 'skills/quiet']); assert.equal((await add('https://github.com/ben/skills/tree/main/skills/quiet')).data.added, 'quiet'); assert.deepEqual(fs.readdirSync(path.join(copies, 'quiet')).sort(), ['SKILL.md', 'kit.md']);
  for (const [from, folder, status] of [['cem/site', undefined, 404], ['no/body', undefined, 404], ['not-a-skill', undefined, 404], ['https://example.com/a/b', undefined, 404], ['', undefined, 400], [5, undefined, 400], ['ben/skills', '../..', 404]]) assert.equal((await add(from, folder)).status, status, String(from));
  await call('/api/templates', 'DELETE', { id: 'quiet' }); assert.ok(!fs.existsSync(path.join(copies, 'quiet')));

  // 2. the New film window: labelled, and one can be added there; the film starts empty, in the chat
  await load(); await button('New video').click(); const dialog = page.locator('.new-film'); await dialog.getByText('Added by you').waitFor(); await shot('new-film');
  const [left, right] = await page.locator('.presets').last().locator('.preset').evaluateAll((all) => all.slice(0, 2).map((e) => e.getBoundingClientRect().toJSON())); assert.ok(left.y === right.y && right.x > left.x, 'two columns');
  await button('Add a template').first().click(); const from = page.getByLabel('GitHub link or skill name'); await from.fill('ben/skills'); await button('Add template').click(); await page.getByText('This repository has 2 skills').waitFor(); await shot('choose'); await page.locator('.choices button', { hasText: 'loud' }).first().click();
  await page.waitForFunction(() => document.querySelector('.new-film input:checked')?.value === 'skill:loud'); assert.equal(await dialog.getByText('Added by you').count(), 2); { const [r, b] = await Promise.all([page.getByRole('radio', { name: /^loud/ }).boundingBox(), button('Make the video').boundingBox()]); assert.ok(r.y > 0 && r.y + r.height < b.y, 'the new one is in view'); } await shot('added');
  await page.getByRole('radio', { name: /^launch-film/ }).check(); await page.getByLabel('Name', { exact: true }).fill('Big day'); await button('Make the video').click(); await page.getByText('Your agent follows the skill “launch-film”').waitFor(); await shot('chat');

  // 3. the agent reads that skill, and only for this film
  const send = async () => { await call('/api/agent', 'POST', { text: 'Make it' }); let j; do { await page.waitForTimeout(100); j = (await call('/api/agent')).data.job; } while (j.state === 'working'); assert.equal(j.state, 'done', j.error); return JSON.parse(fs.readFileSync(log, 'utf8').trim().split('\n').at(-1)); };
  let run = await send(); assert.equal(run.args[run.args.indexOf('--add-dir') + 1], copy); assert.ok(run.prompt.includes(path.join(copy, 'SKILL.md'))); assert.ok(run.args.some((a) => a.startsWith('Edit(//')), 'it may not change the skill');
  await call('/api/films/open', 'POST', { name: 'sample' }); run = await send(); assert.ok(!run.args.includes('--add-dir') && !run.prompt.includes('launch-film'));

  // 4. the Library: the default skill first and open, the others below it, one open at a time
  await load(); await button('Library').click(); await page.getByRole('navigation', { name: 'Library' }).getByRole('button', { name: 'Skills' }).click(); const rows = page.locator('.skills > li'); await rows.nth(2).waitFor();
  assert.deepEqual(await rows.locator('.tag').allInnerTexts(), ['Default', 'Added by you', 'Added by you']); assert.equal(await rows.nth(0).locator('iframe').count(), 1); await shot('skills'); assert.ok((await rows.nth(0).locator('iframe').boundingBox()).height > 300);
  await rows.nth(1).getByRole('button', { name: 'launch-film' }).click(); await page.frameLocator('.skills iframe').getByText('Big words, hard cuts.').waitFor(); assert.equal(await page.locator('.skills iframe').count(), 1); await shot('skill-open');
  await rows.nth(1).getByRole('button', { name: 'launch-film' }).click(); assert.equal(await page.locator('.skills iframe').count(), 0);
  await button('Add a template').last().click(); await page.getByLabel('GitHub link or skill name').last().fill('My-Look'); await button('Add template').last().click(); await rows.nth(3).locator('iframe').waitFor(); assert.equal((await list()).at(-1).text, 'Warm paper and ink.');
  await rows.nth(3).getByRole('button', { name: 'Remove' }).click(); await rows.nth(3).waitFor({ state: 'detached' }); assert.ok(fs.existsSync(path.join(home, '.claude/skills/my-look/SKILL.md')), 'the user\'s own skill stays');
  await page.setViewportSize({ width: 390, height: 800 }); await shot('skills-small'); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390); await button('Video').click(); await button('New video').click(); await shot('new-film-small');
  assert.deepEqual(errors, []);
} finally { await end(); github.close(); fs.rmSync(bin, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
