# Glossary: the words a pro editor uses, and how we build each one in code
Sources:
- mythstudio.co.uk/glossary (47 term pages read);
- premation.com/glossary (73 terms);
- freedesignmd.com/lexicon (56);
- animations.dev/vocabulary (91);
- 60fps.design/glossary (85, UI patterns);
- lumalabs.ai/news/ai-video-prompts;
- our own studies (video-taste).

Definitions are paraphrased. **"Build"** = how we make it in Remotion, with our kits (flow-kit, taste-kit, ffmpeg).
**⛔** = against house taste: say no, or re-skin it.
**See also:** `prompt-builder.md`, which uses section 0 to turn plain words into these terms.

## 0. Plain words → the right term (use this first)
| The user says… | They mean | Our default |
|---|---|---|
| "smooth", "flowy", "no cuts", "like Apple/Google/OpenAI" | **continuous take / one-take flow**, **carrier object**, **shared-element transition**, **morph** | Archetype I (video-taste `flow.md`) |
| "make it pop", "snappy", "bouncy" | **overshoot**, **pop in**, **spring** (low damping), **stagger** | Overshoot ≤5% for the house look; motion direction 01/03 |
| "premium", "clean", "high-end", "expensive" | **negative space**, one pale **ground**, restrained **easing** (ease-out), **macro UI**, hairline borders, grain | Paper/pale ground, one accent |
| "cinematic", "filmic" | **35 mm film emulation** (grain + halation), **shallow depth of field**, **rack focus**, **motion blur** (180° shutter), letterbox | Grain 3–8%, blur on fast moves only |
| "zoom into the screen", "go inside the app" | **push-in / dolly-in**, **macro**, **fly-through**, **2.5D** camera | A slow push (12–20 f) into the element that becomes the next scene |
| "show the app working" | **UI walkthrough**, **micro-interactions**, **cursor/caret choreography**, **screen replacement** if over footage | Real HTML UI, alive, never a screenshot |
| "text animation", "words flying" | **kinetic typography**, **text animator** (per character, word or line), **typewriter**, **colour-on-arrival**, **mask reveal** | One motion direction for the whole film |
| "transition between scenes" | **match cut**, **morph**, **shared-element**, **whip pan**, **J/L-cut** (audio), **mask/clip-path wipe** | No transitions: transformations (carrier links) |
| "fast at the start, slow at the result" | **speed ramp / time remapping** | Ramp the typing, land at normal speed on the result |
| "make it feel real", "human" | **live action / stock footage**, **foley**, **handheld**, **voice-over**, **J-cut** | Archetype J (Anthropic): stock VIDEO from my shot list |
| "background music lower when talking" | **audio ducking** (side-chain) | Duck −10 to −14 dB under VO |
| "logo animation", "intro" | **logo sting / reveal**, **line drawing (trim paths)**, **construction → fill** | The carrier lands inside the logo, then a quiet hold |
| "boxes/grid of features" | **bento grid** | Only as a moving layout the camera travels through, never a static slide |
| "glass look", "glow" | **glassmorphism**, **neon glow** ⛔, **conic aura** ⛔ | Glass only on a pale ground; no glow |
| "hand-made", "playful", "stop-motion" | **stepped animation / on twos (8–12 fps)**, **boil**, **squash & stretch** | Decoration stepped, hero smooth (motion-system.md) |
| "loop", "for website hero" | **seamless loop**, **idle animation**, **Lottie** | The last frame equals the first |
| "vertical", "reels", "shorts" | **9:16 aspect ratio**, **safe zones** | Type ×1.4; keep captions out of the bottom 20% |
| "louder", "punchy sound" | **loudness (LUFS)**, **riser/whoosh**, **hit/impact**, **stems** | −14 LUFS web, −12 hype; TP ≤ −1.5 |

## 1. Animation principles and timing
- **Keyframe / tween (interpolation):** recorded values with the frames in between filled in. Build: `key()`, `keyObj()`, `tw()`.
- **Easing:**
  - **ease-out** (fast then slow): the default for anything arriving.
  - **ease-in** (slow then fast): only for leaving.
  - **ease-in-out:** something already on screen moving from A to B.
  - **linear:** only for marquees, progress and volume.
  - **cubic-bezier:** a custom curve. Build: `E.out`, `E.inOut`, `E.travel`, `E.in` (flow-kit).
