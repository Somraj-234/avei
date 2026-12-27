// Builds the website into site/ from web/. `--serve` then shows it at http://localhost:4610. `--og` also draws the sharing picture again.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { build } from 'esbuild';

const ROOT = path.dirname(import.meta.dirname), WEB = path.join(ROOT, 'web'), SITE = path.join(ROOT, 'site');
const bundle = async (options) => (await build({ bundle: true, write: false, logLevel: 'error', ...options })).outputFiles[0].text;
export const load = async (file) => {
  const out = path.join(ROOT, 'node_modules', `.${file}-${process.pid}.mjs`);   // next to react, so it is found
  fs.writeFileSync(out, await bundle({ entryPoints: [path.join(WEB, file)], format: 'esm', platform: 'node', packages: 'external', loader: { '.html': 'text' }, define: { 'process.env.NODE_ENV': '"production"' }, tsconfigRaw: { compilerOptions: { jsx: 'react-jsx' } } }));
  try { return await import(`file://${out.replaceAll('\\', '/')}`); } finally { fs.rmSync(out); }
};
/** all text files of the site, by path */
export const makeSite = async () => {
  const css = (await bundle({ entryPoints: [path.join(WEB, 'site.css')], minify: true, external: ['/fonts/*'] })).trim(), js = await bundle({ entryPoints: [path.join(WEB, 'site.js')], minify: true, format: 'esm' });
  return { ...(await load('pages.tsx')).files(css, `/site.js?v=${createHash('sha256').update(js).digest('hex').slice(0, 8)}`), 'site.js': js };
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.jsonld': 'application/ld+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.xml': 'application/xml' };
/** a small stand-in for the web host, on this computer only */
export const serve = (port) => new Promise((ready) => {
  const server = http.createServer((req, res) => {
    let file = path.join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (file.endsWith(path.sep)) file += 'index.html'; else if (fs.existsSync(path.join(file, 'index.html'))) { res.writeHead(308, { location: req.url.replace(/(\?|$)/, '/$1') }); return res.end(); }
    if (!file.startsWith(SITE + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) { file = path.join(SITE, '404.html'); res.statusCode = 404; }
    const { size } = fs.statSync(file), [, from, to] = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '') ?? [];
    res.setHeader('content-type', TYPES[path.extname(file)] ?? 'text/plain; charset=utf-8'); res.setHeader('accept-ranges', 'bytes');
    if (from === undefined || Number(from) >= size) return fs.createReadStream(file).pipe(res);
    const end = Math.min(to ? Number(to) : size - 1, size - 1); res.writeHead(206, { 'content-range': `bytes ${from}-${end}/${size}`, 'content-length': end - from + 1 }); fs.createReadStream(file, { start: Number(from), end }).pipe(res);
  }).listen(port, '127.0.0.1', () => ready(server));
});

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  for (const [name, text] of Object.entries(await makeSite())) { const to = path.join(SITE, name); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, text); }
  if (process.argv.includes('--og')) {
    const { chromium } = await import('playwright-core'), browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage({ viewport: { width: 1200, height: 630 } }), font = (w) => fs.readFileSync(path.join(SITE, `fonts/open-runde-${w}.woff2`), 'base64');
    await page.setContent((await load('og.tsx')).picture(font(400), font(500))); await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: path.join(SITE, 'og.png') }); await browser.close();
  }
  console.log('The website is in site/.');
  if (process.argv.includes('--serve')) { await serve(4610); console.log('Open http://localhost:4610'); }
}
