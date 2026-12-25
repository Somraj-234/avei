// Animations of a text: what the editor shows is what the file gets.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { begin } from './start.mjs';
const { films, errors, page, call, load, json, end, button, choose } = await begin(4691);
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
  await call('/api/films', 'POST', { title: 'Spring launch', preset: 'teaser' }); await load(); const L = 330;
  // 6. animations of a text, by letter, with its own curve, and one that never stops
  await go(300, L); await page.waitForTimeout(400); const r = await page.locator('.cover').boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + (650 / 1080) * r.height); await page.waitForTimeout(500);
  assert.equal(await page.locator('.panel .label').innerText(), 'Something new is coming.'); await page.locator('.dialkit-folder-header', { hasText: 'Animation' }).click(); await page.waitForTimeout(400);
  const anims = () => json('spring-launch/edits.json').texts['Something new is coming.'].anims, start = 14 * 15;
  for (const option of ['Fade in', 'Slide in', 'Grow in', 'Blur in', 'Wipe in', 'Turn in']) { await choose('Animation(?!$)', option); const [n] = anims(); assert.ok(Math.abs(n.start - start) <= 3, `${option} starts at ${n.start}`); await page.locator('.panel').evaluate((e) => e.scrollTo(0, 0)); await go(start + 7, L); await same(option); await go(300, L); await page.mouse.click(r.x + r.width / 2, r.y + (650 / 1080) * r.height); await page.waitForTimeout(400); }
  await choose('Move', 'Letter by letter'); await choose('Feel', 'Your own curve'); await choose('Second', 'Float'); assert.deepEqual([anims()[0].each, anims()[0].ease.length, anims()[1].kind], ['letter', 4, 'float']);
  await go(start + 12, L); await same('letters');

  assert.deepEqual(errors, []);
} finally { await end(); }
