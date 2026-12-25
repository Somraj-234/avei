"""Audio + cut-sync analysis for one video. numpy only (librosa hangs on first numba compile here).
usage: python audio.py <video> <outdir>
writes <outdir>/audio.txt: tempo, beat grid, loudness per 0.5s, brightness per s, strong hits,
silences, and how close each hard cut sits to the nearest beat / hit."""
import sys, os, subprocess, wave, numpy as np

vid, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
wav = os.path.join(out, "a.wav")
r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-ac", "1", "-ar", "22050", wav])
lines = []
if r.returncode or not os.path.exists(wav):
    open(os.path.join(out, "audio.txt"), "w", encoding="utf-8").write("NO AUDIO TRACK\n"); sys.exit(0)

w = wave.open(wav); sr = w.getframerate()
y = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16) / 32768.0
dur = len(y) / sr
hop, n = 512, 1024
fr = np.lib.stride_tricks.sliding_window_view(y, n)[::hop] * np.hanning(n)
S = np.abs(np.fft.rfft(fr, axis=1))
flux = np.maximum(np.diff(np.log1p(S * 10), axis=0), 0).sum(1)
flux = (flux - flux.mean()) / (flux.std() + 1e-9)
fps = sr / hop; t = np.arange(len(flux)) / fps
ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
lags = np.arange(len(ac)) / fps
m = (lags > 0.33) & (lags < 1.0)          # 60..180 bpm
period = lags[m][np.argmax(ac[m])]
bpm = 60 / period
# beat phase: offset that maximises flux on the grid
best = max(np.arange(0, period, 0.01), key=lambda o: sum(np.interp(np.arange(o, dur, period), t, flux)))
beats = np.arange(best, dur, period)
seg = int(sr * 0.5)
rms = [20 * np.log10(np.sqrt(np.mean(y[k:k + seg] ** 2)) + 1e-9) for k in range(0, len(y) - seg, seg)]
freqs = np.fft.rfftfreq(n, 1 / sr); cent = (S * freqs).sum(1) / (S.sum(1) + 1e-9)
cs = [cent[int(k * fps):int((k + 1) * fps)].mean() for k in range(int(dur))]
thr = np.percentile(flux, 98.5); hits = []
for i in np.where(flux > thr)[0]:
    if not hits or t[i] - hits[-1] > 0.25: hits.append(t[i])
sil = [i * 0.5 for i, d in enumerate(rms) if d < max(rms) - 18]

lu = subprocess.run(["ffmpeg", "-hide_banner", "-i", vid, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = [l.strip() for l in lu.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:"))][-3:]

cuts = subprocess.run(["ffmpeg", "-hide_banner", "-i", vid, "-vf", "select='gt(scene,0.3)',showinfo", "-vsync", "vfr", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
cut_t = [float(x.split(":")[1]) for x in __import__("re").findall(r"pts_time:[0-9.]+", cuts)]

L = lines.append
L(f"duration {dur:.2f}s  tempo ~{bpm:.1f} BPM (period {period:.3f}s; could be half/double)  first beat {best:.2f}s")
L(f"loudness: {' | '.join(I)}")
L("rms dB per 0.5s: " + " ".join(f"{d:.0f}" for d in rms))
L("brightness (spectral centroid Hz) per s: " + " ".join(f"{c:.0f}" for c in cs))
L("strong hits (s): " + " ".join(f"{h:.2f}" for h in hits))
L("quiet half-seconds (>18 dB under peak): " + " ".join(f"{s:.1f}" for s in sil))
L(f"hard cuts (scene>0.3) n={len(cut_t)}: " + " ".join(f"{c:.2f}" for c in cut_t))
if cut_t:
    db = [min(abs(c - b) for b in beats) for c in cut_t]
    dh = [min((abs(c - h) for h in hits), default=9) for c in cut_t]
    L(f"cut-to-nearest beat (s): " + " ".join(f"{d:.2f}" for d in db) + f"   on-beat(<0.06s): {sum(d < .06 for d in db)}/{len(db)}")
    L(f"cut-to-nearest hit  (s): " + " ".join(f"{d:.2f}" for d in dh) + f"   on-hit(<0.06s): {sum(d < .06 for d in dh)}/{len(dh)}")
open(os.path.join(out, "audio.txt"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
