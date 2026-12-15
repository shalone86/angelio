# His voxel characters: the rules

**Status:** his answers are in (Dec 15, 2026). First variation: the old man standing idle (below), waiting for his OK.
**Next step:** he animates every frame on one man, woman, boy and girl; variations copy those frames. Idle only until then.

Variations keep his head, face and hair exactly; only hats, veils, beards and clothes change. Each is shown to him beside the original first.

![Front, right side, back and top of ten of his characters](img/character-views.png)

## The grid

- Every character is **8 × 8 × 8**, facing front (y = 0 is the front, z = 0 the feet).
- Feet at z = 0–2, body z = 2–4, **head z = 4–7**: an adult's head reaches the top of the grid. **Kids are one voxel shorter** (head z = 3–6).
- Marker colors (the games repaint them per person): hair `#255359`, eyes `#0066ff`, skin `#cccc99`, shirt `#ffcc99`,
  dress `#ff9966`, belt `#ff9999`, shoes `#ffcccc`; chasuble `#ff77a8`, phelonion `#ffcc66`. Grandparents' hair is painted
  gray directly (`#aaaaaa`, grandmother's darker `#777777`).

## The head (the man, `man-idle`)

Layer by layer, seen from above (rows back to front, `H` hair, `s` skin, `E` eye, `?` = `#3399cc` inside the head):

```
z=7 crown   ..HHHH..   y=4      4 wide (x 2–5), 3 deep: set in from the head
            ..HHHH..   y=3
            ..HHHH..   y=2
z=6 brow    .HHHHH..   y=5      head is 5 wide (x 1–5), 4 deep (y 2–5)
            .HHHHH..   y=4
            .H???H..   y=3
            .HsssH..   y=2  ← face: forehead x 2–4, hair at the sides
z=5 eyes    .HHHHH..   y=5
            .HHHHH..   y=4
            .HE?EH..   y=3
            .sEsEs..   y=2  ← eyes at x 2 and x 4, one skin between; skin at the sides (ears)
z=4 chin    ..HHH...   y=4      back of the head narrows
            .H???H..   y=3
            .HsssH..   y=2  ← no mouth: a plain skin row
```

- The face is one voxel deep, on the front of the head. The `#3399cc` behind it is a mistake (his note): variations leave it out.
- **The crown sits half a voxel off-center from the head. That is what makes his characters his: keep it exactly.**
- A beard is hair color on the chin row (`man-beard-*`).

## The 3 hair styles

| Style | What makes it |
|---|---|
| **Man / boy** | Hair covers the crown and back; skin only on the face and ears. |
| **Woman / girl** | Same head, plus hair out to x 0 and x 6 beside the face (z 4–5), down the back (z 3), and a lock on each shoulder in front (z 3). |
| **Old man (balding)** | Gray; the crown keeps only its back row, so skin shows on top of the head (z 6). |

## Praying hands

- Praying = sleeves reach forward and the hands (one skin voxel, x 3) meet in front of the chest, one voxel out from the
  body (y 1): `grandmother-idle`, `man-kneel`, `woman-kneel`.
- **`grandfather-idle` is really him praying, and its hands are wrong** (his note, Dec 15, 2026): don't copy them. In it,
  frame 2 drops the head one voxel but the hands two, so they slide down from the chin to the belly.

## Hats and veils (so far)

- The Eastern priest's hat replaces the crown layer (z 7) with a 3 × 3 black cap; the face is untouched.
- So a hat replaces the crown (and hair above the brow), never the face rows. A tall hat (mitre, tiara) needs a taller grid:
  8 × 8 × 11, with the head where it is now.

## First variation: the old man standing (idle)

`grandfather-idle` is him praying, so the standing old man is new: the man's body (`man-idle`, arms down) with the
grandfather's balding gray head, the head dropping one voxel in frame 2 like the man's. Made by `tools/char-variation.py`,
which copies his own file (palette, materials, camera, animation) and swaps only the voxels.
File: `docs/wip/characters/old-man-idle.vox`.

![The man, the grandfather, and the new old man, front, side, back and top](img/old-man-idle.png)

## Second variation: a nun (idle)

His woman, recolored only (his idea): the hair right around the face becomes a white coif, the rest a black veil, the dress
a black habit. Skin and eyes stay his markers. File: `docs/wip/characters/nun-idle.vox`.

![His woman, and the nun in both frames](img/nun-idle.png)

## Third variation: a monk (idle)

His man's head on his woman's dress body (a robe, no gap between the legs), recolored brown with a tan cord. Two
versions: with a hood folded down behind the neck (the same shape as the tip of the woman's hair at the back) and
without. Files: `docs/wip/characters/monk-idle.vox`, `monk-nohood-idle.vox`. Note: his files don't keep their two
frames in the same order, so frames are matched by the head drop, not by position.

## What's coming (his list)

1. **Hats and veils:** bishop's mitre, Pope's white zucchetto and mitre, cardinal's red zucchetto, biretta, Eastern bishop's
   klobuk with veil, nun's veil, Mary's blue veil, shepherd's head cloth, Wise Men's crowns, a saint's halo. Tall hats may
   go above 8.
2. **Ancient clothes (0–1000):** for the apostles' stories.
3. **Middle Ages clothes (1000–1800).**
4. **Hats of 1700–1900** (modern clothes we have).
5. **Soldiers of each period, with weapons.** If the detail needs it, characters may go to double size (16 × 16 × 16).

Small open question: priests' heads sit one voxel to the side (x 2–6) of everyone else's (x 1–5) in their files. The games
center each figure, so it doesn't show; variations keep each file's own position.
