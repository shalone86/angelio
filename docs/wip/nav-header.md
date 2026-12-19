# Top bars and the home menu (Dec 19, 2026)

**Status:** on branch `claude/jolly-darwin-hrfflj`, not on main. Done: the kid's face on the right in every app;
Math's feather gold. Waiting for him: which of the four home menus (or none), and the two feather questions below.
**Next step:** build the menu he picks in `hub/public/index.html` + `hub.css`; then his answers on the tips.

## Done on the branch

- **Face on the right** (`kit/kids.js`, `mountFaceButton`): it sat between the feathers; now right, before the menu.

  ![The face on the right](../img/nav-face-right.png)
- **Math's feather is gold** (`hub/public/math/icon.svg`): it was too close to Watch & Sing's orange. Other colors to pick from:

  ![Math colors](../img/nav-math-colors.png)

## The home menu: four ways (mock-ups, not built)

Drawn on the real home page by `docs/wip/nav-header-mock.mjs`. The pink Sticker World feather is a mock-up too.

![Four ways](../img/nav-four-ways.png)

| | Good | Not so good |
|---|---|---|
| **A** Feather pills | Smallest change, words stay, same icons as every top bar | Still 3 rows on a phone |
| **B** App tiles | One row on a phone, big targets, looks like the apps' own icons | Short names ("Watch", "Stickers") |
| **C** Colored pills | Teaches the section colors | Loud; 3 rows on a phone |
| **D** Feathers in the top bar | No second row at all; same as Sticker World's bar | No words: a new kid can't read it; tight on a phone |

My pick: **B**.

## Open questions (his call)

- All five feathers on every page? My advice: no. Keep "home + this section" (what Math, Reading, Games and the apps have).
  Five in a row only where there is room: the home page (B) and Sticker World on a wide screen.
- A feather for Sticker World: yes (it is the fifth thing in the home menu). Diorama: no, it lives in Games: give it the
  home and Games feathers in place of "← Games".
