# Reference study: 3 product videos

Frame sheets are in `refs/`: `contact` is 1 frame per second, `hook` is the first 6s at 5 fps, `mid` is the middle section at 2–2.5 fps.
Measured with ffmpeg (scene cuts, EBU R128 loudness, colour palette) and numpy (tempo, energy every 0.5s, transient hits).

| | V1 · Whop Invest | V2 · Grok Bot | V3 · QuiverAI Arrow 2.5 |
|---|---|---|---|
| File | `…3574_3840x2160` 4K 25fps 37s | `…5451_1920x1080` 60fps 45s | `…1255_1280x720` 30fps 45s |
| Category | **Kinetic-type hype manifesto** | **Premium Apple-style product film** | **Editorial design-tool launch** |
| Vibe | Loud, confident, finance-bro energy | Calm, magical, polished, friendly | Smart, crafted, quiet, "made by designers" |
| Pace | Cut every 0.2–0.8s | ~4 hard cuts in 45s: everything morphs | 1–2s beats with fast icon swaps inside |
| Base | Charcoal `#090e0c` / `#242627` | Off-white `#f8f9f7` ↔ navy `#091422 #132948 #2c5683` | Off-white `#f8f7f7`, ink `#222322` |
| Accent | Signal orange `#e83d00` (+ ticker green, chart blue) | Electric blue + cyan rim light, rainbow mascots | Cornflower `#7692bd` selection handles, lavender "2.5" |
| Type | Heavy grotesk, tight tracking, 1 line centered | Regular-weight SF/Inter, sentence case, small | Grotesk + a book serif (file tree), outline→solid |
| Music | ~100 BPM trap/hip-hop, **−9.2 LUFS** | ~129 BPM house, **−14.5 LUFS** | ~96 BPM minimal ticks → beat drop at 27s, **−18.8 LUFS** |
| Ends on | White → orange card → white logo + disclaimer | White, logo | Blue-gradient lockup → white logo |

---

## V1 · Whop Invest: kinetic-type hype

**Hook (0–6s).** One sentence spoken in type, word by word: "The first rule in investment is don't lose…". Each word replaces the last in the same spot. Around it is a burst of **B&W archival footage**: famous investors, $100 bills with the words knocked out over them, stock tickers, a chart line, an eye reflecting ticker numbers. There are 18 cuts in 2.5s. Then "Don't forget the first rule" and a **white flash** into the logo sting (white → orange logo scaling up). The audio dips at 2–3s, then slams back in.

**Body.** A triad with parallel structure: **"You built it / You earned it / Invest it"**. The payoff word is in orange.
- *Built it*: a cursor clicks a "+" tile ("Launch a business"). It fills orange, and a 3D storefront pops out of it.
- *Earned it*: **real payment notifications push in between "You" and "it"**, so the UI becomes part of the sentence. A balance counter then rolls up $897 → $9,465 with a 3D tilt and motion blur, and a sparkline draws.
- White flash, then "Now you can" in skewed type, then *Invest it*. A green text caret types the word in.
- Product UI, always cropped to one element: the sidebar nav (the cursor clicks "Invest" and the pill fills orange), tabs Crypto/Perps/Stocks with a sliding underline, the NVIDIA row, then the chart in blue glow, then the buy slider and a green "Buy" press.

**Close.** A two-part parallel tagline: "From your first **sale** / to your first **investment**" (coins pop beside "sale"). The background flips to white: "Grow your **business**", then "Inv[🪙🪙🪙]est", with coin logos *inside* the word, then "**Invest** in your future". A full-bleed orange card: "Do more with your money". Logo lockup, then the logo alone with legal text.

**Transitions.** Hard cuts on beats, whip/skew with heavy motion blur ("You built it" slides left and shears into italic), blur-in/out of whole lines, white flash frames, zoom-through.

## V2 · Grok Bot: premium continuous film

**Hook (0–2s).** A 3D glass character with teal light streaks spins in darkness and resolves into a flat white logo, "Grok Bot". Brand by second 2. Then a **hard flip to bright white** with 14 jelly-bean 3D mascots in rainbow colours: "Your team of AI agents".

**Story.** One real task, start to finish: invite a waitlist to Demo Day.
- The mascots fly into the app sidebar and become its avatars (**match cut**). Chat UI on light: "Who should I invite?" The user types "Everyone on the waitlist.", and that pill is then shown huge and centred.
- "Working in parallel": two mascots split the work (Data Bot makes a list, Media Bot makes an invite card).
- **Data as particles.** Thousands of coloured dots ("48 duplicates removed") collapse into a blue particle arc ("1,200 guests"). The arc becomes a **planet-horizon glow**, the film's signature image. Big 3D "Demo Day" text flies past the camera.
- **Rapid personalisation.** "You're invited, **Mia** / **Theo** / **Nora** / **Jack** / **Ana**". Each name gets its own colour, swapped about 2 per second. The cards then fill a perspective plane: "One for every guest".
- Human in the loop, in dark mode: the "Needs your OK" card with **Schedule it / Edit first**. A chat bubble says "Make the button blue." and the button literally turns blue. Then "**You** make the call", with "You" in a blue selection box.
- Clock over the horizon: Thursday 8:57 → **9:00 AM** with a sunrise flare. **The audio drops almost to silence at 32.8s, just before it.** An envelope bursts into particles, which form "1,200" in dots, then "1,200 invitations sent".

