// Makes the installer for the computer it runs on: node tools/build-app.mjs
// Windows: .exe (needs NSIS), macOS: .dmg, Linux: .AppImage. Each has its own Node; the other parts are installed on the first start.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(import.meta.dirname), DIST = path.join(ROOT, 'dist'), STAGE = path.join(DIST, 'stage'), NODE = 'v26.15.1', { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const run = (cmd, args, more = {}) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], ...more }).toString(), win = process.platform === 'win32', mac = process.platform === 'darwin';
const name = `node-${NODE}-${win ? 'win' : process.platform}-${process.arch}`, file = `${name}.${win ? 'zip' : 'tar.gz'}`, base = `https://nodejs.org/dist/${NODE}`;
fs.rmSync(STAGE, { recursive: true, force: true }); fs.mkdirSync(STAGE, { recursive: true });

// 1. the editor: exactly the files a package would have
const pack = JSON.parse(run(win ? 'npm.cmd' : 'npm', ['pack', '--json', '--dry-run'], { cwd: ROOT, shell: win })), app = path.join(STAGE, 'app');
for (const { path: f } of (Array.isArray(pack) ? pack[0] : Object.values(pack)[0]).files) fs.cpSync(path.join(ROOT, f), path.join(app, f));

// 2. Node, checked against its published checksum
const zip = path.join(DIST, file); if (!fs.existsSync(zip)) fs.writeFileSync(zip, Buffer.from(await (await fetch(`${base}/${file}`)).arrayBuffer()));
const sums = await (await fetch(`${base}/SHASUMS256.txt`)).text(), sum = createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
if (!sums.includes(`${sum}  ${file}`)) { fs.rmSync(zip); throw new Error('The Node download is not the published file.'); }
run(win ? path.join(process.env.SystemRoot, 'System32/tar.exe') : 'tar', ['-xf', zip, '-C', STAGE]); fs.renameSync(path.join(STAGE, name), path.join(STAGE, 'node'));
for (const f of ['include', 'share', 'CHANGELOG.md', 'README.md', 'node_modules/corepack', 'lib/node_modules/corepack']) fs.rmSync(path.join(STAGE, 'node', f), { recursive: true, force: true });

// 3. the installer
const START = (inside) => `#!/bin/sh
# The app itself cannot be written to, so the editor runs from a copy in the home folder.
here="${inside}"; to="$HOME/.film-editor/app"
if ! cmp -s "$here/app/package.json" "$to/package.json"; then rm -rf "$to/app" "$to/server" "$to/edit" "$to/presets" "$to/vendor"; mkdir -p "$to"; cp -R "$here/app/." "$to/"; fi
export PATH="$here/node/bin:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"
exec "$here/node/bin/node" "$to/film-editor.mjs" open --stay
`;
let out;
if (win) {
  const nsis = process.env.MAKENSIS ?? ['ProgramFiles(x86)', 'ProgramFiles'].map((k) => path.join(process.env[k] ?? '', 'NSIS/makensis.exe')).find((f) => fs.existsSync(f)) ?? 'makensis';
  try { run(nsis, ['/VERSION']); } catch { console.error('The Windows installer needs NSIS. Install it with: winget install NSIS.NSIS'); process.exit(1); }
  out = path.join(DIST, `Film-editor-${version}-setup.exe`);
  run(nsis, ['/V2', `/DOUT=${path.join(STAGE, 'Film editor.exe')}`, path.join(import.meta.dirname, 'launcher.nsi')]);
  run(nsis, ['/V2', `/DOUT=${out}`, `/DSTAGE=${STAGE}`, `/DVERSION=${version}`, path.join(import.meta.dirname, 'installer.nsi')]);
} else if (mac) {
  const bundle = path.join(STAGE, 'dmg/Film editor.app/Contents'), icons = path.join(STAGE, 'icon.iconset'); out = path.join(DIST, `Film-editor-${version}-${process.arch}.dmg`);
  fs.mkdirSync(path.join(bundle, 'MacOS'), { recursive: true }); fs.mkdirSync(path.join(bundle, 'Resources')); fs.mkdirSync(icons);
  for (const part of ['app', 'node']) fs.renameSync(path.join(STAGE, part), path.join(bundle, 'Resources', part));
  for (const s of [16, 32, 128, 256, 512]) for (const [k, n] of [[1, ''], [2, '@2x']]) run('sips', ['-z', String(s * k), String(s * k), path.join(import.meta.dirname, 'icon.png'), '--out', path.join(icons, `icon_${s}x${s}${n}.png`)]);
  run('iconutil', ['-c', 'icns', icons, '-o', path.join(bundle, 'Resources/icon.icns')]);
  fs.writeFileSync(path.join(bundle, 'MacOS/film-editor'), START('$(cd "$(dirname "$0")/../Resources" && pwd)'), { mode: 0o755 });
  fs.writeFileSync(path.join(bundle, 'Info.plist'), `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>CFBundleName</key><string>Film editor</string><key>CFBundleIdentifier</key><string>org.film-editor.app</string><key>CFBundleVersion</key><string>${version}</string><key>CFBundleShortVersionString</key><string>${version}</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleExecutable</key><string>film-editor</string><key>CFBundleIconFile</key><string>icon</string><key>LSUIElement</key><true/></dict></plist>`);
  run('codesign', ['--force', '--deep', '--sign', process.env.MAC_SIGN ?? '-', path.dirname(bundle)]); fs.symlinkSync('/Applications', path.join(STAGE, 'dmg/Applications')); fs.rmSync(out, { force: true });
  run('hdiutil', ['create', '-volname', 'Film editor', '-srcfolder', path.join(STAGE, 'dmg'), '-format', 'UDZO', out]);
} else {
  out = path.join(DIST, `Film-editor-${version}-x86_64.AppImage`);
  fs.writeFileSync(path.join(STAGE, 'AppRun'), START('$(dirname "$(readlink -f "$0")")'), { mode: 0o755 }); fs.copyFileSync(path.join(import.meta.dirname, 'icon.png'), path.join(STAGE, 'film-editor.png'));
  fs.writeFileSync(path.join(STAGE, 'film-editor.desktop'), '[Desktop Entry]\nType=Application\nName=Film editor\nExec=AppRun\nIcon=film-editor\nCategories=AudioVideo;\n');
  run(process.env.APPIMAGETOOL ?? 'appimagetool', [STAGE, out], { env: { ...process.env, ARCH: 'x86_64' } });
}
fs.rmSync(STAGE, { recursive: true, force: true }); console.log(`${out} ${(fs.statSync(out).size / 1e6).toFixed(0)} MB`);
