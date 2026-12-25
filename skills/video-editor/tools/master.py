"""Master a raw render for delivery: loudness + limiter + tagged Rec.709 + equal A/V length.
usage: python master.py <raw.mp4> <out.mp4> [--lufs -14]   (hype: -12; web/premium/product: -14)

Why: Remotion renders full-range yuvj420p with no colour tags (web players may shift colours),
and the audio often runs a few frames past the picture. Never overwrite: <out> must not exist.
"""
import os, subprocess, sys

def main():
    a = sys.argv[1:]
    if len(a) < 2:
        sys.exit(__doc__)
    src, out = a[0], a[1]
    lufs = float(a[a.index('--lufs') + 1]) if '--lufs' in a else -14.0
    if os.path.exists(out):
        sys.exit(f'refusing to overwrite {out}: bump the version (v02, v03 ...)')
    has_audio = bool(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', src],
                                    capture_output=True, text=True).stdout.strip())
    cmd = ['ffmpeg', '-v', 'error', '-i', src,
           '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
           '-c:v', 'libx264', '-crf', '16', '-preset', 'slow',
           '-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv',
           '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
           '-movflags', '+faststart']
    if has_audio:
        cmd += ['-af', f'loudnorm=I={lufs}:TP=-2:LRA=9,alimiter=limit=0.7:level=false', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest']
    subprocess.run(cmd + [out], check=True)
    qa = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qa.py')
    print('mastered ->', out)
    print(f'next: python "{qa}" "{out}" --lufs {lufs:g}')

if __name__ == '__main__':
    main()
