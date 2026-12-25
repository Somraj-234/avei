"""The whole film on ONE page: every shot as a cheap sketch, for the user's yes before any build.
usage: python storyboard.py <board.json> <out.html> [--png out.png]      (template: templates/board.json)

board.json: {title, idea, rule, length, shots: [{id, at, sec, name, svg, see, cam, sound, out, energy}]}
  svg     shapes in a 320x180 frame. Ready parts: <use href="#win|#composer|#pill|#dot|#cursor|#head|#lines|#logo" x= y= width= height=/>
          classes: ink (outline) fill (grey) acc (the one accent) dash (camera move or path) t (text) on (white text)
  see     what happens, 12 words at most. cam / sound / out: 8 words at most. out = what carries us into the next shot.
  energy  1-5, draws the pace curve.
Stops when a shot is missing something, times leave a gap, or captions are too long. A board nobody can skim is not a board.
"""
import html, json, os, subprocess, sys

LIMIT = {'see': 12, 'cam': 8, 'sound': 8, 'out': 8}

def problems(b):
    p, t = [], 0
    for k in ('title', 'idea', 'rule', 'length', 'shots'):
        if not b.get(k): p.append(f'missing {k}')
    if p: return p
    if 'TODO' in json.dumps(b): p.append('still has TODO text')
    for s in b['shots']:
        i = s.get('id', '?')
        gone = [k for k in ('id', 'sec', 'name', 'svg', 'energy', *LIMIT) if not s.get(k)] + (['at'] if 'at' not in s else [])
        if gone: p.append(f'shot {i}: missing {", ".join(gone)}'); continue
        if abs(s['at'] - t) > 0.05: p.append(f'shot {i}: starts at {s["at"]} s, the shot before it ends at {t:.2f} s')
        t = s['at'] + s['sec']
        p += [f'shot {i}: {k} has {len(s[k].split())} words (max {n})' for k, n in LIMIT.items() if len(s[k].split()) > n]
        if not 1 <= s['energy'] <= 5: p.append(f'shot {i}: energy is 1-5')
    if not p and abs(t - b['length']) > 0.05: p.append(f'shots end at {t:.2f} s, length says {b["length"]} s')
    return p

DEFS = '''<svg width="0" height="0" style="position:absolute"><defs>
<filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
<symbol id="win" viewBox="0 0 160 100" preserveAspectRatio="none"><rect class="ink paper" x="1" y="1" width="158" height="98"/><path class="ink" d="M1 13H159"/><circle class="fill" cx="8" cy="7" r="2.4"/><circle class="fill" cx="16" cy="7" r="2.4"/></symbol>
<symbol id="pill" viewBox="0 0 160 30" preserveAspectRatio="none"><rect class="ink paper" x="1" y="1" width="158" height="28" rx="12"/><circle class="acc" cx="144" cy="15" r="9"/></symbol>
<symbol id="composer" viewBox="0 0 200 50" preserveAspectRatio="none"><rect class="ink paper" x="1" y="1" width="198" height="48" rx="9"/><path class="ink" d="M12 14H128"/><path class="ink" d="M12 38H20M16 34V42"/><circle class="solid" cx="185" cy="37" r="7"/></symbol>
<symbol id="dot" viewBox="0 0 20 20"><circle class="acc" cx="10" cy="10" r="9"/></symbol>
<symbol id="cursor" viewBox="0 0 20 24"><path class="ink paper" d="M2 2V19L7 15L10 22L13 21L10 14H16Z"/></symbol>
<symbol id="head" viewBox="0 0 60 70"><path class="ink paper" d="M12 26C12 10 48 10 48 26V42C48 60 12 60 12 42Z"/><circle cx="23" cy="34" r="2.4"/><circle cx="37" cy="34" r="2.4"/><path class="ink" d="M24 47H36"/></symbol>
<symbol id="lines" viewBox="0 0 100 40" preserveAspectRatio="none"><rect class="fill" y="2" width="96" height="6"/><rect class="fill" y="16" width="84" height="6"/><rect class="fill" y="30" width="58" height="6"/></symbol>
<symbol id="logo" viewBox="0 0 120 30"><rect class="solid" x="1" y="9" width="96" height="14"/><circle class="acc" cx="108" cy="16" r="7"/></symbol>
</defs></svg>'''

