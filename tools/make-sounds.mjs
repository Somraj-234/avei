// Makes every sound the presets use, from nothing but this code, so they are free of anyone else's rights: node tools/make-sounds.mjs
// Needs ffmpeg for the two songs. The noise has a fixed seed: the same code gives the same sounds.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SR = 48000, TAU = Math.PI * 2, PRESETS = path.join(path.dirname(import.meta.dirname), 'presets');
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const make = (seconds, fn) => { const out = new Float32Array(Math.round(seconds * SR)); for (let i = 0; i < out.length; i++) out[i] = fn(i / SR, i); return out; };
const mix = (...parts) => { const out = new Float32Array(Math.max(...parts.map((p) => p.length))); for (const p of parts) for (let i = 0; i < p.length; i++) out[i] += p[i]; return out; };
const later = (x, seconds, v = 1) => { const n = Math.round(seconds * SR), out = new Float32Array(x.length + n); for (let i = 0; i < x.length; i++) out[i + n] = x[i] * v; return out; };
/** a tone whose pitch moves: hz(t), with overtones [[times, loudness], …] */
const tone = (seconds, hz, env, over = [[1, 1]]) => { let p = 0; return make(seconds, (t) => { p += (TAU * (typeof hz === 'number' ? hz : hz(t))) / SR; return env(t) * over.reduce((s, [m, a]) => s + a * Math.sin(p * m), 0); }); };
/** air: noise through a band that moves. width: small = whistling, big = open */
const air = (seconds, hz, env, width = 0.9) => { let low = 0, band = 0; return make(seconds, (t) => { const g = 2 * Math.sin((Math.PI * Math.min(9000, hz(t))) / SR); for (let k = 0; k < 2; k++) { low += (g / 2) * band * 2 * 0.5; band += g * 0.5 * (rnd() - low - width * band); } return band * env(t); }); };
const hit = (attack, fall) => (t) => Math.min(1, t / attack) * Math.exp(-Math.max(0, t - attack) / fall), bump = (peak, length, sharp = 2) => (t) => (t < peak ? (t / peak) ** sharp : Math.max(0, (length - t) / (length - peak)) ** sharp), glide = (a, b, s) => (t) => a * (b / a) ** Math.min(1, t / s);

