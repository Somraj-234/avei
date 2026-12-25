// Scenes and the ways they come in: what the editor shows is what the file gets.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { begin } from './start.mjs';
const { films, errors, page, call, load, json, end, button, choose } = await begin(4698);
const settled = () => page.waitForTimeout(900), names = () => page.locator('.scene').allInnerTexts();
const out = (f) => path.join(films, 'spring-launch/out', f);
/** compares the picture in the editor with the saved picture of the same frame (1 = the same) */
const same = async (what) => {
  await page.waitForTimeout(500); const { data } = await call('/api/frame', 'POST', { frame: await frame() }), r = await page.locator('.cover').boundingBox(), shot = path.join(films, 'shot.png');
  await page.mouse.move(5, 5); await page.screenshot({ path: shot, style: '.full-button { visibility: hidden }', clip: { x: Math.ceil(r.x), y: Math.ceil(r.y), width: Math.floor(r.width) - 1, height: Math.floor(r.height) - 1 } });
  const log = spawnSync('ffmpeg', ['-i', shot, '-i', out(data.file), '-lavfi', '[0]scale=480:270,gblur=2,format=gray[a];[1]scale=480:270,gblur=2,format=gray[b];[a][b]ssim', '-f', 'null', '-']).stderr.toString(), ssim = Number(/All:([\d.]+)/.exec(log)?.[1]);
  console.log(what, ssim); assert.ok(ssim > 0.985, `${what}: editor and file differ (${ssim}), see ${data.file}`); return data.file;
};
const frame = () => page.locator('.playhead').evaluate((e) => Math.round((parseFloat(e.style.left) / 100) * 330));
const go = async (f, length) => { const r = await page.locator('.rows').boundingBox(); await page.mouse.click(r.x + (f / length) * r.width, r.y + 8); };
try {
  await call('/api/films', 'POST', { title: 'Spring launch', preset: 'teaser' }); await load(); const L = 330, first = ['Sun', 'Record', 'Message', 'Place', 'Idea', 'Name'];
  // 3. a note belongs to its scene and moves with it; undo brings both back
  assert.equal((await call('/api/notes', 'POST', { frame: 90, source: 90, scene: 'Message', text: 'Look here' })).status, 201); await load();
  const pin = async () => Math.round((await page.locator('.pin').boundingBox()).x), before = await pin(), box = (n) => button(`Scene ${n}`).boundingBox();
  const a = await box('Message'), t = await box('Record'); await page.mouse.move(a.x + 12, a.y + 9); await page.mouse.down(); await page.mouse.move(t.x + 4, t.y + 9, { steps: 6 }); await page.mouse.up(); await settled();
  const moved = ['Sun', 'Message', 'Record', 'Place', 'Idea', 'Name']; assert.deepEqual(await names(), moved); assert.deepEqual(json('spring-launch/edits.json').scenes.order, moved); assert.ok(await pin() < before - 20);
  await go(60, L); await page.waitForTimeout(300); await same('moved scene');
  await button('Undo').click(); await settled(); assert.deepEqual(await names(), first); assert.equal(json('spring-launch/edits.json').scenes, undefined); assert.equal(await pin(), before);

  // 4. hide a scene, show it again
  await button('Scene Place').click(); await page.getByRole('radio', { name: 'Off' }).or(page.getByRole('switch', { name: 'Show this scene' })).or(page.getByRole('button', { name: /Show this scene/ })).first().click(); await settled(); assert.equal((await names()).length, 5);
  await page.locator('.hidden-scenes').getByRole('button', { name: 'Show' }).click(); await settled(); assert.deepEqual(await names(), first);

  // 5. every way a scene can come in, in the middle of the change
  await button('Scene Record').click();
  for (const [option, kind] of [['Fade', 'fade'], ['Through white', 'white'], ['Push', 'push'], ['Slide over', 'slide'], ['Wipe', 'wipe'], ['Zoom', 'zoom'], ['Blur', 'blur']]) {
    await choose('Comes in with', option); for (let i = 0; i < 50 && json('spring-launch/edits.json').scenes.set.Record?.enter !== kind; i++) await page.waitForTimeout(100); assert.equal(json('spring-launch/edits.json').scenes.set.Record.enter, kind); await go(46 + 4, L); await same(option); await button('Scene Record').click(); await page.waitForTimeout(200);
  }
  await button('Reset all scenes').click(); await settled(); assert.equal(json('spring-launch/edits.json').scenes, undefined);

  assert.deepEqual(errors, []);
} finally { await end(); }
