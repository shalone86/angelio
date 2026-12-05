# Arcade prize boxes & diorama play: a plan

**A plan only (Dec 5, 2026).** Nothing here is built yet. Your answers to its questions are folded in (see the end).

## Where it stands now (from the code)

- **Bells:** the 6 arcade games pay 25 (1★), 40 (2★) or 60 (3★) a round, +25 for Today's Challenge. About 45 a game (`kit/stickers.js`).
- **Prize Box:** a free welcome box, the first 5 paid boxes cost 50, then 100 each. Each box is a random pick from everything still locked, weighted by rarity (`hub/public/games/diorama/catalog.js`, `store.js`).
- **What's left to unlock:** 54 figures (30 of them animals) and 12 stages. A new stage turns up about every 5th box. Unlocking everything takes 6,250 bells, about 140 games.
- **Over half of every box (53%) is an animal.**
- **Diorama:** an 8 × 8 board, one thing per square. Tap a figure to turn, hop (copies hop together), move or remove it. Herds are counted aloud at 3, 5, 10, 15, 20…
- **Small bug found:** the game's finish screen and the Games page always say "/100" and "40 more 🔔 for a Prize Box", even while the box costs 50. A kid with 60 bells is told to keep playing when a box is ready.

## The loop

```mermaid
flowchart LR
  A[Learning games] --> B[Sticker World] --> C[Arcade game]
  C -->|bells| D{Prize shelf}
  D -->|25 to 75| E[Mystery Box]
  D -->|120| F[Stage Box]
  E --> G[Diorama]
  F --> G
  G -->|want something new| C
```

## 1. Two boxes instead of one

| Box | What's inside | Price |
|---|---|---|
| 🎁 **Mystery Box** | One surprise: a figure (person, clergy, prop or animal), now and then a stage, or a new pose or item for a figure she owns. | 25, rising to 75 |
| 🌍 **Stage Box** | Always a stage, and she chooses it: shows **3 locked stages, she picks 1** (fewer when fewer are left). | 120 (about 3 two-star games) |

**Mystery Box prices** (the welcome box stays free and gives a figure):

| Paid Mystery Box | Price | Feels like |
|---|---|---|
| 1st to 10th | 25 | every finished game opens a box, even with 1 star |
| 11th to 19th | 30, 35 … 70 (+5 each) | a box every game or so |
| 20th on | 75 | about two games |

- **Stages in both boxes.** In the Mystery Box, each locked stage counts half as much as a figure in the draw, so early on about 1 box in 10 is a surprise stage. The Stage Box is the sure way, with a choice.
- **Leftovers become stages early.** A game pays 25 to 60 and the first boxes cost 25, so bells pile up: over the first 10 or so games, a kid has a Stage Box about every 6 games without trying. After that, a Stage Box means saving on purpose.
- **Small choices.** A new kid sees two boxes. The Stage Box shows only 3 stages, each with its picture, name read aloud.
- **Ending sooner:** everything costs 4,150 to 4,690 bells, about 95 to 105 games, instead of 6,250 and 140. The low end is every stage from Mystery Boxes, the high end every stage from the Stage Box. In a test run of these rules, a kid who opens a box whenever they can spent about 4,200 bells (94 games) and got most stages from Mystery Boxes. Each pose or item you add later makes it about 75 bells longer. The first 10 games give about 11 things (1 or 2 of them stages), instead of about 7 today.
- **Old saves keep working.** The price is worked out from what's already unlocked, as it is now, so your kids keep everything and their next boxes just get cheaper.

**Themed boxes, later (only if they ask):** 🐾 Animals, 👨‍👩‍👧 People & clergy, ⛪ Church & garden. They appear on the shelf after 15 Mystery Boxes, at the Mystery price + 10. Easy to build, because every figure already has a category. But animals are already half of every Mystery Box, so wait and see.

## 2. Getting better earns more bells

The rule: reward getting better at the game, not time spent or coming back every day.

| Bonus | Bells | Notes |
|---|---|---|
| New best score on a stage | +15 | the games already know (they say "a new best!") |
| First 3 stars on a stage | +50, once per stage | mastery pays once, then it's yours |
| Herd ribbon: 20 of one animal on one stage | a free Mystery Box, once per kind (11 kinds) | celebrates what they already love doing |

**Leave out:** daily login streaks, "come back tomorrow" timers and anything a kid loses by skipping a day. Today's Challenge stays as it is (+25, optional).

### Saints Match: easier to start, same top

Your son finds the matching in Saints Match hard. In the code, a board gives a 2-second look before the cards flip. From The Apostles' third board, saints match their signs (Peter and the keys) and the wind starts swapping cards. The helpers that make it easier (St. Anthony's hint, St. Lucy's longer look) unlock only after 2 stars.

| Change | What it does | Effort |
|---|---|---|
| Meet the six | Before a stage, its 6 saints in a row, each with its sign, read aloud ("St. Peter: the keys"). One tap to start; skippable once the stage has 2 stars. | small |
| Longer first look | Each stage's first board shows the cards for 3 seconds instead of 2. Later boards stay at 2. | tiny |
| Friendly glow | After 3 misses in a row on one board, the next card's partner glows for a moment. Free, with no points lost (St. Anthony's hint costs points). | small |

