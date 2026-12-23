# The grown-up look for the Catechism series (try-out)

**Status (Dec 23, 2026, later):** **Confirmation** is staged and waits for his approval (section 18): his answer
decides `status: reviewed`. **Next step:** his notes or his yes; after a yes its thumbnail, its page on the test
address, then the Eucharist.

**Status (Dec 23, 2026):** three lessons approved by him: Confession, Marriage and **Baptism** (Dec 23: his four
notes done, then "Approved, go on"; section 17). Each has its thumbnail and its page on the courses site's test
address. **Next step:** stage Confirmation (voice made, script passed), show him, then the Eucharist, Anointing of
the Sick and Holy Orders, one at a time. Real-looking water (`water: real`) stays in the grown-up lessons only (his
answer, Dec 23: "Keep the kids' as it is").

**Status (Dec 22, 2026):** the first grown-up lesson, **Confession** (section 9), is **approved by him** (script and
questions Dec 21; the interactive page and the video Dec 22: "Approved"), `status: reviewed`. The second,
**Marriage** (section 10), is written and staged, and **he approved its script and questions** (Dec 22: "Good, go on
to the voice"); its voice is made, his notes on it (Dec 22) are done (below), and **he approved it the same day** ("Looks good. This
video is done."), `status: reviewed`. Both have a **thumbnail** (section 12). Neither is on catholiccourses.org: his choice (Dec 22) is to **revamp that
site first** (section 11). The three tall people are real character files on his Drawings checklist, the
Caravaggio light and the gallery are in the engine, and the missal cards are in the real player (section 8). His
kids lessons are unchanged, and `npm test` checks that.
**His choices (Dec 21, 2026):** tall style **2, double detail** (his head doubled, a finer body), and **Caravaggio
light everywhere** in the adult videos. The kids videos don't change. His rule the same day: "AI can make anything as
long as it looks good", so the poses are code-made (section 4). Then: "Make him real cast", then "Priest and woman too".
Then: "the voxels are all shaded and look like individual voxels, how do we make it look more smooth?" (section 7),
"after that I want to do the cards" (section 8), and **one-frame turns are fine**.
His answers (Dec 21): **one skin** (not softer, not rounded), cards **D, missal page**, and the lessons are **made
in Angelio and shown on the courses site**.
His pick after the cards (Dec 21): **the first real lesson** ("you choose the topic, I find 3 to 5 Catechism quotes
and build the script for you to approve").
His answers on the draft (Dec 21): the music stays (**Amazing Grace, quiet**); the tall people are for the **grown-up
site only** (not in the kids' Voxel Diorama, no stickers); the voice is made **on his Mac** (his local voices, not
Cloudflare: "to save on cloudflare tokens, and the voices sound better").
**His notes on the Marriage lesson (Dec 22), done in both lessons:** the groom's beard came off when he turned his
head (a tall person's `look` now paints the model, so the engine always knows the hair); the groom wears a dinner
jacket (`tall-groom`); **"various skin tones of all nationalities and hair colors"** (each person has their own
`look: { skin, hair }`, the host stays as he is); **no music** in grown-up lessons (this replaces "Amazing Grace,
quiet"); the quiz list fits the picture on a phone. The painter's name sounded fine. Confession changed the same
way after his approval (no music, its people varied): say so when he next looks.
**His next notes the same day, done:** the priests are vested (`tall-priest-mass`: alb and chasuble;
`tall-priest-east`: sticharion, epitrachelion, gold phelonion, with a shot of his own in the Eastern church), and
the groom's pocket square stays on its side when he walks.
**Quotations over the whole picture (his wish, Dec 22):** six try-outs, he picked two (Missal page, Candlelight;
short quotes one, long the other), and they are in the player: `quotes: motion` (section 13). Both finished videos
(Confession remade with no music and the varied people; Marriage) were sent to him Dec 22.
He said the sample is good and to turn it on in both finished lessons ("Yes, both"): done, their videos are being
made again.
**Next step (Dec 22, his words: "Let's work on videos now and try to get the site all filled in"):** the five
lessons that complete The Seven Sacraments have their scripts and five questions each, **passed by him Dec 22 ("All good,
make the voices"; Baptism shortened at his word; the new models: "Yes, make them")**:
[Baptism](baptism-script.md), [Confirmation](confirmation-script.md), [the Eucharist](eucharist-script.md),
[Anointing of the Sick](anointing-script.md), [Holy Orders](orders-script.md). **The voices are made** (Dec 22, his
Mac; section 15) and **the new models are made** (Dec 23; section 16). **Next: his approval of Baptism (section 17; the click-along was sent to him Dec 23), then stage Confirmation, the Eucharist, Anointing of the Sick and Holy Orders, one by one.**
approval, one by one, Baptism first.**
Before that: the courses site (`docs/wip/courses-revamp.md`). Both videos with the full-screen quotations were made and sent to him Dec 22 (Marriage 7:28, Confession 6:48), and both lessons play on the new site's test address.
**Before that (his answer Dec 22: "I want to do A B and C"):** A, the marriage lesson: **script approved,
voice made** (section 10); now his approval of the lesson (the click-along artifact, and the MP4). B, the player's buttons in the missal look: **done**, section 8. C, onto
catholiccourses.org: **his choice: revamp the site first** (section 11); next there is a short plan for the revamp
for him to steer (what the Ghost site holds today, what the new one keeps), before anything is built.
**Where it lives (his choice, Dec 21):** the lessons are made here, in `workshop/`, because the engine, his church,
the confessional and the wedding set are here and are shared with the kids lessons; a second copy in the courses repo
would drift. `shalone86/catholic-courses` is The Catholic Sketchbook site (reader and books, no video engine): it
gets the finished videos.
Not on the master roadmap yet (picoparish ROADMAP.md has no line for catholiccourses.org).

For catholiccourses.org: the kids videos stay as they are; the adult-only topics (confession, marriage…) get this look.

## 1. Tall characters: six styles

All 1.2 high, like his people today, so every room still fits.

![Six styles in the church, and close up](tall-six.jpg)

| | Style | What it is |
|---|---|---|
| 1 | Tall blocks | His head, voxel for voxel, on a tall body. 20 blocks high (today: 8) |
| 2 | Double detail | His head with every block doubled, his eye shine kept. Room for a stole, buttons, a flared dress |
| 3 | Fine | Small blocks, real proportions, a real face |
| 4 | Peg figure | Turned wood, painted. No legs |
| 5 | Stained glass | Flat, lead lines, lit from inside |
| 6 | Low-poly | Smooth faceted shapes, not voxels |

## 2. Styles 1 and 2 as a small cast

![Today, style 1 and style 2 at the altar, near and far](tall-1-2-cast.jpg)

## 3. Caravaggio light

One strong warm light from high on one side, the room's own light turned down to about 15%. People turn a little
toward the light, so the camera sees a bright face and a dark side.

![Flat light and Caravaggio light](tall-caravaggio.jpg)

## 4. The host's poses

![Every pose](host-poses.jpg)

![The walk](host-walk.gif)

![In the gallery and in his church](host-poses-scenes.jpg)

- **Does:** stand, idle, walk (4 frames), kneel, sit, point, point up, pray. Either hand (`flip`). The head is a
  separate piece, so it bows and turns. Sit fits any seat height (the bench here is 0.33). Each pose is also a .vox.
- **Doesn't:** no wave, hold or peek. (The priest and the woman have the same poses now: section 6.)

## 5. The host as real cast

He is one of the engine's people now: a lesson says `host: { walk: seat }`, `host: { pose: sit }`,
`host: { head: left }`, the same words as for his people today.

![Stills from the clip](host-cast.jpg)

![The clip, small](host-cast.gif)

The clip itself: `host-cast.mp4` (30 seconds, no sound).

- **Does:** walks (the engine's shared route code, round the bench and the pews), four walk frames; points; sits
  down with his feet staying put; kneels; prays standing up (`pose: pray-stand`, new); turns, lifts and bows his
  head, beard and all; blinks; the eye shine. His files are his usual layout: `tall-host-idle.vox` and
  `tall-host-poses.vox` (16 frames) in `hub/public/studio/variations/`.
- **Doesn't:** he turns on the spot in one frame, like his people today (a cut hides it here). No idle bob: a
  grown-up stands still, his head sways a little. No wave, hold or peek yet (he stands). His walk needs
  `speed: 0.62` so his feet don't slide. The poses file doesn't open as an animation in MagicaVoxel yet (the
  single poses in `vox/poses/` do). On his Drawings checklist now ("Grown-up lessons: the tall people", with the
  downloads); not in the kids' Voxel Diorama and no stickers.

## 6. The priest and the woman: a confession and a wedding

All three in his church, his confessional and his wedding set, as they are in the kids lessons, in the Caravaggio
light: the priest comes up the aisle, a confession, a wedding.

![Stills from the clip](three-cast.jpg)

![The clip, small](three-cast.gif)

The clip itself: `three-cast.mp4` (27 seconds, no sound).

- **Does:** the priest and the woman have every pose the host has, plus a raised right hand for all three
  (`pose: bless`). The cassock and the dress are cloth: they swing with the stride, pool over the shins kneeling,
  hang from the knees sitting, and the stole follows. Another dress or jacket is one line in the lesson
  (`recolor:`): the bride is the woman in white, the groom the host in a dark jacket. Nobody walks into furniture
  (the engine's own check).
- **Doesn't:** the priest's face isn't seen at the wedding (his back is to us). Nobody sits in his pews (his seats
  are 0.49 high, theirs 0.33). The couple kneel on the floor behind the kneelers, not on them (people walk and
  kneel at floor height). Two side by side only just fit his aisle (arms linked). Turns happen in one frame (fine
  by him, Dec 21).

## 7. The smooth look

![Before, one skin, softer light, rounded](smooth.jpg)

Each block used to be its own cube; the hidden faces between blocks drew a fine grid over everything. Now a lesson
with `stage.smooth: true` draws each person and voxel prop as one skin (`docs/3d-tricks.md`). The clip in section 6
is in this look.

- **Does:** no grid on people, statues or voxel props; same shapes, same colors; heads turn, eyes blink; a little
  faster to draw. `smooth: soft` and `smooth: round` are in the engine to try.
- **Doesn't:** change the kids lessons (they don't ask for it). Soft light washes out white clothes; rounded is
  lumpy, not a real sculpt. The steps of an arm are still steps: that is the model, not the drawing.

## 8. Cards: the missal look

His pick (Dec 21) out of five mock-ups: **D, missal page**. It is in the real player now: a lesson with
`cards: missal` (and `missal` in its `kits:`) gets it; every other lesson keeps the kids cards.

![The real cards: title, words, quotation, question, answer, true or false](cards-missal.jpg)

The clip: `cards-missal.mp4` (31 seconds, no sound: the words come up as they would be read).

- **Does:** title (a red rubric over it), the words bar, the quotation (a big red first letter, the key words red,
  words coming up as they are read, the source in red italics), questions and their answers, true or false, the
  "Let's remember" list, picture cards. Book letters (Spectral, a free font, packed into the lesson's own files, so
  nothing loads from another site and it works offline and in the video).
- **Doesn't:** The tap rings and sparkles are still the kids ones. No Studio switch yet: it is one line in the
  lesson file. The words in the pictures are placeholders, except the quotation (exact, Catechism 1424).

**The buttons around it** (Dec 22, his "B"): a missal lesson's page follows the cards: Play, the timeline, Play
along / Just watch, the waiting label (`body.missal` in `workshop/three/page.html`; the player adds the class).

![The grown-up controls, on a computer and on a phone](player-look.jpg)

- **Does:** paper buttons with a red rule, red question marks on the timeline, book letters, a dark warm page.
  Kids lessons are untouched (their bar is the same to the pixel).
- **Doesn't:** make the answers bigger on an upright phone (they are drawn in the picture, small there, as in the
  kids lessons). Checked in Chrome only: the slider may look a little different in Safari and Firefox.

The five mock-ups he chose from (A, his cards in grown-up colors; B, museum label; C, dark and gold; D, missal page;
E, no boxes):

![Five card looks: quote, title, question](cards.jpg)

## 9. The first real lesson: Confession

`workshop/courses/grown-ups-3d/01-confession/` (`status: reviewed`: he approved it Dec 22). The script, approved by
him Dec 21: **`confession-script.md`**.

![Stills from the video: the aisle, the confessional, a quotation, the East, kneeling, the absolution, his penance, the painting, a question](confession.jpg)

The clip: `confession.mp4` (the first minute of the video, with its voice and music). The whole video (6:40,
1280 × 720, 30 frames a second, 53 MB) is not in the repo (too big): `node tryout/lesson-video.cjs` makes it again.
**The interactive lesson** (the click-along: Play along or Just watch) is an artifact on his claude.ai account,
"Confession (grown-up 3D lesson)" (slug `fde1b4d9-4531-4421-87d8-74cd304cdcc2`, private to him): he asked to be
sent it that way. `node tryout/artifact-page.cjs` makes its page again (voice as MP3, title, search line); publish
it to the same slug so his link stays (updated Dec 22 with the grown-up buttons).

- **Does:** six exact quotations (Catechism 1446, 1441, 1491, 1467, 1468; Christ – Our Pascha 456, East beside
  West), five questions, the list at the end. The host goes to confession himself, so the three acts are seen:
  he waits in line, kneels (the light over the door goes on), the priest raises his hand to absolve, he prays his
  penance in a pew, and the woman takes her turn. Three cut-aways: the nave, an Eastern Catholic church (before the
  icon of Christ, the priest standing beside), and a gallery with Rembrandt's prodigal son. Every card was checked
  at video size and at phone width: no face is under one. Nobody walks into anything (the engine's check).
- **The voice:** `qwen:storyteller` at 0.9 (his calm storyteller man, his own voice set on his Mac, not Cloudflare),
  30 lines, 344 seconds. Whisper heard all 30 as written. Every scene was looked at again with the real timing
  (nobody inside anything, no face under a card). The music is Amazing Grace at 8%, 18 dB under the voice.
- **Doesn't:** no intro or outro. 717 words, over the 550 to 650 guide (he approved it as it is). Nobody makes the sign of the cross at the absolution (the tall people
  have no such pose yet). It can't go to Watch & Sing (`watch: false` on the course): how it gets
  onto catholiccourses.org is not built.

New in the engine for it (`docs/3d-tricks.md`): `caravaggio:` beside any room, a lesson's own `marks:` and `shots:`,
the `gallery` kit, and the three tall people as real files (`tools/tall-cast.mjs`).

## 10. The second lesson: Marriage

`workshop/courses/grown-ups-3d/02-marriage/` (`status: draft` until he approves the video). The script, approved
by him Dec 22: **`marriage-script.md`** (821 words, 7:19 with the voice; Confession is 717 and 6:40).

![Stills with his notes of Dec 22 done: the aisle, a quotation, the consent, the blessing, the Crowning, the prayer, true or false, the gallery, the quiz list](marriage.jpg)

- **Does:** six exact quotations (Catechism 1601, 1626, 1640, 1652, 1642; Christ – Our Pascha 480, the Crowning
  beside the Latin rite), five questions (one true/false, on nullity), the list at the end. A bride and groom come
  up the aisle, give their consent looking at each other, kneel for the blessing and walk out; the host and the
  woman of the Confession lesson are the witnesses. Two cut-aways: an Eastern Catholic church (the crowns rise onto
  their heads) and a gallery with Murillo's Marriage Feast at Cana (from his own Free Catholic Gallery). Every
  quotation and question was looked at at video size and on the real page at phone width: no face is under a card.
  Nobody walks into anything (the engine's check). The quotation check passes.
- **The voice:** `qwen:storyteller` at 0.9, made on his Mac in a scratch copy (commit `681b2ce`), 31 lines, 382
  seconds. Whisper heard 27 word for word; the other four: a pause it wrote as blank audio, families' heard as
  family's (twice, the same sound), and **Murillo heard as "Morello"** (his to listen to: `explain-5`). Every scene
  was looked at again with the real timing. The music is Amazing Grace at 8%, as in Confession.
- **Doesn't:** no intro or outro. **Left out, his choice (Dec 22, "Leave it out"):** the divorced and civilly remarried (Catechism 1650 to
  1651). The bride and groom are the tall host and woman recolored (no veil, no suit of their own). The walk out is seen
  from behind, small.

**The draft click-along** is an artifact on his claude.ai account, "Marriage, draft (grown-up 3D lesson)" (slug
`44006b95-8998-419e-941f-eb005ca2d757`, private to him), with the voice since Dec 22 (the first version had beeps).
Publish to the same slug so his link stays.

New for it: a true/false statement on a paper slip (missal look), `over:` and `size:` on the wedding crowns, and
three rows in `docs/3d-tricks.md` (looking at each other under one light, a quotation shot, the crowns).

## 11. Onto catholiccourses.org (C): what is there, and three ways

**His choice (Dec 22): way 3, "Revamp the site first".** So nothing goes onto the Ghost site as it is; the lessons
wait for the new site. `tryout/site-page.cjs` stays the way a lesson becomes one file for it.
The plan for the revamp (what the site holds today, the simplest new shape, the open questions): **`docs/wip/courses-revamp.md`**.

**What is there today (looked at Dec 22):** catholiccourses.org is his **Ghost** site ("Free Catholic Courses"):
courses at `/topic/…`, lessons at `/lesson/…`, each lesson a post with its video (an MP4 kept on the site itself)
and a "my learning" page. It sits behind Cloudflare. The `shalone86/catholic-courses` repo is a different site, The
Catholic Sketchbook (catholicsketchbook.com): nothing there serves catholiccourses.org.

**Ready now:** `node tryout/site-page.cjs <course>/<lesson> <out.html>` makes a lesson's click-along as **one file
that asks nothing of any other server** (three.js and the letters inside; Confession: 9.1 MB; played with every
outside request blocked: it runs). It has Play along and Just watch, so it can stand in for the MP4.

| way | what he gets | what it needs |
|---|---|---|
| **1. A lesson post with the click-along in a frame** | Each grown-up lesson is a normal lesson on the site as it is, the interactive lesson on top, the words and sources under it. | The one file served from catholiccourses.org itself by a small Cloudflare Worker on one path (say `/3d/…`), and one HTML card in the post. |
| **2. A lesson post with the MP4 only** | Exactly like his other lessons there. No questions to tap. | Uploading the MP4 (53 MB) as he does now. |
| **3. Revamp first** | The whole site rebuilt off Ghost (like Angelio), lessons and kids videos in one new design. | A big job of its own; nothing goes up until it is done. |

**Doesn't (yet):** nothing is built on the site, and nothing was changed in either repo for it. The kids videos
("exactly off Angelio") are MP4s in Watch & Sing's library: under way 1 or 2 each becomes a lesson post that plays
that same file; how many and in what order is his list to make. Publishing to Ghost needs his Ghost key, which
lives on his Mac.

## 14. With main's engine (Dec 22: main brought into this branch for the pull request)

![Confession and Marriage before, and with main's engine](after-main.jpg)

Main had moved on while these lessons were made (soft shadows, breathing, moving hair, painted statues in the church).
**What changed in the two approved lessons:** shadow edges are soft, a shadow is a little less black, and the church's
two statues are his new painted ones. Staging, cards and words are the same (ten moments of each, side by side).
**Doesn't yet:** the tall people don't breathe, lean or move their hair (main's kids' people do): a smooth lesson's
person is one skin, not blocks that can each move. The videos already on the site were filmed before this; a video
made again would get the soft shadows.
**Checked:** all 32 kids' 3D lessons come out of the merged engine the same as from main, frame for frame (12 moments
each, cards and quiz lists included); How We Live 6 to 8 again after main was brought in a second time. Pull request #68.

## 15. The voices of the five lessons (Dec 22, his Mac, Qwen storyteller)

Speech: Baptism 6:42, Confirmation 6:02, the Eucharist 6:29, Anointing 5:54, Holy Orders 6:22. Whisper read each
line back; what it did not hear word for word, **for his ear when he watches**:

| Lesson | Listen for |
|---|---|
| Confirmation | "chrism" and "Chrismation" (heard "chrysm", "Christmation"). Two lines were made again with clearer stops (`lead-2`, `explain-3`): the words are the same. |
| The Eucharist | `lead-6` ends "...the Catechism says, we" before the quotation "break the one bread"; "At the Last Supper" at the start of `lead-2` (the sound is there, Whisper missed it). |
| Anointing | "Viaticum" (heard "Veaticum"); "if such is God's will"; the question on sins "was forgiven" (heard "is"). |
| Holy Orders | "ordinand" (heard "ordnance and"); "Curé of Ars" (heard "curate of ours"); "Axios". |

Qwen kept its best take of five sentences whose ending still measured short after ten tries (Baptism: "By Baptism
all sins are forgiven…", "Is Baptism lost then?", "Must it be done again?"; the Eucharist: "Only the manner of
offering is different…"; Anointing: "And when death truly is near?"). Whisper heard their words.

## 16. The people and things of the other sacraments (Dec 23)

![The bishop, the deacon, the Eastern bishop, the mother and child; the priest anointing the sick man](rites-cast.jpg)

| New | What it is | In a lesson |
|---|---|---|
| `tall-bishop` | mitre, white and gold chasuble | `size: 1.1163` (the mitre makes the file 51 high) |
| `tall-bishop-east` | crown, sakkos, omophorion | `size: 1.1163` |
| `tall-deacon` | dalmatic | `size: 0.9302` |
| `tall-mother` | a baby in a christening gown and bonnet in her arms | poses stand, walk, kneel, sit, `offer` (holds him out over the font) |
| `tall-sick` | nightshirt, bare feet | `lie: true` on the bed's mark |
| poses for everyone | `lay` (both hands on a head), `anoint`, `anoint-low` (bent over a bed), `anoint-child` (the hand on the head of a child in arms), `pour` (a shell of water, held up and out), `bow` (deep, over the font), `elevate` (the Host), `hold`, `hold-one` | `holds: { candle: deacon }` puts a prop in the hand |
| `sick-blanket` | the covers of the sick-bed (kit `places`), a .vox on his checklist | at the bed's mark, with the sleeper |
| chrism, baptism candle | **not made again**: main's kids lessons brought them the same day (`chrism-jar`, and `held: candle` in `baptism-west`, kit `sacraments`) | `holds: { candle: godfather }` |
| `bed: single` | option of `family-bedroom`: a narrow bed to stand right beside; marks `anoint`, `bedside-3` | with `sick: true` |

Doesn't: the mother cannot put the baby down or hand him over (he is part of her model); the sick man's hands stay
under the covers; a tall person has no left-hand hold drawn (the engine mirrors the right).
Try-out scene: `tryout/rites-cast.lesson.yml` (`sh tryout/cast-install.sh`, lesson `07-rites-cast`).

## 17. Baptism (Dec 23): approved by him ("Approved, go on")

Thumbnail: `thumbs/baptism.jpg` (`poster: { at: 104, side: right }`: the water poured over her bowed head).

**His four notes (Dec 23), all done:** the baby stays in one arm as the mother walks; the woman walks round the font
(up the step beside it), not through it; the water is real-looking (`water: real`: a dark moving surface with glints
and rings, a thin stream that runs off the head; the picture below); the sponsor's hand comes down once she has the candle.

![The water poured, the chrism, the candle; the Eastern font, a child's Baptism, the bishop and a priest](baptism.jpg)

`workshop/courses/grown-ups-3d/03-baptism` (7:49 with its five questions asked again at the end). Six places, all reused:

| Place | Set | Who |
|---|---|---|
| the font, Easter Vigil | `baptism-west` (kids lesson's, with `pour:` aimed at tall people) | a woman baptized (`bow`), the priest (`pour`), her sponsor (the host), a mother and child |
| a moment later | `baptism-light` | she in white, anointed, given the candle |
| a child's Baptism | `baptism-west` again (`pour.part: font.child`) | parents, godparents, a deacon; the bishop and a priest for "who can baptize" |
| the Eastern church | `baptism-east` (`baby: { size: 0.62 }`) | the priest immerses the child |
| the gallery | `gallery` | Veronese, The Baptism of Christ (his Free Catholic Gallery) |
| the confessional | `latin-confession` (lesson 1) | "he needs Confession, not a second Baptism" |

Checked: every scene at video size and on an upright phone; every walk looked at step by step (the clash check
does not see a walk through a thing its walker may touch).
Doesn't: the child's face barely shows at this size (a white bundle with a bonnet); the anointing is drawn on the
forehead from the side (a hand from the front hides a voxel face).

## 18. Confirmation (Dec 23): staged, waiting for his approval

![Confirmation: the painting, the chrism, the seal, the East, the Easter Vigil, an adult confirmed](confirmation.jpg)

7:07, 35 sections, five questions. `workshop/courses/grown-ups-3d/04-confirmation/lesson.yml`.

| It shows | With |
|---|---|
| a girl of fifteen and her godmother; the bishop in red | `confirmation-church` (kit `pentecost`), `tall-bishop` with the chasuble recolored |
| Pentecost | the van Orley workshop's painting from his gallery, on the gallery wall |
| the East: a baby chrismated at once | `chrismation-church`, `water: real`, `baby: { size: 0.42 }` (the kids' child, smaller in tall arms), pose `anoint-child` |
| a priest confirms an adult at the Easter Vigil | the Baptism lesson's `baptism-light` room and its newly baptized woman |
| an adult who was never confirmed | the host, with an older sponsor, who walk up at "Every baptized person" |

**Doesn't yet:** "in danger of death, any priest should confirm him" plays over the Easter Vigil picture, not a
sick-room (the sick-room is kid-size; it gets fitted for the Anointing lesson). I can't hear the voice: the words to
listen for are in section 15.

## Earlier: the gallery with a real painting

![The four looks](compare.jpg)

## Does and doesn't

**Does:** his real engine and rooms; his real heads, read from `man-beard-idle`, `man-idle`, `woman-idle`; a real
public-domain painting (Rembrandt, Wikimedia Commons).
**Doesn't:** the bodies are code-made, not his drawings; outside section 9, no words here are a script.

## To see it again

1. Copy `tryout/adult-mock.js` and `tryout/tall-styles.js` to `workshop/three/kits/`.
2. Copy `tryout/tall-styles.lesson.yml` to `workshop/courses/adult-mock/02-tall-styles/lesson.yml`, `tryout/images/`
   beside it, and `tryout/course.yml` to `workshop/courses/adult-mock/`.
3. `cd workshop && node studio/server.mjs --no-open`
4. `node tryout/tall-shots.cjs <out>/tall2` (flat) and `<out>/drama d…` sections, then
   `python3 tryout/tall-sheets.py <out> docs/wip/adult-look six cast light`.

The poses: copy `tryout/host-poses.lesson.yml` to `workshop/courses/adult-mock/03-host-poses/lesson.yml` (with
`images/`), then `LESSON=03-host-poses DPR=2 node tryout/tall-shots.cjs <out>/final`.
Fast check without the studio: `node tryout/pose-shot.cjs out.png "light=flat&poses=kneel,kneel,kneel&faces=0,0.75,1.57"`
(2 seconds). The sheet and the walk film: `sh tryout/pose-pictures.sh <out>`, then `python3 tryout/pose-sheets.py <out> docs/wip/adult-look`.

The Confession lesson (section 9) needs none of these steps: start the studio and open
`http://localhost:5178/three?id=grown-ups-3d/01-confession`. Its clip is the first minute of the
video (`ffmpeg -t 60 -i <video> -crf 26 confession.mp4`); its stills come from the video's frames:
`python3 tryout/cast-sheet.py <work folder>/frames 30 confession.jpg "2.5:He walks up the aisle" …` (pick a
moment nobody is mid-blink)
(`tryout/lesson-film.sh` films silent stretches of a lesson that has no voice yet). Its
checks: `node tryout/collide.cjs grown-ups-3d/01-confession` (nobody inside anything) and `node tryout/card-check.cjs`
(no face under a card). Its script page: `node tryout/script-page.cjs`.
**Its voice** (on his Mac): `cd workshop && node scripts/three-voice.mjs grown-ups-3d/01-confession`, then
`node scripts/three-speech-check.mjs grown-ups-3d/01-confession`. **Its video with sound**, anywhere the studio runs
(no graphics card needed): `node tryout/lesson-video.cjs grown-ups-3d/01-confession <work folder> confession.mp4 30`
(about half an hour in a cloud session; `2` in place of `30` is a two-minute look at every scene). On his Mac the
Lesson Studio's "Make the video" does the same.

The cast clips (sections 5 and 6): `node tools/tall-cast.mjs` (their six files, into `hub/public/studio/variations/`),
`tryout/cast-install.sh` (puts the try-out lessons into the workshop; `cast-install.sh out` takes it out again), start the studio, then
`sh tryout/cast-film.sh <out> three` (or `host`; 10 minutes). Stills at any second:
`LESSON=05-three-cast node tryout/cast-shots.cjs <out> 9,22.6`.

The cards (section 8): `sh tryout/cast-film.sh <out> cards` films lesson `06-cards` (`tryout/cards.lesson.yml`). The
five mock-ups: `tryout/cards-mock.html`, made into `cards.jpg` by `node tryout/cards-mock.cjs <fonts> <stills>` (the
fonts from npm, `@fontsource/…`; three stills of the clip named aisle, confess and wed).

The .vox files: `node docs/wip/adult-look/tryout/tall-vox.mjs` (run from anywhere; needs nothing running).

Staging a real lesson (sections 9 and 10; the studio running): `node tryout/lesson-times.cjs <id> [times.json]`
(when each section starts), `node tryout/lesson-stills.cjs <id> <folder> <s,s,…>` (single video frames in seconds;
add `phone` for the real page at phone width), `python3 tryout/lesson-sheets.py …` (labelled sheets),
`node tryout/card-check.cjs` (heads under a card), `node tryout/collide.cjs <id>` (walks into things),
`node tryout/lesson-video.cjs <id> <work> <out.mp4> [fps]` (the whole video), `node tryout/script-page.cjs`
(the script pages), `node tryout/artifact-page.cjs` and `node tryout/site-page.cjs` (the one-file click-along).

Don't commit steps 1 and 2 (or what `cast-install.sh` copies): `workshop/test/three.test.js` plays every lesson in
`courses/`, and `tools/lesson3d-sync.mjs` would send the try-out kits to Watch & Sing.
(The first try, one painting scene: `tryout/lesson.yml` and `tryout/shots.cjs`, same steps.)

## 12. Thumbnails

His wish (Dec 22): "we need thumbnails for each video". `poster: { at: 30, side: right }` in a lesson's file: the
lesson at that second, its title large in the lower left or right (the studio's `/three?id=…&poster=1`).
`node tryout/poster.cjs <course>/<lesson> <out.png>` saves it (the studio running). Kept in `thumbs/`.

![The two thumbnails: Confession and Marriage](thumbs/both.jpg)

**A course's thumbnail** (his wish, Dec 22: "we also need course thumbnails"): one of its lessons at a chosen second,
the course's name large, the rubric "COURSE". Kept as `thumbs/course-<course>.jpg`; the site's `site.json` names it.
`node tryout/poster.cjs grown-ups-3d/02-marriage thumbs/course-the-seven-sacraments.jpg "poster=1&title=The%20Seven%20Sacraments&kicker=COURSE&at=110"`

![The course thumbnail on the courses page, light and dark, and by itself](../courses-site/course-thumb.jpg)

**Does:** a real moment of the lesson, the series rubric and the title, readable small.
**Doesn't:** change the kids' 3D lessons (their thumbnails are the hero pictures, `thumb:`), or go anywhere by itself:
the courses site will take them from `thumbs/`.

## 13. Quote motion graphics: six try-outs, his two in the player

His wish (Dec 22): "staring at these 3d characters too long is boring, so I want to make a full screen motion graphic
for catechism quotes where each word is animating in nicely and maybe there's some other motion lines… Since this is
all code, it should be easy to add it in to older videos later."

![The six styles, each near its end](quote-motion.jpg)

| | Style | Its motion |
|---|---|---|
| 1 | Missal page | red rule draws itself round the page, ribbon comes down, drop cap, words inked in |
| 2 | Candlelight | beams from a high window turn slowly, dust in the light, words glow in |
| 3 | Bold | big words drop in on red, streaks shoot past, a ring jumps with each word |
| 4 | Stained glass | lead lines draw out from the middle, panes light up as words are said |
| 5 | Ink | a pen draws a cross, its rays and long flowing lines; words are written in |
| 6 | Line by line | close in on the line being said, gold arcs turning; at the end it draws back |

**Does:** fills the whole picture; every word comes in when the voice says it (the voice's own word timings); the
marked words get their color and a line that follows the voice; the source at the end. Plain canvas drawing: no
video files, nothing to download.
**His pick (Dec 22):** 1 (Missal page) and 2 (Candlelight); "Short quotes use one, long quotes the other".
**Built:** `quotes: motion` in a lesson's file (one line, so older videos get it by adding that line). 20 words or
fewer: Candlelight; longer: Missal page (my choice of which is which: few words can be big and glow; many words read
best as a page). `quote: { motion: page | candle | off }` chooses by hand. The quotation stays 1.9 s after its last
word, so a lesson gets about 1.4 s longer for each quotation.

![In the Marriage lesson: the scene before; the short quotation with its source; the long one as it is read, then with its source](quote-motion-lesson.jpg)

**His answers (Dec 22):** the sample is "Good as it is"; turn it on in the two finished lessons: "Yes, both". So
Confession and Marriage have the line, and their videos are made again (each about 8 s longer).
**The other four** stay in `tryout/quote-motion.js` (one `draw(c, t, Q, W, H)` a style);
`node tryout/quote-motion-page.cjs` makes the one-file page with the real voice.
**Done Dec 22:** the two new videos sent to him (Marriage 7:28, 85 MB; Confession 6:48, 50 MB; frames of every kind of quotation looked at, sound at -18 dB), and the two interactive pages updated. **Next:** the courses site (`docs/wip/courses-revamp.md`).

