"""Objective gate for a delivered film. Measures; does not judge taste (that is references/review.md).
usage: python qa.py <film.mp4> [--lufs -14] [--end 2.0]

Prints PASS / WARN / FAIL lines and writes <film>-sheet.png (2 fps contact sheet) next to the file.
Checks: size/fps, A/V length, Rec.709 tags, loudness + true peak, frame-0 motion, dead holds
(frozen >= 2.5 s outside the end card), black frames, payoff dips (>= 18 dB under the mix).
"""
import json, os, re, subprocess, sys

def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')

def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    film = a[0]
    target = float(a[a.index('--lufs') + 1]) if '--lufs' in a else -14.0
    end_card = float(a[a.index('--end') + 1]) if '--end' in a else 2.0
    res = []
    def r(level, msg): res.append((level, msg))

    probe = json.loads(sh(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', film]).stdout)
    v = next(s for s in probe['streams'] if s['codec_type'] == 'video')
    au = next((s for s in probe['streams'] if s['codec_type'] == 'audio'), None)
    num, den = map(int, v['r_frame_rate'].split('/'))
    fps, dur = num / den, float(probe['format']['duration'])
    r('INFO', f"{v['width']}x{v['height']} {fps:.2f}fps {dur:.2f}s {v.get('pix_fmt')}")

    tags = [v.get(k) for k in ('color_primaries', 'color_transfer', 'color_space')]
    r('PASS' if tags == ['bt709'] * 3 and v.get('color_range') == 'tv' else 'FAIL',
      f"colour tags {tags} range={v.get('color_range')} (fix: tools/master.py)")

    if au:
        vd, ad = float(v.get('duration', dur)), float(au.get('duration', dur))
        r('PASS' if abs(vd - ad) <= 1 / fps + 0.01 else 'WARN', f'A/V length video {vd:.3f}s audio {ad:.3f}s')
        e = sh(['ffmpeg', '-nostats', '-i', film, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
        I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
        r('PASS' if abs(I - target) <= 1.0 else 'WARN', f'loudness {I} LUFS (target {target})')
        r('PASS' if tp <= -1.5 else 'FAIL', f'true peak {tp} dBTP (max -1.5)')
        # a dip = >= 18 dB under the integrated level for >= 0.35 s (refs: v01 -15..-20 dB, v02 -24 dB, v03 digital silence; an 8% dip measured only ~12 dB and must FAIL this)
        s = sh(['ffmpeg', '-nostats', '-i', film, '-af', f'silencedetect=noise={I - 18:.1f}dB:d=0.35', '-f', 'null', '-']).stderr
        sil = [(float(x), float(y)) for x, y in zip(re.findall(r'silence_start: (-?[\d.]+)', s), re.findall(r'silence_end: ([\d.]+)', s))]
        mid = [x for x in sil if 1.0 < x[0] < dur - end_card]
        r('PASS' if mid else 'WARN', 'payoff dips (>=18 dB down) ' + (', '.join(f'{x:.2f}-{y:.2f}s' for x, y in mid) or 'none: fine if the picture is moving there; on a still frame, stop the music for 0.35-0.5 s (sound.md law 2)'))
    else:
        r('WARN', 'no audio stream')

    fz = sh(['ffmpeg', '-nostats', '-i', film, '-vf', 'freezedetect=n=0.002:d=0.25', '-map', '0:v', '-f', 'null', '-']).stderr
    starts = [float(x) for x in re.findall(r'freeze_start: ([\d.]+)', fz)]
    ends = [float(x) for x in re.findall(r'freeze_end: ([\d.]+)', fz)] + [dur]
    frozen = list(zip(starts, ends))
    r('FAIL' if frozen and frozen[0][0] == 0 else 'PASS', 'frame 0 moves' if not (frozen and frozen[0][0] == 0) else f'frame 0 is still until {frozen[0][1]:.2f}s')
    dead = [(x, y) for x, y in frozen if y - x >= 2.5 and x < dur - end_card - 0.5]
    r('WARN' if dead else 'PASS', 'dead holds (>=2.5s fully still) ' + (', '.join(f'{x:.2f}-{y:.2f}s' for x, y in dead) or 'none'))

    bk = sh(['ffmpeg', '-nostats', '-i', film, '-vf', 'blackdetect=d=0.04:pix_th=0.05', '-an', '-f', 'null', '-']).stderr
    blacks = re.findall(r'black_start:([\d.]+)', bk)
    r('WARN' if blacks else 'PASS', 'black frames at ' + (', '.join(blacks) + 's' if blacks else 'none'))

    sheet = os.path.splitext(film)[0] + '-sheet.png'
    rows = max(1, -(-int(dur * 2) // 6))
    sh(['ffmpeg', '-v', 'error', '-y', '-i', film, '-vf', f'fps=2,scale=384:-1,tile=6x{rows}', '-frames:v', '1', sheet])
    r('INFO', f'sheet -> {sheet} (look at it; then run references/review.md)')

    for lvl, msg in res:
        print(f'{lvl:5} {msg}')
    sys.exit(1 if any(l == 'FAIL' for l, _ in res) else 0)

if __name__ == '__main__':
    main()
