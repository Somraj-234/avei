// The page itself: sizes and limits, small windows, full screen, docs, and everything by keyboard alone.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { begin } from './start.mjs';

const { errors, sample, page, call, load, json, end, button } = await begin(4693), key = (k) => page.keyboard.press(k), wait = (ms = 300) => page.waitForTimeout(ms);
const label = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent || '');
const tabTo = async (name, max = 45) => { for (let i = 0; i < max; i++) { await key('Tab'); if (name.test(await label())) return; } assert.fail(`Tab never reached ${name}`); };
const shot = async (name) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }); };
try {
  await load();
  // 1. the side panel and the timeline stop growing, by mouse and by keys, and a smaller window keeps room for the film
  const drag = async (part, dx, dy) => { const r = await page.locator(`.splitter.is-${part}`).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 3 }); await page.mouse.up(); await wait(100); };
  const width = async (s) => (await page.locator(s).boundingBox()).width, height = async (s) => (await page.locator(s).boundingBox()).height;
  await drag('side', -1200, 0); assert.ok(await width('.side') <= 521); await drag('foot', 0, -600); assert.ok(await height('.editor > footer') <= 366); await shot('widest');
  await drag('side', 900, 0); assert.ok(await width('.side') >= 295); for (let i = 0; i < 30; i++) await page.locator('.splitter.is-side').press('ArrowLeft'); assert.ok(await width('.side') <= 521);

  // 2. nothing in the top bar covers anything else, and the page never scrolls sideways
  const clashes = () => page.evaluate(() => { const see = (e) => e.checkVisibility() && !e.closest('[popover], dialog'), all = [...document.querySelectorAll('.editor > header button')].filter(see).map((e) => [e.getAttribute('aria-label') || e.textContent, e.getBoundingClientRect()]), edge = Math.min(innerWidth, document.querySelector('.editor > header').getBoundingClientRect().right), out = []; for (const [a, r] of all) { if (r.right > edge + 1) out.push(`${a} is cut off`); for (const [b, q] of all) if (a !== b && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) out.push(`${a} / ${b}`); } if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll'); return out; });
  for (const w of [1920, 1280, 1024, 970, 800, 390]) { await page.setViewportSize({ width: w, height: 760 }); for (const place of ['Board', 'Library', 'Settings', 'Video']) { await page.locator('header').getByRole('button', { name: place, exact: true }).click(); await wait(80); assert.deepEqual(await clashes(), [], `${place} at ${w}`); if (['Video', 'Library'].includes(place)) await shot(`${place}-${w}`); } }
  await page.setViewportSize({ width: 1536, height: 760 }); await page.locator('.splitter.is-side').dblclick(); await page.locator('.splitter.is-foot').dblclick();
  assert.ok(await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.editor')); return !!s.gridTemplateRows; }));

  // 3. full screen: the button, F, the bar, and back
  const r = await page.locator('main').boundingBox(), f = await page.locator('.full-button').boundingBox(), film = await page.locator('.cover').boundingBox(); assert.ok(film.x + film.width - f.x - f.width < 24 && film.y + film.height - f.y - f.height < 24 && r); await page.locator('.full-button').click(); await page.locator('.full-bar').waitFor(); assert.equal(await page.evaluate(() => document.fullscreenElement?.tagName), 'MAIN'); await page.locator('.seek').fill('900'); await wait(); await shot('full'); await button('Close full screen').click(); await page.locator('.full-bar').waitFor({ state: 'detached' });
  await page.locator('.cover').focus(); await key('f'); await page.locator('.full-bar').waitFor(); await key('f'); await page.locator('.full-bar').waitFor({ state: 'detached' });

  // 4. the film by keyboard: choose an item, change its text, undo; the timeline
  const scene = button('Scene Base design'); await scene.focus(); await key('Enter'); await wait(500); await key('Escape'); for (let i = 0; i < 4; i++) await key('Shift+ArrowRight'); await wait();
  await page.locator('.cover').focus(); let found = false; for (let i = 0; i < 40 && !found; i++) { await key('ArrowDown'); found = await page.locator('#words').count() > 0; } assert.ok(found, 'no text reached with the arrow keys');
  await page.locator('.cover').focus(); await tabTo(/Text|Words|Wording/); 
  const words = page.locator('#words'); await words.focus(); await page.keyboard.type('X'); await wait(900); const changed = Object.values(json('sample/edits.json').texts); assert.equal(changed.length, 1); 
  // a select of the panel by keyboard
  await page.locator('.dialkit-folder-header', { hasText: 'Font and spacing' }).click(); await wait(); const font = page.locator('.side').getByRole('button', { name: /^Weight/ }).first(); await font.focus(); await key('Enter'); await page.locator('.dialkit-select-option').first().waitFor(); await key('Escape'); await wait(); assert.equal(await page.locator('.dialkit-select-option').count(), 0, 'Escape leaves the list open');
  await button('Undo').click(); await wait(900); assert.deepEqual(json('sample/edits.json').texts, {});
  await key('Escape'); await page.locator('.cover').focus(); await tabTo(/^Scene ./, 40); const first = await label(); await key('ArrowRight'); assert.notEqual(await label(), first); await key('End'); assert.equal(await label(), 'Scene End card'); await tabTo(/^Voice/, 5); await tabTo(/^Effect/, 2);

  // 5. the board by keyboard: add, move, link, delete, and undo that keeps what was written after
  await button('Board').focus(); await key('Enter'); await button('Add note').focus(); await key('Enter'); await page.keyboard.type('One'); await button('Add note').focus(); await key('Enter'); await page.keyboard.type('Two'); await key('Escape'); assert.match(await label(), /Note: Two/);
  await key('ArrowDown'); await key('Shift+ArrowDown'); await wait(700); let cards = json('sample/board.json').cards; assert.equal(cards[1].y - cards[0].y, 120);
  await button('Link One to another card').focus(); await key('Enter'); await button('Link Two to another card').focus(); await key('Enter'); await wait(700); assert.equal(json('sample/board.json').links.length, 1);
  await page.locator('.card').first().focus(); await key('Delete'); await wait(100); await page.locator('.card').first().getByLabel('Text').fill('Written after'); assert.equal(await page.getByText('Card deleted.').count(), 0); await key('Escape'); await key('Control+z'); await key('Control+z'); await wait(700); const back = json('sample/board.json'); assert.deepEqual([back.cards.length, back.links.length], [2, 1]); await shot('board');

  // 6. the library: only the video editor skill; sounds play where they are; fonts are shown in their own letters
  await button('Library').click(); await button('Skills').click(); await page.frameLocator('.skills iframe').locator('h1').first().waitFor(); const skills = (await call('/api/library/skills')).data; assert.equal(skills.length, 1); assert.match(skills[0].path, /video-editor/); await shot('skills');
  for (const tab of ['References', 'Resources', 'Glossary', 'Storyboards', 'Assets']) { await button(tab).click(); await page.locator('.group h2').first().waitFor(); assert.deepEqual(await page.locator('.group li strong').evaluateAll((all) => all.map((e) => e.textContent).filter((t) => /^\w:|^…|\\|[0-9a-f]{10}/.test(t))), [], `${tab} shows paths as titles`); await shot(tab); }
  await page.waitForFunction(() => document.querySelector('.letters') && [...document.querySelectorAll('.letters')].every((e) => e.style.fontFamily.includes('library-') && document.fonts.check(`20px ${e.style.fontFamily}`))); assert.equal(await page.locator('.letters').count(), 2);
  const play = page.locator('.sound-play'); await play.nth(0).focus(); await key('Enter'); await page.waitForFunction(() => document.querySelector('.sound-card audio').currentTime > 0.1); assert.equal(await page.locator('.reader').count(), 0); await shot('sounds'); await key('ArrowDown'); await key('Enter'); await page.waitForFunction(() => { const a = document.querySelectorAll('.sound-card audio'); return a[0].paused && !a[1].paused; });
  await page.locator('.tiles button').first().click(); await page.locator('#try-font').waitFor(); await shot('font'); await key('Escape'); await page.locator('#try-font').waitFor({ state: 'detached' });

  // the editor's own font is really used, in both weights
  await page.waitForFunction(() => ['400', '500'].every((w) => [...document.fonts].some((f) => f.family.includes('Open Runde') && f.weight === w && f.status === 'loaded')));

  // 7. docs: every picture is there, the list goes to its part, a button opens the place
  await button('Settings').click(); await page.getByRole('radio', { name: /^Claude Code/ }).waitFor(); await shot('settings'); await button('What it needs').click(); await page.locator('.needs li').first().waitFor(); await shot('needs'); await button('What AVEI is').click(); await page.waitForFunction(() => { const p = [...document.querySelectorAll('.docs-picture')]; p.forEach((i) => { i.loading = 'eager'; }); return p.length === 6 && p.every((i) => i.naturalWidth > 600); });
  await shot('docs-top'); const look = () => page.getByRole('button', { name: /^Use the .* look/ }).click(); await look(); await wait(); await shot('docs-dark'); const place = (n) => page.locator('.places').getByRole('button', { name: n }).click(); await place('Library'); await button('Skills').click(); await wait(500); await shot('skills-dark'); await button('Assets').click(); await wait(500); await shot('assets-dark'); await look(); await button('Settings').click();
  await page.getByRole('navigation', { name: 'Settings' }).getByRole('button', { name: 'Keyboard' }).click(); await wait(500); await page.getByRole('heading', { name: 'Keyboard' }).waitFor(); assert.ok((await page.getByRole('heading', { name: 'Keyboard' }).boundingBox()).y < 500); await shot('docs'); await page.getByRole('button', { name: /^Open the board/ }).first().click(); await page.locator('.board').waitFor();

  // 8. a long chat scrolls in its own list and never makes the page taller than the window
  const tall = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight); assert.equal(await tall(), 0, 'settings');
  await page.setViewportSize({ width: 1536, height: 730 }); for (let i = 0; i < 12; i++) await call('/api/notes', 'POST', { frame: 30, source: 30, scene: 'Sun', text: 'Move this' });
  const kept = `${sample}/notes/notes.json`; fs.writeFileSync(kept, JSON.stringify(JSON.parse(fs.readFileSync(kept, 'utf8')).map((n) => ({ ...n, status: 'done', reply: 'It is in the middle now. '.repeat(12) }))));
  await load(); await button('Chat').click(); await page.locator('.reply').last().waitFor(); assert.ok(await page.locator('.thread').evaluate((e) => e.scrollHeight > 2 * e.clientHeight)); assert.equal(await tall(), 0, 'chat');
  assert.deepEqual(errors, []);
} finally { await end(); }
