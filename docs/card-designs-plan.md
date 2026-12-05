# Saints Match card designs: a plan

**A plan only (Dec 5, 2026).** Nothing in the game changes yet. Card designs are Saints Match's "skins": special card looks a kid earns and picks. **When:** after skins come to the other games (your call, Dec 5).

**Try it:** `docs/card-designs-tryout.html` (one file, open it in any browser). Holographic with the slight 3D tilt, next to today's card.

## What it does and doesn't do

- **Does:** changes how the cards look (back, frame, background), adds a slight tilt and a light that moves with your finger.
- **Doesn't:** change the rules, the score or the helpers. Never covers your saint portraits: the shine sits *under* the picture and the name.
- **Doesn't** hide the game's signals: the Feast Rush pair stays gold, a found pair stays green, the hint and Wind Swap glows stay on top.

## The designs

| Design | Back | Front | Note |
|---|---|---|---|
| 🃏 **Classic** | today's blue with the gold ✝ | today's card | everyone has it; stays flat |
| 🌈 **Holographic** | rainbow stripes slide over the blue as it tilts | rainbow shimmer on the card's background | **in the try-out** |
| 🪙 **Silver Foil** | brushed silver with a bright band that sweeps across | silver frame, pale foil background | silver, not gold, so the gold Feast Rush pair still stands out |
| 🪟 **Stained Glass** | a little window in leaded glass (red, blue, gold), light glows through as it tilts | a glass-colored frame | fits a church game best |

All but Classic get the **slight 3D tilt** (at most 10°) and a **sweep of light** each time a card turns over.

## How it's drawn

- **Plain CSS, no three.js.** Each card gets two thin layers: a *shine* (a stripe gradient blended with `color-dodge`) and a *glare* (a soft white spot). A finger or mouse sets four numbers on the card (tilt and where the light falls) and the CSS does the rest. The same way as the well-known Pokémon card CSS demos.
- **Light on old tablets:**
  - The portraits are still baked once by the one shared three.js renderer. No extra WebGL.
  - The light moves only while a finger is on a card, or for a moment after a card turns over. No light show on 16 cards at once.
  - No tilting the tablet itself (iPads pop up a permission question for that).
  - "Reduce motion" on the device: no tilt, a still shine.
  - Browsers without blending get a plain soft sheen.
- **Two players:** Race boards use the same design, with a smaller tilt.

## How kids get them

Your Nov 30 rule: **bells buy diorama things; skins are earned by playing that game.** So designs come from playing Saints Match, not from the Prize Box.

| Design | Earned by | Why |
|---|---|---|
| 🌈 Holographic | 3★ on any stage | the first "wow, I'm good at this" |
| 🪙 Silver Foil | 2★ on all six stages | you've met every Patron Helper |
| 🪟 Stained Glass | 3★ on all six stages | mastery |

- Designs use different marks from the helpers (2★ on one stage each). When one round opens both, the finish screen names both.
- **Picking one:** a row of small card pictures under the Patron Helpers on the home page; tap one, it's read aloud. Locked ones show 🔒 and say what earns them, like the helpers do. The finish screen says "🎉 Holographic cards are yours!" and offers it.
- Saved per kid next to the helper choice (`S.setSetting("cardDesign", id)`), so it syncs between devices the same way.

**The other way (not recommended):** put designs in the Mystery Box from the arcade plan (draft PR 18). It breaks the Nov 30 rule, and a kid who never plays Saints Match could win a prize they can't use.

## What it takes

| Piece | Work |
|---|---|
| `js/designs.js`: the designs and when each opens (like `helpers.js`) + tests | small |
| CSS for the 3 designs (the try-out's Holographic is most of the first) | medium |
| `board.js`: the design on the board, one touch handler for the tilt | small |
| Home row + finish screen line | small |
| `sw.js`: add `designs.js`, bump VERSION (trip mode) | tiny |

No new art from you: frames and effects are made in code. If you later want a design built on your own drawing (say, a pixel-art border), it'd go on your Drawings checklist.

## Questions for you

1. **Designs:** Holographic, Silver Foil and Stained Glass? Drop or add any (ideas: Starry Night glitter, Icon gold leaf)?
2. **Earning:** by stars as above (recommended), or by matches played (100 pairs, 500, 1,000)?
3. **Tilt on Classic too,** or only on the special designs?
4. **Moving light:** only when touched and on each flip (recommended, lighter), or a slow sway on every card all the time (the try-out's "gentle sway" box)?
