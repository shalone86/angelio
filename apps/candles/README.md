# Candle Rack

An Angelio game (angelio.org/candles/): the time before Mass or the Divine Liturgy, getting the church ready. Tap a
candle to light it, tap one that flickers "just in time", swipe along a row to light several, keep the sanctuary lamp
burning (tap it when it's low). The candles that can be lit glow. People come and kneel in front of a rack to pray, in
the way of the candles behind them, and leave on their own; tap the priest or the altar server and he goes round behind
that rack (never through it) and lights those candles for you. A combo meter (like a fighting game's hit counter) shows
the count, the multiplier and a bar running out. The door creaks before a draft blows out a row. A round is
90 seconds; at Mass the bells ring, every candle still burning counts, and the procession walks up the aisle.

**Stages** (`public/js/stages.js`), each opened by two stars on the one before: Sunday Mass (a Roman church), the Divine
Liturgy (a Byzantine church: an iconostasis whose royal doors open at the end, tapers in sand trays), Christmas Midnight
Mass (busier, gold) and Pascha (it starts dark and brightens as the candles are lit; busiest). From the second stage on
the player carries a **taper** that lights 5–6 candles before it must be lit again at the big candle. Busier feasts bring
more people to pray, up to two at a rack side by side. The Byzantine church uses his `east-…` models where they exist.
The tips of whatever a server holds (the lighter, a candle) glow.

**Adoration at Night** (endless; opens with two stars on Sunday Mass): late at night in the adoration chapel, the
monstrance glowing on the altar, two racks in front and one on each side turned toward it (32 candles), people still come
to pray but nobody helps. No clock to Mass: candles start burning slower than on a Sunday and burn faster and faster all
night (`FASTER` in game.js), more of them for four minutes; the night ends the moment too many are out at once (10 at
first, 45% of those in use later: `outLimit`), a warning three before. A 🕯️ meter under the top bar shows the candles
that are out. Tuned in the tests: a slow little one keeps watch about a minute, a quick tapper two or three. The clock counts how long
you kept watch. **Censer smoke**: a priest's censing pose (his #ccffff censer voxel) puffs incense that rises and fades.

**Rack styles** (20, `public/js/racks.js`; the menu is one row + a grid, locked ones are a surprise): each one has a shape of its own
(`rack-shapes.js`: finials, garlands, crosses…) and **dresses the church** (`decor.js`, `decor-kit.js`, `decor-props.js`): banners, hanging
lamps, a Christmas tree and crib, Mary's statue (an icon stand in the Byzantine church), a grotto, petals and leaves falling, a sparrow
crossing the roof. Christmas, Pascha, Advent and Lent open by themselves in their season. Rules, tested in `test/decor.test.js`: nothing tall in front
of the racks, nothing in the aisle or the lanes, nothing by the candles, the lamp or where the priest and server wait; floor things are walls for
walking; matching on both sides; never a light (the dark stages stay dark).

**Your helper** (`public/js/helpers.js`; the home screen's "🙋 Your helper" row, like Mass Porter's porters): who helps beside the priest.
The Altar Server is the starter; seven more are earned (goals like the rack styles), each with ONE small perk in the tested rules
(`test/helper-choice.test.js`): Server Girl (walks faster), Bell Boy (one more second before the wind), Sacristan (lights two when he
helps by himself), Sister Sacristan (the lamp burns slower), Grandmother (helps more often, slower walk), Deacon (candles lit behind
someone worth 2), Old Brother (slow walk, his candles burn 40% longer). The perk is his, not the priest's. Models `candle-helper-<id>-idle/-walk(/-light)`,
variations from `tools/char-variation.py`; in the Eastern church the Eastern server stands in (the perk stays); none in the chapel at night.
**More people pray**: `pray-mother/granny/nun/monk/worker/traveler-kneel/-idle/-walk` join his seven (from behind: kerchief, veil, hood, vest, pack; no man wears a hat in church: the worker's cap is tucked in his vest, the traveler's hat hangs on his pack, the monk's head is bare).

**Where everyone stands** (SPOTS in `public/js/church.js`: where the priest and server wait, the big candle, the lamp,
where everyone ends up at the start of Mass) can be moved on the Studio's Candle Rack page (angelio.org/studio/candles/),
which draws this same church; it's saved online and the game reads it at `/api/candles/layout`.

Easy to play, hard to master (the Angelio ROADMAP.md, "Games for Angelio"): anyone can light candles; a high score
takes focus (lights within two seconds of each other make a combo that multiplies the points, just-in-time and chains are worth more, more candles burn faster as
Mass gets closer). Two stars for any child who keeps lighting, three take real focus, and the best score is the
open-ended chase. The levels are tuned with pretend players in `test/game.test.js`.

- `public/js/game.js`: the rules (pure, tested): candles, the lamp, drafts, people, scoring, difficulty.
- `public/js/season.js`: the Church year from the date (tested): the season's color goes on the altar cloth, the
  tabernacle veil, and every part of his models painted pink (#FF77A8), like the priest's chasuble.
- `public/js/church.js`: the church on screen (three.js r128, `public/vendor/`, pinned). The priest waits by the sacristy;
  the altar server walks behind a rack to light a candle that went out (his `server-light` pose); when the bells ring,
  the cross, two candles and the priest in his chasuble process up the aisle. His MagicaVoxel models come
  from angelio.org (`/api/art`, the Studio's Drawings page) and are used as soon as they exist; plain stand-in boxes
  hold the place of anything not made yet (the room, altar, racks, candles, people). The checklist of pieces is on the
  Drawings page.
- `public/js/vox.js`: a copy of `hub/public/js/vox.js` (a test keeps them the same).
- `public/js/app.js`: the screens: home, "How it works", the round, the finish.

Still to come (see ROADMAP.md): pick-one-of-three upgrades between rounds (longer wicks, glass covers, an altar
server, a bigger rack), the Byzantine church to choose, Church-year events (the Advent wreath, Candlemas, the Easter
Vigil), and "today's game" (the same round for everyone that day).

## Art (his decisions, Nov 2026)

The game is a demo until the rest of the art and the music are in. Then:
- **Random looks** (done, `public/js/looks.js`): what makes a character unique is the model, not its colors. His
  marker colors, used for nothing else: hair **#255359**, eyes **#0066ff** (or #0b346e), skin **#cccc99** (or #fad689),
  random for everyone (grandparents get gray or white hair); shirt **#ffcc99**, dress **#ff9966**, belt **#ff9999**,
  shoes **#ffcccc**, random for the people who come to pray. Only priests' vestments follow the season: the Roman
  chasuble **#ff77a8** (`seasonOf`) and the Byzantine phelonion **#ffcc66** (`byzantineSeasonOf`: no rose; his parish's
  colors, confirmed). Altar servers' robes never change.
- Made: the boy (`child-`) and girl (`child-girl-`) kneel and walk; the Byzantine priest in his cassock and phelonion
  (`east-priest-idle/-walk`, `east-priest-phelonion-idle/-walk`, `east-priest-cense`). Added: `man-`, `woman-`,
  `grandfather-`, `grandmother-`; optional `man-beard-` (`walk`, `kneel`); `east-server-candle-walk`, `east-server-candle-idle`.
- **Kneeling** (Dec 19, 2026): everyone kneels with frame 5 of their body's `<body>-poses` file (`public/js/bow.js`: `man-poses`, `woman-poses`,
  `grandmother-poses`…; the old `<kind>-kneel` only if the body has no poses file) and the game bows the head forward on a pivot at the neck
  (`splitHead`, `bowAngle`: the head-tilt trick of `castModel`, docs/3d-tricks.md). The six `pray-*-kneel` files are made from that frame too.
- Music.

**People walk around each other** (`public/js/steer.js`, a copy of `hub/public/js/steer.js`; tested in `hub/test/steer.test.js`): people coming
to pray and leaving steer around each other and the kneelers; the priest and servers walk straight to what they're doing and everyone else
walks around them.

**Play together** (Dec 2026): a small "👥 Play together" chip on the home page → a short setup → one round for two on one
device. The church is split down the aisle: **Blue plays the left racks, Red the right** (`sideOfRack` in game.js: even racks
Blue, odd Red, in every church incl. the chapel). A finger's player is the screen half it touched; the other side's candles
do nothing (gently). One shared score and combo, each side has its own taper and tally; busier (`TOGETHER` in game.js).
**Helpers for two**: Blue's helper is the one you chose, Red's is the priest; each lights only his own side (tap either to send yours),
and the chosen helper's perk counts for both (`helperOfSide`, `perkOf`, `helpsRack` in game.js). Every round starts solo again. The reusable part (chip, setup, colors, counters, "Together you lit 26 candles!") is
`kit/together.js`, for Usher, Porter, Garden and Procession too.