- **Asymmetric easing:** acceleration and deceleration at different rates. It feels more alive (E.travel).
- **Graph editor / animation curves:** the curve of value or speed over time. A clean move has few keys and clear ease in and out.
- **Timing & spacing:** timing is how long a move takes; spacing is how motion spreads across those frames. Even spacing looks robotic.
- **Slow in / slow out:** real objects ease. Never use constant speed for physical motion.
- **Spring:** physics instead of a set duration.
  - **Stiffness** sets snap; **damping** sets bounce (low = bouncy); **mass** sets weight.
  - Build: Remotion `spring({fps, frame, config:{damping, stiffness, mass}})`.
- **Overshoot / bounce / pop in:** go past the target, then settle. Pops take 1–2 f, then settle +6% over 12 f with no wobble (o02).
- **Anticipation:** a small wind-up opposite to the move. In UI it's a 0.96 press before a release.
- **Follow-through & overlap:** parts settle after the main move, at different times. Stagger the children 2–4 f after the parent.
- **Squash & stretch:** deform with speed while keeping the volume. Use it only on playful brands.
- **Staging:** one idea per moment, and the eye knows where to look. This is our "never text and UI together".
- **Stagger / cascade:** the same move offset across items. Words 3–10 f apart; letters ~1 f at 30 fps.
- **Orchestration / choreography:** many animations timed to read as one motion.
- **Stepped animation / hold keyframe / "on twos":** values jump instead of easing. 8–12 fps decoration gives a handmade feel. Build: `stepped()`, `boil()`.
- **Secondary action, arcs, exaggeration, appeal:** the classic 12 principles. Arcs mean moving objects follow curves (`arc()`), never straight diagonals.
- **Interruptible animation, momentum, velocity:** UI terms. In a film, they mean "keep velocity through a join": splines, not stops (`spline()`).
- **Perceived performance / frequency of use:** the more often a motion is seen, the shorter it should be.

## 2. Camera and space
- **Virtual camera / camera animation:** a keyframed position, zoom and rotation. Build: `<Camera x y zoom rot>` + `spline()`.
- **Push-in / dolly-in, pull-back / dolly-out:** moving toward or away from the subject. A zoom changes the lens instead (no parallax). We fake both with zoom plus parallax layers.
- **Pan / tilt / truck / pedestal / crane / orbit:** turning or moving the camera along its axes; an orbit circles the subject.
- **Whip pan:** a very fast pan with heavy motion blur, used to hide a cut. Build: `ZoomWhip`, `Smear`.
- **Dolly zoom (vertigo):** move in while zooming out, so the subject stays the same size and the background stretches.
- **Macro / extreme close-up:** one detail fills the frame. For UI: 2–5× real size, cropped.
- **2.5D:** flat layers in 3D space, giving parallax and depth without models. Build: CSS `perspective` + `translateZ`, or `@remotion/three` planes.
- **Parallax:** near layers move faster than far ones. It's the main depth cue.
- **Depth of field / rack focus:** the sharp range; shifting focus between subjects. Build: `blur()` on the far layer and ramp it.
- **Motion blur / shutter angle:** a 180° shutter (half a frame) is the film standard. Build: `camBlur` (capped ~10 px), `@remotion/motion-blur`.
- **Two-node camera:** a camera that always looks at a target point. That is our caret-follow.
- **Camera language:** low angle reads as powerful, high angle as vulnerable. **Dutch angle:** a tilted horizon gives unease.
- **Shot sizes:** extreme wide / wide (establishing) / medium / close-up / extreme close-up / macro / top-down.
- **Handheld / Steadicam / static / drone / tracking shot:** how a live camera moves. Ask for these in stock-footage shot lists and AI-video prompts.

