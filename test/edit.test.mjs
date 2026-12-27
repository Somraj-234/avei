// Notes, text, background, sound and sizes, on the sample film.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { begin } from './start.mjs';

const only = process.argv[2];   // a = notes and text, b = background, sound and sizes; without it both, one after the other
const { url, sample, errors, page, start, stop, at: run, end } = await begin(only === 'b' ? 4688 : 4699), dir = path.join(sample, 'notes'), file = path.join(dir, 'notes.json'), editsFile = path.join(sample, 'edits.json');
const saved = () => JSON.parse(fs.readFileSync(file, 'utf8'));
try {
  await page.goto(url); await page.waitForSelector('.scene'); await page.waitForTimeout(1500);
  const clickFilm = async (x, y) => { const r = await page.locator('.cover').boundingBox(); await page.mouse.click(r.x + (x / 1920) * r.width, r.y + (y / 1080) * r.height); };
  const rows = await page.locator('.rows').boundingBox(), scene = page.locator('.scene', { hasText: 'Base design' });
  const b = await scene.boundingBox(); await page.mouse.click(b.x + b.width - 6, rows.y + 8); await page.waitForTimeout(500);

  const settled = () => page.waitForTimeout(1000), dial = (label) => page.getByRole('slider', { name: label, exact: true }), setDial = async (label, n) => { await dial(label).press('Enter'); await page.getByLabel(`${label} value`, { exact: true }).locator("visible=true").fill(String(n)); await page.keyboard.press('Enter'); }, open = (group) => page.locator('.dialkit-folder-header', { hasText: group }).click();
  if (only !== 'b') {
  // 1. click the caption, write, attach, save
  await clickFilm(200, 945);
  assert.equal(await page.locator('.panel .label').innerText(), 'Under it is a plain base design.');
  await page.getByRole('button', { name: 'Chat', exact: true }).click(); assert.equal(await page.locator('.pinned .label').innerText(), 'Under it is a plain base design.'); await page.locator('#note-text').fill('Make this bigger');
  await page.locator('.clip input').setInputFiles({ name: 'ref.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') });
  await page.waitForSelector('.composer .images img');

  // 2. the server is off: the text must survive, then save
  await stop(run.server); await page.getByRole('button', { name: 'Add note' }).click(); await page.waitForSelector('.chat > .error');
  assert.equal(await page.locator('#note-text').inputValue(), 'Make this bigger');
  run.server = await start(); await page.locator('#note-text').press('Control+Enter'); await page.waitForSelector('.note');
  const [n] = saved();
  assert.equal(n.item.values.size, '32px'); assert.match(n.item.source, /Sample\.tsx:\d+$/); assert.ok(Math.abs(n.item.box.x - 64) <= 1);
  assert.ok(fs.existsSync(path.join(dir, n.images[0])));

  // 3. Claude answers in the file; the page keeps the answer when the user then edits
  fs.writeFileSync(file, JSON.stringify([{ ...n, reply: 'Now 40px.' }]));
  await page.getByRole('button', { name: 'Edit note 1' }).click(); await page.locator('#edit-1').fill('Bigger please'); await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForSelector('.reply'); assert.equal(saved()[0].text, 'Bigger please'); assert.equal(saved()[0].reply, 'Now 40px.');

  // 4. move away, come back through the pin
  await page.mouse.click(rows.x + 5, rows.y + 8); assert.equal(await page.locator('.outline').count(), 0);
  await page.locator('.pin').click(); assert.equal(await page.locator('.outline').count(), 1);

  // 5. done, reopen, delete
  await page.getByRole('button', { name: 'Mark done' }).click(); await page.waitForSelector('.pin.is-done');
  await page.getByRole('button', { name: 'Reopen' }).click(); await page.waitForSelector('.pin:not(.is-done)');
  await page.getByRole('button', { name: 'Delete' }).click(); await page.waitForSelector('.pin', { state: 'detached' }); assert.deepEqual(saved(), []);

  // the film must look the same whatever the editor's theme is; the choice survives a reload
  const film = () => page.locator('.stage').evaluate((e) => { const { color, font, colorScheme, lineHeight, boxSizing } = getComputedStyle(e); return { color, font, colorScheme, lineHeight, boxSizing }; });
  const light = await film(), was = await page.evaluate(() => document.documentElement.dataset.theme);
  assert.equal(light.color, 'rgb(0, 0, 0)'); assert.equal(light.lineHeight, 'normal');
  await page.getByRole('button', { name: /^Use the (dark|light) look/ }).click(); assert.deepEqual(await film(), light);
  await page.reload(); await page.waitForSelector('.scene'); assert.notEqual(await page.evaluate(() => document.documentElement.dataset.theme), was);

  // 7. text: change it, undo, redo, come back after a reload, reset
  const texts = () => JSON.parse(fs.readFileSync(editsFile, 'utf8')).texts;
  const caption = 'Under it is a plain base design.', shown = () => page.locator(`.stage [data-text="${caption}"]`).evaluate((e) => [e.textContent, getComputedStyle(e).fontSize, getComputedStyle(e).color]);
  const again = async () => { const s = await page.locator('.scene', { hasText: 'Base design' }).boundingBox(); await page.mouse.click(s.x + s.width - 6, rows.y + 8); await page.waitForTimeout(1000); await clickFilm(200, 945); };
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await again(); await page.getByRole('textbox', { name: 'Wording' }).fill('A plain design.'); await dial('Size').focus(); assert.equal((await shown())[0], 'A plain design.');   // leaving the box applies it at once
  await settled(); await setDial('Size', 48); await page.getByLabel('Colour color value').fill('#1f5eff'); await page.keyboard.press('Enter'); await settled();
  assert.deepEqual(await shown(), ['A plain design.', '48px', 'rgb(31, 94, 255)']); assert.deepEqual(texts(), { [caption]: { text: 'A plain design.', scale: 1.5, color: '#1f5eff' } });
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Undo' }).click();
  await settled(); assert.deepEqual(await shown(), [caption, '32px', 'rgb(33, 32, 28)']); assert.deepEqual(texts(), {});
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Redo' }).click();
  await settled(); await page.reload(); await page.waitForSelector('.scene'); await page.waitForTimeout(1000); await again();
  assert.equal(await dial('Size').getAttribute('aria-valuenow'), '48'); assert.equal((await shown())[0], 'A plain design.');
  await open('Position'); await setDial('Left / right', 1500); await setDial('Size', 96); await page.getByRole('textbox', { name: 'Wording' }).fill('A plain design that is far too long for this place in the video'); await settled();
  await page.waitForSelector('.panel .error[role=status]');   // warns that it leaves the frame
  await page.getByRole('button', { name: 'Reset this text' }).click(); await settled(); assert.deepEqual(texts(), {});
  // sliders: the arrow keys turn the dial and not the film, and one drag is one undo step; the font list and a see-through colour are saved
  const time = await page.locator('.time strong').innerText(); await dial('Size').press('ArrowRight'); assert.equal((await shown())[1], '33px'); assert.equal(await page.locator('.time strong').innerText(), time);
  await open('Font and spacing'); await page.waitForTimeout(400); await dial('Line height').scrollIntoViewIfNeeded(); const d = await dial('Line height').boundingBox(); await page.mouse.move(d.x + 100, d.y + 18); await page.mouse.down(); await page.mouse.move(d.x + 150, d.y + 18, { steps: 5 }); await page.mouse.move(d.x + 200, d.y + 18, { steps: 5 }); await page.mouse.up();
  await settled(); assert.ok(texts()[caption].line > 1.5); await page.getByRole('button', { name: 'Undo' }).click(); await settled(); assert.equal(texts()[caption].line, undefined);
  await page.getByRole('button', { name: /^Font Original/ }).click(); await page.getByRole('option', { name: 'Newsreader' }).or(page.locator('.dialkit-select-option', { hasText: 'Newsreader' })).first().click(); await page.getByLabel('Colour color value').fill('#1f5eff80'); await page.keyboard.press('Enter'); await settled();
  assert.equal(texts()[caption].font, 'Newsreader'); assert.equal(texts()[caption].color, '#1f5eff80'); await page.getByRole('button', { name: 'Reset this text' }).click(); await settled(); assert.deepEqual(texts(), {});
  // a typed prompt: wording that fits restarts the film in place, wording that cannot fit is refused and not saved
  await page.mouse.click(rows.x + (400 / 1800) * rows.width, rows.y + 8); await page.waitForTimeout(500); await clickFilm(700, 560); const at = await page.locator('.time strong').innerText();
  await page.getByRole('textbox', { name: 'Wording' }).fill('Plan a loud week in the city.'); await settled(); for (let i = 0; i < 40 && !Object.keys(texts()).length; i++) await page.waitForTimeout(100); assert.equal(Object.values(texts())[0].text, 'Plan a loud week in the city.'); assert.equal(await page.locator('.time strong').innerText(), at);
  await page.getByRole('textbox', { name: 'Wording' }).fill('Plan a week. '.repeat(40)); await page.waitForSelector('#words-problem'); await settled(); assert.equal(Object.values(texts())[0].text, 'Plan a loud week in the city.');

  await page.locator('#words').fill('Plan a loud week in the city.'); await page.getByRole('button', { name: 'Reset this text' }).click(); await settled(); await page.getByRole('button', { name: 'Close', exact: true }).click();
  }
  if (only !== 'a') {
  const go = await page.locator('.scene', { hasText: 'Prompt' }).boundingBox(); await page.mouse.click(go.x + go.width / 2, rows.y + 8); await page.waitForTimeout(500);
  // 8. background: the whole film, one scene, an SVG, a pattern, undo, reset
  const saw = () => JSON.parse(fs.readFileSync(editsFile, 'utf8')).backgrounds ?? {}, paper = () => page.evaluate(() => getComputedStyle(document.querySelector('.stage svg[style*="opacity"]')?.parentElement ?? document.body).backgroundColor);
  await page.getByRole('button', { name: 'Background', exact: true }).click();
  await page.getByLabel('Colour color value', { exact: true }).fill('#dfe8ff'); await page.keyboard.press('Enter'); await settled(); assert.deepEqual(saw(), { film: { color: '#dfe8ff' } });
  const choose = async (row, option) => { await page.getByRole('button', { name: new RegExp(`^${row}`) }).click(); await page.locator('.dialkit-select-option', { hasText: option }).click(); await settled(); };
  await open('Moving pattern'); await open('Picture or SVG'); await page.waitForTimeout(400); await choose('Pattern', 'Waves'); assert.equal(saw().film.pattern, 'waves'); assert.equal(await paper(), 'rgb(223, 232, 255)');
  await page.getByRole('radio', { name: 'Scene' }).click(); await page.getByRole('button', { name: /^Choose picture/ }).click();
  await page.locator('.dialkit-image-file').setInputFiles({ name: 'a.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><script>1</script><circle cx="40" cy="40" r="20" fill="red"/></svg>') }); await settled();
  assert.equal(saw()['scene:Prompt'].image, 'picture-1.svg'); assert.equal(saw()['scene:Prompt'].color, '#dfe8ff'); assert.equal(saw().film.image, undefined);
  await page.waitForFunction(() => [...document.querySelectorAll('.stage img')].some((i) => i.src.endsWith('picture-1.svg') && i.naturalWidth === 80));
  await choose('Fit', 'Repeat'); await choose('Movement', 'Drift'); assert.equal(saw()['scene:Prompt'].move, 'drift');
  await page.getByRole('button', { name: 'Undo' }).click(); await settled(); assert.equal(saw()['scene:Prompt'].move, undefined);
  await page.getByRole('button', { name: /^Remove this scene/ }).click(); await settled(); assert.deepEqual(Object.keys(saw()), ['film']);
  await page.getByRole('radio', { name: 'Video' }).click(); await page.getByRole('button', { name: 'Reset the background' }).click(); await settled(); assert.deepEqual(saw(), {});
  const bad = async (b) => (await fetch(`${url}/api/edits`, { method: 'PUT', body: JSON.stringify({ texts: {}, backgrounds: { film: b } }) })).status;
  assert.deepEqual(await Promise.all([bad({ image: '../notes.json' }), bad({ color: 'url(x)' }), bad({ size: 99 }), bad({ nope: 1 })]), [400, 400, 400, 400]);

  // 9. sound: music, one voice line, all effects of a kind and one of them, your own file, undo
  const heard = () => JSON.parse(fs.readFileSync(editsFile, 'utf8')).audio, wav = Buffer.alloc(44 + 88200); wav.write('RIFF', 0); wav.writeUInt32LE(36 + 88200, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(44100, 24); wav.writeUInt32LE(88200, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(88200, 40);
  const panel = page.locator('.side'), own = async (row) => { await panel.getByRole('button', { name: new RegExp(`^${row}`) }).click(); const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.dialkit-select-option', { hasText: 'Add your own' }).click()]); await chooser.setFiles({ name: 'My Sound!.wav', mimeType: 'audio/wav', buffer: wav }); await settled(); };
  await page.getByRole('button', { name: 'Close', exact: true }).click(); await panel.getByRole('button', { name: 'Music', exact: true }).click(); await open('Start and fades'); await setDial('Volume %', 50); await setDial('Fade out (s)', 3); await settled(); assert.deepEqual(heard(), { music: { volume: 0.5, fadeOut: 3 } });
  await page.locator('.voice[aria-label^="Voice"]').nth(2).click(); await own('Recording'); assert.deepEqual(heard().lines, { v03: { file: 'audio/my-sound.wav', seconds: 1 } });
  // every effect can be reached with the mouse, also where they sit close together
  for (const cue of await page.locator('.cue').all()) { const r = await cue.boundingBox(); let hit = false; for (let i = 0; i < 4 && !hit; i++) { await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); hit = await cue.getAttribute('aria-pressed') === 'true'; } assert.ok(hit, await cue.getAttribute('aria-label')); }
  await page.keyboard.press('Space'); await page.getByRole('button', { name: 'Pause' }).waitFor(); await page.keyboard.press('Space'); await page.getByRole('button', { name: 'Play', exact: true }).waitFor();
  await page.locator('.cue[aria-label^="Effect land"]').nth(1).press('Enter'); await setDial('Volume %', 0); await settled(); assert.deepEqual(heard().cues, { land: { volume: 0 } });
  await page.getByRole('radio', { name: 'This one' }).click(); await setDial('Volume %', 120); await open('Speed and moment'); await setDial('Earlier / later (s)', 0.5); await settled(); assert.deepEqual(heard().cues, { land: { volume: 0 }, 'land#2': { volume: 1.2, shift: 0.5 } });
  await page.getByRole('button', { name: 'Undo' }).click(); await settled(); assert.equal(heard().cues['land#2'].shift, undefined);
  await page.getByRole('radio', { name: /^All \d/ }).click(); await page.getByRole('button', { name: 'Reset this effect' }).click(); await settled(); assert.equal(heard().cues, undefined);
  const loud = async (a) => (await fetch(`${url}/api/edits`, { method: 'PUT', body: JSON.stringify({ texts: {}, audio: a }) })).status;
  assert.deepEqual(await Promise.all([loud({ music: { file: 'sfx/../../notes.wav' } }), loud({ music: { volume: 9 } }), loud({ other: {} }), loud({ cues: { land: { toString: 1 } } })]), [400, 400, 400, 400]);

  // 10. sizes: the film follows, keeps its shape, comes back after a reload; double click restores
  const size = async () => { const r = await page.locator('.stage').boundingBox(); assert.ok(Math.abs(r.width / r.height - 16 / 9) < 0.01); return Math.round(r.width); };
  const pull = async (part, dx, dy) => { const r = await page.locator(`.splitter.is-${part}`).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(100); };
  const normal = await size(); await pull('foot', 0, 60); const tall = await size(); assert.ok(tall > normal); await pull('foot', 0, -200); await pull('side', -400, 0); const narrow = await size(); assert.ok(narrow < tall);
  await page.reload(); await page.waitForSelector('.scene'); await page.waitForTimeout(500); assert.equal(await size(), narrow);
  await page.locator('.splitter.is-foot').dblclick(); await page.locator('.splitter.is-side').dblclick(); await page.waitForTimeout(100); assert.equal(await size(), normal);

  }
  // 6. a broken notes file is reported, never overwritten
  fs.writeFileSync(file, '[{broken'); const r = await fetch(`${url}/api/notes`, { method: 'POST', body: JSON.stringify({ frame: 1, text: 'x' }) });
  assert.equal(r.status, 500); assert.equal(fs.readFileSync(file, 'utf8'), '[{broken');
  assert.equal((await fetch(`${url}/api/notes`, { headers: { origin: 'http://evil.example' } })).status, 403);
  assert.deepEqual(errors, []);
  console.log('ok: notes, text, background, sound and sizes');
} finally { await end(); }
