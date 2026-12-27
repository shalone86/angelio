# His voxel characters: the rules

**Status:** his answers are in (Dec 15, 2026). First variation: the old man standing idle (below), waiting for his OK.
**Next step:** he animates every frame on one man, woman, boy and girl; variations copy those frames. Idle only until then.

Variations keep his head, face and hair exactly; only hats, veils, beards and clothes change.

**When a lesson or game needs a character (his rule, Dec 20, 2026):** 1. look in `docs/characters-and-props.md`; 2. if it is there, use it; 3. if not, make it as a variation by these rules and show him a picture. Never wait for him to draw it, and never use a stand-in.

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

## Hats

![Orthodox monk hats, and Christmas (Mary, shepherd, 3 Magi)](img/character-hats.png)

Each hat is drawn once on his man's head and snaps onto any of his characters: it follows the head, found by the eyes (kids are 1 lower,
the head drops on idle frame 2, his priests sit 1 to the side). A "cap" hat replaces the crown of hair, the way his
Eastern priest's cap does (the skufia IS his cap: putting it on his priest changes nothing). Tall hats make the file
taller than 8. Each hat is also saved alone in `hub/public/studio/variations/hats/` (for his checklist).

| Hat | For |
|---|---|
| `skufia` (his priest's cap), `klobuk` (2 high) | Orthodox monks and priests: the skufia every day, the klobuk in church |
| `mitre-west`, `mitre-east` | bishops, only with vestments (his priest-mass and east-priest-phelonion) |
| `zucchetto-white` / `-red` / `-purple` | Pope / cardinal / bishop |
| `biretta-black` / `-purple` / `-red` | priest / bishop / cardinal (2 high: cap and a cross on top) |
| `halo` / `halo-ring` | saints: a gold disc behind the head (icons) / a ring floating above it |
| `triregnum` | the Pope in the past (the 3-crown tiara) |
| `crown-red` / `-blue` / `-green` | the 3 Magi (across the whole head like the biretta: one layer of gold, 4 corner points, a jewel in front). It replaces the crown of hair on all three |

Also new: `mary-idle` (his woman: deep red veil with 3 gold stars, blue dress) and `shepherd-idle` (his man: head cloth
with a brown cord, over the shoulders and down the back), plus the Orthodox monk with skufia and with klobuk.
In code: `put_hat(frames, "skufia")` in `tools/char-variation.py`; `python3 tools/char-variation.py` remakes every file.

## First variation: the old man standing (idle)

`grandfather-idle` is him praying, so the standing old man is new: the man's body (`man-idle`, arms down) with the
grandfather's balding gray head, the head dropping one voxel in frame 2 like the man's. Made by `tools/char-variation.py`,
which copies his own file (palette, materials, camera, animation) and swaps only the voxels.
File: `hub/public/studio/variations/old-man-idle.vox`.

![The man, the grandfather, and the new old man, front, side, back and top](img/old-man-idle.png)

## The old woman standing (idle)

His woman's plain idle body with his grandmother's gray head and hair. His grandmother-idle is her praying (hands in
front), like grandfather-idle, so only the head is taken. `old-woman-idle`; Elizabeth is built on her.

## Nuns (idle): 4 color sets of his woman

The hair right around the face becomes the coif, the rest of the hair the veil, the dress the habit, the belt the cord.
Skin and eyes stay his markers. Files in `hub/public/studio/variations/`:

| File | Coif | Veil | Habit | Like |
|---|---|---|---|---|
| `nun-idle` | white | black | black | Benedictine |
| `nun-orthodox-idle` | black | black | black | Orthodox |
| `nun-brown-idle` | white | black | brown, rope cord | Franciscan, Poor Clare |
| `nun-white-idle` | white | black | white | Dominican |

![His woman, and the first nun in both frames](img/nun-idle.png)

## Monks (idle): 4 color sets

His man's head on his woman's dress body (a robe, no gap between the legs). The hood lies folded down behind the neck,
the same shape as the tip of the woman's hair at the back (he likes it, even if it looks a bit like a backpack).

| File | Robe | Hood |
|---|---|---|
| `monk-brown-idle` | brown, rope cord | brown |
| `monk-black-idle` | black | black |
| `monk-white-idle` | white, black belt | black |
| `monk-orthodox-idle` | black, with the beard from his bearded man | none (his klobuk comes with the hats) |

`python3 tools/char-variation.py` remakes them all. Note: his files don't keep their two frames in the same order, so
frames are matched by the head drop, not by position.

## Nativity

| File | What |
|---|---|
| `joseph-idle` | his bearded man in a long robe: green tunic, ochre mantle, brown belt |
| `baby-idle` | his boy's head on a 2-high swaddled bundle (to be held) |
| `baby-lying-idle` | the same baby turned to lie face up (the manger) |
| `angel-idle` | his woman in white with a gold sash and two wings behind the shoulders (shifted 1 right) |
| `joseph-asleep` | his Joseph turned 90 degrees, lying on his back (`lying()`). **His rule for every sleeper (picked Dec 20, 2026): only the front.** Everything behind the chest is deleted, so the body lies flat; the front is exactly his standing front; nothing is moved forward and nothing is added |
| `mary-asleep` | his Mary lying down the same way (`lying(mary_idle)`), for the camp on the road to Egypt (his note, Dec 19, 2026) |
| `jesus-bless` | Jesus with his right hand raised in blessing (forearm forward, hand up), bobbing with the idle (his ask, Dec 21, 2026) |
| `jesus-teach` | Jesus teaching: right hand up beside him, left hand held out (his ask, Dec 21, 2026) |
| `jesus-risen-idle` | his Jesus all in white, for Easter (his note, Dec 20, 2026) |
| `jesus-risen-orans` | the risen Jesus with his arms straight out (his arms-out prayer pose), bobbing with the idle (his ask, Dec 21, 2026) |
| `jesus-risen-bless` | the risen Jesus with his right hand raised in blessing (the Ascension), bobbing with the idle (his note, Dec 27, 2026) |
| `jesus-crucified`, `thief-crucified`, `thief-beard-crucified` | on the cross: his man in his own "arms straight out" prayer pose, the body skin color with one strip of cloth; Jesus has red hands and feet and his halo (`crucified()`; his note, Dec 20) |
| `man-kneel-forward`, `-up-front`, `-raised`, `-out` (also `man-beard-`, `woman-`, `child-`) | kneeling with the arms of his standing prayer poses: his kneel frame, its joined hands taken off, his man-pray arms put on; a child's arm is one voxel shorter (`kneel_pray()`; his picks, Dec 20). Hands together is his own kneel frame. The girl has `child-girl-kneel-forward`, `-up-front` and `-out`, not raised: her side hair covers it (his note) |
| `monk-black-writing` (also brown, white, orthodox) | a monk sitting with his hands forward, for a desk: his sit pose with the arms of his hold-close pose (`monk_writing()`; his note, Dec 20) |
| `mary-holding-baby-idle`, `joseph-holding-baby-idle`, `elizabeth-holding-baby-idle` | double size (16³: every voxel 2 × 2 × 2, his style unchanged) holding the normal-size baby across both arms |
| `magi-old/bearded/young-idle`, `mary-idle`, `shepherd-idle` | see Hats above |

## Advent

| File | What |
|---|---|
| `gabriel-idle` | the angel with the halo behind, holding a white lily |
| `angel-halo-pray` | the angel with the halo, hands joined in the center of the chest ("together"; his note, Dec 20) |
| `mary-pray` | Mary standing with the joined hands of his own prayer frame (frame 5 of `woman-poses`, which kneels), put on his standing frame (`stand_pray()`; his pick, Dec 20) |
| `host-dad`, `host-mom` (`-idle`, `-walk`) | the family hosts (his picks, Dec 26, 2026). Dad: his man with a beard, a few gray spots, an all-black hoodie with black strings and black trousers, and the beard a little lighter so it stands out (his notes, Dec 27, 2026); look hair `#0e0c0d`, eyes `#120d0b`, skin `#94694e`. Mom: his woman in a green dress with a gray streak; hair `#1b1719`, eyes `#120d0b`, skin `#bd9068` |
| `st-michael-idle` | the angel with the halo, red tunic, gold armor on the chest, a sword held up in his hand with his own one-hand hold (`angel_with()`; his OK, Dec 20) |
| `st-raphael-idle` | the angel with the halo, a traveler's green robe, a tall walking staff with a crook at the top, in his hand with his own one-hand hold (his OK, Dec 20) |
| `gabriel-orans` | Gabriel with the halo, in his own "arms straight out" prayer pose, no lily (his ask, Dec 20) |
| `isaiah-idle` | his old man, gray beard, blue tunic and red mantle, holding a scroll |
| `zechariah-idle` | his old man, gray beard, white linen robe, blue/purple/red sash, white turban (a cap hat) |
| `elizabeth-idle` | his old woman: cream veil over her gray hair, plum dress |
| `john-baptist-idle` | his bearded man in camel hair (his shirt), leather belt, sandals, a reed cross |

## Jesse Tree, week 1 (Dec 18, 2026, he approved all seven)

| File | What |
|---|---|
| `adam-idle` / `eve-idle` | his man / woman in garments of skins (Genesis 3:21), barefoot |
| `noah-idle` | his old man, long gray beard, brown robe |
| `abraham-idle` | his old man, gray beard, brown robe, cream mantle, desert head cloth (`headcloth()`) |
| `isaac-idle` | his boy in a linen tunic, the bundle of wood held across his hands |
| `jesus-asleep` | his Jesus lying down the same way (`lying(jesus_idle)`), asleep in the boat in the storm |
| `old-man-lying` | his old man lying down the same way (`lying(old_man_idle)`), sick in bed for the anointing. A person in bed is always a `lying()` figure like this one, not `lie: true` on a standing one |
| `jesus-boy-idle` | his boy in a plain red robe with a gold belt and the halo: Jesus growing up at Nazareth |
| `peter-`, `andrew-`, `james-`, `john-fisherman-idle` | the four as fishermen, the day Jesus called them: the robes of their saint cards, nothing in their hands (no keys, cross, staff or scroll yet) |
| `jesus-riding-idle`, `-walk` | Jesus riding: the everyday Jesus, his robe over his lap and down both sides of the donkey. Put him on the mark `rider` of `palm-sunday`; the donkey walks under him |
| `jesus-kneeling-idle` | Jesus kneeling up, one voxel lower, his robe on the floor behind him (washing the feet) |
| `peter-fisherman-sit` | Peter the fisherman sitting on a stool, his feet on the floor |
| `jacob-asleep` | his bearded man in a blue-gray tunic and brown mantle, lying down (`lying()`) |
| `joseph-coat-idle` | his man in a long coat of many colors, striped on the slant |
| `lawrence-deacon-idle`, `-walk` | Saint Lawrence in his own time: a long white tunic with two dark red stripes. `saint-lawrence-idle` (red vestment, gridiron) is his later picture |
| `george-soldier-idle`, `-walk` | Saint George in his own time: Roman armor and a red cloak, no helmet. `saint-george-idle` (red cross on white) is for the legend of the dragon |
| `roman-legionary-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Roman legionary: iron plates over a red tunic, plain helmet with cheek pieces. For lessons from Jesus' time to about the year 250 |
| `roman-centurion-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Roman centurion: mail with medals, a gold brow on the helmet, a red cloak, no crest. For the centurions of the Gospel and Acts |
| `roman-officer-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Roman officer: a bronze breastplate over white, a dark blue cloak. For governors' and emperors' officers (Sebastian, Eustace) |
| `constantine-soldier-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Constantine's soldier: mail, long sleeves, purple cloak, a helmet with a gold ridge. For the 300s: Constantine, Helena, Nicaea |
| `martin-soldier-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Saint Martin as a soldier: mail and his white cloak, no helmet. For the story of the cloak |
| `gothic-warrior-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Goth or Vandal warrior: mail over wool, a beard and a banded helmet. For the 400s: Augustine, Leo |
| `byzantine-soldier-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Byzantine soldier: gold scales, a hood of mail, a pointed helmet, a red cloak. For Constantinople |
| `rus-warrior-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Warrior of Kyiv: a pointed helmet, mail over blue, a red cloak. For Olga and Vladimir |
| `crusader-knight-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Crusading knight: mail, a helmet with a nose piece, a white coat with a red cross. For about 1100 to 1220 (Francis, Louis) |
| `sultan-guard-idle`, `-walk`, `-armed-idle`, `-armed-walk` | The Sultan's guard: a pointed helmet in a white turban, scales over green. For Saint Francis and the Sultan, 1219 |
| `plate-knight-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Knight in full plate: steel from head to foot. For the 1400s (Joan's captains) |
| `joan-armor-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Saint Joan of Arc in armor: plain shining steel, blue at the waist, her short hair bare |
| `spanish-soldier-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Spanish soldier: a steel breastplate over red, a brimmed iron hat. For Guadalupe, 1531 |
| `samurai-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Samurai: dark and red laced plates, gold horns on the helmet. For Francis Xavier and the martyrs of Japan |
| `winged-hussar-idle`, `-walk`, `-armed-idle`, `-armed-walk` | Polish winged hussar: steel with brass, two feathered wings. For Poland about 1600 |
| `swiss-guard-idle`, `-walk`, `-armed-idle`, `-armed-walk` | The Pope's Swiss Guard: blue, yellow and red stripes, a steel helmet with a red plume. For lessons with a pope |

Looking up (his idea): the scenes tip only the head back, in code, so any of his characters can look up.

## Jesse Tree, week 2 (Dec 18, 2026, he approved all nine)

| File | What |
|---|---|
| `moses-idle` | his old man, gray beard, dark red robe, white head cloth, a staff, bare toes under the robe |
| `manna-idle` | his woman in olive, his veil in cream (`veiled()`), a basket of manna in both hands |
| `joshua-idle` | his bearded man, red tunic, leather breastplate, bronze helmet |
| `priest-trumpet-idle` | his bearded man in white linen, blue sash, turban, a ram's horn trumpet |
| `ruth-idle` / `naomi-idle` | his woman in teal with his veil and a barley sheaf / his old woman under a dark blue veil |
| `samuel-idle` | his boy in a little blue robe with a white linen ephod in front |
| `jesse-idle` | his old man, striped shepherd's cloak, head cloth, a crook |
| `david-young-idle` | his boy in a tan tunic, his sling with a stone |
| `manna-father-idle` | his bearded man, brown robe, headcloth, basket of manna |
| `manna-boy-idle` | his boy, rust tunic, clay bowl of manna |
| `manna-girl-idle` | his girl, blue dress, basket of manna |
| `eli-idle` | his grandfather, white-and-blue priest robe, gold sash, turban |

A staff stands one voxel out from the hand, so it doesn't run into the ear from the front (his note).

## Jesse Tree, week 3 (Dec 18, 2026, he approved all six)

| Variation | What it is |
|---|---|
| `king-david-idle` | his bearded man, purple royal robe, gold belt, crown (red jewel), wooden harp at his side |
| `king-david-staff-idle` | King David holding a staff with a gold top in his hand (his one-hand hold); the staff goes up and down with him (his ask, Dec 21, 2026) |
| `priest-mass-sprinkle`, `priest-mass-pour` | his priest in the chasuble with the right arm at work: the sprinkler up, then flicked down; the hand out with a silver shell (Which Way, Lord?) |
| `priest-mass-orans` | his priest in the chasuble in his "arms straight out" prayer pose, the arms one voxel lower (his note, Dec 19) |
| `solomon-idle` | his man, crimson royal robe, crown (blue jewel), his "arms straight out" prayer pose; the scene tips his head up |
| `elijah-idle` | his old man, shaggy brown hair cloak, leather belt, barefoot |
| `widow-idle` | his woman, gray-brown dress, dark veil, jar of flour |
| `esther-idle` | his woman, deep rose royal gown, gold belt and shoes, crown (green jewel) |
| `bishop-mass-ordain`, `east-bishop-liturgy-ordain` | a bishop with both hands out, to lay on the head of the man he ordains |
| `east-priest-cassock-idle` | a Byzantine priest at home or visiting: black cassock, gold cross, a beard, bareheaded |
| `deacon-idle` | a deacon in church: white alb, gold stole across the shoulder, hands free (`candle-helper-deacon-idle` holds the candle lighter) |
| `persian-king-idle` | his bearded man, blue royal robe, crown, gold scepter held out |

## Prayer poses (his, Dec 18)

- **Arms are 2 sleeve voxels and a 1-voxel hand.** A pose moves them; it never makes them longer (his note).
- His own poses are in `art/vox/man-pray.vox`, one pose per model: `raised`, `out`, `up-front`, `forward`.
  `his_pray(frames, pose)` puts one on any of his people, the sleeves in their own color.
- **Pose shorthand** (say the short name; his ask, Dec 20):

  | Say | Means | In a lesson |
  |---|---|---|
  | `together` | standing, hands joined in the center of the chest (his own joined hands: `stand_pray()`) | a `<name>-pray` figure (`mary-pray`, `angel-halo-pray`) |
  | `orans` (= `out`) | **his arms-straight-out prayer pose. When he says "orans" he means this one** (Dec 20) | `gabriel-orans`, `priest-mass-orans`, `pray-out` |
| `forward` / `up-front` / `raised` | his other three prayer arms: forward, up in front, raised | `pray-<name>`; kneeling: `<body>-kneel-<name>` |
  | `forearms-up` / `up` / `open` | arms out with forearms up (the file calls it `pray-orans`) / both arms straight up / open hands in front | `pray-orans`, `pray-up`, `pray-open` |
  | `kneel` | his kneel, hands joined | cue `kneel` |
  | `sit`, `sit-long`, `sit-cross` | sitting, legs out, legs crossed | cue of the same name |
  | `cross`, `cross-east` | the sign of the cross, Latin / Byzantine | cue of the same name |
  | `wave`, `point`, `reach`, `peek`, `hold` | his arm poses | cue of the same name |
  | `sad` | sad eyes with a tear | cue `eyes: sad` |
- Solomon uses `out`. `together` (hands meeting on the chest) is also good.

## On his Drawings checklist

Every file is in `hub/public/studio/variations/` and on the Drawings page: the tabs "Characters: variations (to
approve)" and "Characters: hats", each with "Download my variation (.vox)". They're also offered on the slots games
already want (never used until he uploads one there):
- Jesse Tree story people (18 slots: Isaiah, Zechariah, Gabriel, Mary, Elizabeth, Joseph, Magi, Nativity).
- Voxel Diorama Christmas people (Mary, Joseph, Baby Jesus, shepherd, angel, wise man).
- Monastery Porter's monk and nun (marker-color versions: `monk-marker-idle`, `nun-marker-idle`, so the game recolors
  the habits) and bishop; Watch & Sing's Pope.

## Clergy clothes

![Priest, bishop, cardinal, Pope, Eastern bishop](img/character-clergy.png)

Robes use the monk's body (his woman's dress, his man's head), colored row by row. Mass/Liturgy outfits are his own
vestment priests with one change each. Mitres go only on vestments.

| File | Clothes | Hat |
|---|---|---|
| `priest-cassock-idle` | black cassock, his white collar | black biretta |
| `priest-choir-idle` | cassock + white surplice | black biretta |
| `bishop-idle` / `cardinal-idle` | black cassock, purple / red buttons and sash, gold cross | purple / red skullcap |
| `bishop-choir-idle` / `cardinal-choir-idle` | purple / red cassock, white rochet, short cape, gold cross | purple / red biretta |
| `bishop-mass-idle` | his priest-mass | Western mitre |
| `pope-idle` | white cassock, short white cape and sash, gold cross | white skullcap |
| `pope-mass-idle` | his priest-mass + pallium (white band, black cross) | Western mitre |
| `east-bishop-idle` | black riassa, his beard, gold panagia | klobuk |
| `east-bishop-liturgy-idle` | his phelonion priest + omophorion (white, red crosses) | Eastern mitre |

A cardinal at Mass looks like a bishop at Mass (the red skullcap is under the mitre). Shoulder pieces (cape, pallium,
omophorion) drop with the shoulders on idle frame 2; chest crosses stay put.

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