## 3. Transitions and editing
- **Cut / hard cut:** an instant change. Ours sit only on a beat, at most one a minute in flow films.
- **Match cut:** shape, colour or motion lines up across a cut. Build: `MatchCuts`.
- **Morph / shape morph:** one shape becomes another. Build: flubber or GSAP MorphSVG; `keyObj` rect morph.
- **Shared-element / continuity transition:** the same element travels from state A to B, like a thumbnail becoming a page. This is our carrier link.
- **View transition:** the web term for shared-element morphs between pages.
- **Two-layer speed illusion:** a small and a large copy driven by one position at different speeds. "Grows" without upscaling (motion-system.md §3).
- **Crossfade / dissolve:** ⛔ a plain crossfade reads as cheap. Use a blur-masked crossfade only inside a carrier.
- **Wipe / mask reveal / clip-path:** a shape uncovers the next layer. Build: `PanelWipe`, `BloomWipe`, `clipPath circle()`.
- **Bloom / ripple from the click:** a new ground grows out of the pressed element (theme change in `flow-example.tsx`).
- **Fly-through:** the camera goes through a hole or letter into the next scene. Build: `FlyThrough` (needs `toBg`).
- **Direction-aware transition:** forward goes one way, back goes the other.
- **J-cut / L-cut:** the next clip's audio starts early (J), or this clip's audio runs over the next picture (L). Build: offset `<Sequence>`s for audio.
- **Montage:** fast clips that compress time. Keep it in one quarantined run, cut on the beat (o01).
- **Speed ramp / time remapping:** speed changes smoothly within a clip. Build: drive `typed()` or `trimBefore` with an eased time curve.
- **Frame blending / optical flow / frame interpolation:** synthesised in-betweens for slow motion. ffmpeg: `minterpolate`.
- **Pacing & rhythm:** pacing is the story speed (set in the animatic); rhythm is the cadence of cuts and moves (set on the beat grid).
- **Freeze frame, reverse, loop / yoyo:** time-remap tricks.

## 4. Type
- **Kinetic typography:** text whose movement carries meaning or rhythm.
- **Text animator / range selector:** animate per character, word or line. Build: split into spans; `Rise`, `WordBuild`, `TrackingReveal`.
- **Typewriter / typing:** characters appear one by one with a caret. Build: `typed()` (human jitter); headlines at 4 f/char.
- **Colour-on-arrival:** a new word arrives in the accent and fades or snaps to ink (w02, eb2).
- **Mask reveal / line reveal:** text rises from behind a mask (`overflow:hidden; translateY(110%)`).
- **Text scramble:** letters cycle through random characters before settling. Techy; use sparingly.
- **Number ticker / odometer:** rolling digits. Build: `Counter`, `Odometer`, with tabular numbers.
- **Variable-font animation:** animate weight or width axes, e.g. wght 300 → 850.
- **Display type:** big type where the letter shapes carry the look. **Editorial serif:** high-contrast serif headlines (a magazine feel).
- **Lower third:** a caption in the bottom third. ⛔ It's a cheap tell in launch films; use it only for a speaker's name.
- **Tracking / leading / kerning:** letter, line and pair spacing. Big type gets −0.03 to −0.045 em tracking.
- **Safe zones / title safe:** keep text inside about 90% of the frame; for 9:16 avoid the platform UI areas.

## 5. Look, layout and style words
- **Negative space:** empty space for calm and focus. This is the premium look.
- **Swiss grid / modular grid:** a strict 12-column grid with a baseline rhythm. **Bento grid:** packed rounded tiles of mixed sizes.
- **Grid / blueprint / dot texture:** a faint structure behind the content. Good for "construction" scenes.
- **Construction lines → solid:** outlines and handles, then a fill in one frame (o02, `flow-example.tsx`).
- **Glassmorphism:** frosted translucent panels (`backdrop-filter: blur(16px) saturate(160%)`).
- **Grainy gradient / mesh gradient:** soft colour washes plus noise. Allowed as blooms at ≤10%.
- **Hairline border:** a 1 px line at low opacity, plus a tinted soft shadow (w01).
- **Duotone, risograph, brutalism, skeuomorphism, neumorphism, flat:** named styles. Use one only when the brand asks.
- ⛔ **Neon glow, conic aura, dark gradient + glowing orbs, gradient text:** banned by house taste.
- **Lookdev:** testing light, materials and colour to fix a signature look. **Styleframe / design frame:** 3–5 finished stills (opening, peak, quiet, end) approved before animating.
- **35 mm emulation:** grain, halation (highlight glow), lifted blacks. **Grade:** one look per act; match the clips first.
- **Kinetic brand system / motion branding:** one rule set (ease, timing, stagger, logo behaviour) across everything (motion-system.md).
- **Generative / procedural motion:** maths-driven motion (noise, particles, waves). Build: seeded `random()`, `feTurbulence`, three.js shaders.

