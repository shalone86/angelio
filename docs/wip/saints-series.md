# Saints series (plan)

**Status (Dec 23, 2026):** the first group, "Friends of Jesus", is approved, all six. Saint Thomas is live, and so is the Saints section.
**Next step:** `docs/wip/saints-handoff.md` (send the other five, then the next three saints).

West, then East, back and forth. \* = no figure of their own found yet: search again, then make one.

| Group | Years | West ↔ East |
|---|---|---|
| Friends of Jesus | Bible | James ↔ Andrew · Martha ↔ Thomas · John ↔ Mary Magdalene |
| Brave Martyrs | to 313 | Lawrence ↔ George · Lucy ↔ Paraskevi · Cecilia ↔ Ignatius of Antioch |
| Teachers, Monks and Missionaries | 313–1054 | Brigid ↔ Macrina · Martin of Tours\* ↔ John Chrysostom · Dunstan ↔ Olga |
| Knights, Friars and Queens | 1054–1599 | Clare ↔ Theodosius of the Kyiv Caves\* · Elizabeth of Hungary ↔ Nerses the Gracious\* · Joan of Arc ↔ Sergius of Radonezh\* |
| Saints of the Whole World | 1600–today | Maximilian Kolbe ↔ Josaphat\* · Josephine Bakhita ↔ Mariam Baouardy\* · Carlo Acutis ↔ Charbel\* · Charles Lwanga\* ↔ Alphonsa\* · Elizabeth Ann Seton\* ↔ Rafqa\* · Gianna Molla\* ↔ Ignatius Maloyan\* |


## Years and the shaved crown (Dec 26, 2026)
- Years go in every historical lesson from the start, two to four of them, from the saved sources. Spell each one out in `respell:` ("1429": fourteen twenty nine). Nineteen live lessons got theirs; Paraskevi, Cecilia and Macrina have one because their sources disagree or give no more. The Bible saints have none.
- `tonsure: crown` is for medieval monks and friars of the West. Not on a figure with a hat (`saint-dunstan-idle`): it breaks the bishop's miter.

## Three sections, three dance parties (his OK, Dec 24, 2026)

The home row stays one long row in order. The Saints page has three sections, each with its party at the end (`apps/watch/public/js/saints.js` SECTIONS).

| Section | Groups | Party |
|---|---|---|
| Friends and Martyrs (12) | Friends of Jesus + Brave Martyrs | live: `workshop/courses/saints-3d/party`, `kits/party-saints.js` |
| Teachers and Knights (12) | Teachers, Monks and Missionaries + Knights, Friars and Queens | drafted Dec 26: `workshop/courses/saints-knights-3d/party`, `kits/party-knights.js`, song `crown-him-dance` |
| Saints of the Whole World (13) | 1600 to today | drafted Dec 26: `workshop/courses/saints-world-3d/party`, `kits/party-world.js`, song `for-all-the-saints-calypso` |

**The six more modern saints** (to make that section twelve: 6 men and 6 women, 6 West and 6 East). None has a figure yet. Facts of the first three are not checked yet.
- Charles Lwanga (Uganda, layman) · Elizabeth Ann Seton (United States, wife, mother, then sister) · Gianna Molla (Italy, mother and doctor)
- Alphonsa (India, Syro-Malabar, canonized 2008, July 28) · Rafqa (Lebanon, Maronite, canonized 2001, March 23) · Ignatius Maloyan (Armenian Catholic bishop and martyr, canonized Oct 19, 2025)
- Others we could take: Lorenzo Ruiz, Andrew Kim Taegon, José Gregorio Hernández, Peter To Rot.

- **Bible saints** belong to East and West alike; there the pairs only show where each is specially loved.
- **Already in Church history, so not here:** Peter, Paul, Perpetua, Anthony of the Desert, Augustine, Patrick, Benedict,
  Gregory the Great, Cyril, Methodius, Vladimir, Francis, Dominic, Thomas Aquinas, Martin de Porres, Rose of Lima, Kateri,
  Thérèse, John Paul II, Teresa of Calcutta. Saint Nicholas has his own lesson.
- **Stories:** the Franciscan site for ideas and checking, in our own words, plus Eastern sources. Say when it is a legend.
- **To check first:** how Eastern Catholics keep Sergius and Nerses.

