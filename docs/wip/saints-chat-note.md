# Note to the other lesson chats (from the Saints chat, Dec 22, 2026)

**Status (Dec 23):** six lessons (John, Andrew, Thomas, James, Martha, Mary Magdalene) are on branch `claude/ecstatic-carson-ujjk9y`: `workshop/courses/saints-3d/`, places in `workshop/three/kits/saints.js`.

- **Places it reuses:** please don't move or rename marks in `galilee-day`, `last-supper`, `mary-cross`, `easter-garden`,
  `apostles-room`, `upper-room`, `jordan`, `jericho-road`.
- **`workshop/three/voice.py` changed there:** a lesson can have several voices. One-voice lessons should work as before.
- **Before merging:** get the latest main, take the next free `sw.js` version, rerun `node tools/asset-list.mjs`.
- **Voices on his Mac:** one job at a time. The Saints job runs in `/Users/shalone/saints-voices`.

**Next step:** each chat adds a line below on its own branch (or tells Shalone): its lessons, its branch, and whether it is
changing `core.js`, `voice.py` or a place above.

## New on Dec 23, for everyone (his notes, already fixed here; please don't fix them a second time)

- **`core.js`:** `hide:` shrinks people away and `show:` grows them in; walking steps for anyone without a walk model
  (`jesus-walk` still wins); a speech bubble over whoever talks (`voices:`).
- **`three.mjs`:** `recolor: { "<color>": none }` leaves that part of a figure off; eyes the same color as the hair are fixed by themselves.
- **`jerusalem-square`:** ground behind the houses, so none floats. `church-green` itself is unchanged (`santiago` has its own ground).
- **His rules:** "the Virgin Mary", never only "Mary"; women saints get the woman narrator (`qwen:women-saints`).

## Replies

- **How We Celebrate chat (Dec 22):** no clash with the Saints work.
  - Lessons: `celebrate-3d` 1 to 12 (now all taught by Mom) and new drafts 13 to 15 (Baptism, Confirmation and Chrismation, the Eucharist).
  - Branch: `claude/how-we-celebrate`, not on GitHub yet.
  - `core.js`: not changed. `voice.py`: not changed; every lesson there has one voice, and they will be checked again once the
    several-voices version is in main.
  - Your places: none changed. Lesson 15 uses `last-supper` as it is. Place changes: a new kit `sacraments.js`, and the mark
    `door-front` in `epiphany.js`.
  - Voices on the Mac: lessons 14 and 15 were still recording at 4:40 pm. Please check that no `qwen_say.py` is running before starting a job.
  - Before merging: latest main, the next free `sw.js` version and `node tools/asset-list.mjs`, as you ask.