## 6. VFX and compositing
- **Compositing:** stacking layers (beauty, shadow, depth) into one frame. **Blend modes:** multiply darkens, screen lightens.
- **Alpha channel / premultiplied:** per-pixel transparency. Hand-off formats: ProRes 4444 or PNG sequence; MP4 has no alpha.
- **Mask / track matte (luma or alpha):** one layer's shape or brightness sets another's visibility.
- **Trim paths / line drawing:** reveal part of a stroke. Build: `strokeDasharray` + `strokeDashoffset`.
- **Repeater:** one shape copied into a ring, grid or spiral.
- **Motion tracking / planar tracking / match move / camera tracking:** follow a point, a flat surface or the camera in footage. **Screen replacement (corner pin):** pin UI onto a tracked screen. Build: needs tracking data; otherwise choose static-camera footage.
- **Rotoscoping / chroma key:** a hand matte or keyed green/blue screen. AI matting does most of it now.
- **PiP (picture-in-picture):** a small window over full-frame footage.
- **Adjustment layer / effect stack:** effects applied to everything below; order matters.

## 7. Sound
- **Foley:** everyday sounds synced to the action (keys, taps, paper). Build: `public/sfx` per event, at about −20 dB under the music.
- **Whoosh / riser / hit / impact / sub drop:** sounds for transitions, tension and accents.
- **Audio ducking / side-chain:** the music drops while the VO speaks (−10 to −14 dB). Build: a `volume={(f)=>…}` envelope.
- **Dip / silence before the payoff:** ≤3% volume for 0.68–2.5 s (journal).
- **Stems:** isolated tracks (drums, synth, VO), so the music can be cut to the picture.
- **Beat grid / bar lines:** cut on bar lines (drop + 4k beats); see the journal.
- **Loudness (LUFS) / true peak:** −14 web, −12 hype, TP ≤ −1.5 dBTP. Build: `master.py`.
- **Voice-over (VO) / voice direction:** pace, emphasis and emotion. Build: ElevenLabs `tools/eleven.py`, plan first (free plan).
- **Sound design:** all non-music audio laid against the locked picture.

## 8. Production and delivery
- **Brief → treatment → script → storyboard → animatic → styleframes → animation → sound → grade → master → delivery.** Our loop maps onto this.
- **Treatment:** the illustrated proposal (concept, narrative, look). Ours is the video-taste treatment block.
- **Storyboard / animatic / previs:** drawn shots / a timed moving storyboard on scratch audio / a rough 3D camera blockout. Ours: style frames + a low-res draft render.
- **Feedback cycles / revision rounds:** 2–3 per stage. Ours: Gates 0–3 + the user.
- **Frame rate:** 24 cinema, 25/50 EU broadcast, 30/60 web and social (ours: 30).
- **Aspect ratio:** 16:9, 9:16, 1:1, 4:5.
- **Codec / bitrate / container:** H.264 MP4 for delivery; ProRes for hand-off.
- **Delivery specs:** codec, resolution, fps, audio, captions and naming, agreed up front.
- **Proxy / RAM preview:** a light copy or cached playback while working. Ours: `--scale=0.5` drafts.
- **Image sequence:** one image per frame, lossless and resumable.
- **Lottie / MOGRT:** JSON web animation / an editable motion template.

## 9. AI-video words (when footage is generated: Seedance, Luma, Veo…)
- **Prompt formula (Luma):** `[shot type] + [camera movement] + [subject] + [action] + [environment] + [lighting] + [style/mood]`, plus "No [thing]" exclusions, the aspect ratio, and the same light and grade across numbered shots.
- **Lighting words:** golden hour, backlit, dramatic side light, soft diffused studio light, single key light from above left, warm amber, natural daylight, light shafts through foliage.
- **Look words:** documentary realism, premium tech commercial, clean e-commerce, Scandinavian minimal, editorial fashion, 8 mm grain, cinematic grade.
- **Temporal consistency:** no flicker or drift across frames. **Image-to-video / text-to-video:** 4–10 s clips; treat them as raw material.
- **Style reference (sref) / master reference:** reuse an approved frame to keep variants consistent.
