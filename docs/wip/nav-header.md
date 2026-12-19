# Top bars and the home menu (Dec 19, 2026)

**Status:** merged to main Dec 19 (his go-ahead): the kid's face on the right in every app; Math's feather red (his
pick); the home menu as colored pills on wide screens and feather tiles on phones (his pick: C wide, B phone); a pink
feather for Sticker World (`hub/public/stickers/icon.svg`).
The six tips are built and merged too (his words: "build all of them and merge").
**Next step:** nothing owed. Still open if he asks: Sticker World's phone bar, Diorama's feathers.

## Tips, built (Dec 19)

![Home, Today, Letter Lane, Regroup, Spelling, Games on a phone](../img/ui-tips-built.png)

- **Home on a phone:** small title, no big feather, so Today's Lesson shows without scrolling.
- **Today's Lesson:** the title stays on one line.
- **One start button:** where "Keep going" shows, the second Play button is gone (a bit bigger: 56px, still not full width).
- **Mom/Dad voice:** off the first page of Letter Lane, Read Aloud and Spelling; it's in ⚙️.
- **Face:** 46px, and shown with one kid too.
- **Games:** "Menu" is now a "☰ Stages" pill.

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

## The tips, as before / after mock-ups (Dec 19; not built, waiting for his picks)

Drawn by `docs/wip/ui-tips-mock.mjs` on the pages from the repo (so pictures from other apps and the lesson list are missing in them).

**1 + 2, home on a phone:** the title readable (it was white on a white cloud) and smaller, the big feather gone: Today's Lesson moves up.
**3, Today's Lesson:** the title on one line.

![Home and Today's Lesson](../img/ui-tips-home-today.png)

**4, the learning apps' start page:** all 12 (PreK Math, Regroup, Doubles, Fraction Feast, Maps, Measure, Letter Lane, Read Aloud,
Spelling, Writing Skills, Grammar; Articulate has its own welcome card) show two buttons that start the same lesson ("Keep going" and "Play").
After: one, bigger. Letter Lane, Read Aloud and Spelling also ask "Who says the sounds?" there: that moves into ⚙️.
The 8 church games already drop straight into play.
**6, the face:** as big in the apps as on the hub's pages (and shown with one kid too).

![Start pages](../img/ui-tips-start-pages.png)

**5, Games:** "Menu" becomes a little button that says what it opens.

![Games](../img/ui-tips-games.png)
