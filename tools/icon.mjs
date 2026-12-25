// Makes the icon files again from one drawing: node tools/icon.mjs
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright-core';
const at = (f) => path.join(import.meta.dirname, f), b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
await p.setContent('<body style="margin:0"><svg width="1024" height="1024" viewBox="0 0 1024 1024"><rect x="64" y="64" width="896" height="896" rx="200" fill="#fdfdfc" stroke="#d9d9d6" stroke-width="8"/><path d="M400 330v364l300-182z" fill="#21201c" stroke="#21201c" stroke-width="48" stroke-linejoin="round"/><circle cx="736" cy="724" r="72" fill="#1f5eff"/></svg>');
await p.screenshot({ path: at('icon.png'), omitBackground: true }); await b.close();
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', at('icon.png'), '-vf', 'scale=256:256:flags=lanczos', at('icon.ico')]);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', at('icon.png'), '-vf', 'scale=256:256:flags=lanczos', at('../app/icon.png')]);
