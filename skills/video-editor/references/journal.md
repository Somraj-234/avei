# Journal: mistakes, feedback and lessons

Grep this for the topic at hand. Add to it after every job, newest first.

- Each entry: **date · project · what happened → the rule · where it was promoted to**.
- A rule that keeps proving itself gets promoted into the skill that owns it (make-video, video-taste or routing).
- More mistakes are in `make-video/SKILL.md` ("Mistakes already made").

The entries below come from the films this skill was built on, without the clients.

## Concept
- **The prop became the subject.** The user gave an example site made with the product, and the film became an ad for that site. → "An example made on X" is a prop. The film is about X. List the product's own flows before the concept.
- **Slides instead of a film.** Three films passed every check and were turned down as cheap. The skills taught scenes, cuts and wipes; the references carry 70–98% of their joins with one object. → One world, one camera, one carrier. Gate 0 before the build. Flow audit at 80% or more.
- **A new skin is not a new style.** "Make one in X's style" was answered with a gradient ground and gradient text. → Study the camera, the transitions and the layers of X, and write a new script.
- **The look was copied, the idea was lost,** and the next time the idea was thrown out with the look. → Write down the principle of a reference first. Ask which one they mean when it is unclear.
- **A stack of layers.** What worked: the same tilt for every layer, even gaps, one shared vertical axis, the active layer solid and the others faint, names at the side with leader lines. Show layers as pictures, never as code.
- **A brand film reused the first film's trick.** → Build it from the brand's own identity.
- **The build started from an unclear concept,** and two review rounds could not save it. → One-page storyboard and a yes first.

## Craft
- **Measured before the font had loaded.** `document.fonts.load()` resolves at once when `loadFont()` has not registered its faces yet, and widths came out 6% too small. → `await loadFont(...).waitUntilDone()` first. Compare the painted width with the measured width.
- **One shape, two sources.** An outline (SVG) and its fill (div) drifted apart by a few pixels. → The outline is the border of the same element.
- **A constant changed after the close-up check,** and a send button sat 96 px from the end of its pill. → Place controls from the component, never from the world, and look again at 200% after any change.
- **A sheet hides 5 px errors.** → Full-size frames of every UI state before the full render.
- **A UI element shared its idle frames with an effect element** and got a dark half-outline. → The effect element exists only while it moves.
- **Story labels followed the position of an object** and showed the wrong step. → Drive them by story time.
- **The end card was off centre** because a camera value was typed by hand. → Derive it from the measured text, after the fonts are ready.
- **Glow looked like a pale disc.** → Square element about 8 times the radius, `radial-gradient(circle closest-side, …)` with about 13 gaussian stops ending at 0, no radius.
- **Colour fades from dark to cream went through muddy grey.** → Swap grounds with a bloom from the clicked element; flip the ink in 4 frames once it covers.
- **A closing window looked like an empty card.** → Scale the content with the window and fade it only in the last third.
- **Text swapped letter by letter became nonsense in the middle.** → Out first, then in.
- **A slot that receives a dot was sized for an icon.** → Size it for the dot, at that zoom.
- **Labels smeared in a fast move.** → Fade them out before it.
- **A smoothed camera lost its subject in a fast drop.** → Lock it to the subject once the shot stands.

## Timing and sound
- **Cuts sat on beat 2 of each bar.** → List the bar lines from the drop and put scene changes on them. Fit a line to the beats before you trust a BPM.
- **A dip of 0.3 s was not heard as a dip,** and 8% volume was only 12 dB down. → At least 0.5 s and 3% or less, and only on a still frame.
- **A long silence before a launch felt out of place.** → Riser ends on the launch frame, hit on the downbeat. Place a riser by its last loud frame, not by its file length.
- **Four seconds of digital zero at the end sounded like a broken file.** → Bring the music back softly and fade.
- **Generated effects arrive between −30 and 0 dBFS.** → Bring every file to −1 dBFS before setting volumes.
- **One film's numbers became a rule** ("6–8 layers of effects"). A study of 39 films said 1–4 effects stand out. → A number from one film is an example.
- **Voice lines sounded cut apart.** → Send the line before and after with each request (`eleven.py --prev --next`).

## Tools
- **Remotion renders without colour tags.** → Always deliver through `tools/master.py`, then `tools/qa.py`.
- **`qa.py` says "frame 0 still"** when a small dot moves on an empty page. → Check the frames by eye before you change the film.
- **`Audio` is now `Html5Audio` and `startFrom` is `trimBefore`** (frames) in Remotion 4.0.5xx.
- **`CameraMotionBlur`** needs 14 samples or more, multiplies WebGL contexts and tints large light frames.
- **WebGL stills** need `chromiumOptions: { gl: 'angle' }`.
- **A render failed and `grep` hid the error.** → Log to a file, check the exit code and the file size.
- **A template was overwritten before it was saved.** → Copy first.
- **When a rule changes, search every skill for the old one in the same turn.**

## Patterns
- Most "polish" problems were concept, copy, hold or size problems underneath.
- Tools found every defect that a look alone had missed: colour tags, length of the sound, depth of a dip.
- Style values in one place make "same film, other look" cheap.
