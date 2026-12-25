# Blueprints: pick one, change the idea, keep the engine

`python ~/.claude/skills/video-editor/tools/new_film.py <folder> --blueprint <name>` gives a project that renders as it is.
Then change it in this order: board → words → timings → look. Don't touch the engine until something can't be done with it.

| Name | For | What you get | Change first | Status |
|---|---|---|---|---|
| `flow` (default) | Product or launch ad, 20–40 s | One take: dot → typed claim → input → window → logo. `src/Film.tsx` + flow-kit | `HEAD`, `K` (all timings), `C` (colours), `LEN` | Starter with TODOs. Finished example: `video-taste/examples/flow-example.tsx` |
| `teaser` | 12–18 s, one shape cut through many worlds | Match cuts on one fixed dot, serif title, logo. `src/Film.tsx` | the treatment block, the worlds, `beatGrid(bpm)`, `MUSIC` | Test film (fictional brand), full render checked |
| `ui-demo` | One feature, 6–12 s loop for a site or a post | A plain HTML page that plays itself + a frame-exact recorder that also writes the sound cues | `page/index.html` | From cue-sheet (MIT). Recorded and scored here |
| `scene` | Hype or montage, only when asked for | Cuts on beats. `src/SceneFilm.tsx` | the scene list | Old style, easily looks cheap |

**ui-demo:** `node record.mjs page/index.html out/silent.mp4 --loop --width 1920 --height 1080`, then hand `out/silent.cues.json` to the sound engineer. Use it instead of Remotion whenever the film is only a working interface: about 30 s to record 8 s at 30 fps.

**Add a blueprint** when a film is approved: copy only the files it needs, render one still from a fresh scaffold, add a row. Never add a film the user hasn't approved.
