# Top bars and the home menu (Dec 19, 2026)

**Status:** merged to main Dec 19 (his go-ahead): the kid's face on the right in every app; Math's feather red (his
pick); the home menu as colored pills on wide screens and feather tiles on phones (his pick: C wide, B phone); a pink
feather for Sticker World (`hub/public/stickers/icon.svg`).
**Next step:** mock-ups of the six tips for him to look at (below), then build the ones he picks.

## Done

- **Face on the right** (`kit/kids.js`, `mountFaceButton`): it sat between the feathers; now right, before the menu.

  ![The face on the right](../img/nav-face-right.png)
- **Math's feather is red** (`hub/public/math/icon.svg`, his pick; the sheet shows the colors he chose from):

  ![Math colors](../img/nav-math-colors.png)

## The home menu: four ways (he picked C wide, B on phones; built)

Drawn on the real home page by `docs/wip/nav-header-mock.mjs`. The pink Sticker World feather is a mock-up too.

![Four ways](../img/nav-four-ways.png)

| | Good | Not so good |
|---|---|---|
| **A** Feather pills | Smallest change, words stay, same icons as every top bar | Still 3 rows on a phone |
| **B** App tiles | One row on a phone, big targets, looks like the apps' own icons | Short names ("Watch", "Stickers") |
| **C** Colored pills | Teaches the section colors | Loud; 3 rows on a phone |
| **D** Feathers in the top bar | No second row at all; same as Sticker World's bar | No words: a new kid can't read it; tight on a phone |



## Open questions (his call)

- All five feathers on every page? My advice: no. Keep "home + this section" (what Math, Reading, Games and the apps have).
  Five in a row only where there is room: the home page (B) and Sticker World on a wide screen.
- A feather for Sticker World: yes (it is the fifth thing in the home menu). Diorama: no, it lives in Games: give it the
  home and Games feathers in place of "← Games".
