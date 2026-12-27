// Makes the pictures on the Docs page again: node test/docs-pictures.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { begin, ROOT } from './start.mjs';

const { films, page, load, call, button, end } = await begin(4684), take = async (name) => { const png = path.join(films, 'shot.png'); await page.mouse.move(2, 400); await page.waitForTimeout(500); await page.screenshot({ path: png }); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-vf', 'scale=1440:-2', '-q:v', '3', path.join(ROOT, 'app/docs', `${name}.jpg`)]); };
try {
  await call('/api/films', 'POST', { title: 'My product', preset: 'product' }); await page.setViewportSize({ width: 1440, height: 810 }); await load();   // a preset film: these pictures go to everyone
  const s = await button('Scene Result').boundingBox(); await page.mouse.click(s.x + s.width - 8, s.y + 8); await page.waitForTimeout(400); await page.keyboard.press('Escape'); await take('film');
  const n = await button('Scene Name').boundingBox(); await page.mouse.click(n.x + n.width - 8, n.y + 8); await page.waitForTimeout(400); await page.keyboard.press('Escape');
  const r = await page.locator('.cover').boundingBox(); await page.mouse.click(r.x + (960 / 1920) * r.width, r.y + (540 / 1080) * r.height); await take('text');
  await page.locator('.cue[aria-label^="Effect"]').first().press('Enter'); await take('sound');
  const agent = [{ id: 1, at: new Date().toISOString(), state: 'done', text: '', images: [], notes: [{ id: 1, text: 'Let the dot land with the word' }], answers: { 1: 'The dot now lands together with the last word.' }, reply: 'The dot now lands together with the last word.', error: null, model: 'Opus 5.6', seconds: 21, changed: true }];
  await call('/api/notes', 'POST', { frame: 60, source: 60, scene: 'Name', text: 'Let the dot land with the word' }); const notes = path.join(films, 'my-product/notes/notes.json'), [one] = JSON.parse(fs.readFileSync(notes, 'utf8')); fs.writeFileSync(notes, JSON.stringify([{ ...one, reply: agent[0].reply }])); fs.writeFileSync(path.join(films, 'my-product/chat.json'), JSON.stringify(agent));
  await load(); const m = await button('Scene Result').boundingBox(); await page.mouse.click(m.x + m.width - 8, m.y + 8); await page.waitForTimeout(400); await button('Chat').click(); const q = await page.locator('.cover').boundingBox(); await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await page.locator('#note-text').fill('Make this move a little slower'); await page.getByRole('button', { name: /^Model/ }).waitFor(); await take('chat');
  await button('Board').click(); for (const [kind, title, text] of [['note', 'Main idea', 'One dot carries the whole video.'], ['prompt', 'Opening', 'Make the first second faster and start on the dot.'], ['reference', 'Reference', 'The calm one-take product videos we studied.']]) { await button(`Add ${kind}`).click(); const c = page.locator('.card').last(); await c.getByLabel('Title').fill(title); await c.getByLabel('Text').fill(text); }
  for (const [a, b] of [[0, 1], [1, 2]]) { await page.locator('.port').nth(a).click(); await page.locator('.port').nth(b).click(); } await take('board');
  await button('Video').click(); await button('New video').click(); await page.getByLabel('Name', { exact: true }).fill('Spring launch'); await take('new');
} finally { await end(); }
