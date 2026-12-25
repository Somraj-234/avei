// Making sounds (earshot, and ElevenLabs against a fake server: no real credits are ever spent here).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { begin } from './start.mjs';

const asked = []; let answer = 200;
const mp3 = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=d=1', '-f', 'mp3', '-']);
const eleven = http.createServer(async (req, res) => { let b = ''; for await (const c of req) b += c; asked.push({ url: req.url, key: req.headers['xi-api-key'], ...JSON.parse(b) }); res.writeHead(answer, { 'content-type': answer === 200 ? 'audio/mpeg' : 'application/json' }); res.end(answer === 200 ? mp3 : '{"detail":{"message":"quota exceeded"}}'); }).listen(4696);
const { sample, errors, page, call, load, json, end, button } = await begin(4697, { ELEVENLABS_URL: 'http://localhost:4696', ELEVENLABS_API_KEY: 'test-key' });
const settled = () => page.waitForTimeout(900), audio = () => json('sample/edits.json').audio;
try {
  await load();
  // 1. type to get a sound, use it
  await page.locator('.cue[aria-label^="Effect land"]').first().press('Enter'); await page.getByText('Make a new sound').click(); await page.getByLabel('What should it sound like?').fill('a soft whoosh'); await button('Make it').click(); await page.locator('.made').waitFor({ timeout: 30000 }); await button('Use it').click(); await settled();
  const kept = audio().cues.land.file; assert.match(kept, /^audio\/[\w-]+\.wav$/); assert.ok(fs.statSync(path.join(sample, 'public', kept)).size > 1000);
  await button('Undo').click(); await settled(); assert.equal(audio()?.cues, undefined);
  // 2. new sounds for all effects
  await button('Make new sounds for every effect, automatically').click(); await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.innerText.startsWith('Make new sounds')), null, { timeout: 180000 }); await settled();   // about 15 sounds, 4 to 11 s each
  const kinds = new Set((await page.locator('.cue').evaluateAll((all) => all.map((c) => c.getAttribute('aria-label').split(' ')[1])))); assert.deepEqual(new Set(Object.keys(audio().cues)), kinds); assert.equal(await page.locator('.side .error').count(), 0);
  // 3. ElevenLabs: nothing is asked for before the cost is confirmed; a refusal is shown
  await page.locator('.voice[aria-label^="Voice"]').first().click(); await page.getByText('Make a new voice-over').click(); await page.getByLabel('Say this line in a new voice-over').fill('Hello there.'); await button('Make it').click(); await page.locator('.cost').waitFor(); assert.equal(asked.length, 0);
  assert.equal((await call('/api/make-sound', 'POST', { engine: 'elevenlabs', kind: 'voice', text: 'Hello there.', credits: 5 })).status, 409); assert.equal(asked.length, 0);
  await button('Spend 12 credits').click(); await page.locator('.made').waitFor(); assert.equal(asked.length, 1); assert.equal(asked[0].text, 'Hello there.'); assert.equal(asked[0].key, 'test-key'); assert.match(asked[0].url, /^\/text-to-speech\//);
  await button('Use it').click(); await settled(); const line = Object.values(audio().lines)[0]; assert.match(line.file, /^audio\/hello-there\.mp3$/); assert.ok(Math.abs(line.seconds - 1) < 0.1);
  answer = 401; await button('Make it').click(); await button('Spend 12 credits').click(); await page.locator('.maker .error').waitFor(); assert.match(await page.locator('.maker .error').innerText(), /quota exceeded/);
  assert.ok(!JSON.stringify((await call('/api/make-sound')).data).includes('test-key'));
  // 4. in a low window nothing in the side panel lies over something else
  await page.setViewportSize({ width: 1280, height: 560 }); await page.locator('.cue').first().press('Enter'); await settled();
  const over = await page.locator('.side').evaluate((side) => { const all = [...side.querySelectorAll('button, p, label, textarea, .dialkit-slider')].filter((e) => e.checkVisibility() && e.offsetParent && !e.closest('.dialkit-root') || e.checkVisibility() && e.matches('.dialkit-root button')), hit = []; for (const x of all) for (const y of all) if (x !== y && !x.contains(y) && !y.contains(x)) { const p = x.getBoundingClientRect(), q = y.getBoundingClientRect(); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 3 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 3) hit.push(`${x.innerText} / ${y.innerText}`); } return hit; }); assert.deepEqual(over, []);
  await page.setViewportSize({ width: 1536, height: 730 });
  assert.deepEqual(errors, []);
} finally { await end(); eleven.close(); }