## Saints of the Whole World, second three: Mariam Baouardy, Carlo Acutis, Charbel (drafted Dec 26, 2026)
Kit: `three/kits/whole-world-2.js` (`galilee-yard`, `mariam-cave`, `pau-cloister`, `bethlehem-yard`, `carlo-room`, `carlo-church`, `kafra-meadow`, `charbel-cell`, `annaya-hill` with an option for snow).
Figures: `saint-mariam-idle`, `saint-charbel-idle` (its beard takes any color, so it is also the other monks of Lebanon), `saint-carlo-lying`.
- Taps: the stones build the house, the computer lights up, the lamp of water shines (told as an old story).
- Mariam: the man who hurt her is "a man", his religion is not said. She was 32, Carlo 15; Charbel died old, at 70.
- Status: drafts, waiting for his notes. Next: Charles Lwanga, Alphonsa, Elizabeth Ann Seton.

## Saints of the Whole World, first three: Maximilian Kolbe, Josaphat, Josephine Bakhita (started Dec 26, 2026)

Course `workshop/courses/saints-world-3d` (watch id `saints-of-the-world`; one violet and peach sky for every thumbnail). Kit `whole-world.js`: the chapel with the two crowns, the print shop (tap the press), the camp yard, the cell, the church with the icon of the cross (tap: a spark flies), three monks who kneel, the cloth shop in Vilnius, the bishop's yard, a village in Darfur (day to night, moon and stars), a canal in Venice, the convent door at Schio (tap to open).
Figures: `saint-josaphat-idle`, `camp-man-idle`, `camp-man-beard-idle`, `sister-black-idle` (any skin), `monk-orthodox-skufia-kneel`. Icon: `icon-saint-josaphat`.
- Told gently: nobody is hurt on screen. Maximilian's lesson names World War Two, the Nazis and Auschwitz, and says he was killed with poison (his notes). Josaphat's crowd is "some people", no Church is named.
- Not used, no good source: Maximilian sharing his bread in the camp.
- Status: all three approved Dec 26, 2026. Next: Mariam Baouardy, Carlo Acutis, Charbel.

## Sources in "Read the words" (his idea, Dec 26, 2026)

**Status:** live since Dec 26, 2026 (Watch v196); all 102 live 3D lessons have their numbers.

