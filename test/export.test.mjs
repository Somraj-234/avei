// The video file: size, length, loudness, stopping, never replacing a file.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { begin } from './start.mjs';
const { films, errors, page, start, stop, at, call, load, end, button } = await begin(4690);
const out = (f) => path.join(films, 'spring-launch/out', f);
const wait = async (states, ms = 90000) => { for (const until = Date.now() + ms; Date.now() < until; await page.waitForTimeout(200)) { const j = (await call('/api/export')).data; if (states.includes(j?.state)) return j; if (j?.state === 'failed') throw new Error(j.error); } throw new Error('The export took too long'); };
try {
  await call('/api/films', 'POST', { title: 'Spring launch', preset: 'teaser' }); await load(); const L = 330;
  // 7. a quick look: right length and loudness; stopping leaves no file; nothing is ever replaced
  await button('Export').click(); await button('Quick look').click(); await button('Make a quick look').click(); const done = await wait(['done']); assert.equal(done.file, 'spring-launch-draft-v01.mp4');
  await page.locator('.done video').waitFor(); const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,width,height,nb_read_packets', '-of', 'json', out(done.file)])).streams;
  assert.deepEqual([info[0].codec_name, info[0].width, info[0].height, info[0].nb_read_packets, info[1].codec_name], ['h264', 960, 540, String(L), 'aac']);
  const loud = Number(/I:\s+(-[\d.]+) LUFS\s+Threshold/.exec(spawnSync('ffmpeg', ['-i', out(done.file), '-af', 'ebur128', '-f', 'null', '-']).stderr.toString().split('Summary:')[1])[1]); assert.ok(loud < -12 && loud > -17, `${loud} LUFS`);
  const was = fs.statSync(out(done.file)).mtimeMs; await button('Make a quick look').click(); await wait(['drawing']); assert.equal((await call('/api/export', 'POST', { quality: 'full' })).status, 409); await button('Stop').click(); await wait(['stopped']);
  assert.deepEqual(fs.readdirSync(out('')).filter((f) => f.endsWith('.mp4')), [done.file]); assert.equal(fs.statSync(out(done.file)).mtimeMs, was);
  await button('Make a quick look').click(); assert.equal((await wait(['done'])).file, 'spring-launch-draft-v02.mp4');
  // our own drawing looks the same as Remotion's, and only draws the seconds that changed
  const same = (await call('/api/export')).data; assert.deepEqual([same.drawn, same.all], [0, 11], 'seconds that did not change were drawn again');
  await call('/api/edits', 'PUT', { texts: { 'Your product': { text: 'Other name' } } }); await call('/api/export', 'POST', { quality: 'draft' }); const changed = await wait(['done']); assert.ok(changed.drawn > 0 && changed.drawn < 7, `${changed.drawn} seconds drawn`);
  await stop(at.server); at.server = await start({ DRAW_WITH: 'remotion' }); await call('/api/export', 'POST', { quality: 'draft' }); const slow = await wait(['done']); assert.equal(slow.drawn, undefined);
  const alike = spawnSync('ffmpeg', ['-i', out(changed.file), '-i', out(slow.file), '-filter_complex', '[0:v]settb=1/30,setpts=N[a];[1:v]settb=1/30,setpts=N[b];[a][b]ssim', '-an', '-f', 'null', '-']).stderr.toString(), like = Number(/All:([\d.]+)/.exec(alike)[1]); assert.ok(like > 0.985, `only ${like} alike`); console.log(`alike ${like}, ${changed.seconds} s against ${slow.seconds} s`);
  // and has the same colours: the empty paper in a corner (Chrome itself rounds one step differently), and the colour labels of the file
  const paper = (f) => /[YUV]AVG=[\s\S]*/.exec(spawnSync('ffmpeg', ['-v', 'error', '-ss', '9', '-i', out(f), '-frames:v', '1', '-vf', 'crop=20:20:4:4,signalstats,metadata=print:file=-', '-f', 'null', '-']).stdout.toString())[0].match(/(?<=[YUV]AVG=)[\d.]+/g).map(Number), label = (f) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=color_range,color_space,color_transfer,color_primaries', '-of', 'csv=p=0', out(f)]).toString().trim();
  const [a, b] = [paper(changed.file), paper(slow.file)]; assert.ok(a.every((v, i) => Math.abs(v - b[i]) <= 1), `${a} against ${b}`); assert.equal(label(changed.file), label(slow.file));
  assert.equal((await call('/api/show', 'POST', { file: '../film.ts' })).status, 404);
  assert.deepEqual(errors, []);
} finally { await end(); }
