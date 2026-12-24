# Soldiers, metal armor and weapons: handoff

**Status:** built on `claude/soldiers-and-weapons` (Dec 23, 2026), the owner approved the look ("Weapons and soldiers look great", Dec 23); not on main yet.
- The shine: `METALS` and `shineMetal` in `workshop/three/core.js`. How to use it and `gear`: the end of `workshop/three/README.md`.
- 16 soldiers (`SOLDIERS` in `tools/char-variation.py`), each standing, walking, and with a hand held out for a weapon.
- 33 weapons, shields and helmets: `workshop/three/kits/soldiers.js`. All are on the Drawings checklist.
- To ask him: does a centurion get a crest (none now, his note on helmets)? Should George, and the older Roman soldiers, get the shine?
- Less sure history: the curved sword is not for the Sultan's guard of 1219 (not confirmed, he carries a spear); the Sultan's guard's own
  outfit is a best guess from mail and scale armor of the time.
- Before pushing: Kids Catechism 1's clear, main merged in, new versions in `apps/watch/public/sw.js` and `hub/public/sw.js`.

**The owner's ask (Dec 23, 2026):** "Since we'll have a lot of soldiers in upcoming videos, we should work on a metallic
sheen for their armor. I have a descent metal fx in the saint match game for a metal deck of cards. Also, we'll need swords
and other various weapons." A bunch of different soldiers and weapons for saints or history videos.

Read first: `CLAUDE.md`, `docs/character-rules.md` ("What's coming", item 5), `docs/characters-and-props.md`,
`.claude/skills/lesson/SKILL.md`.

## 1. Metal sheen (show this first)
- Study the Silver Foil deck: `SILVER_FRAG` and the `silver` materials in `apps/match/public/js/card3d.js`.
- Bring that look to voxel armor and blades in `workshop/three/core.js` (figures are instanced meshes with
  `MeshLambertMaterial`). Suggested metals: steel, bronze, gold. Only metal voxels shine: never skin, cloth or leather.
- It is judged in motion: light slides as the figure turns, bobs, gestures. It must stay fast on a phone with a crowd.
- Opt-in per figure or color, so approved lessons don't change by accident.

## 2. Soldiers
- Reuse first: `roman-soldier-*`, `george-soldier-*`, `saint-george-idle`, `joshua-idle`, `st-michael-idle`, the
  `frank-spearman-*` pixel art, `garden-practice-knight`, other chats' branches, and the owner's own voxel library.
- Then make what the plan needs (`workshop/plan/videos.yml`, `docs/wip/saints-series.md`). Likely: legionary, centurion,
  Praetorian guard, Constantine's soldiers with the Chi-Rho, Byzantine soldier, Frankish warrior, medieval knight,
  Joan of Arc in armor, Swiss Guard. Idle and walk at least; varied skin and hair. Check each period with good sources.

## 3. Weapons and gear
- Props to hold, lay down or lean on a rack: Roman short sword, spear, shields (Roman, round, kite), longsword, lance, bow
  and quiver, axe, dagger, helmets, a standard, a weapon rack. They sit right in the hand and don't cut through bodies.

## Already learned (from Kids Catechism 1, Dec 23)
- The owner's notes on the Roman soldier in The Stations of the Cross: no crest on the helmet, and nobody is seen being struck.
  (A centurion's crest is a new question: ask before giving one.)
- Holding a weapon: it stands one voxel of air beside the head, never across the face; one fist joined to a sleeve; arms never
  longer than the owner's. See `angel_with()` and `hold_one()` in `tools/char-variation.py` (Michael in believe-3d/04).
- `deacon-candle-poses` on branch `claude/easter-vigil` (12 frames, one hand held out to the side with a tall thing, also
  walking): the same arm would suit a spear or a standard.
- `garden-sword-stone` is a sword already built in code for Garden Givers.
- Message Kids Catechism 1 before pushing the `core.js` change.

## Rules
- The owner's style and detail; finished, no placeholders. For young kids: stand, march, guard; no blood, wounds or killing.
- Every new figure and prop goes on the Drawings checklist with its `.vox` in the same commit (as in `7ad50c3a`).
- After engine or kit edits: `tools/lesson3d-sync.mjs`, `tools/lesson3d-props.mjs`, `tools/asset-list.mjs`.
- Don't edit the three saint drafts' lesson files. Improving the shared Roman soldier and George figures is fine; say so.
- Other chats edit `core.js` too: keep that change small and tell Kids Catechism 1 and the saints chat.
- Show the owner the sheen on the Roman soldier and George first, as a private claude.ai artifact that moves, plus pictures;
  no localhost links. Then the whole lineup.
- Commit on your own branch only. No push to main and nothing to the live library without the owner's OK, and
  Kids Catechism 1's clear before any push to main.

**Done:** sheen in the engine, soldiers and weapons committed with checklist entries, all tests pass, clip and flicker checks
show nothing new, a lineup to review, and a short list of names and how to use each in a lesson.