const BELL = [[1, 1], [2.76, 0.35], [5.4, 0.12]];
const SFX = {
  tick: mix(tone(0.07, 2400, hit(0.0008, 0.009)), air(0.07, () => 5200, hit(0.0005, 0.004), 0.7)),
  click: mix(air(0.13, () => 2600, hit(0.0006, 0.006), 0.6), tone(0.13, glide(420, 180, 0.03), hit(0.001, 0.018)), later(air(0.05, () => 3800, hit(0.0006, 0.005), 0.6), 0.055, 0.5)),
  pop: tone(0.2, glide(260, 720, 0.045), hit(0.012, 0.03), [[1, 1], [2, 0.12]]),
  drop: mix(tone(0.22, glide(520, 150, 0.07), hit(0.004, 0.045), [[1, 1], [2, 0.15]]), air(0.22, () => 1800, hit(0.001, 0.008))),
  slide: air(0.32, glide(700, 2600, 0.26), bump(0.2, 0.32, 1.6), 0.8),
  whoosh: air(0.31, glide(3200, 500, 0.3), bump(0.06, 0.31, 1.8), 0.7),
  whoosh_soft: air(0.42, (t) => 450 + 1500 * Math.sin((Math.PI * t) / 0.42), bump(0.27, 0.42, 1.7), 1.1),
  hit: mix(air(0.46, glide(400, 2200, 0.2), (t) => (t < 0.2 ? 0.35 * (t / 0.2) ** 3 : 0), 0.9), later(tone(0.26, glide(170, 52, 0.09), hit(0.003, 0.08), [[1, 1], [2, 0.2]]), 0.2)),
  impact: mix(tone(0.53, glide(130, 40, 0.14), hit(0.003, 0.15), [[1, 1], [2, 0.25], [3, 0.08]]), air(0.53, () => 1400, hit(0.001, 0.025), 1.2)),
  glint: mix(tone(0.36, 2093, hit(0.003, 0.09), BELL), later(tone(0.3, 3136, hit(0.003, 0.08), BELL), 0.06, 0.7)),
  success: mix(tone(0.31, 659.3, hit(0.003, 0.06), BELL), later(tone(0.23, 987.8, hit(0.003, 0.07), BELL), 0.08)),
  logo: mix(tone(0.47, glide(150, 65, 0.1), hit(0.004, 0.1)), tone(0.47, 523.3, hit(0.004, 0.15), BELL), later(tone(0.42, 784, hit(0.004, 0.14), BELL), 0.05, 0.6)),
  shutter: mix(air(0.36, () => 3000, hit(0.0006, 0.012), 0.8), later(air(0.28, () => 2100, hit(0.0006, 0.016), 0.8), 0.085, 0.9), later(tone(0.1, 210, hit(0.001, 0.015)), 0.085, 0.4)),
  swell: mix(air(1.2, glide(250, 3200, 1.15), bump(1.1, 1.2, 2.4), 1), tone(1.2, glide(110, 220, 1.1), (t) => 0.25 * bump(1.1, 1.2, 2)(t), [[1, 1], [2, 0.5]])),
  riser: mix(air(1.5, glide(200, 6000, 1.45), bump(1.42, 1.5, 2.6), 0.8), tone(1.5, glide(140, 560, 1.45), (t) => 0.3 * bump(1.42, 1.5, 2.2)(t), [[1, 1], [2, 0.4]])),
  sting: mix(air(0.81, glide(300, 3800, 0.5), (t) => 0.5 * bump(0.5, 0.56, 2.5)(t), 0.9), later(mix(tone(0.3, 392, hit(0.004, 0.1), BELL), tone(0.3, 587.3, hit(0.004, 0.1), BELL), tone(0.3, glide(140, 60, 0.08), hit(0.003, 0.08))), 0.5)),
  type: mix(...[0, 0.075, 0.16].map((s, i) => later(mix(air(0.12, () => 3000 + i * 300, hit(0.0006, 0.006), 0.7), tone(0.12, 240 + i * 25, hit(0.001, 0.012))), s, 1 - i * 0.12))),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`key${i}`, mix(air(0.19, () => 2500 + i * 280, hit(0.0006, 0.007), 0.7), tone(0.19, 205 + i * 22, hit(0.001, 0.016), [[1, 0.7]]), later(air(0.1, () => 3600 + i * 200, hit(0.0006, 0.005), 0.7), 0.07 + i * 0.006, 0.3))])),
};
/** how loud each sound is on average (dB), so one volume number means the same for all of them */
const LOUD = { tick: -19, click: -22.7, pop: -21.4, drop: -21.1, slide: -20.8, whoosh: -23.1, whoosh_soft: -20.4, hit: -22.3, impact: -24.6, glint: -22, success: -22.4, logo: -22.1, shutter: -20.9, swell: -25.7, riser: -24.5, sting: -25.3, type: -22.9 };

const wav = (L, R) => { const b = Buffer.alloc(44 + L.length * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L.length * 4, 40); for (let i = 0; i < L.length; i++) for (const [c, x] of [[0, L], [2, R]]) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 4 + c); return b; };
const top = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const dir = path.join(PRESETS, 'shared/public/sfx'), peaks = {}; fs.mkdirSync(dir, { recursive: true });
for (const [name, x] of Object.entries(SFX)) {
  const mean = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length), gain = Math.min(10 ** ((LOUD[name] ?? -24.4) / 20) / mean, 0.89 / top(x)), fade = Math.min(x.length, 240);
  for (let i = 0; i < x.length; i++) x[i] *= gain * Math.min(1, (x.length - 1 - i) / fade);
  // the loudest moment, over 10 ms: kit.tsx puts that moment on the frame
  let best = 0, sum = 0, at = 0; for (let i = 0; i < x.length; i++) { sum += x[i] ** 2 - (i >= 480 ? x[i - 480] ** 2 : 0); if (sum > best) { best = sum; at = i; } } peaks[name] = Math.max(0, Number(((at - 240) / SR).toFixed(2)));
  fs.writeFileSync(path.join(dir, `${name}.wav`), wav(x, x));
}
console.log('PEAK', JSON.stringify(peaks));

