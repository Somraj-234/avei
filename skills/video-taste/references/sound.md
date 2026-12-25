# Sound: what the studied films do

You cannot hear audio. You **design** its shape on paper, **measure** it (`tools/audio.py`) and let **earshot** listen (`sound-engineer` skill, which owns the sound job; this file holds the rules). Always ask the user to listen.

## Measured
| Film | Style | BPM | LUFS | Silence / dip | What sits on hits |
|---|---|---|---|---|---|
| v01 Whop | hype | 99.4 | **−9.2** | dip to −25…−30 dB, 2.1–3.0 s, before the slam at 5.72 s | the slam, the white flip, the CTA, coins |
| v02 Grok | premium | 129 | **−14.5** (LRA 4.7) | **−38 dB, 32.85–33.5 s**, right before the "Schedule it" click | morph keyframes, the click |
| v03 QuiverAI | editorial | 95.7 | **−18.8** (LRA 11) | **0.5 s of digital silence at 27.0 s** → drop | one feature card per 2.5 s impact cycle |
| v04 Anthropic | manifesto | 172 / 86 | −23 | **2.5 s of silence under the thesis**, one hit for the logo | cuts follow the words; a tick run under the logo swaps |
| v05 Claude | teaser | 117.5 | −14.0 | **silence 14.0–15.5 s, right after the title** | hits on every beat in the opening |
| v07 DialKit | product UI | 61.5 / 123 | −16.5 | none; a low-pass filter opens 0–10 s and closes under the end card | scene changes on percussive hits |
| v08 Yuddle | manifesto | 161.5 / 81 | −21 | music pulled back under the brand reveal | glitches on transients |
| v09 logos | montage | 143.6 | brickwalled | stop between the two passes | every logo swap |
| v10 dusk bot | product UI | 99 | ≈ −14 | — | scene changes on bars |

## Laws
1. **Music decides where the cuts go. Only the big moments sit on hits.**
   - Across the films only 10–40% of cuts are on the beat grid.
   - But every *major* moment (slam, click, title, logo, drop) lands within 0.02–0.06 s of a hit.
   - Small swaps follow the voice, text or cursor rhythm.
2. **A stop before the payoff, only when the picture stops too.** The music cuts for 0.15–0.5 s and comes back on the hit (the most used move in 39 measured videos). Longer silence (0.5–2.5 s, volume ≤3%) is for a still frame: a title, a thesis, a pressed button. **While something is moving, never go silent**: lower the music to about half under the riser instead. Silence plus a whoosh before a launch felt out of place in a real film; the version without it was approved. `qa.py`'s "no payoff dip" warning is fine in that case.
3. **Energy arc:** soft intro → in at the first visual flip → plateau → dip → hit → fade under the logo. Pull the music back for the brand reveal; never build it up.
4. **Brightness arc** (v05, v07): the music "opens" (spectral centroid 900 → 1700 Hz, or a low-pass sweep) as the cuts speed up. Fake it with an ffmpeg lowpass automation if the track is flat.
5. **Loudness by style.** Master with `loudnorm` + `alimiter limit 0.7`, then re-measure.
   - Hype: −10 to −12 LUFS.
   - Web, premium or product: **−14**.
   - Editorial essay: −16 is fine if the quiet half is intentional.
