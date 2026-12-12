# Bell Tower

An Angelio arcade game (angelio.org/belltower/): a rhythm game on church bells. Copy the bells, ring real hymns on the
ropes, then read them off the staff, floor by floor up the tower. The plan it's built from is on pull request 19
(`docs/bell-tower-plan.md`).

**Does:** real public-domain hymns, rung by ear first and then read in color and in black ink; a season banner and
seasonal hymns from the date; a Bell Ringer's Book of one-line facts read aloud once; a sing-along with the words on the
finish screen ("Sing it"); a metronome button (on for a hymn they haven't rung yet, remembered per hymn; the finish screen
offers "Try again without the metronome"); each bell's rope grip in that bell's color, pulled down and springing back when rung.
**Doesn't:** show words while ringing, buy upgrades between verses, or play any recording:
every sound is made in code.

## Play together (`public/js/pair.js`)

A co-op **handbell choir** for two on one device (the "👥 Play together" chip on Home): each part's bells are split by pitch, **Blue rings
the lower bells (left), Red the higher ones (right)**, so the hymn needs both. The cut sits where the notes are shared out most evenly
(`splitBells`); each side's ropes, notes and counters are tinted blue / red. One score, streak and set of stars, plus Blue / Red bell
counts and a "Play together again" button. A tap belongs to the bell it lands on (its side of the screen). All floors but the Eastern
Belfry (one bell, the board, the pads); the Angelus and the one-bell hour strikes are skipped. For a pair: timing windows ×1.2, a
8% slower pace and star goals 55% / 78% (`PAIR`, tuned with pretend pairs in `test/pair.test.js`). Today's Challenge stays solo.

## Floors (`public/js/floors.js`)

| Floor | What you do |
|---|---|
| 1. Ding-Dong | Copy the bells. Holy, Holy, Holy (Silent Night at Christmas). |
| 2. The Clock | The Westminster quarters, then strike the hour on the big bell. |
| The Eastern Belfry (side floor) | Big bell, little bells, the wooden board. At Pascha the choir sings Christ Is Risen ("ah") and you hold the pads. |
| 3. Brother Guido's Six | The bells get their names (Ut queant laxis), then Joyful, Joyful. |
| 4. Ring of Eight | Ti goes home, the octave, rounds, Joy to the World, read in color. |
| 5. Lights Out | Black notes only. |
| 6. The Carillon | Whole hymns on 15 bells, in color then in ink. |
| Change Ringing (endless) | Rounds, then a new order each row. |
| Hymn Medley (endless) | Every hymn in season, a little faster each time. |

Two stars open the next floor. **Stars come from ringing well** (perfect, good, ok, missed), so they mean the same on
every floor; streaks (to ×4), Feast Peals (double points), golden grace notes and Amen (the hidden last note) only lift
the score. A round pays 25, 40 or 60 🔔 by stars, like every arcade game. Near noon the Angelus rings first, once a day.

## Ringers (`public/js/ringers.js`)

No upgrades: you get better, and saints join you, one per floor, each with a gift and a catch (like Saints Match's
helpers). Brother or Sister Ringer from the start; St. Cecilia, St. Dunstan, St. John Chrysostom, St. Benedict,
St. Clare and St. Hildegard after two stars on their floor.

**Art he draws** (Drawings page, "Bell Tower: the ringers"): Brother Ringer, Sister Ringer, St. Dunstan, St. Hildegard,
each `<slug>-idle`, facing front. Cecilia, Clare, Benedict and Chrysostom are on the Saints Match lists and show in both
games. Until then a stand-in made from his monk, nun or priest model shows. Bells, ropes, the board and the town are
made in code.

## Hymns (`public/js/hymns.js`)

Every tune and word is public domain (before 1931), with its credit in the file; Christ Is Risen is from his church's
book. `WAITING` lists tunes that wait for a note-for-note check against a printed hymnal before they ring. To add one:
one line per phrase, `n` the notes ("do re mi:2", `,` lower, `'` higher, `-` a rest), `w` the words one syllable per
note; `npm test` checks every line.

## Files

- `notes.js`, `hymns.js`, `floors.js`, `ring.js`, `ringers.js`, `book.js`, `church.js`: the rules and content (pure, tested).
- `audio.js`: the bells, the choir's "ah", the wooden board, the metronome's tock and the clonk, all Web Audio.
- `tower.js` (the belfry, lanes and bells on screen), `play.js` (one round), `app.js` (the pages).
- Copies kept the same by `test/copies.test.js`: `season.js` (Candle Rack), `portraits.js` (Saints Match), `vox.js`,
  `looks.js`, three.js.

Run it: `npm install` at the top of the repo, then `cd apps/belltower && npx wrangler dev`. Tests: `npm test`.
