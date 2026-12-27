// Every preset makes a film that opens and plays; new film and other film from the menu.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { begin, ROOT } from './start.mjs';
const { films, errors, page, call, load, end, button } = await begin(4692);
const names = () => page.locator('.scene').allInnerTexts(), presets = JSON.parse(fs.readFileSync(path.join(ROOT, 'presets/presets.json'), 'utf8'));
try {
  await load();
  // 1. every preset makes a film that opens, has a picture and moves
  for (const p of presets.filter((x) => x.id !== 'empty')) for (const f of ['jpg', 'mp4']) assert.equal((await fetch(`http://localhost:4692/presets/${p.id}.${f}`)).status, 200, `${p.id}.${f}`);
  for (const p of presets.filter((x) => !x.link)) { assert.equal((await call('/api/films', 'POST', { title: `Try "${p.id}"'s \\ video`, preset: p.id })).status, 201); await load(); assert.match(await page.locator('h1').innerText(), new RegExp(`Try "${p.id}"'s`)); const seconds = await page.evaluate(() => document.querySelector('.time').innerText.match(/(\d+):(\d+)/g).at(-1)); assert.equal(Math.abs(seconds.split(':').reduce((m, s) => m * 60 + +s, 0) - p.seconds) <= 1, true, `${p.id} is ${seconds}`);
    await button('Play').click(); await page.waitForTimeout(700); await button('Pause').click(); assert.ok(p.id === 'empty' || await page.locator('.stage *').count() > 5); }
  assert.deepEqual(errors, []);

  // 2. a new film from the menu, then back to the other film and here again
  await button('New video').click();
  await page.getByRole('button', { name: /^Preview Hype/ }).click(); await page.waitForFunction(() => document.querySelector('.preview video')?.currentTime > 0.3); await page.keyboard.press('Escape'); await page.waitForSelector('.preview video', { state: 'detached' }); assert.ok(await page.locator('.new-film').isVisible());
  await page.getByRole('button', { name: /^Preview Hype/ }).click(); await button('Use this preset').click(); assert.ok(await page.getByRole('radio', { name: /^Hype/ }).isChecked());
  await page.getByLabel('Name', { exact: true }).fill('Spring launch'); await page.getByRole('radio', { name: /^Teaser/ }).check(); await button('Make the video').click();
  await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Spring launch')); await page.waitForTimeout(1200);
  await page.locator('.film-name').click(); await button('sample').click(); await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Sample')); await page.waitForTimeout(800);
  await page.locator('.film-name').click(); await button('spring launch').click(); await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('Spring launch')); await page.waitForTimeout(1200);
  assert.equal((await names())[0], 'Sun');

  // an empty film opens on the chat, has no music until one is chosen, and makes a video
  await button('New video').click(); await page.getByLabel('Name', { exact: true }).fill('From zero'); await page.getByRole('radio', { name: /^Empty/ }).check(); await button('Make the video').click(); await page.getByText('What do you want to make?').waitFor();
  await button('Edit').click(); await page.locator('.overview').getByRole('button', { name: 'Music' }).click(); await page.locator('.panel').getByText('None').first().waitFor(); assert.equal(await page.locator('.overview').count(), 0);
  await call('/api/export', 'POST', { quality: 'draft' }); let made; do { await page.waitForTimeout(300); made = (await call('/api/export', 'GET')).data; } while (!['done', 'failed'].includes(made.state)); assert.equal(made.state, 'done', made.error); assert.ok(made.drawn !== undefined);
  await call('/api/films/open', 'POST', { name: 'spring-launch' }); await load();

  // 3. delete: asks first, takes only that film, opens another one when it was the open film, and keeps what must stay
  const there = async () => (await call('/api/films', 'GET')).data, trash = path.join(films, '.deleted'), all = (await there()).films, ask = async (n) => { await page.locator('.film-name').click(); await button(`Delete ${n}`).click(); };
  await ask('try hype s video'); await button('Cancel').click(); assert.deepEqual((await there()).films, all);
  await ask('try hype s video'); await button('Delete video').click(); await page.waitForFunction(() => !document.querySelector('.sure').open); assert.deepEqual((await there()).films, all.filter((n) => n !== 'try-hype-s-video')); assert.equal((await there()).open, 'spring-launch');
  assert.ok(fs.readdirSync(trash).some((d) => fs.existsSync(path.join(trash, d, 'src/film.ts'))));
  await ask('spring launch'); await button('Delete video').click(); await page.waitForFunction(() => document.querySelector('h1') && !document.querySelector('h1').innerText.includes('Spring launch')); assert.notEqual((await there()).open, 'spring-launch');
  for (const [name, status] of [['../films', 404], ['', 404], [undefined, 404]]) assert.equal((await call('/api/films', 'DELETE', { name })).status, status);

  assert.deepEqual(errors, []);
} finally { await end(); }
