# His voxel characters: the rules

**Status:** draft from reading his 44 characters (Dec 15, 2026). **Next step:** he corrects it, then variations (hats, veils) follow these rules.

Variations keep his head, face and hair exactly; only hats, veils, beards and clothes change. Each is shown to him beside the original first.

![Front, right side, back and top of ten of his characters](img/character-views.png)

## The grid

- Every character is **8 × 8 × 8**, facing front (y = 0 is the front, z = 0 the feet).
- Feet at z = 0–2, body z = 2–4, **head z = 4–7**: the head always reaches the top of the grid.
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

- The face is one voxel deep, on the front of the head; behind it is `#3399cc`.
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

## Questions for him

1. `#3399cc` inside the head, behind the face: what is it for? (Variations will keep it.)
2. Priests' heads sit one voxel to the right (x 2–6) of everyone else's (x 1–5). On purpose?
3. The crown (x 2–5) is off-center from the head (x 1–5) by half a voxel. On purpose?
4. OK to make tall-hat figures 8 × 8 × 11?
5. Which hats first? Ideas: bishop's mitre, Pope's white zucchetto and mitre, cardinal's red zucchetto, biretta, Eastern
   bishop's klobuk with veil, nun's veil, Mary's blue veil, shepherd's head cloth, Wise Men's crowns, a saint's halo.