// ---------------- the two songs ----------------
const note = (n) => 440 * 2 ** ((n - 69) / 12);   // midi number to pitch
const song = (file, bpm, bars, play) => {
  const beat = 60 / bpm, N = Math.round((bars * 4 * beat + 2) * SR), dry = [new Float32Array(N), new Float32Array(N)], wet = [new Float32Array(N), new Float32Array(N)], pump = new Float32Array(N).fill(1);
  const put = (x, at, v = 1, pan = 0, send = 0, ducked = true) => { const s = Math.round(at * SR), l = v * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414, r = v * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414; for (let i = 0; i < x.length && s + i < N; i++) { const p = ducked ? pump[s + i] : 1; dry[0][s + i] += x[i] * l * p; dry[1][s + i] += x[i] * r * p; if (send) { wet[0][s + i] += x[i] * l * send * p; wet[1][s + i] += x[i] * r * send * p; } } };
  const dip = (at, depth, back) => { const s = Math.round(at * SR); for (let i = 0; i < back * SR && s + i < N; i++) pump[s + i] = Math.min(pump[s + i], 1 - depth * (1 - i / (back * SR)) ** 1.5); };
  play({ beat, put, dip });
  // a room: four echoes that feed themselves, then two that blur them, a little different on each side
  const room = (x, off) => { const out = new Float32Array(N); for (const d of [1557, 1617, 1491, 1422, 1277, 1356]) { const buf = new Float32Array(d + off); let k = 0, soft = 0; for (let i = 0; i < N; i++) { const y = buf[k]; soft = y * 0.62 + soft * 0.38; buf[k] = x[i] + soft * 0.86; k = (k + 1) % buf.length; out[i] += y / 6; } } for (const d of [556, 441, 341]) { const buf = new Float32Array(d + off); let k = 0; for (let i = 0; i < N; i++) { const y = buf[k], v = out[i] + y * 0.5; buf[k] = v; k = (k + 1) % buf.length; out[i] = y - v * 0.5; } } return out; };
  const sides = [0, 1].map((c) => { const r = room(wet[c], c * 23); return dry[c].map((v, i) => Math.tanh((v + r[i]) * 0.9)); });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', '-', '-af', 'highpass=f=28,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000', '-map_metadata', '-1', '-b:a', '160k', file], { input: wav(...sides), maxBuffer: 1 << 28 });
};
const kick = tone(0.32, (t) => 46 + 120 * Math.exp(-t / 0.022), hit(0.002, 0.1), [[1, 1], [2, 0.08]]), clap = mix(...[0, 0.011, 0.023].map((s) => later(air(0.2, () => 1500, hit(0.001, s === 0.023 ? 0.05 : 0.006), 0.9), s))), hat = air(0.09, () => 8800, hit(0.001, 0.016), 0.6), open = air(0.26, () => 8200, hit(0.001, 0.07), 0.6), shaker = air(0.1, () => 6800, bump(0.03, 0.1, 1.5), 0.9);
/** a soft electric piano: one wave bends another, the bend fades first */
const keys = (n, s) => { const hz = note(n); return make(s + 0.5, (t) => Math.min(1, t / 0.004) * Math.exp(-t / (0.5 + 60 / hz)) * (t > s ? Math.exp(-(t - s) / 0.09) : 1) * Math.sin(TAU * hz * t + 1.5 * Math.exp(-t / 0.22) * Math.sin(TAU * hz * t) + 0.25 * Math.exp(-t / 0.04) * Math.sin(TAU * hz * 7 * t))); };
const pluck = (n) => { const hz = note(n); return make(0.7, (t) => Math.min(1, t / 0.002) * (Math.exp(-t / 0.16) * Math.sin(TAU * hz * t) + 0.22 * Math.exp(-t / 0.05) * Math.sin(TAU * hz * 3.98 * t))); };
const bass = (n, s) => { const hz = note(n); return make(s + 0.05, (t) => Math.min(1, t / 0.006) * (t > s ? Math.max(0, 1 - (t - s) / 0.05) : 1) * Math.exp(-t / 1.2) * (Math.sin(TAU * hz * t) + 0.35 * Math.sin(TAU * 2 * hz * t) * Math.exp(-t / 0.15) + 0.12 * Math.sin(TAU * 3 * hz * t) * Math.exp(-t / 0.08))); };
const pad = (n, s) => { const hz = note(n); return make(s + 0.6, (t) => Math.min(1, t / 0.35) * (t > s ? Math.max(0, 1 - (t - s) / 0.6) : 1) * [0.997, 1.003].reduce((a, d) => a + Math.sin(TAU * hz * d * t) + 0.3 * Math.sin(TAU * 2 * hz * d * t) + 0.1 * Math.sin(TAU * 3 * hz * d * t), 0) / 2); };