Under every video, "Read the words" shows small numbers after each line and the list of sources at the end: plain names, no links (a kids' site). New lessons get them when they are sent (`refs` from `claims:`). The lessons that are already live: `node scripts/source-numbers.mjs` says what would change, `send` changes the library (after his OK).

## Knights, Friars and Queens, second three: Nerses the Gracious, Joan of Arc, Sergius of Radonezh (started Dec 25, 2026)

**Status:** all three approved (Nerses and Sergius Dec 25, Joan of Arc Dec 26, 2026). They finish Teachers and Knights; next is that party (with its own new song), then Saints of the Whole World.
Lessons: `workshop/courses/saints-knights-3d/04…06`. Kit: `workshop/three/kits/knights-friars-2.js`.

| Saint | Scenes | Tap |
|---|---|---|
| Nerses | the Red Monastery (`red-monastery`) · his window over the river (`hromkla-room`) · the sick outside Edessa (`edessa-gate`) · heaven · the church today | the window: the sun comes up |
| Joan of Arc | her village (`domremy`) · the hidden king (`chinon-hall`) · Orleans (`orleans`) · the crowning (`reims-crowning`) · her cell (`rouen-cell`) · heaven · a church today (`joan-today`) | her banner opens |
| Sergius | the oak and his home (`radonezh-field`) · the forest and the bear, then the spring (`radonezh-forest`, `monks: true`) · heaven · an icon corner | the bread: the bear eats it |

**Said as we know it:** the riddle about the sun is ours, made like his (no English text of his own riddles was found; the lesson says "a riddle like his"). Nerses led the Armenian Church, which was not then in full communion with Rome; the lesson says only that he worked for peace between Christians. Joan's answer to the voices came some years after the first one; the lesson puts them together. Her death is told gently, with no fire. For Sergius, the battle and the princes are left out. The oak, the bread, the bear and the spring are all in the Life his own monk Epiphanius wrote.

**Review pages (private):** Nerses `6067eef2-67b6-4067-b307-8fe76e80e5fc` · Joan of Arc `9492b9c5-1a4e-465b-8c1d-5d95a3343216` · Sergius `0de8c3bc-c6bd-4c16-b5ac-dd6090c53bca`

## Knights, Friars and Queens, first three: Clare, Theodosius of the Kyiv Caves, Elizabeth of Hungary (started Dec 24, 2026)

**Status (Dec 25):** drafts; his notes are fixed and he approved all three; sent to Watch & Sing Dec 25. Course `saints-knights-3d`, shelf color blue over gold.

**New:** kit `knights-friars` (sets `assisi-square`, `portiuncula`, `damiano-garden`, `damiano-night`, `clare-today`, `kyiv-cave`, `caves-yard` with `feast: true`, `kyiv-road`, `wartburg-road`, `elizabeth-church`, `elizabeth-hospital`, `elizabeth-today`; props `assisi-house`, `rus-cart`, `wood-pile`, `hand-mill`, `flour-sack`, `wartburg-castle`, `night-window`, `apron-roses`, `feast-bread`, `gold-monstrance`), figure `saint-theodosius-idle`, icon `icon-saint-theodosius`, `pews: false` for `farmer-chapel` and `latin-church`, `hold-low` for short sleeves.

**Said as we know it:** the soldiers at San Damiano are the army of Frederick, the emperor (his word, Dec 26: name famous armies), and what held the Blessed Sacrament is shown as a monstrance (the books differ). The driver's words to Theodosius are ours, made short from the book; his hard mother is left out. The roses are told as an old story.

**Review pages:** Clare https://claude.ai/artifact/92LJ8mbB3VE8GqGCvfAbE8 · Theodosius https://claude.ai/artifact/Egme4FuSUQ75TDeXB32TZG · Elizabeth https://claude.ai/artifact/Skzr6nxefhYdBEVX3pauYs

**Next step:** his notes; then Nerses, Joan of Arc and Sergius, and the Teachers and Knights party.

## Teachers, Monks and Missionaries, second three: John Chrysostom, Dunstan, Olga

**Status:** all three approved and live (Dec 24, 2026). Lessons: `workshop/courses/saints-teachers-3d/04…06`. Next: Clare, Theodosius of the Kyiv Caves, Elizabeth of Hungary.
New places and things are in `kits/teachers-monks-2.js`: a hospital over the Bosphorus, Dunstan's tiny workshop, the king's cliff (his horse goes with him),
Kyiv on its hill, the river under the town; harp, anvil, bell to tap, crown, log house, wooden church, log wall, river boat, bay horse. New icon: Saint John Chrysostom.
**Said as we know it:** what the king and the empress say is ours. Olga was fierce before her baptism (said gently); where she was baptized is not certain, so no place is named.
Dunstan's devil and tongs are a late legend, left out. The Divine Liturgy "has John's name": how much he wrote is not certain.
**Names:** Kyiv and Vladimir (as our English church books and the figures say); in Ukrainian, Olha and Volodymyr. His to choose.
**Next step:** his notes; then the six Knights, Friars and Queens and the party.

## Teachers, Monks and Missionaries, first three: Brigid, Macrina, Martin (started Dec 24, 2026)

**Status:** Brigid is live (Dec 24, Watch v179, hub v129). Macrina and Martin are approved and live too (Watch v180, hub v131).
[Brigid](https://claude.ai/artifact/NnHKNRN4R1oQueodEAnEGy), [Macrina](https://claude.ai/artifact/AAc1TmEgmwVoEdedQbA9BX), [Martin](https://claude.ai/artifact/8cPTKdnT8AFrDbtBgTTRwZ).
Lessons: `workshop/courses/saints-teachers-3d/01…03`. New places are in `kits/teachers-monks.js` (Irish fields, the oak of Kildare, a chieftain's bed, the gate of
Amiens in the snow, huts by the Loire, a lantern walk); the others wrap old ones. The butter and the cross of rushes are told as old stories.
Only November 11 is said for Martin: the Eastern calendars we could read do not agree on one day.
**His note on both:** people lying down need the eye shine; someone asleep shows eyelids.
The home page's Saints row shows every saint, in order (his word, Dec 24).
**Next step:** see above.

## Brave Martyrs, second three: Paraskevi, Cecilia, Ignatius (live Dec 24, 2026)

**Status:** approved and live Dec 24 (Watch v173, hub v126). Lessons 1 to 3 were sent again with halos in heaven (Dec 24).
[Paraskevi](https://claude.ai/artifact/ARH9GhbhEVc4DT8UCKfrzi), [Cecilia](https://claude.ai/artifact/JSbaAMejx9LtGnDwbKBnXg), [Ignatius](https://claude.ai/artifact/PzFqPaeaYuc4xkhPJEJbk3).
Lessons: `workshop/courses/saints-martyrs-3d/04…06`. New places wrap old ones in `kits/brave-martyrs.js`; new props: icon lamp, flower crown,
golden notes, wheat sheaf, icon of Saint Paraskevi. **Next step:** the next lessons of this shelf.

## First three: John, Andrew, Thomas (started Dec 22, 2026)

**Status (Dec 23):** voices are in all six. His notes on John (2), Andrew (3) and Thomas (2) are fixed: see `docs/lesson-fixes.md`. Nothing is sent yet. His notes are in each page's `notes`:
[John](https://claude.ai/artifact/AAhtRpeLiwWJ1HU4Lt7ZQg), [Andrew](https://claude.ai/artifact/7wdrwsSdW88rKiJgjiaMoP), [Thomas](https://claude.ai/artifact/Jg62WMAJgHcXFzShdSP59r),
[James](https://claude.ai/artifact/TanbM2yv1rZgS4WTK5Xizw), [Martha](https://claude.ai/artifact/DBLap1o2pqpGmNBbw1gMwm), [Mary Magdalene](https://claude.ai/artifact/PEpGwnHc6ibMdK78uUHGpm).
**Next step:** he reviews all three drafts at once; fix his notes; send each one only after he approves it.

**His picks (Dec 22):** an animated life story told by a narrator, in the saint's own world: no teacher, no classroom.
Under 5 minutes (aim for 4:30), with tap-alongs and "Let's remember". Voice for men: `qwen:men-saints` (his pick, Dec 19). The people in the story speak their own lines in their own voices (his wish, Dec 22).

| Saint | Scenes (reused sets) | New |
|---|---|---|
| John | called at the lake (`galilee-day`) · beside Jesus at supper (`last-supper`) · "Behold, your mother" (`mary-cross`) · the race to the tomb (`easter-garden`) | old John writing his Gospel in Ephesus |
| Andrew | "Behold, the Lamb of God" (`jordan`) · "We have found the Messiah" and the boy's loaves (`galilee-day`) | Patras, with his X-shaped cross |
| Thomas | "Let us also go" (a road) · the locked room, twice (`apostles-room`) | the coast of India |

- **Exact quotes (checked on bible.usccb.org):** John 19:27 "Behold, your mother." · 1 John 4:8 "God is love." · John 1:41
  "We have found the Messiah" · John 11:16 "Let us also go to die with him." · John 20:28 "My Lord and my God!" · John 20:29.
- **Say it is tradition, not Scripture:** John's old age in Ephesus and "Little children, love one another" (Saint Jerome),
  Andrew's X-shaped cross at Patras, Thomas in India.
- **Same looks as other lessons:** John `john-fisherman-idle`, Andrew `andrew-fisherman-idle`, Thomas `man-idle` with a purple shirt.
- **Sources he likes for saints (Dec 22):** Catholic Encyclopedia (newadvent.org), usccb.org, Franciscan Media, Vatican News "Saints"
  (vaticannews.va/en/saints).
- **Other chats:** the note for them is `docs/wip/saints-chat-note.md`. Kids Catechism 1 and 2 are on his Mac; a cloud chat can't message them, so he passes notes along.

## Next three: James, Martha, Mary Magdalene (drafted Dec 22, 2026)

**Status:** scripts, scenes, questions and sources are done and checked in pictures; quotes match. No voices yet (beeps). He hasn't seen them.
**Next step:** voices on his Mac (new ones: James, Martha, Mary Magdalene, King Herod, the emperor), then a review page for each.

| Saint | Scenes | Tap | Length |
|---|---|---|---|
| James | the nets (`galilee-day`) · Jesus shines on the mountain (`tabor`) · Jerusalem and King Herod (`herod-hall`) · the pilgrims' road (`santiago`) | the shell | 4:08 |
| Martha | the visit (`bethany-home`) · the road (`bethany-road`) · Lazarus (`bethany-tomb`) · the supper (`bethany-supper`) | the bread | 4:10 |
| Mary Magdalene | the lake · the cross (`mary-cross`) · the garden (`easter-garden`) · the apostles · the red egg (`egg-hall`) | the egg | 4:05 |

- **Said to be old stories, not Scripture:** James in Spain, the red egg.
- **Feasts:** James July 25 (West), April 30 (Byzantine) · Martha July 29, June 4 · Mary Magdalene July 22 in both.

**Review pages (private, waiting for his notes):** John Chrysostom https://claude.ai/artifact/HCoPjpUjgxNrbx3gfWrdSj · Dunstan https://claude.ai/artifact/VjNJPH845iVNtqBfaaf3H3 · Olga https://claude.ai/artifact/4e3CcyMpqyw7f3Fg4b2Xzn · The Friends and Martyrs Party https://claude.ai/artifact/FDPvr3PtN3LfqyQmPWUCE1. The party went live Dec 24 (862e9b74, Watch v182, hub v133). The three lessons are on main as drafts, not sent to the library.

**Party songs (his preference, passed on by Kids Catechism 1, Dec 24):** every course party gets a new song, not one the lessons already use. Friends and Martyrs: `when-the-saints` (only used there). Teachers and Knights, and Saints of the Whole World: each needs its own new song. Taken: The Church's One Foundation (Early Church party).

## The two last parties (drafted Dec 26, 2026, waiting for his notes)
- Teachers and Knights: before the gates of heaven, twelve banners (one per lesson); 3 stars: the gates open, a crown comes down over each saint and all twelve fly to Jesus; horse, bear and farm animals walk by. Host Saint Martin. https://claude.ai/artifact/StJLCupMvZRDJW7z4iFVvm
- Whole World: under a great tree of life with thirteen fruits (one per lesson); 3 stars: they light up one by one, a rainbow, doves, an elephant, a llama and more. Host Saint Josephine Bakhita. https://claude.ai/artifact/HGZWFPUMf4dmz481pML9J7
- After a change: `node tools/party-files.mjs saints-teachers-and-knights saints-whole-world` with my Studio, then the pictures `party/<id>.jpg`. They go live with the push, not with "send".
- "For All the Saints": the tune (Vaughan Williams, 1906) is public domain in the United States; in countries that count 70 years after death it is free from 2029.

## Notes on Carlo and Mariam (Dec 26)

- Everyone in heaven holds a prayer pose from the first moment, questions included (`pray`, `pray-standing`).
- A child or teenager who speaks gets a young voice: `qwen:teen-boy` (new) is a boy of about fourteen.
- Nobody unexplained in a home: Carlo's dad sits in at the computer now, in the same look as at the bedside.
- Wide eyes only when the words call for a surprise.
- Animals breathe, nod, look about and wag (the `beast` helper in kits/whole-world-2.js); the shepherd dog's collar no longer shares a face with its chest (core.js).
- Saint Peter's Square with the city of Rome behind it is `peters-day` (same marks as `rome-square`).
- Said: Mariam = "Mairium" (MAIR-ee-uhm), Milan = "Milahn".
- Animals do what their kind does, never just breathe: dogs stretch, sit, lie down, roll over and run back and forth; cows graze, lie down and stroll; hens peck (`beast` in `three/kits/whole-world-2.js`; its last argument `[x, z]` is the other end of the run).
- Status: Mariam, Carlo and Charbel are all approved (Dec 26, 2026). Next: Charles Lwanga, Alphonsa, Elizabeth Ann Seton.

## Saints of the Whole World, third three: Charles Lwanga, Alphonsa, Elizabeth Ann Seton (drafted Dec 26, 2026)
Kit: `three/kits/whole-world-3.js` (`buganda-court`, `buganda-hall`, `namugongo-field`, `namugongo-today`, `kerala-home`, `kerala-church`, `kerala-school`, `alphonsa-room`, `seton-parlor`, `livorno-quay`, `stone-yard`, `seton-school`, `seton-room`, `catholic-school`).
Figures: `saint-lwanga-idle`, `king-mwanga-idle`, `saint-alphonsa-idle`, `saint-alphonsa-lying`, `saint-seton-idle`, `saint-seton-lying`. Voice: `qwen:little-girl` (Alphonsa at seven).
- Lwanga: what else the king wanted of the boys is not said (only a note for grown-ups in the sources). The sources give Kizito's age as 13, 14 or 15, so no number is said. The Anglican martyrs are named.
- Alphonsa: the burn she gave her own foot is left out. The sources differ on the day of her First Communion, so only the year is said.
- Seton died at 46 of the same sickness as her husband; not old, and not a martyr.
- Status: Lwanga, Alphonsa and Seton are approved (Dec 26, 2026).
- Baptism water pours three times, once for each Person, and runs over the head; music notes float when people sing.
- A speech bubble shows by itself over a speaker only when a visible cast key is the voice name, starts with `<voice>-`, or ends with `-<voice>`. Live lessons still missing it: Elizabeth, Nerses, Sergius, Martin (the townspeople), Dunstan (the king on his horse), Josaphat, Bakhita, Mariam, Carlo.

## The last saints lesson: the 21 Martyrs of Libya (his idea, Dec 26, 2026)
Lesson `13-martyrs-of-libya` (watch id `martyrs-of-libya`), kit `three/kits/whole-world-5.js`: `copt-village` (nile-village with marks for a family), `libya-site` (a house going up, tap the crane; `steps: true` for three rows of people), `workers-room`, `libya-shore`, `martyrs-church`, `heaven-21`.
Figures: `martyr-libya-idle`, `-beard-idle`, `-short-idle` (the orange robe and red stole of their icon), `man-short-idle`. Props: `rising-house`, `brick-pile`, `wheelbarrow`, `cement-mixer`, `martyr-crown`, `site-crane`, `crowns-21`.
- **A crowd whose faces must all show:** rows of 6, 7 and 8, each 0.6 higher than the one before (`ROWS` in the kit).
- Told gently: ISIS is named and it says they killed the men because they would not leave Jesus; how is only in the note for grown-ups. No one is hurt on screen, and there are no guns.
- Matthew's "Their God is my God" is told as "people say": no witness is named. His country (Ghana or Chad) and his faith before are not told: the sources disagree.
- **Copts of today have a small cross on the right wrist** (his note): `tattoo: true` on a cast entry or a thumbnail figure (needs `look.skin`). It follows the hand in every pose. Not on Matthew, who was not a Copt.
- His note: the lesson says ISIS were Muslims and that Muslims don't believe Jesus is God. It also says many other Muslims called ISIS wrong (Al-Azhar in Egypt condemned the killings), so no child is afraid of a Muslim friend. What their holy book says about fighting is left out: too hard for this age.
- A quote of two sentences needs a `voices:` line for each, or the narrator says the rest.
- A place in a lesson can't be called `home`: the engine keeps that word for the first set.
- Status: approved Dec 26, 2026 ("good for live"). It closes the saints series; the two parties are left.

## Saints of the Whole World, last three: Rafqa, Gianna Molla, Ignatius Maloyan (drafted Dec 26, 2026)
Kit: `three/kits/whole-world-4.js`. Figures: `saint-rafqa-*`, `saint-gianna-*`, `saint-maloyan-idle`.
- Maloyan: the lesson says plainly and gently that he was shot; the Armenian Genocide is named only in the note for grown-ups.
- Status: all three are approved (Dec 26, 2026). After these: the parties for Teachers and Knights and for the Whole World, each with its own new song.
- Party songs already taken elsewhere: "Jesus Shall Reign" (Missions party, Kids Catechism 1).
- From Kids Catechism 1, free to reuse once claude/middle-next is on main: places in Lima, a Mohawk village and winter woods; llama, orange tree, rose bush, canoe, longhouse; `LessonCore.beastFree` (an animal walks to a spot when called).

### To do: sick people look sick (told by Kids Catechism 1, Dec 26, 2026)
He picked "Dizzy" (green face, sleepy eyes, a green swirl). `sick: true` on a cast entry or a cue; it fades on `heal: true` or `sick: false`; normal eyes, not sad ones. It is in core.js on `claude/middle-next` (fc39b9809). **Wait until that is on main**, then add it to: saints 05 Martha (Lazarus); knights 01 Clare, 03 Elizabeth, 04 Nerses; martyrs 03 Lucy (her mother); teachers 01 Brigid, 02 Macrina, 04 Chrysostom; world 04 Mariam, 05 Carlo, 06 Charbel, and the drafts 08 Alphonsa and 09 Seton (William and Mother Seton).
Also: doors taller than grown-ups, glass in windows, ropes tied at both ends, a glow never shares a plane with cloth. Don't edit the fishing boat in `places-bible.js`.
