// The board and the library.
import assert from 'node:assert/strict';
import { begin } from './start.mjs';

const { errors, page, call, load, json, end, button } = await begin(4694), settled = () => page.waitForTimeout(900);
try {
  await load();
  // 5. the board: add, write, link, move, a picture, all there after a reload
  await button('Board').click(); await button('Add note').click(); await page.locator('.card input').fill('Idea'); await button('Add prompt').click(); await page.locator('.card').nth(1).getByLabel('Title').fill('Hook'); await page.locator('.card').nth(1).getByLabel('Text').fill('Make the first second faster');
  await page.locator('.board input[type=file]').setInputFiles({ name: 'ref.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }); await page.locator('.card').nth(2).waitFor();
  const port = await page.locator('.card').first().locator('.port').boundingBox(), to = await page.locator('.card').nth(1).boundingBox(); await page.mouse.move(port.x + port.width / 2, port.y + port.height / 2); await page.mouse.down(); await page.mouse.move(to.x + 60, to.y + 10, { steps: 5 }); await page.mouse.up();
  const top = await page.locator('.card-top').first().boundingBox(); await page.mouse.move(top.x + 20, top.y + 8); await page.mouse.down(); await page.mouse.move(top.x + 70, top.y + 208, { steps: 5 }); await page.mouse.up(); await settled();
  const b = json('sample/board.json'); assert.deepEqual(b.cards.map((c) => [c.type, c.title]), [['note', 'Idea'], ['prompt', 'Hook'], ['image', 'ref.png']]); assert.deepEqual(b.links, [[b.cards[0].id, b.cards[1].id]]); assert.equal(b.cards[0].y, 290);
  await page.reload(); await button('Board').click(); await page.locator('.card').nth(2).waitFor(); assert.equal(await page.locator('.link-line').count(), 1); await page.waitForFunction(() => document.querySelector('.card img')?.naturalWidth === 1);
  await button('Delete Idea').click(); await settled(); assert.deepEqual([json('sample/board.json').cards.length, json('sample/board.json').links.length], [2, 0]);
  assert.equal((await call('/api/board', 'PUT', { cards: [{ id: 'x', type: 'note', x: 0, y: 0, src: 'javascript:alert(1)' }], links: [] })).status, 400);

  // 6. the library: every tab has things, search finds, one goes onto the board; other files stay closed
  await button('Library').click();
  for (const tab of ['References', 'Resources', 'Assets', 'Glossary', 'Storyboards']) { await button(tab).click(); await page.locator('.shelf [data-item]').first().click(); await page.locator('.reader').waitFor(); assert.equal(await page.locator('.shelf .error').count(), 0, tab); }
  await button('Glossary').click(); await page.locator('.shelf li', { hasText: /match cut/i }).first().waitFor(); const all = await page.locator('.shelf li').count(); await page.locator('#find').fill('match cut'); assert.ok(await page.locator('.shelf li').count() > 0 && await page.locator('.shelf li').count() < all);
  await page.locator('.shelf li button').first().click(); await button('Put on the board').click(); await button('On the board').waitFor(); assert.equal(json('sample/board.json').cards.length, 3);
  for (const bad of ['../../../server.mjs', '..%2f..%2fserver.mjs', 'nope']) assert.ok((await call(`/library/${bad}`)).status >= 400, bad);
  for (const bad of ['..%2fsrc%2ffilm.ts', '..%2f..%2f..%2fpackage.json']) assert.equal((await call(`/out/${bad}`)).status, 404);
  assert.deepEqual(errors, []);
} finally { await end(); }
