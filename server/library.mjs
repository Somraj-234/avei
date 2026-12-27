// What the Library shows: the video editor skill, references, resources, glossary and storyboards, and the open film's files. Read only.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { F, FILMS, HttpError, ROOT } from './films.mjs';
import { readFont } from './font.mjs';
import { templates } from './skills.mjs';

const MINE = path.join(os.homedir(), '.claude/skills'), SKILLS = process.env.SKILLS_DIR ?? (fs.existsSync(path.join(MINE, 'video-editor')) ? MINE : path.join(ROOT, 'skills')), VIDEO = path.join(SKILLS, 'video-editor'), TASTE = path.join(SKILLS, 'video-taste');
const KIND = { md: 'page', html: 'page', json: 'page', tsx: 'page', png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', svg: 'image', gif: 'image', mp3: 'sound', wav: 'sound', m4a: 'sound', ogg: 'sound', mp4: 'video', webm: 'video', woff2: 'font', woff: 'font', ttf: 'font', otf: 'font' };
const known = new Map();   // only files listed here can be opened
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const files = (dir, deep = false) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: deep, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).sort() : []);
const item = (file, more) => { const id = createHash('sha1').update(file).digest('hex').slice(0, 16); known.set(id, file); return { id, kind: KIND[path.extname(file).slice(1).toLowerCase()] ?? 'file', path: file, ...more }; };
const plain = (s) => s.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
const heading = (md) => plain(/^#\s+(.+)$/m.exec(md)?.[1] ?? '');
const firstText = (md) => plain((md.replace(/^---[\s\S]*?\n---/, '').split('\n').find((l) => /^[\p{L}*`"“]/u.test(l)) ?? '').slice(0, 220));

const skills = () => [...files(VIDEO).filter((f) => path.basename(f) === 'SKILL.md').map((f) => item(f, { title: 'video-editor', group: 'Default' })), ...templates().map((t) => item(path.join(t.path, 'SKILL.md'), { title: t.title, group: 'Added by you', template: t.id, source: t.source }))];
const references = () => [
  ...files(path.join(TASTE, 'references/lookbook')).map((f) => item(f, { title: path.basename(f, path.extname(f)).replace(/^\w+\d-|-/g, ' ').trim(), group: 'Lookbook' })),
  ...files(path.join(TASTE, 'references/films')).map((f) => item(f, { title: heading(read(f)) || path.basename(f), text: firstText(read(f)), group: 'Videos we studied' })),
  ...[path.join(TASTE, 'references'), path.join(VIDEO, 'references'), path.join(SKILLS, 'sound-engineer/references')].flatMap((d) => files(d)).filter((f) => f.endsWith('.md') && !/(glossary|resources)\.md$/.test(f)).map((f) => item(f, { title: heading(read(f)) || path.basename(f), text: firstText(read(f)), group: 'How we make videos' })),
];
/** every "- " line under a "## " heading, with the lines that belong to it */
const bullets = (md) => {
  const out = []; let group = '', last = null;
  for (const l of md.split(/\r?\n/)) {
    if (/^## /.test(l)) { group = plain(l.slice(3)); last = null; } else if (/^- /.test(l)) { last = { group, text: l.slice(2) }; out.push(last); } else if (last && /^\s+\S/.test(l)) last.text += `\n${l.trim()}`; else if (l.trim()) last = null;
  }
  return out;
};
const resources = () => bullets(read(path.join(VIDEO, 'references/resources.md'))).map(({ group, text }, i) => {
  const url = /https?:\/\/[^\s)>`,;]+/.exec(text)?.[0].replace(/[.:]+$/, ''), all = plain(text), title = (/^\*\*(.+?)\*\*/.exec(text)?.[1] ?? all.split(/[.:\n]\s|\n/)[0]).replace(/[:.]$/, '').slice(0, 90);
  const name = plain(title).replace(/^.*[\\/](?=[^\\/]+[\\/]?$)/, (path_) => (/^(\w:|…)[\\/]/.test(path_) ? '' : path_)).replace(/[\\/]$/, '').replace(/,?\s*https?:\S+$/, '').replace(/\s+(?:(?:are|is)\s+)?(?:in|at)\s+(?:\w:|…)[\\/].*$/, '');   // a folder is called by its own name, not its whole path
  return { id: `r${i}`, kind: url ? 'link' : 'text', title: name, text: all.startsWith(plain(title)) ? all.slice(plain(title).length).replace(/^[\s.:]+/, '') || all : all, url, group: (group || 'More').replace(/\s*\(.*\)$/, '') };
});
const glossary = () => {
  const md = read(path.join(VIDEO, 'references/glossary.md'));
  const words = md.split(/\r?\n/).filter((l) => /^\| "/.test(l)).map((l) => { const [say, mean, use] = l.split('|').slice(1, -1).map(plain); return { kind: 'text', title: say, text: `Means: ${mean}\nWe use: ${use}`, group: 'Plain words → the right term' }; });
  return [...words, ...bullets(md).flatMap(({ group, text }) => { const m = /^\*\*(.+?)\*\*\s*([\s\S]*)$/.exec(text); return m ? [{ kind: 'text', title: plain(m[1]).replace(/:$/, ''), text: plain(m[2]).replace(/^[:\s]+/, ''), group: group.replace(/^\d+\.\s*/, '') }] : []; })].map((x, i) => ({ id: `g${i}`, ...x }));
};
const plainName = (f) => path.basename(f).replace(/\.\w+$/, '').replace(/[-.][0-9a-f]{8,}/g, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
const PLACES = { music: 'Music', audio: 'Your sounds', fonts: 'Fonts', backgrounds: 'Backgrounds', sfx: 'Sound effects' };
const ORDER = Object.values(PLACES), rank = (g) => (g === 'Other files' ? 99 : ORDER.includes(g) ? ORDER.indexOf(g) : 50);   // loose files last
const assets = () => { const list = files(F.public, true).filter((f) => KIND[path.extname(f).slice(1).toLowerCase()] !== undefined && !/[\\/]sfx[\\/]pan[\\/]/.test(f)).map((f) => {
  const rel = path.relative(F.public, f).replaceAll('\\', '/'), top = rel.includes('/') ? rel.split('/')[0] : '', size = fs.statSync(f).size;
  const font = /\.(woff2?|ttf|otf)$/i.test(f) ? readFont(f) : null;
  return item(f, { title: font ? `${font.family || plainName(f)} ${font.style}`.trim() : path.basename(f), ...(font && { font: { letters: font.letters, weight: font.weight } }), text: `${rel} · ${size > 1e6 ? `${(size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1000))} KB`}`, group: PLACES[top] ?? (top ? top[0].toUpperCase() + top.slice(1) : 'Other files') });
}).sort((a, b) => rank(a.group) - rank(b.group));
  // web fonts often come in parts with one name
  for (const i of list) { const same = list.filter((o) => o.font && i.font && o.title === i.title); if (same.length > 1) same.forEach((o, n) => { o.title += `, part ${n + 1}`; }); }
  return list;
};
const storyboards = () => {
  const boards = (dir, group) => files(dir).filter((f) => f.endsWith('.html')).map((f) => item(f, { title: path.basename(f, '.html'), text: new Date(fs.statSync(f).mtimeMs).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), group }));
  const out = [];
  for (const film of fs.readdirSync(FILMS)) out.push(...boards(path.join(FILMS, film, 'storyboard'), film));
  return out;
};
const TABS = { skills, references, resources, assets, glossary, storyboards };
export const library = (tab) => { if (!Object.hasOwn(TABS, tab)) throw new HttpError(404, 'There is no such tab.'); return TABS[tab](); };
export const libraryFile = (id) => { let f = known.get(id); if (!f) { Object.values(TABS).forEach((list) => list()); f = known.get(id); }   // a board can name a file before the Library was opened
  if (!f || !fs.existsSync(f)) throw new HttpError(404, 'That file is no longer there.'); return f; };

// ---------------- a text file as a page to read ----------------
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,:;!?]|$)/g, '$1<em>$2</em>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
// shortcut: headings, lists, tables, code and links only; use a markdown package if a file needs more
const markdown = (md) => {
  const out = []; let list = 0, code = null, table = false, words = [];
  const end = () => { if (words.length) out.push(`<p>${words.map(inline).join(' ')}</p>`); words = []; while (list) { out.push('</ul>'); list--; } if (table) { out.push('</table></div>'); table = false; } };
  for (const l of md.replace(/^---\r?\n[\s\S]*?\r?\n---/, '').split(/\r?\n/)) {
    if (/^\s*```/.test(l)) { if (code) { out.push(`<pre>${esc(code.join('\n'))}</pre>`); code = null; } else { end(); code = []; } continue; }
    if (code) { code.push(l); continue; }
    if (/^>\s?/.test(l)) { end(); out.push(`<blockquote>${inline(l.replace(/^>\s?/, ''))}</blockquote>`); continue; }
    const h = /^(#{1,6})\s+(.*)/.exec(l), li = /^(\s*)(?:[-*]|\d+\.)\s+(.*)/.exec(l);
    if (h) { end(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); }
    else if (li) { const depth = Math.floor(li[1].length / 2) + 1; if (words.length || table) end(); while (list < depth) { out.push('<ul>'); list++; } while (list > depth) { out.push('</ul>'); list--; } out.push(`<li>${inline(li[2])}</li>`); }
    else if (/^\s*\|/.test(l)) { if (/^[\s|:-]+$/.test(l)) continue; const cells = l.trim().replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim())); if (!table) { end(); out.push('<div class="wide"><table>'); } out.push(`<tr>${cells.map((c) => (table ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`); table = true; }
    else if (!l.trim()) end(); else { if (list || table) end(); words.push(l.trim()); }
  }
  end(); if (code) out.push(`<pre>${esc(code.join('\n'))}</pre>`);
  return out.join('\n');
};
// the page runs in a sandbox that may not load files from the editor, so its font is written into it
const FACES = [[400, 'Regular.woff'], [500, 'Medium.woff2']].map(([w, f]) => `@font-face{font-family:"Open Runde";font-weight:${w};src:url(data:font/${f.split('.')[1]};base64,${fs.readFileSync(path.join(ROOT, 'app/fonts', `OpenRunde-${f}`), 'base64')})}`).join('');
// the same type and colours as app/editor.css: one text size, headings by weight and space
const CSS = `${FACES}:root{--page:#fdfdfc;--text:#21201c;--body:rgb(33 32 28/.85);--soft:#63635e;--under:#bcbbb5;--line:#e9e9e7;--fill:#f9f9f8}.dark{--page:#191918;--text:#eeeeec;--body:rgb(238 238 236/.85);--soft:#b5b3ad;--under:#62605b;--line:#2a2a28;--fill:#222221;color-scheme:dark}
body{margin:0;padding:32px 24px 160px;background:var(--page);color:var(--body);font:400 16px/1.65 "Open Runde",system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-wrap:anywhere}body>*{max-width:664px}h1,h2,h3,h4{font-size:16px;font-weight:500;line-height:24px;color:var(--text);margin:32px 0 8px;text-wrap:balance}h1{font-size:20px;line-height:28px;margin:0 0 24px}h2{margin:64px 0 12px}h1+h2{margin-top:48px}h3,h4{font-size:14px;line-height:20px}h4{color:var(--soft)}strong{font-weight:500;color:var(--text)}
blockquote{margin:0 0 26px;padding-left:16px;border-left:2px solid var(--line);color:var(--soft)}p,ul{margin:0 0 26px}p{text-wrap:pretty}ul{padding-left:20px}ul ul{margin:0}li{margin:8px 0}li::marker{color:var(--under)}code,pre{font:13px/1.6 ui-monospace,Consolas,monospace;background:var(--fill);border:1px solid var(--line);border-radius:6px;color:var(--text)}code{padding:2px 4px}pre{padding:16px;overflow:auto;white-space:pre-wrap;border-radius:8px}a{color:inherit;text-underline-position:from-font;text-decoration-color:var(--under);transition:text-decoration-color .2s}a:hover{text-decoration-color:var(--soft)}
.wide{max-width:none;overflow-x:auto;margin:0 0 28px}table{border-collapse:collapse;font-size:14px;line-height:20px}th,td{text-align:left;vertical-align:top;padding:12px 16px 12px 0;box-shadow:inset 0 -1px var(--line);min-width:120px}th{font-weight:500;color:var(--text)}`;
export const readingPage = (file, dark) => {
  const text = fs.readFileSync(file, 'utf8');
  return `<!doctype html><html lang="en" class="${dark ? 'dark' : ''}"><meta charset="utf-8"><title>${esc(path.basename(file))}</title><style>${CSS}</style><body>${file.endsWith('.md') ? markdown(text) : `<pre>${esc(text)}</pre>`}</body></html>`;
};