Star scores don't change, so 3 stars still means he's mastered it. Only Saints Match changes.

## 3. A natural ending

When everything is unlocked: a "You collected them all!" moment (read aloud, confetti), the prize shelf closes, and bells become a lifetime count ("1,240 bells rung!"). A stage you add later in the Studio reopens the Stage Box with a "New!" badge. No new tiers just to keep them playing.

## 4. New diorama play

No new characters are generated: every pose and sitting figure below is your drawing. Held items are props, so I can make those.

### 💬 Emoji bubbles (characters talking)

- Tap a figure, then 💬: a tray of 12 emoji, each read aloud with a word: 👋 "Hello!", ❤️ "I love you!", ❓ "Hmm?", 🙏 "Let's pray.", 🎵 "La la la!", 💤 "Sleepy…", 😀, 😢, 👍, 🍞, 🔔 "Ding dong!", ⭐ "Wow!"
- The bubble floats over the head and always faces the camera. Tapping the figure says its line again. Two figures turned to face each other with bubbles look like they're talking.
- Emoji only, no typing: nothing for a young kid to spell, and no text kept.
- **How:** each placed figure saves its emoji; the scene draws a little bubble picture above the figure. Only emoji from before 2019, so old tablets show them.
- **Effort: small. Art: none.**

### 🪑 Stacking, two levels

| Bottom | Can go on top | Looks like |
|---|---|---|
| Pew | people, clergy, small animals | sitting (with a sitting pose) |
| Horse, cow | people, clergy, a horse on a horse, small animals | riding on its back |
| Harvest Wagon | people, animals | riding |
| Bell Arch, Stone Well | people | standing on top |
| Altar, Monstrance, Sanctuary Lamp, Candle Rack | nothing (holy) | |
| People, clergy | nothing on heads (items go in hands: see Held items) | |

- **Two levels only:** whatever is on top can't carry anything.
- **Holy items** never go under anyone or on top of anything. A priest can hold the monstrance in his hands instead (see Held items).
- **Big props** (trees, Bell Arch, well, wagon, altar) never go on top.
- With a figure picked, tapping a filled square puts it on top if allowed. If not, a gentle line: "The bell can't go on a person. Try a person on the bell!"
- A horse hops with its rider. Moving the horse moves both. Removing the horse sets the rider on the floor.
- **How:** one floor spot and one top spot per square; each thing that can carry gets a seat height, tuned by hand for your models.
- **Effort: medium.**
- **Art:** the sitting poses are already on your Mass Usher drawings checklist (`man-sit`, `woman-sit`, `child-sit`, `child-girl-sit`, `grandfather-sit`, `grandmother-sit`). Draw them once and both games use them. Until then, a figure stands on the pew seat.

### 🤝 Poses, like action figures

**A. Pose files (recommended).** You draw a few whole-body poses for each body. The diorama gets a **Pose** button that steps through the ones you've drawn. One pose file covers every figure on that body, because the marker colors recolor it (Parish Boy and Praying Boy share the boy).
- Handshake: two figures facing each other, both "reach". Hide and seek: one "peek" (hands over eyes), another sitting behind a pew or tree.
- **Art:** see "Poses for each character" below. To start: 3 poses × 4 bodies (boy, girl, bearded man, woman) = 12 small files.
- **Effort: small**, once a few poses exist.

**B. Separate arms (a real action figure).** You save each character with its arms as separate named objects (`armL`, `armR`) in MagicaVoxel, and the diorama turns each arm at the shoulder.
- **Effort: big.** The shared .vox reader (`hub/public/js/vox.js`, used by the Studio, the songs and every game) merges a model's objects into one today, so it would need to keep named parts. Every character would need re-saving in parts.
- At 8 × 8 × 8, an arm is 1 or 2 voxels thick, so a turned arm looks chunky at the shoulder.

Start with A. Try B only if poses feel too limited.

#### Poses and outfits in the prize box

- **A character is an outfit.** A new character is a body you've drawn in new colors (Parish Boy and Praying Boy are both the boy). An outfit with a new shape (a cassock, a habit, a cape) is a new body, and its poses get drawn again.
- **Poses come from the Mystery Box.** Next to figures, a box can hold a new pose for a body she owns: "The boy can wave now!" One pose works for every outfit on that body. Only poses you've drawn go in the box.
- **Each figure brings the pose it has today.** Praying Boy brings kneel to every boy. Cross Server brings the cross to every server.
- **Pick a pose:** tap a figure, then Pose steps through what that body has.
- **Servers:** Candle, Cross and Taper Server stay three different servers (their hair and skin differ). Once all three are in, any server can carry the candle, the cross or the taper. Nothing is renamed, so old saves keep working.
- **Effort: small**, on top of poses (a list of unlocked poses for each body).

#### Held items