6. **SFX are sparse and physical.**
   - A whoosh on whips and dives.
   - A click on cursor presses.
   - A pop on objects landing.
   - Glassy ticks under an editorial build.
   - A tick run (every ~0.33 s) under rapid logo or name swaps.
   - **No SFX on every word.**
   - Sparse means few big *moments*, not thin ones: **2–5 designed moments per film**, each a 2–3 layer stack (see "Sound design pass"). Around them only quiet ticks (gain 0.10–0.16). Measured (earshot's study of 39 motion videos): 34 of the 35 with sound are led by music, and 1–4 effects stand out. The 6–8 layers under every moment in one well-known ad are one collage-style ad, not the norm .
7. **The tool's "on-beat" count is unreliable.** The scene detector counts blur frames as cuts. Check sync by diffing a fixed on-screen element frame by frame, or by reading your own timeline table.

## Grid math
```ts
const b = beatGrid(bpm, fps, offsetFrames);   // kit
// hype: word every 1/2 beat; premium: event every beat; editorial: card per 4 beats (one bar)
```
- Measure `bpm` and `offset` with `python tools/audio.py <video-or-audio> <outdir>` (writes `<outdir>/audio.txt`: tempo, LUFS, RMS per 0.5 s, centroid, hits, quiet spots, cut→beat distances). That script is numpy-only; librosa hangs here.
- Run it without `python -I` (it is our own script).
- Pick tracks with a clear intro, a drop, and a natural break.

## Sound design pass
Sound is its own pass with its own plan, not a few clicks added at the end.

**Order.**
1. **Audio bed before visuals.**
   - Cut the song to its own story: intro → level up → the crazier part → outro. Use the track's highlights, not its first N seconds.
   - Add the SFX skeleton and a scratch VO if there is one (ElevenLabs flash, credit plan first).
   - Send the bed to the user to listen before building. They can hear and we can't, so this is the cheapest review in the job.
2. **Decide up front: effects-led or music-led.** Effects-led means the music sits low and the SFX carry the rhythm. Music-led means the SFX only accent contacts. Don't half-do both.
3. **Write a cue list** in the worksheet before placing any file:
   `time · on-screen action · sound · file · in/out · perspective (near/far, L/R)`.

**Stack per event** (pick 2–4 layers; every layer has a job):
| Layer | Job | Typical files |
|---|---|---|
| transient | the exact contact frame | click, key press, tick, shutter |
| body | weight | low impact, thud, paper slap |
| air | movement into the contact | whoosh, swish, drive-by, reversed riser |
| tail | space after it | reverb tail, room tone, vinyl crackle |
| texture bed (whole film, quiet) | glue, a "made by hand" feel | vinyl, film transport, paper, room tone |

**Timing.**
- The SFX **peak**, not its file start, lands on the motion peak, within ±2 frames. Whooshes peak late: start them early. Find the peak offset with `astats` or by eye on a waveform image (`showwavespic`).
- Start the sound before the picture when it pulls the viewer into the next shot (J-cut). Let it carry past the cut when it should bridge (L-cut).
- A riser ends on the cut. For the stop before a reveal, see law 2.

**Clean mix.**
- **No hard stops.** Every clip end gets a 30–80 ms fade, or a reverb tail on the last hit only.
- **Vary repeats.** The same click 5 times in a row sounds fake. Change pitch ±1–2 semitones and speed 80–120% per hit. Keep a click run on an even grid.
- **Separate bands.**
  - Low-pass the music bed to 1.3–4 kHz under voice or dense SFX.
  - Impacts need body above ~280 Hz, or phone speakers lose them.
  - Tonal layers (chimes, risers, pads) sit in the song's key.
- **Pan with motion.** An object moving left to right pans left to right.
- Mix in this order: voice first, then music under it, then SFX.

**Audit** (Gate 2 audio row): render the SFX alone (mute music and VO in Remotion, render audio only). Every onset should sit within ±2 frames of a cut or visual contact. Any onset with no picture cause is cut. Then let earshot listen to the full mix (`sound-engineer` skill, step D).

**ffmpeg recipes** (all from local files, no paid tools):
```
# fade both ends (no hard stops)
ffmpeg -i in.wav -af "afade=t=in:d=0.03,areverse,afade=t=in:d=0.06,areverse" out.wav
# reverb tail via echo (tail only: mix after the hit)
ffmpeg -i hit.wav -af "aecho=0.8:0.7:60|120|240:0.4|0.25|0.12" hit-tail.wav
# reversed riser into a cut
ffmpeg -i crash.wav -af "areverse,afade=t=in:d=0.4" riser.wav
# pitch +1 semitone, same length  (2^(1/12)=1.0595; replace 48000 with the file's own sample rate)
ffmpeg -i click.wav -af "asetrate=48000*1.0595,aresample=48000,atempo=1/1.0595" click-up1.wav
# pan left→right is easiest in Remotion: per-frame volume on two mono copies, or pre-render with
ffmpeg -i whoosh.wav -af "pan=stereo|c0=0.8*c0|c1=0.2*c0" whoosh-L.wav
# low-pass the bed under VO
ffmpeg -i bed.wav -af "lowpass=f=2500" bed-lp.wav
# waveform image to find a peak offset
ffmpeg -i whoosh.wav -filter_complex "showwavespic=s=1200x200" -frames:v 1 wave.png
```
