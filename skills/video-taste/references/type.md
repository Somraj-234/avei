# Type in motion: measured

Sizes are given as % of frame **height** (H). At 1080p, 1% H = 10.8 px.

## Four type systems (pick one per film)
| System | Seen in | Face (Google) | Weight | Size | Case | Emphasis |
|---|---|---|---|---|---|---|
| **Hype** | v01 Whop | Geist / Inter Display | 700–800 | 18–24% H, tracking −0.04 em | Sentence | Colour only: one accent word, same size |
| **Premium** | v02 Grok, v05 | Inter 400 / Source Serif 600 | 400 | ≈ 5% H (titles 4–6%) | Sentence | A gesture (selection sweep, slot colour) |
| **Editorial** | v03 QuiverAI | Instrument Serif / Newsreader / Inter | 400 | display 12–21% H; labels 1–1.4% mono | Sentence | Outline → solid fill, dashed guides |
| **Manifesto** | v04, v08 | Newsreader 400 captions + Inter Tight 700 slams | 400 / 700 | captions 3.5–4% H; slams 27–70% H (overflow allowed) | lower | Size jump: subtitle → giant word |

The product-UI film (v07, v10) uses the UI's own type plus a 6–9% H headline at a 6% left margin.

## Laws
1. **One idea per card, 1–6 words.** v04 uses one word per shot; v05 uses 2 words max; v08 caps sentences at 7 words.
2. **Holds:**
   - Anything the viewer must *read* stays up for at least 2 s (1 bar).
   - Function words in a word-by-word build: 6–9 frames.
   - The question or payoff word: 12–30 frames, then a held full line.
   - Slams: 0.4–0.7 s (they are seen, not read).
3. **One emphasis device per film.**
   - Pick one: colour, size jump, outline → solid, selection sweep, or highlight box.
   - Use it on one word per line.
   - The accent colour appears only on the payoff.
4. **Text never sits still while it is visible.** Add a slow scale of 1.00 → 1.04–1.15 over the hold, or a drift.
5. **Same centre for swaps.** Word builds and slot swaps keep the line's optical centre fixed, so the eye doesn't travel.
6. **Type reacts to the picture** (v04). The key word takes an effect from its image:
   - letters scatter in from ±20% of the frame over about 18 frames
   - dots morph into letters
   - text hides behind a foreground object
   - weight animates 300 → 700
   - a suffix grows ("system" → "systems?")
7. **Objects inside the sentence** (v01): UI replaces a word ("You [card] it"). Reset `letterSpacing`, `fontWeight` and `lineHeight` on the slot (`InlineSentence` does this).
8. **Spread sentence, then slam** (v08): the words sit at different frame positions ("mine … works … for … me"), then the last word slams giant.
9. **Overflow on purpose** (v08): a 55% H word cropped by the frame edges, blur 12 → 0 over 2 frames.
10. **Mono labels** as proof texture: `\ project-name \` (v04), "fig. 01" (v03), dot leaders "HANDLER ...... KESTREL" (u2). At least 1.4% H, and never essential copy on phones.
11. **Never:**
    - gradient text
    - text glow, except a 6-frame count-up glow that clears
    - all-caps body
    - chromatic fringe on small text (it reads as compression)
    - tiny 1.4% H site text used as copy

## Entrances (kit)
| Look | Component | Timing |
|---|---|---|
| Premium arrival | `TrackingReveal` | 13 frames, `out(exp)` |
| Tagline rise | `BlurRise` | 8 frames |
| Word build, ghost → ink | `WordBuild` | 2-frame fade per word, 6–9 frames apart |
| Karaoke outline → solid | `KaraokeLine` | 9 frames per word, guide draws first |
| Typewriter with a ghost next letter | `Typewriter` | 12–37 characters per second |
| Toy pop | jumbled baseline (10–20 px off, snaps home after 6 frames, stagger 6) | stepped, not tweened |
| Glyph build (wordmark) | each letter shows a pictogram for 2–4 frames, then the real letter | 1 letter per 3–4 frames |
| Keyword box | `HighlightBox` | snapped, about 8 frames after settle |
| Selection | `SelectSweep` | 2 caret blinks + 10-frame sweep |

## Fonts
- Load through `@remotion/google-fonts`.
- Call `useFontsReady([...])` before any canvas measuring (`measure`, `KaraokeLine`).
- Canvas ignores letter-spacing; `measure` adds it back.
