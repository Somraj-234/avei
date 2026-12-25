# Standing orders: everything the user has decided, by topic

Read this first on every job (it replaces reading all of `journal.md`; grep the journal only for the topic at hand).

**These are the house defaults this skill ships with. The user's own words replace them.** Write each decision here, one line with its date, so it is still known in the next film.

**A new message is an addition to this list, not a replacement for it.**

## How to take a new request
1. Find its topic below. Most messages are fixes to something already discussed, so read them in that context.
2. Sort it: **adds** (nothing here covers it) · **refines** (same rule, sharper) · **conflicts** (cannot both be true).
3. Adds or refines: do it, keep every other order in force, and update the line here in the same turn.
4. Conflicts: say so in one line before acting: "On <date> you asked for X; this asks for Y. I'll do Y here and keep X everywhere else, unless you mean it to replace X." Then go on with that reading. Stop and ask only when a wrong guess would cost a full render or money.
5. Before delivering, check the work against the whole topic, not only the last message.

Status: no mark = in force. ~~Struck~~ = replaced, with the reason, so nobody brings it back.

## Way of working
- Details matter, assumptions kill. Plan in every direction before the first frame.
- Storyboard before any build, the whole film on **one page**, cheap sketches, shortest words. No build before the yes.
- Start from a blueprint, never from zero.
- Crew of agents, one task each, one status card. A critic who never flatters runs during the work, not after it.
- Fix a problem when it is found, before the next step.
- Save tokens and time. Don't read whole threads for context; pull only the facts.
- Never overwrite a delivered cut. Publish nothing without a yes.

## Taste
- One continuous flow, not slides.
- Calm, light, editorial, one accent. No neon on navy, glowing orbs, purple glow, gradient text or HUDs.
- 2D first. A 3D ball easily looks like a game. A flat drawing with one tilt (an exploded stack) is fine.
- "In X's style" means its movement, camera and layering, not its colours.
- "Don't copy the reference" means keep the idea, drop the surface.
- Every theme shown fits the mood of the film. No dark mode inside a light film.
- Web-design basics apply to every frame. An input's edges, insets and radius get checked at 200%.
- Input = a chat composer: text on top, tools below, radius about 32, hairline, soft shadow.
- Glow fades to nothing, with no visible edge. Ripples lie in the plane of the thing they are on.
- On-screen prompts describe a real job (audience, purpose, feel), never one word.

## Client
- The film is about the product. A customer's site or project is a prop: show it only inside the product, and only with permission.
- Honest copy only: no invented numbers, features, rankings or quotes.
- Captions: one short line of what is happening plus one small grey detail line. Plain words, no lists of three, no colon pairs.
- Don't repeat an earlier film's central trick for the same client. A blueprint gives the engine, not the idea.

## Sound
- Sound is planned before the picture and has its own engineer.
- A voice-over is one connected walk-through by a person, not one sentence per shot. It talks about the product and never narrates the animation.
- ElevenLabs costs credits: credit plan first, every time. earshot is local and free, so effects come from there first.
- No long silence plus whoosh before a launch. The riser ends on the launch frame and the hit is on the downbeat.
- Any music for internal tests; ask before anything is published.

## Tools and material
- To let the user make small fixes and pin notes on exact moments, build the film in the Film editor (this project): `node film-editor.mjs new "<title>" <preset>`. Notes for the agent are in the film's `notes/notes.json`; write a `reply` and leave `status` to the user. `edits.json` holds what the user changed by hand: never undo it.
- Stock **video** for real-world shots. Write the shot list; the user downloads it.
- No paid tools without a yes.
- Never `npm i` through a linked `node_modules`.