// calm: 120 beats a minute, 48 bars. F, A minor, D minor, C
song(path.join(PRESETS, 'calm/public/music/calm.mp3'), 120, 48, ({ beat, put, dip }) => {
  const CH = [[41, [57, 60, 64, 67]], [45, [55, 60, 64, 71]], [38, [57, 60, 65, 69]], [36, [55, 59, 64, 67]]], TUNE = [[0, 76], [1.5, 79], [2.5, 76], [4, 72], [5.5, 74], [6.5, 76], [8, 77], [9.5, 76], [10.5, 72], [12, 74], [13.5, 71], [14.5, 67]];
  for (let bar = 0; bar < 48; bar++) {
    const [root, ch] = CH[bar % 4], t0 = bar * 4 * beat, at = (x) => t0 + x * beat, busy = bar % 16 >= 4, last = bar >= 46;
    if (!last) for (const x of [0, 2]) { dip(at(x), 0.35, 0.22); put(kick, at(x), 0.62, 0, 0, false); }
    if (!last) for (const x of [1, 3]) put(clap, at(x), 0.2, 0.05, 0.25);
    for (let i = 0; i < 8 && !last; i++) put(shaker, at(i / 2 + (i % 2 ? 0.03 : 0)), i % 2 ? 0.13 : 0.07, 0.35);
    for (const [x, s] of [[0, 1.2], [1.5, 0.4], [2.5, 0.9]]) ch.forEach((n, i) => put(keys(n, s * beat), at(x) + i * 0.006, 0.105, (i - 1.5) * 0.25, 0.3));
    for (const [x, n, s] of [[0, 0, 1.3], [1.5, 0, 0.4], [2.5, 7, 0.4], [3, 0, 0.8]]) put(bass(root + n, s * beat), at(x), 0.3);
    ch.slice(1).forEach((n, i) => put(pad(n, 4 * beat), t0, 0.035, i - 1, 0.5));
    if (busy) for (const [x, n] of TUNE) if (Math.floor(x / 4) === bar % 4) { put(pluck(n), at(x % 4), 0.16, -0.2, 0.45); put(pluck(n), at((x % 4) + 0.75), 0.05, 0.5, 0.45); }
  }
});
// house: a beat is 14.63 frames of a film with 30 frames a second, 64 bars. A minor, F, C, G
song(path.join(PRESETS, 'house/public/music/house.mp3'), 1800 / 14.63, 64, ({ beat, put, dip }) => {
  const CH = [[33, [57, 60, 64, 67]], [29, [57, 60, 65, 69]], [36, [55, 60, 64, 71]], [31, [55, 59, 62, 69]]], RIFF = [0, 3, 6, 10, 12, 14], NOTES = [76, 79, 81, 76, 74, 72];
  for (let bar = 0; bar < 64; bar++) {
    const [root, ch] = CH[bar % 4], t0 = bar * 4 * beat, at = (x) => t0 + x * beat, last = bar >= 62, lift = bar % 16 >= 8;
    for (let i = 0; i < 4; i++) { dip(at(i), 0.6, 0.3); put(kick, at(i), 0.85, 0, 0, false); if (i % 2 && !last) put(clap, at(i), 0.34, 0, 0.2); put(open, at(i + 0.5), 0.15, 0.2); }
    for (let i = 0; i < 16; i++) put(hat, at(i / 4), i % 4 === 2 ? 0 : i % 2 ? 0.05 : 0.08, -0.25);
    for (const x of [0.5, 1.5, 1.75, 2.5, 3.5, 3.75]) put(bass(root + (x === 3.75 ? 12 : 0), 0.32 * beat), at(x), 0.4);
    for (const x of [0, 0.75, 1.5, 2.5, 3.25]) ch.forEach((n, i) => put(keys(n + 12 * (i === 0), 0.22 * beat), at(x), 0.12, (i - 1.5) * 0.3, 0.25));
    if (lift) RIFF.forEach((s, i) => { put(pluck(NOTES[(i + bar) % 6]), at(s / 4), 0.17, -0.15, 0.35); });
    ch.forEach((n, i) => put(pad(n, 4 * beat), t0, 0.03, (i - 1.5) * 0.5, 0.4));
  }
});
