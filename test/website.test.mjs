// The website: what is committed in site/ is what web/ makes, every link leads somewhere, and the small editor does what it says.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright-core';
import { makeSite, serve } from '../tools/build-site.mjs';

const SITE = path.join(import.meta.dirname, '../site'), files = await makeSite(), same = (s) => s.replaceAll('\r\n', '\n');
test('site/ is up to date (npm run site)', () => { for (const [name, text] of Object.entries(files)) assert.equal(same(fs.readFileSync(path.join(SITE, name), 'utf8')) === same(text), true, name); });
test('links, headings and data', () => {
  const pages = Object.entries(files).filter(([n]) => n.endsWith('.html')), ids = (html) => [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  for (const [name, html] of pages) {
    assert.equal(html.match(/<h1/g).length, 1, name); assert.equal(new Set(ids(html)).size, ids(html).length, `an id twice in ${name}`);
    for (const [, json] of html.matchAll(/application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
    for (const [, url] of html.matchAll(/(?:href|src|poster)="(\/[^"]*|#[^"]*)"/g)) {
      const at = new URL(url, `http://x/${name.replace('index.html', '')}`), file = `${at.pathname.slice(1)}${at.pathname.endsWith('/') ? 'index.html' : ''}`;
      assert.ok(file in files || fs.existsSync(path.join(SITE, file)), `${name}: ${url}`); if (at.hash) assert.ok(ids(files[file]).includes(at.hash.slice(1)), `${name}: ${url}`);
    }
  }
});
test('what search engines and AI tools read', () => {
  const graph = (html) => JSON.parse(/application\/ld\+json">(.*?)<\/script>/.exec(html)[1])['@graph'], home = files['index.html'], faq = graph(home).find((x) => x['@type'] === 'FAQPage').mainEntity;
  for (const [, url, on] of files['sitemap.xml'].matchAll(/<loc>https:\/\/[^/]+\/(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)) { const all = graph(files[`${url}index.html`]); assert.ok(all.some((x) => x['@type'] === 'Organization'), url); assert.equal(all.find((x) => x['@type'] === 'WebPage').dateModified, on); assert.match(on, /^\d{4}-\d\d-\d\d$/); }
  assert.equal(files['sitemap.xml'].match(/<lastmod>/g).length, files['sitemap.xml'].match(/<loc>/g).length);
  for (const { name, acceptedAnswer: { text } } of faq) { assert.ok(home.includes(`<h3>${name}</h3>`), name); assert.doesNotMatch(text, /\]\(|https:/); }
  const about = /name="description" content="([^"]*)"/.exec(home)[1]; assert.ok(about.length >= 50 && about.length <= 160);
  for (const [name, text] of Object.entries(files)) assert.doesNotMatch(text.replace(/<code>Film editor<\/code>/, ''), /film editor\b/i, `the old name in ${name}`);
});
test('in the browser', async (t) => {
  const server = await serve(0), url = `http://localhost:${server.address().port}`, browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), problems = [];
  // a stand-in for the editor, that can be there or not. A real one on port 4600 refuses this page (frame-ancestors), as it should
  let up = false, hello = true; const editor = http.createServer((req, res) => (up ? res.setHeader('content-type', 'text/html').end(`<h1>The editor</h1>${hello ? "<script>parent.postMessage('film-editor', '*')</script>" : ''}`) : req.socket.destroy())); await new Promise((r) => editor.listen(0, '127.0.0.1', r)); const port = editor.address().port;
  const open = async (where = '/', options = {}) => { const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options }); page.setDefaultTimeout(8000); page.on('console', (m) => { if (!/ERR_EMPTY_RESPONSE|ERR_CONNECTION|ERR_UNSAFE_PORT|frame-ancestors/.test(m.text())) problems.push(m.text()); }); page.on('pageerror', (e) => problems.push(e.message)); await page.goto(url + where); return page; };
  try {
    await Promise.all([
      t.test('the small editor', async () => {
        const page = await open(), title = page.locator('[data-item="title"]'), button = (name) => page.locator('.mini').getByRole('button', { name, exact: true });
        await page.locator('[data-pick="title"]').click(); assert.equal(await button('Play').count(), 1); assert.equal(await page.locator('[data-chosen]').isVisible(), true);
        await page.getByLabel('Wording').fill('W'.repeat(24)); const [a, b] = [await title.boundingBox(), await page.locator('.stage').boundingBox()]; assert.ok(a.x >= b.x && a.x + a.width <= b.x + b.width, 'the longest title fits');
        await button('Undo').click(); assert.equal(await title.textContent(), 'Meet your next video'); assert.equal(await button('Undo').isDisabled(), true);
        await page.locator('.scenes button').nth(2).click(); assert.equal(await page.locator('[data-time]').textContent(), '0:06.0'); assert.equal(await page.locator('[data-scene]').textContent(), 'Result');
        await page.getByRole('tab', { name: 'Chat' }).click(); await page.locator('[data-ask]').first().dblclick(); await page.locator('.theirs').waitFor(); assert.equal(await page.locator('.mine').count(), 1); assert.equal(await page.locator('[data-notes] i').count(), 1);
        assert.equal(await page.locator('.film').evaluate((e) => e.style.getPropertyValue('--dot')), '#f0531c');
        await button('Play').click(); await page.waitForTimeout(700); assert.notEqual(await page.locator('[data-time]').textContent(), '0:06.0');
      }),
      t.test('opening the real editor', async () => {
        const page = await open('/'); await page.locator('.hero-row a[href="/editor/"]').click(); await page.waitForURL('**/editor/');
        await page.goto(`${url}/editor/?port=${port}`); await page.getByText('It is not running yet').waitFor(); assert.equal(await page.locator('.real').count(), 0);
        up = true; await page.getByRole('button', { name: 'Try again' }).click(); await page.frameLocator('.real').getByText('The editor').waitFor(); assert.equal(await page.locator('.real').count(), 1);
        await page.waitForTimeout(6500); assert.equal(await page.locator('.is-silent').count(), 0); hello = false; await page.reload(); await page.locator('.is-silent').waitFor(); assert.equal(await page.locator('[data-direct]').isVisible(), true);
      }),
      t.test('pictures draw again, and the sound plays', async () => {
        const page = await open(), cell = page.locator('[data-see]', { has: page.locator('[data-hear]') }), last = () => cell.locator('.wave').last().evaluate((e) => ({ at: e.getAnimations()[0].currentTime, state: e.getAnimations()[0].playState }));
        await cell.scrollIntoViewIfNeeded(); await page.waitForTimeout(2300); assert.equal((await last()).state, 'finished');
        await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300); assert.deepEqual(await last(), { at: 0, state: 'paused' });
        await cell.scrollIntoViewIfNeeded(); await page.waitForTimeout(500); assert.equal((await last()).state, 'running');
        await page.waitForTimeout(2000); const [got] = await Promise.all([page.waitForResponse('**/tap.mp3'), page.locator('[data-hear]').click()]); assert.ok(got.ok()); await cell.locator('.wave').last().evaluate(async (e) => { const until = performance.now() + 5000; while (e.getAnimations()[0].playState !== 'running') { if (performance.now() > until) throw new Error('the bars did not move with the sound'); await new Promise(requestAnimationFrame); } });
      }),
      t.test('light, dark and small', async () => {
        const page = await open('/', { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, colorScheme: 'light' }), back = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        const before = await back(); await page.locator('.top [data-theme-button]').click(); assert.notEqual(await back(), before); await page.reload(); assert.notEqual(await back(), before);
        for (const where of ['/', '/docs/', '/blog/', '/blog/how-we-made-exports-faster-than-remotion/', '/editor/?port=1', '/404.html']) { await page.goto(url + where); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360, where); }
        await page.goto(url); for (const e of await page.locator('[data-see]').all()) { await e.scrollIntoViewIfNeeded(); await page.waitForFunction((n) => n.classList.contains('is-seen'), await e.elementHandle()); }
      }),
      t.test('the list at the side shows the part you read', async () => {
        const page = await open('/docs/', { viewport: { width: 1440, height: 600 } }), marked = page.locator('.docs nav [aria-current]');
        for (const where of ['/docs/', '/blog/how-we-made-exports-faster-than-remotion/']) {
          await page.goto(url + where); assert.equal(await marked.count(), 1);
          for (const link of await page.locator('.docs nav a').all()) { await link.click(); await page.waitForFunction((h) => document.querySelector('.docs nav [aria-current]').getAttribute('href') === h, await link.getAttribute('href')); assert.equal(await marked.count(), 1); }
          await page.evaluate(() => scrollTo(0, 0)); await page.waitForFunction(() => document.querySelector('.docs nav a').hasAttribute('aria-current')); const [a, l] = [await marked.boundingBox(), await page.locator('.docs nav ul').boundingBox()]; assert.ok(a.y >= l.y - 1 && a.y + a.height <= l.y + l.height + 1, 'the marked link is in view');
        }
      }),
      t.test('the ball in the export post', async () => {
        const page = await open('/blog/how-we-made-exports-faster-than-remotion/'), ball = page.locator('.ball-stage i'), before = await ball.boundingBox(), stage = await page.locator('.ball-stage').boundingBox();
        await page.getByLabel('Frame number').fill('60'); assert.equal(await page.locator('.ball-stage output').textContent(), 'frame 60\nx = 500'); const after = await ball.boundingBox(); assert.ok(after.x > before.x && after.x + after.width <= stage.x + stage.width + 1);
      }),
      t.test('the video and the reel', async () => {
        const page = await open(); await page.locator('[data-chapter="66"]').click(); await page.waitForFunction(() => document.querySelector('[data-video]').currentTime > 66); assert.equal(await page.locator('[data-chapter="66"]').getAttribute('aria-current'), 'true'); assert.equal(await page.locator('.reel.is-on').count(), 1);
        await page.locator('.reel a').last().click(); await page.waitForTimeout(400); assert.ok((await page.locator('#start').boundingBox()).y < 900);
      }),
    ]);
    assert.deepEqual(problems, []);
  } finally { await browser.close(); for (const s of [server, editor]) { s.closeAllConnections(); s.close(); } }
});