- **One hold pose per body:** hands in front, empty, with **one voxel in a "hand" marker color** where the item goes. Same trick as the smoke spot in your Eastern Priest's censer (`#ccffff`). The game puts any item there, shown small, so one drawing holds every item.
- Your candle, cross, taper, ripidion and censer drawings stay as poses: they look better than a plain hold.
- **To give an item:** pick it, tap a figure. The figure switches to hold and takes it. Removing the figure sets the item on the floor.
- **Not allowed:** a gentle line, like "Only a priest holds the monstrance. Try the Sunday Priest!" or "That's too big to carry. Try the lantern!"

| Kind | Items (checked against the diorama's pieces) | Who may hold |
|---|---|---|
| 🧺 Everyday | Path Lantern; small animals, shown smaller in the arms (lamb, pup, cat, rabbit, chicken, duck). New: beeswax taper and votive candle (on your checklist; everyone holds one at the Easter Vigil and Candlemas), harvest basket (on your checklist), flowers, bread | anyone |
| 🕯️ Liturgical | New: processional cross, censer, ripidion | servers and clergy |
| ✨ Most holy | Monstrance | priests, and St. Clare if saints come to the diorama (your drawing of her holds one); never under anyone |
| Too big | Pew, altar, candle rack, sanctuary lamp, bell arch, well, trees, flower bed, wagon, horse, cow, goat, pig, goose | nobody |

- Today the candle, cross, taper, censer and ripidion exist only inside your server and priest drawings, so they'd be new small pieces. They're props: I can make them, each on your Drawings checklist with a .vox, and your upload wins.
- **Effort: medium** (the hand spot, fitting items to the hand, the who-may-hold list). **Art:** a hold pose for each body (below).

#### Poses for each character

The diorama's 16 characters use 10 bodies. Each pose is one file per body, named `<body>-<pose>`, in your marker colors.

- **sit:** on a pew or a horse (stacking)
- **wave:** hello, for talking with bubbles
- **reach:** both arms out: handshake, hug, giving
- **peek:** hands over eyes, the seeker in hide and seek
- **hold:** hands in front, empty, with the hand marker voxel: holds any item (see Held items)

| Body (file name) | Diorama characters | Already drawn | Poses to draw |
|---|---|---|---|
| Boy (`child`) | Parish Boy, Praying Boy | idle, walk, kneel | sit\*, wave, reach, peek, hold |
| Girl (`child-girl`) | Parish Girl, Praying Girl | idle, walk, kneel | sit\*, wave, reach, peek, hold |
| Bearded man (`man-beard`) | Parish Dad | idle, walk, kneel | sit, wave, reach, peek, hold |
| Woman (`woman`) | Parish Mom | idle, walk, kneel | sit\*, wave, reach, peek, hold |
| Grandfather (`grandfather`) | Grandfather | idle, walk | sit\*, wave, reach, hold |
| Grandmother (`grandmother`) | Grandmother | idle, walk | sit\*, wave, reach, hold |
| Priest (`priest`) | Sunday Priest, Blessing Priest | bless, Mass idle and walk | sit, hold |
| Eastern priest (`east-priest`) | Eastern Priest, Advent Priest | cense, phelonion idle and walk | sit, hold |
| Server (`server`) | Candle, Cross and Taper Servers | idle, walk, candle, cross, light | sit, wave, hold |
| Eastern server (`east-server`) | Ripidion Server | ripidion, cross, light | sit, hold |

\* Already on your Mass Usher checklist. That list has `man-sit`, but the diorama's dad is the bearded man, so he needs `man-beard-sit` (or he borrows `man-sit` and loses the beard while sitting). "Already drawn" is from the repo's Nov 30 art backup, so it may be behind.

Hold is new for 8 bodies: everyone but the two priests, who had it already. 37 files in all, 5 of them already on your list. **Start with the 12:** wave, reach and peek for the boy, girl, bearded man and woman. **Then hold** for the priest (the monstrance) and the boy and girl (lambs and lanterns). When you're ready, they go on your Drawings checklist as a "Diorama poses" group.

## Suggested order

1. Fix the "/100" bell display (tiny).
2. Two boxes and the new prices.
3. Saints Match: easier to start.
4. Emoji bubbles.
5. Bells for getting better, and the herd ribbon.
6. Stacking: sit, ride, stand on.
7. Poses in the Mystery Box, once you've drawn a few.
8. Held items, once a few hold poses exist.
9. If wanted: themed boxes, the ending.

Every step keeps the kid rules: read aloud, big targets, gentle "not there" lines, and new files on the trip-mode list.

## Your answers (Dec 5)

1. **Stage Box:** pick 1 of 3.
2. **Prices:** about right (Mystery 25 rising to 75, Stage 120).
3. **Stages:** from both boxes: now and then in a Mystery Box, by choice in the Stage Box.
4. **Herd ribbon:** a free Mystery Box.
5. **Holy items:** monstrance, altar, sanctuary lamp and candle rack. That's all.
6. **Hard matching:** Saints Match (see section 2).
7. **First poses:** wave, reach and peek.
8. **Pose unlocks:** one pose works for every outfit on that body.
9. **Candles:** anyone may hold one.
10. **Monstrance:** priests, and St. Clare if saints come to the diorama.
