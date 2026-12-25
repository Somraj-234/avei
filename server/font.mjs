// Reads a font file: its real name, weight, and three letters it can draw. TTF, OTF, WOFF and WOFF2.
import fs from 'node:fs';
import zlib from 'node:zlib';

// the short numbers WOFF2 uses for the tables we need, in its fixed list of 63
const SHORT = { 0: 'cmap', 5: 'name', 6: 'OS/2', 10: 'glyf', 11: 'loca' };
const tablesOf = (b) => {
  const kind = b.toString('latin1', 0, 4), out = {}, want = (t) => ['cmap', 'name', 'OS/2'].includes(t);
  if (kind === 'wOF2') {
    const n = b.readUInt16BE(12), packed = b.readUInt32BE(20), list = []; let p = 48;
    const number = () => { let v = 0; for (let i = 0; i < 5; i++) { const c = b[p++]; v = v * 128 + (c & 127); if (!(c & 128)) return v; } throw new Error('bad number'); };
    for (let i = 0; i < n; i++) { const f = b[p++], id = f & 63, tag = id === 63 ? b.toString('latin1', p, (p += 4)) : SHORT[id] ?? '', whole = number(), changed = tag === 'glyf' || tag === 'loca' ? f >> 6 !== 3 : f >> 6 !== 0; list.push([tag, changed ? number() : whole]); }
    const all = zlib.brotliDecompressSync(b.subarray(p, p + packed)); let at = 0;
    for (const [tag, size] of list) { if (want(tag)) out[tag] = all.subarray(at, at + size); at += size; }
  } else {
    const woff = kind === 'wOFF', n = b.readUInt16BE(woff ? 12 : 4);
    for (let i = 0; i < n; i++) { const p = woff ? 44 + i * 20 : 12 + i * 16, tag = b.toString('latin1', p, p + 4); if (!want(tag)) continue; const at = b.readUInt32BE(p + (woff ? 4 : 8)), size = b.readUInt32BE(p + (woff ? 8 : 12)), part = b.subarray(at, at + size); out[tag] = woff && size < b.readUInt32BE(p + 12) ? zlib.inflateSync(part) : part; }
  }
  return out;
};
const names = (t) => { const out = {}, n = t.readUInt16BE(2), text = t.readUInt16BE(4); for (let i = 0; i < n; i++) { const p = 6 + i * 12, wide = t.readUInt16BE(p) !== 1, id = t.readUInt16BE(p + 6), raw = Buffer.from(t.subarray(text + t.readUInt16BE(p + 10), text + t.readUInt16BE(p + 10) + t.readUInt16BE(p + 8))); if (!out[id] || t.readUInt16BE(p + 4) === 0x409) out[id] = wide ? raw.swap16().toString('utf16le') : raw.toString('latin1'); } return out; };
const ranges = (t) => {
  const n = t.readUInt16BE(2), out = [];
  for (let i = 0; i < n; i++) { const s = t.subarray(t.readUInt32BE(8 + i * 8)), kind = s.readUInt16BE(0);
    if (kind === 4) { const c = s.readUInt16BE(6); for (let k = 0; k < c; k += 2) out.push([s.readUInt16BE(16 + c + k), s.readUInt16BE(14 + k)]); }
    if (kind === 12) for (let k = 0; k < s.readUInt32BE(12); k++) out.push([s.readUInt32BE(16 + k * 12), s.readUInt32BE(20 + k * 12)]); }
  return out.filter(([a]) => a < 0xffff || a > 0xffff);
};
/** null when the file cannot be read; the Library then shows its file name */
export const readFont = (file) => {
  try {
    const t = tablesOf(fs.readFileSync(file)), n = names(t.name), has = ranges(t.cmap), can = (c) => has.some(([a, z]) => c >= a && c <= z), weight = t['OS/2'].readUInt16BE(4);
    const letters = [...'Abg'].every((c) => can(c.codePointAt(0))) ? 'Abg' : has.flatMap(([a, z]) => Array.from({ length: Math.min(z - a + 1, 40) }, (_, i) => String.fromCodePoint(a + i))).filter((c) => /[\p{L}\p{S}]/u.test(c)).slice(0, 3).join('');
    return { family: n[16] ?? n[1], style: n[17] ?? n[2] ?? '', weight, letters };
  } catch { return null; }
};
