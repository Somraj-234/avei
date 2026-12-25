# Study brief 2: the continuous-flow film (read BRIEF.md first for tools and paths)

## Why this round exists
Our films get rejected as "cheap" next to OpenAI, Google and Anthropic launch films. Our latest one put lower-third text over darkened stock footage, with small UI cards floating on top, and repeated that same layout every second. It is a slideshow made of clips.

These films are **one continuous flow**. Something (a dot, a field, a word, a UI element) transforms into the next thing. The text carries the eye. The camera travels with the subject. The film slows down to show a feature, takes the shape of that feature, then flows on. It reads like a river, not like scenes joined together.

Your job is to make that flow **rebuildable in code**. Measure it; don't admire it.

Use BRIEF.md's tools and its 14-section template, with the per-video folder `out/<id>/` and notes in `notes/<id>.md`. **Add these four sections, with the same rigour as the rest:**

### 15. Flow graph (the most important section)
- A numbered chain covering the whole film, in this form: `object/state A → (how it becomes) → B → … → logo`.
- For **every** link, give:
  - **Carrier:** what persists across the change. It could be a shape, the position of a word, a colour field, the cursor, a UI element, the camera's target, or a line. Write "none = hard cut" when nothing persists.
  - **Mechanism**, named as one of:
    - shape morph
    - scale-through (a zoom into an element until it becomes the new ground)
    - text-as-anchor (the words stay and the world changes around them)
    - camera follow
    - UI element expands into a scene
    - match on position
    - wipe by an object
    - focus pull
    - typing that spawns
    - other: describe it
  - **Duration** in frames and ms, plus **easing** (estimate a bezier). Say whether the speed is constant or "travels fast, slows at the feature".
- Count them: links with a carrier vs hard cuts. Give the % of the film that is in motion between beats versus holding.

### 16. Pace curve
- Plot (as a table, one value every 0.5 s) how much the picture changes: the mean absolute frame difference between frames 3 apart (ffmpeg or numpy).
- Mark where it **slows to show a feature** and where it **travels**.
- Give the typical travel → slow → travel rhythm in seconds.

### 17. Scale and ground
- **UI scale:** for each UI shot, the UI element's size as a % of frame width. Note whether it's macro (cropped, bigger than the frame) or full UI. Note the cursor's size.
- **Ground:** pure white, gradient, footage, or dark? Exact hex values or the gradient stops.
- **Text over footage:** does text ever sit on top of footage? If so, how is it protected?
- **Footage:** when real footage or people appear, how is it framed, graded and entered? Full frame, inside a UI, or inside a shape?

### 18. "Why it doesn't look cheap"
10 concrete, measurable things, each one stated as an *instruction an engineer can follow*. Examples of the right level of detail:
- "The type is 400 weight, 7% H, black on #ffffff, with nothing else in the frame."
- "The cursor is 4% H with a soft shadow, and it moves on an arc, never a straight line."

Also list 5 things a cheap version would do instead.

## Extra measuring for flow
- At every link in the flow graph, make a frame strip: every frame (or every 2nd frame) through the change. Look at the strips. The mechanism lives in the frames *between* the states.
- Track the main subject's centre position through at least 3 links. Report the subject's path in % of the frame, and whether the camera or the object moves.
- For a voice-over (Anthropic films): transcribe the VO lines with timestamps (do your best from the waveform plus the on-screen text; mark it "est.") and how the picture syncs to the words.

When you're done, reply with ONLY:
- the notes path(s)
- 6 bullets: the most important learnings about building the flow and avoiding the cheap look.