**Close.** "A whole team [3 mascots inline] in one chat", then the logo on white.

**Transitions.** Almost no cuts. Each scene morphs into the next (dots → arc → horizon, mascot → avatar, envelope → particles → number). 3D camera dolly and tilt, depth-of-field blur, floating cards with soft shadows.

## V3 · QuiverAI Arrow 2.5: editorial typographic essay

**Cold open.** A 3-frame flash of the *end* frame (logo + collage), a loop/teaser trick. Then small text: "There is a symbol for almost everything". The centre icon is **dot-matrix pixel art cycling about 6 times a second** (branch, doc, terminal, rocket, robot…), with each swap on a high glassy tick.

**Body.**
- "As the world evolves, so do its symbols" is set huge. **Words that are not spoken yet sit on the line as dashed outlines and fill solid as they land** (a karaoke reveal), on dashed baseline guides.
- An Earth photo sits inside a black **selection box with blue corner handles**, and the background inverts to dark. The Earth then becomes a globe line icon. **Photo → icon** repeats in a row: gear, compass, camera, phone, floppy → save, watch.
- A sentence told through a **file-tree sidebar** in serif: Home / Library / And / Every / Symbol / Starts / With / your Idea. A cursor edits "an" → "your".
- "Introducing" then "**Arrow 2.5**": outline → solid, "2.5" in a lavender gradient. "Built for Icons" collage.
- **One verb per beat**: Explore · Styles (the centre icon cycles 3D emoji → flat red → line), Lock, Create (blueprint construction lines draw a ribbon shape), Extend (a prompt card: "CD, walkman, cassette…" → icons), Manage (grid select with right-click menu).

**Close.** QuiverAI [Icons] lockup on a pale blue gradient with giant faded icons, then a white logo. The audio cuts dead.

**Audio.** Near-silent minimal pulse for 27s, so the tick of each icon swap *is* the rhythm. At 27.5s a beat drops with an impact every ~2.5s for the feature list, which takes it from essay to launch energy.

---

## What all three share: the rules

1. **Motion on frame 0, brand within 2–6s.** No black lead-in. The hook is either a *universal truth sentence* the product answers ("The first rule in investment…", "There is a symbol for almost everything") or a *brand-character reveal*.
2. **On-screen text carries the story.** All three seem to be music-only, with no voiceover, so they work muted. Each card shows 1–6 words, centred, sentence case, one idea.
3. **Objects go inside the sentence.** This is the strongest shared trick. UI and images replace or sit between words: notifications between "You … it", coins inside "Inv…est", mascots inside "A whole team … in one chat", the Earth inside "evolves", the icon between "There is a symbol … for almost everything".
4. **One accent colour, on the payoff word only.** Orange, blue, or lavender. Everything else is neutral.
5. **Real product UI, always cropped to one element.** A button, a row, a pill or a card. The cursor clicks, and the press fills with the accent. A full-screen app shot appears briefly and never holds.
6. **Show scale with repetition plus numbers.** A name swap montage, a perspective grid of thousands of cards, counters rolling up ($9,465, 1,200).
7. **Hide transitions inside the content.** Match cuts and morphs (dots → arc → horizon, photo → icon, envelope → particles → number). Hard cuts happen only on a beat. A white flash marks a chapter change. Every fast move gets motion blur.
8. **Shape:** hook → brand sting → 3–5 one-verb demo beats → proof/scale → two-part parallel tagline ("From your first X / to your first Y") → logo on light background.
9. **Sound is the edit's skeleton.** Big moments land on hits. **There is a deliberate silence or dip just before the payoff** (V1 at 2–3s, V2 at 33s, V3's intro before its 27s drop). Pick loudness by vibe: hype about −9, premium about −14, editorial about −19 LUFS.
10. **Endings calm down.** Switch to a light background, use a quieter tail, a logo lockup, and the audio decays or cuts clean.

## Applying this to a calm, paper-style product film

- **Selection boxes with corner handles and dashed guides** as the visual language for a builder product.
- Captions: **outlined words that fill solid** on the beat. The payoff word takes the accent.
- **Objects inside the sentence:** "One prompt → [thumbnail] → live."
- **Name swap montage:** one sentence, a new name and colour each beat, the picture swapping behind it.
- **Photo → wireframe → finished section** morph.
- Close with a two-part parallel tagline and the logo on paper white. Keep the tail quiet.
