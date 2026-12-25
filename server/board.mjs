// The board of a film: cards for references, sounds, prompts and notes, and the lines between them. Claude reads board.json.
import fs from 'node:fs';
import path from 'node:path';
import { F, HttpError } from './films.mjs';

const TYPES = ['note', 'prompt', 'reference', 'image', 'sound', 'scene'], EMPTY = { cards: [], links: [] };
const IMAGE = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
export const readBoard = () => (fs.existsSync(F.board) ? JSON.parse(fs.readFileSync(F.board, 'utf8')) : EMPTY);
export const writeBoard = ({ cards, links }) => {
  if (!Array.isArray(cards) || !Array.isArray(links) || cards.length > 500 || links.length > 2000) throw new HttpError(400, 'The board was not readable.');
  const ids = new Set(cards.map((c) => c.id));
  for (const c of cards) {
    const ok = typeof c.id === 'string' && /^[\w-]{1,40}$/.test(c.id) && TYPES.includes(c.type) && [c.x, c.y].every((n) => Number.isFinite(n) && Math.abs(n) < 1e6) && ['title', 'text', 'src'].every((k) => c[k] === undefined || (typeof c[k] === 'string' && c[k].length <= 20000));
    if (!ok || Object.keys(c).some((k) => !['id', 'type', 'x', 'y', 'title', 'text', 'src'].includes(k)) || (c.src && !/^(https?:\/\/|\/(library|board|audio|music|sfx|img|backgrounds|site)\/)/.test(c.src))) throw new HttpError(400, 'A card on the board is not allowed.');
  }
  if (ids.size !== cards.length || links.some((l) => !Array.isArray(l) || l.length !== 2 || l[0] === l[1] || !l.every((id) => ids.has(id)))) throw new HttpError(400, 'A line on the board leads nowhere.');
  fs.writeFileSync(`${F.board}.tmp`, `${JSON.stringify({ cards, links }, null, 2)}\n`); fs.renameSync(`${F.board}.tmp`, F.board);
  return {};
};
export const addBoardImage = ({ image }) => {
  const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(image ?? '');
  if (!m || !IMAGE[m[1]]) throw new HttpError(400, 'Use a PNG, JPG, WebP or GIF image.');
  fs.mkdirSync(F.boardFiles, { recursive: true });
  const n = 1 + Math.max(0, ...fs.readdirSync(F.boardFiles).map((f) => parseInt(f.replace('image-', ''), 10) || 0)), file = `image-${n}.${IMAGE[m[1]]}`;
  fs.writeFileSync(path.join(F.boardFiles, file), Buffer.from(m[2], 'base64'), { flag: 'wx' });
  return { src: `/board/${file}` };
};