CSS = '''body{margin:0;background:var(--background,#fbfaf7);color:var(--foreground,#16181d);font:13px/1.4 var(--font-sans,Inter,system-ui,sans-serif)}
main{padding:var(--pad,0)} h1{font-size:19px;margin:0 0 4px;font-weight:600} .lead{margin:0 0 10px;max-width:75ch} .k,dt{color:var(--muted-foreground,#667085)}
.strip{display:flex;margin:0 0 16px;align-items:flex-end;gap:2px;height:60px} .strip i{background:#1f5eff;opacity:.85;position:relative;min-width:2px;font:600 10px/1 sans-serif;color:#fff;padding:3px 0 0 4px;box-sizing:border-box}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:18px 14px} figure{margin:0} figure>svg{width:100%;display:block;background:#fbfaf7;border:1.5px solid #16181d;box-sizing:border-box}
.h{display:flex;gap:8px;margin:0 0 5px;font-weight:600} .h span:last-child{margin-left:auto;font-weight:400;font-variant-numeric:tabular-nums}
p.see{margin:6px 0 4px} dl{display:grid;grid-template-columns:46px 1fr;gap:1px 6px;margin:0;font-size:12px} dd{margin:0}
.ink{fill:none;stroke:#16181d;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round} .paper{fill:#fff} .fill{fill:#c9c9c6} .solid{fill:#16181d} .acc{fill:#1f5eff} .dash{fill:none;stroke:#1f5eff;stroke-width:1.6;stroke-dasharray:5 4} .t{font:600 14px Inter,sans-serif;fill:#16181d} .on{font:600 14px Inter,sans-serif;fill:#fff}'''

def page(b):
    e = lambda x: html.escape(str(x))
    strip = ''.join(f'<i style="flex:{s["sec"]};height:{10 + s["energy"] * 10}px">{e(s["id"])}</i>' for s in b['shots'])
    figs = ''.join(f'''<figure><div class="h"><span>{e(s["id"])}</span><span>{e(s["name"])}</span><span class="k">{s["at"]:g}s, {s["sec"]:g}s long</span></div>
<svg viewBox="0 0 320 180" role="img" aria-label="{e(s["see"])}"><g filter="url(#hand)">{s["svg"]}</g></svg><p class="see">{e(s["see"])}</p>
<dl><dt>Camera</dt><dd>{e(s["cam"])}</dd><dt>Sound</dt><dd>{e(s["sound"])}</dd><dt>Next</dt><dd>{e(s["out"])}</dd></dl></figure>''' for s in b['shots'])
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>{e(b["title"])}</title><style>{CSS}</style></head><body>{DEFS}<main><h1>{e(b["title"])}, {b["length"]:g} s</h1>
<p class="lead">{e(b["idea"])}<br><span class="k">Rule for every shot: {e(b["rule"])}</span></p><div class="strip" title="energy per shot">{strip}</div><div class="grid">{figs}</div></main></body></html>'''

def main(a):
    if len(a) < 2: sys.exit(__doc__)
    with open(a[0], encoding='utf-8') as f: b = json.load(f)
    bad = problems(b)
    if bad: sys.exit('board not ready:\n- ' + '\n- '.join(bad))
    for out in (a[1], a[a.index('--png') + 1] if '--png' in a else a[1]):
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(a[1], 'w', encoding='utf-8') as f: f.write(page(b))
    print(a[1], f'{len(b["shots"])} shots, {b["length"]:g} s')
    if '--png' in a:
        from new_film import KNOWN_MODULES
        png, url = os.path.abspath(a[a.index('--png') + 1]), 'file:///' + os.path.abspath(a[1]).replace('\\', '/')
        js = '''const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:200},deviceScaleFactor:1.5});
await p.goto(process.argv[1]);await p.addStyleTag({content:':root{--pad:28px}'});await p.screenshot({path:process.argv[2],fullPage:true});await b.close()})().catch(e=>{console.error(e);process.exit(1)})'''
        subprocess.run(['node', '-e', js, url, png], check=True, env={**os.environ, 'NODE_PATH': os.pathsep.join(KNOWN_MODULES)})
        print(png)

if __name__ == '__main__':
    main(sys.argv[1:])
