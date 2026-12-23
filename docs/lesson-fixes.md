# Fixes he keeps making to 3D lessons

Shalone's notes from reviewing lessons, gathered so he never has to give one twice. **Go down this list before showing
him any lesson**, and add a line whenever he gives a new note. "(test)" means `npm test` or the collide check catches it.

## People
- Only his characters: search `docs/characters-and-props.md` and run `node tools/cast-check.mjs <course>/<lesson>`
  first. No generic stand-in when the real one exists (Augustine).
- Nobody stands or walks inside people or furniture (collide check). Figures are the same size.
- Use his walk and prayer poses.
- A priest at the altar: on a step so he is seen over it, in his arms-out prayer pose (`priest-mass-orans`, arms at the
  shoulders, one voxel under where `his_pray` puts them), a red missal open on the altar before him.
- The teacher (Dad or Mom) never looks down while teaching. Head turns stay subtle.
- A beard turns with the head and must not cut into the shirt.
- In church (Byzantine and Latin): neat rows, facing front, never looking up (test).
- Supper scenes: big families (2 adults, 3 to 6 kids, sometimes grandparents or a priest, monk or nun).

## Rooms and scenes
- Never a bare room: walls filled in layers, decorated like a Catholic home.
- A historic person gets a scene from his own time (Augustine's church about the year 400), not a modern room.
- About 3 cut-away scenes per lesson.
- No flicker: no two box faces in the same plane (check with moving-camera frames).
- Animals come from the games' models, animated. No rough new ones; new models are drawn big and shrunk.
- No camera shot shows past the room's open front (the dark empty area beside the chalkboard).
- Captions stay small (24px), so they don't cover the scene.
- The narrator's opening shot: head well framed, lectern not too tall.

## Words and voice
- Say "an Eastern Catholic catechism", not "a Byzantine catechism".
- He hears a new voice on real lesson lines before a whole lesson is voiced.
- Run the speech check on every new line; respell names the voice gets wrong ("Biz-en-teen", "murr").

## Quiz
- Every "Let's remember" question reads its answers aloud (`recap: { say: "<question> <answers>", q: "<question>" }`).
- True/false questions show the question on screen.
- Answers shuffle each play.

## Sound
- Music is part of the first draft, at 8%.

## On a phone (he reviews there)
- Look at phone-width shots (420 wide) of every quote card and quiz question: nothing cut off at the top, the source
  name inside its card, captions not over the cards.
- Show him one lesson at a time as a one-file page; nothing goes to Watch & Sing without his OK.

## Grown-up lessons (catholiccourses.org; the tall people, Caravaggio light)

- Found staging the first grown-up lesson (Confession, Dec 21; ours, from looking at every scene, not his notes yet):
  - A card never covers a face: frame for the card (`docs/3d-tricks.md`, "Faces clear of the cards"), at video size
    **and** at phone width. Stills narrower than 1280 draw the cards bigger than the video does: judge at 1280 and 420.
  - The priest in his confessional stands high enough that his stole shows over the half door (a head alone "peeks").
  - Film from the lit side. From behind the light a person is a black shape (the host in his pew).
  - Someone kneeling behind a pew or a half wall is hidden: stand him, or move the camera to the side.
  - In Caravaggio light a lamp at face height turns the face white: mark it `userData.fill` in the kit, or lower the key.
  - Nobody waits in the way of someone else's walk (the woman at the candles, clear of the way to the line).
- Found voicing it (Dec 21; ours):
  - A lone "..." in a spoken quotation is a pause: it is never sent to the voice (Qwen stopped on it; `voice.py`).
  - The speech check is `node scripts/three-speech-check.mjs <course>/<lesson>`. Whisper can skip a small word or
    spell it the American way: listen to that stretch again by itself before respelling anything.
  - A video frame keeps its 3D picture: the cards are drawn over it (`over: true`), never on a wiped canvas (the
    studio's "Make the video" made black frames with cards only; `npm test` checks both video makers now).
- Grown-up lessons (the tall people, Caravaggio light): `stage.smooth: true`, so no block is outlined ("the voxels are all shaded and look like individual voxels"). Turning in one frame is fine (Dec 21).
- Found staging the second grown-up lesson (Marriage, Dec 22; ours, from looking at every scene, not his notes yet):
  - One lamp: a face turned away from it is black with white eyes. Lamp near where they face; heads turn, bodies barely.
  - Long hair covers a white dress from behind: film a bride from the front or the side.
  - Cut between shots; a long `ease` across a room flies the camera through pews and people.
  - One shot for quotations with every head on the left half (a phone's card is the right half of the picture).
  - A wide painting needs its own `w` and `h` on the `painting` prop, or it is squeezed into the tall frame.
  - Props made for his kids' heads (the wedding crowns) need their height and size set for the tall people.
  - A true/false statement in white letters is lost over a bright room: in the missal look it is on a paper slip now.
- Found staging the third grown-up lesson (Baptism, Dec 23; ours, from looking at every scene, not his notes yet):
  - Every question gets its own shot (`ask`), checked at 1280 and on a phone: a true or false sits in the middle, so
    the faces go low in the two corners; a list of answers is at the left, so faces go low or right.
  - A voxel face shows from the front only: for a touch on the forehead turn her to the camera, the hand from the side.
  - A candle or a shell in a hand hides the face behind it: move the camera to the other side, or hold it lower and out.
  - The kids lessons' sets are made for his 8-high people: tell them the tall size (`pour:`, `baby:`, `candle:` in kit `sacraments`).
  - A held thing follows its holder into the next scene: `holds: { candle: none }` on the cue that leaves.
  - Nobody at the edge of a shot cut in half: in or out (the lens is about 60° wide).
- Caught while staging Confirmation (Dec 23, 2026; mine, before he saw it):
  - A kids-lesson prop beside tall people: look at its size first (the held baby was as big as the godmother's
    body: `baby: { size }`).
  - A camera that people walk toward: put it beside their way and cut before they reach it, or a head fills the picture.
  - An anointing must be seen to touch: the minister square to the person, his right hand on the camera's side
    (`anoint-child` for a baby in arms). A raised hand a head away reads as a wave.
  - A true-or-false covered every face on a phone: check each question shot in both sizes (docs/3d-tricks.md).
- His notes on the Baptism lesson (Dec 23, 2026):
  - "The baby animation switches sides as the mother walks": two of the four walk frames are mirror images, child and
    all. Someone carrying a child now changes only the legs (`tall-styles.js`). Look at a walk frame by frame whenever
    a person has something on one side only (the tux's pocket square was the same mistake).
  - "The woman walks thru the baptismal font instead of around": her mark was a hand's width from the font, and a
    walk may always go into the thing its mark stands in, so it went straight through; the pair was on `touch` (she
    bows over it), which also hid it from the clash check. A walk to a mark beside a thing gets its own way round:
    a mark to walk to first (`cw`), then a second walk cue. Look at every walk in stills, a few a second.
  - "Can we get more realistic water": `water: real` beside the room's `set:` (docs/3d-tricks.md). On in every grown-up
    lesson with a font or a pour.
  - "The man is still holding his hand out after passing over the candle": whoever hands a thing on goes back to
    `stand` on the same cue as the `holds:`.
- His notes on the Marriage lesson (Dec 22, 2026):
  - "The groom turns his face and his beard disconnects": the lesson named a hair color the model didn't have, so the
    engine didn't know the beard. A tall person's `look` now paints the model itself (skin, hair, eyes), so they always agree.
  - "He should be wearing a tux": `tall-groom` (dinner jacket, bow tie, white shirt). Dress people for the occasion.
  - "We need various skin tones of all nationalities and hair colors. They're all white people right now": every
    grown-up lesson's people get their own `look: { skin, hair }`. Check the cast list for a mix before showing him.
  - "I don't think we need any music for adult lessons. It's a bit distracting": no `music:` in a grown-up lesson
    (the kids' lessons keep theirs at 8%).
  - "The quiz graphic is longer than the video height": the "Let's remember" list now shrinks to fit any picture, and
    the finished list takes the whole width. Photograph a lesson's quiz at phone size too (`lesson-stills.cjs … phone`).
  - White or light grey hair on the priest reads as a hat from behind: a darker grey.
  - "The eastern priest should be wearing the ruthenian/byzantine style vestments. The western priest should be wearing
    vestments as well": `tall-priest-east` and `tall-priest-mass`. A priest at a liturgy is vested (cassock and stole is
    for confession), and gets a shot where his vestments show, lit, when the words are about him.
  - "When tux man is walking, his pocket square switches sides": two walk frames are mirror pictures of the other two;
    what is on one side only (a pocket square) is put back on its side. Look at all four walk frames of a new outfit.
  - "Staring at these 3d characters too long is boring… a full screen motion graphic for catechism quotes where each
    word is animating in nicely" (Dec 22): every grown-up lesson has `quotes: motion` (his pick: Candlelight for a
    short quotation, Missal page for a long one). Look at each quotation at its end: the words fit, the source shows.

## Added Dec 19 (Christmas Vigil review)
- Every 3D lesson has a `thumb:` block with `hero` figures (Theophany and the Christmas-birthday lesson had none).
  Kits that draw a picture (tetrapod, desk-calendar) do not show in a thumbnail: use figures and plain kits.
- Seated at the table: no praying figures (`grandfather-idle`, `grandmother-idle` reach into the table); use
  `old-man-idle` and `old-woman-idle`.
- A zoom in church is on something: the feast's icon (`icon` shot in the Byzantine church), not the air.
- Furniture legs stand on the floor, never in a wall (the chalkboard's back leg).
- At the supper table everyone really sits: a figure needs its `<body>-poses` sheet (no sheet = standing on the
  stool). End seats are 0.42 out so knees stay out of the table. Seated people get small head turns so they move.
- People of long ago wear the clothes of long ago: every woman a veil, the men robes and head cloths (his robed
  figures, recolored), in church and at home.
- Shadows are whole: light from nearly overhead with a set shadow camera, and walls take no shadows (no stripes).
- A model taller than 12 blocks (a bishop in his crown) is drawn at half size: give it `size:` and check it beside the
  people (Saint Basil: 1.4). Board sentences stay short enough to fit (about 50 letters).
- Homes of Bible times are small and rough: one room of field stones, a reed roof, an earth floor, mats, a clay oven.
  Nothing planed smooth or painted (the house at Nazareth).
- When the story has people asleep, everyone there sleeps (Mary and the Child too, not standing by). Joseph sleeps
  apart from Mary, on his own mat, as her guardian: never side by side.
- Byzantine confession is before the icon of Christ, on the right of the royal doors (never the left side).
- The risen Jesus wears all white (`jesus-risen-idle`). (Dec 20)
- Calvary shows Jesus and the two thieves on the crosses (`jesus-crucified`, `thief-crucified`, `thief-beard-crucified` at the `cross-…` marks). (Dec 20)
- Small props (food, fish, baskets, a boat) are designed big, with many small blocks, and shrunk down: use `LessonCore.fine.put` (places-bible.js), never a few plain boxes. (Dec 20)
- Someone at a desk sits on the stool with his hands forward (a `…-writing` figure). Table and desk legs are evenly spaced. (Dec 20)
- A lying figure is only his front: everything behind the chest is deleted so it lies flat; nothing is moved forward or added (`lying()`; his pick, Dec 20) Use a `lying()` figure (`joseph-asleep`, `old-man-lying`...) with no `lie: true`; `lie: true` on a standing figure squashes the back into the chest instead (his reminder, Dec 21). Check that the whole head rests on the bed or the deck.
- Every eye has the white shine and blinks (the engine does it): no eyebrows, no smiling-eye arch, no moving pupil (his picks, Dec 20).
- Kneeling with other arms (forward, up in front, raised, out): use a `<body>-kneel-<pose>` figure, never a standing prayer pose on the floor. A child's arms are a sleeve and a hand (Dec 20).
- The sign of the cross is a cue (`cross`, or `cross-east` in a Byzantine church), never a wave or a reach standing in for it (Dec 20).
- People on the ground sit (`sit` on a floor mark, `sit-long`, `sit-cross`); mix the three in a crowd so they are not all alike (Dec 20).
- Sorrow is shown with `eyes: sad` (and a bowed head or kneeling), never with hands to the face or a hug: those poses were dropped as too blocky (his notes, Dec 20). For a real hug (the lost son and his father), both stand close face to face in `hold-out`, heads turned a little to us so both faces show: marks `father-hug` and `son-hug` (his idea, Dec 22).
- Angels always look the same: a little see-through, softly glowing, a glowing halo, hands joined in prayer (`angel-halo-pray`). The engine does the look for any angel figure; never cast a plain angel or one in his default colors (his notes, Dec 20).
- A zoom needs a reason: change the shot only when something changes or needs to be looked at. Otherwise the camera stays (his note, Dec 20).
- A zoom on a window shows something out there (an angel on the `window-out` mark), never a plain window (Dec 20).
- "Mary said yes": her hands joined in the center, his own prayer hands (`mary-pray`); Gabriel beside her in the orans pose (`gabriel-orans`); a low shot so they show under her chin (Dec 20).
- Someone reaching or pointing faces what he points at: the child at the board stands turned to it (`board-side`) (Dec 20).
- A pose made as its own figure keeps both idle frames, so the person still bobs while holding it (Mary praying stood frozen; Dec 20).
- A head turn goes toward the person being listened to: check the side in a picture (`head: left` is the person's own left; Mary turned away from Gabriel; Dec 20).
- A held thing (staff, sword) is in the hand: use his one-hand hold arm (`hold_one()` / `angel_with()`), never standing beside a hand at the side (Dec 20).
- Arms in a prayer pose go up and down with the idle: a pose put on idle frames moves with each frame's height (`his_pray(..., bob=True)`) (Dec 20).
- Raphael with Tobias is disguised as a man for the trip (a plain traveler); the angel appears only when he says who he is (`hide` the man, `show` the angel on the same mark) (Dec 20).
- A mark stands clear of every step in the ground (a terrace edge clipped a man's legs): look at the feet in a picture (Dec 20).
- The computer voice trips on "St.": in a spoken quote leave the abbreviation out with "..." (Dec 20).
- A camera never sits between two people standing close (the manger shot cut through Mary's and Joseph's heads): use the shot from in front (Dec 20).
- A night scene keeps the sky open and the ground light enough to see faces; a tall mountain hides the stars (Dec 20).
- Two people who share a scene but not a moment (David and Isaiah) stand well apart, never on marks made for an embrace or anointing (Dec 20).
- Ground patches each get their own height (`0.004 + i * 0.002`); patches on shared heights flickered in the Abraham scene (Dec 21).
- A draft page carries the notes panel (`tools/lesson-notes-panel.html`, put before `</body>`; the artifact declares `db`): he types notes there and they are read from the `notes` collection; he does not use artifact comments (Dec 21).
- Questions are spaced evenly: one after every point, so no long stretch of video without one, most of all in long lessons (he called the Story of Salvation's pacing the best; old lessons stay as they are) (Dec 21).
- The class and the presenters are a mix: Black, Asian, Hispanic and white children and grown-ups, not all white (Dec 21).
- A person shorter than what they look at looks up at it: the kid at the board gets `head: up` (Dec 21).
- The risen Jesus gives off light: `glow` with `glowAmount: 0.12` so his face stays clear (Dec 21).
- A king is shown in a throne room (`throne-hall`), not in a field (Dec 21).
- Outdoor desert scenes get a little wind and dust (the `wilderness` set has it) (Dec 21).
- The "Let's remember" list must fit a phone with five questions (the player now widens the card and shrinks the words) (Dec 21).
- People of Israel vary: skin from olive to peach, hair brown and black; never one family all the same color. Hair is never the eye color (that removes the eye shine) (Dec 21).
- A mountain is far wider than the people near it and stands well back; show a person at its foot to check the size. His pick is the one rough peak (`wilderness`, the default); flat step pyramids are dropped (Dec 21).
- A wheel or round stone that rolls spins about its own axle (`rotation.y` on a cylinder laid on its side); `rotation.z` tipped the tomb stone into the rock (Dec 21).
- Eyelids take shadows like the rest of the face (`receiveShadow` on the lid) (Dec 21).
- The risen Jesus stands with his arms straight out (`jesus-risen-orans`) (Dec 21). Jesus after Easter or coming again (Advent's second coming) is always this one, giving light (`glow: "#fff2c0", glowAmount: 0.12`), never the everyday `jesus-idle` (his note on What Is Advent?, Dec 21).
- A thing someone holds goes up and down with the idle and sits outside the hand, never across the face; check from the camera the scene uses (King David's staff) (Dec 21).
- Mountains are reused in other colors with the `rock` option: snow, green, blue, gray (Dec 21).
- A held thing keeps its length on every idle frame: move the whole thing with the hand, never clamp one end to the ground (David's staff stretched) (Dec 21).
- **Fidgets stay small (Dec 21, 2026):** glances only sparingly, "to not distract"; breathing, leaning and hair at the lowest strength (0.4). No hand on hip, no hands together in front, no random pose changes: a standing pose is set by a cue.
- **Standing poses, mixed (his wish, Dec 21, 2026):** in new videos, give people who are just standing a pose cue when it fits (`pockets`, `hands-back`, `arms-crossed`, `think`), picked differently for each: "I don't want every idling background character doing exactly the same thing." Not everyone, not all the same one, never the speaker's hands mid-gesture; plain standing stays in the mix. Pockets: trousers only.
- The baby Jesus coos; we do not say he cried (Dec 21).
- Jesus blessing someone uses `jesus-bless`; Jesus teaching a crowd uses `jesus-teach` (one-arm poses: `arms()` in `tools/char-variation.py`) (Dec 21).
- The manna boy (`manna-boy-idle`) holds manna that does not move with him: for a plain biblical boy use `samuel-idle` (Dec 21).
- The "Let's remember" card is never widened (it covered the question and answers); on a small screen only the words and gaps shrink (Dec 21).
- Quiz answers: the right answer's place changes from question to question (first, second, third), in the words and on the buttons; never always first.
- A set mark on raised ground takes the real top of the ground under it; rocks too (Jesus and a rock floated on the Galilee hillside).
- A held thing is made for each idle frame from that frame's hands; hair that sinks over a hand is tucked.
- Made standing poses (pockets, hands-back, arms-crossed, think) bob with everyone else, children and bearded men too (Dec 21). Not on the manna figures: the jar and basket are in the way.
- A raised hand goes beside the head, never in front of the cheek: same color, so it looks like part of the face.
- Saint Nicholas: the shoes belong in his lesson. Children leave their shoes out on the eve of December 6 and find treats (prop `nicholas-shoes`, camera `window-floor`) (his note, Dec 21). For a feast, check the family customs kids know, not only the story.
- A hand or held thing that jumps when the head turns: compare both idle frames with the head turned left and right; the arm must be the same voxels in the sleeve color on both (Jesus blessing) (Dec 21).
- The teacher does not just stand there: while he talks he shifts pose on the phrase it belongs to (think at a question, point at the quote, pockets or hands-back between), every few seconds at most, not the same in each section. The class children get different poses at different moments, and recap questions have cues too (`recap: { cues: [...] }`) (his note, Dec 21).
- After the board question the child walks back to her place (`kid: { walk: kid }`), so she does not hide the teacher in the recap and goodbye (Dec 21).
- The Qwen voice sometimes stops before a sentence's last word is finished ("He prayed to his Fath-"). New lines are checked and retaken by themselves; run `python3 three/clip_check.py <lesson folder>` on lessons made before Dec 21. Louder than -15 dB at the stop is most suspect. Speech recognition does not catch it. It also catches a last syllable that is only a crumb ("birthd-", his note, Dec 21), and new takes must fade out, not stop dead. When none of ten takes does, the gentlest is kept and its last moment faded.
- Dates are said as dates: "December twenty-fifth", not "twenty-five" (his note, Dec 21). `three/voice.py` does it for "Month N" in the Qwen voice; the words on screen stay "December 25".
- Shadows are soft in every lesson: the engine sets it (`softShadows`, `softLight` in core.js). A kit only says `castShadow = true` and the shadow camera's size; its own mapSize, bias and radius are ignored. One shadow-casting light per set (his note, Dec 21).
- A halo is light, never a solid block: see-through, brightest by the head, with a glow around it, and no block walls inside (his notes, Dec 21). Lessons and thumbnails both draw it with `haloLight` in core.js, for any figure with his gold halo; check the thumbnail too. Anything else see-through made of blocks uses `skinOf` (outside faces only) and a depth pass.
- Hair moves as one piece: it bends, and never comes apart into blocks, also at the neck when the head turns (his note, Dec 21).
- Pose cues are a must, above all with a large crowd: check every scene for people all standing (or sitting) the same way (his reminder, Dec 21). In a storm or another fright use `eyes: sad`, not a relaxed pose.
- Every pose bobs, also sitting, kneeling, blessing, a child's and a big-bearded man's: the engine makes the second frame itself (`bobOf` in core.js). It needs the eyes, so hair is never the eye color (Dec 21).
- Jesus never cries, not on the cross either; everyone else there may (`eyes: sad`). Mary and John at the cross have their hands in prayer: `pray` with `poses: { kneel: mary-pray }` for her, `pray-standing` for a man without a beard (his notes, Dec 21).
- When the words say someone takes or gives a thing, show it in his hands: `hold-out` with `holds: { bread: jesus }` (his note on "He took bread", Dec 21).
- A figure whose idle only moves a flame or a page (`server-candle-idle`) gets `bob: true` on its cast entry (Dec 21).
- `sit`, `sit-long` and `sit-cross` need a `<body>-poses` sheet: his robed figures (`joseph-idle`, the fishermen) have none and stay standing, so use them behind a table and `man-idle` / `man-beard-idle` where the legs show (the Last Supper, Dec 21).
- A head cloth with a cord (shepherd) is one piece: it turns and bobs with his head and never swings by itself (Dec 21).
- Sheep are his sheep from the Diorama and Monastery Porter (`LessonCore.animal(THREE, "sheep-a" | "sheep-b")`, kit `sheep-flock`), and they walk; the old blocky `flock` is out (Dec 21).
- A lake is one smooth surface with waves, ripples and foam, never loose blocks; its far shore is green hills with trees and houses, never a row of gray boxes (`lake`, `farShore` in kits/life-of-jesus.js) (Dec 21).
- The computer voice sometimes stops inside a sentence's last word ("told"): qwen_say.py now tries again; listen to sentence ends (Dec 21).
- An old man's white or gray beard turns and bobs with his face, also when it isn't his hair color (Peter's stayed on his shirt): the engine finds it (`oldBeard` in core.js) (Dec 21).
- A thing for the hand is measured voxel by voxel (`heldThing` in kits/risen.js): `Box3.setFromObject` sees only one voxel of an instanced model, so the fish sat beside its dish (Dec 21).
- An empty tomb is a room you can see into, with the folded cloths on the bench, not a white panel in the doorway (`easter-garden`) (Dec 21).
- Lit windows at night: `lit: true, warm: true` on a house or church; without `warm` they burn out to white beside candles (Dec 21).
- Nothing goes through anything: run `node tools/lesson-clip-check.cjs <lesson id>` (a Studio open) before showing him a draft. It looks voxel by voxel at every cue for a staff, candle or other held thing in a face or body, and for arms and feet in a tomb, table or flower (his notes on the Resurrection, Dec 21).
- A staff, reed or harp stands one voxel of AIR away from the head, the hand reaching out to it (`staff_for(…, clear=1)`): right beside the head it cuts into the face as soon as the head turns (Dec 21).
- A thing held beside a face gets a `grip` [out, up, forward] and a thing passed along gets an `arc` [up, forward] (kits/risen.js), so a turning head or an arm doesn't meet it (Dec 21).
- Someone in an open tomb stands on a floor high enough that their arms reach over its edge (Dec 21).
- Every candle glows: a soft light round the flame (`candleGlow` in kits/risen.js), also on a candle that is part of a figure (Dec 21).
- Respell Pascha as `Paska` for the computer voice: "Pah-skuh" comes out as "Pasku" (Dec 21).
- Every What We Believe thumbnail has the same sky, `bg: ["#1b3a80", "#3f7fcb", "#ffe2a0"]` (blue to gold), so the course looks like one set, and none of them says "What We Believe": the small `lead` line is only for part of the title ("Why Did God" / "Become Man?") or left out (his choice, Dec 21).
- A lesson is 5 minutes or less by the player's clock, review questions and all; aim for about 4:30. Lessons 3 to 8 of What We Believe had crept to 5 and 6 1/2 minutes: four points, short explanations, five review questions at most (Dec 21).
- A turned beard let the shirt show through its far corner: the head comes forward just enough (`beardRoom` in core.js) (Dec 21).
- Bearded men can stand with hands joined too (`pray-standing`). When something holy happens, everyone watching prays; in heaven everyone has a halo (`halo: add` when his file has none) and hands joined (Dec 21).
- An angel's or person's hair is never exactly the eye color: the eye sparkles go missing (Dec 21).
- Seated people sunk behind cushions read as "inside the floor": let them stand unless the scene is the meal itself (Dec 21).
- To shorten a finished lesson: drop one repeated question (its review goes too, about 20 seconds), then trim lines; keep every scene, move its cues to words that stay, and make "N quick questions" match the count (Dec 21).
- Everyone who walks has walking frames: check that `<figure>-walk.vox` exists (a priest slid along like a statue), and make one from his figure when it doesn't (`zechariah-walk`) (his note, Dec 22).
- Someone hurt looks hurt: `eyes: sad` works on a lying figure too (a tear runs down), and `paint: [[x, y, z, "#color"], …]` on a cast entry colors a few voxels dark red. Never right beside an eye: it reads as a red eye (his notes, Dec 22).
- A hand is always joined to a sleeve, on both frames of a pose: look at a pose from the front and the side, with long hair too (the girl pointing at the board, the monk thinking) (his notes, Dec 22).
- Food is the Convent Kitchen's: `food: kitchen` on a `family` stage sets the table with his dishes, plates and cups, and `camera: feast` looks down over them (his note, Dec 22).
- Gardens and buildings have small detail: cut stone, roof tiles, real flower beds, his library's pieces (`cloister` in kits/how-we-live.js; `SET_MODELS` in scripts/three.mjs hands library models to a set). `fineLayer` draws only outside faces, so small voxels stay light on a phone (his note, Dec 22).
- A word can fade to a mumble at the end and still pass the clip check ("each other"): the same words always give the same take, so change the words (Dec 22).
- An animal people ride is big enough for a grown-up to sit on: stand it next to an adult and seat one on it before showing him (`riding-donkey`) (his note, Dec 22).
- Every building is as detailed as his monastery garden, also one seen for a few seconds: bricks or cut stone, glass one block back with a room behind it, doors as wide as a big head (double doors: two heads) with the knob one block out (`schoolyard`, `temple-court` in kits/how-we-live.js) (his notes, Dec 22).
- Flicker is two colors in one plane: run `node tools/lesson-flicker-check.cjs <lesson id>` (a Studio open) before showing him a draft. It was ivy level with a column's foot (his note, Dec 22).
- Never wave off a flicker report because the set is an old, approved one. Eden's river lay level with a grass patch, and he saw it as flickering shadows (his note, Dec 23). Water needs a height above every ground patch.
- Say who acts: Jesus forgives our sins through his priests (not "priests forgive sins in his name"), and Jesus changed the water into wine (not "the water became wine") (his notes, Dec 23).
- Two people at the sides of someone seated stand level with or in front of them, so big hair doesn't hide a face (his note, Dec 23).
- Grass and stones never stick up where people stand (Dec 22).
- Dinner scenes: `food: kitchen` picks a colorful meal by chance, the same one each time for a lesson (`pickSupper` in hub/public/js/dinner-voxels.js); `food: <word>` picks another, `food: [slug, …]` names the dishes. New dishes go in that file, not in the kitchen game (his note, Dec 22).
- Things held in front (keys, a lantern) must stay clear of the ground through the whole bob and hand-over, not just in one picture: measure the lowest point across the scene (Dec 22).
- A saint's halo has to be SEEN, not only be there: `halo: add` missed Mary (her veil's gold trim counted as a halo; fixed in three.mjs), a pale wall hid it, and someone turned far to the side hides it behind their own head. In heaven: a blue or dark thing behind, face within about 0.3 of the camera, nobody glowing right behind (Dec 22).
- Good Friday (Dec 22): the two side crosses stood on air. Everything stands on something: look under every cross, post and foot from each camera (`SETS.calvary`'s top is now as wide as the crosses).
- Heaven (Dec 22): don't say heaven is "forever". What Jesus promises is the resurrection: then a new heaven and a new earth, together, and we live with God there forever, body and soul (CCC 1042-1044).
- He loves the painted Theotokos icon and statue of Mary. The Latin church has the painted Mary and Sacred Heart statues in niches at the back (`PROPS["mary-statue"]`, `PROPS["jesus-statue"]`).
- New places are detailed and beautiful, every one: see `making-a-lesson.md`.
- Anything bigger than a loaf is carried with his own drawn hold poses, not `hold-out` (the truck and the soup went through the body): `hold-close` for a bowl resting on both hands, `hold-wide` for a big thing between the hands (a toy truck), `hold-one` for a staff or candle. No bowed head while holding. The thing lies in front of the person before they pick it up, or is already in their hands when the scene opens (his notes, Dec 22).
- At Mass, the chalice and the paten with the host are on the altar in front of the priest: `gifts: true` on `latin-church`, `mass-today` or `one-faith-latin` (they leave the side table), shot `gifts` for a close look (his note, Dec 22).
- Voice endings: words like "another" and "together" that go silent in 40 ms sound cut off. `three/clip_check.py` now measures the fade; under 60 ms gets another take (his notes, Dec 22).
- A thing that spins or rolls turns with how far it has moved, never with the lesson's clock times a fade: that unwinds minutes of turning in half a second (the ball, his note, Dec 22). Set a scene's things at rest one section before it opens.
- Someone walking on a hill goes up and down with it: a set with raised ground gives `ground: (x, z) => height`, or his legs sink in (the lost son, Dec 22).
- An animal in a room is never still: a cat lies down, swishes its tail, looks about and stretches (`restingCat` in kits/doing-good.js) (Dec 22).
- A thing the teacher talks about stands in front of him, clear of the captions, and low enough that his face shows even when it grows (the sunflower: `short: true`) (Dec 22).
- How We Celebrate is always taught by Mom, one and the same Mom (voice `qwen:presenter-woman`; copy her cast line from any lesson of the series). One host per series; the old "vary man and woman teachers" is gone (his pick, Dec 22).
- **Everyone's eyes shine and blink** (his notes, Dec 22): hair must never be the same color as the eyes (`#2a1a10` hair turns the shine off; use `#33200f`). A mother with a baby in her arms has two faces; both get the shine (`eyeParts` in core.js). Check the whole cast of every lesson, not only the ones in his note.
- **Someone lying on the ground**: long back hair must not hold the body up. Set the mark lower so the back rests on the blanket.
- **People who leave walk all the way out of the picture**: put the mark well past its edge, and give them time to get there.
- **No sheer drop at the edge of a place**: look at each set from every camera, also from the side. Ground, hills and sky go all the way round.
- **Sheep are `flock` or `sheep-flock`** (the walking ones), clear of trees and people. A set lists its trees in `solids`.
- **One thumbnail background for each series** (his rule, Dec 22; a test checks it): What We Believe blue, How We Live green, How We Pray purple, How We Celebrate red to gold `["#6b1420", "#b8323a", "#ffe2a0"]`. People in thumbnails have eye shine too (`eyeShines` in core.js).
- **People sit on top of a cushion**, never sunk into it or the floor: use `eucharist-supper` (sacraments.js), not `last-supper` as it is (Dec 22).
- **Baptism, how it is said**: the water flows over the skin three times, once for each Person of the Trinity, by immersion or by pouring. Pouring is common in the West and immersion in the East; never "often" (Dec 22).
- **The cup at the Last Supper, how it is said**: Jesus gave them the wine and said, this is my blood; not "he gave them his blood" (Dec 22).
- **A zoom on the tetrapod shows a real icon**: mount the `tetrapod` prop with an `image:` and use the `icon-close` shot.
- An arm never grows or shrinks to reach what it holds: his arm keeps its sleeve and one hand voxel, and the thing comes to the hand (King David's harp, his note, Dec 22).
- A lying figure's face lies too: the top of the head at the pillow, the chin toward the body (the swaddled baby, Dec 22).
- A drawn hand has a short thumb. To join three fingers, the first two curl down to it; the thumb never stretches up (Dec 22).
- Small painted faces (icons): the eyes sit close together, one eye's width apart (`theotokos-icon`, Dec 22).
- The dishes of `food: kitchen` fit the table they are on (`short` in `kitchenSupper`). Look at every edge of a table: nothing hangs in the air (Dec 22).
- Nobody stands half on a raised path or step: their feet sink in. All on it or all off it (`cross-green`, Dec 22).
- Leave room for hair, not only for the body: long hair reaches 0.6 to each side of a grown-up's mark (the holy water fonts, Dec 22).
- Never hide or show someone while the camera is easing: they vanish in plain sight. Leave them there, or cut (`ease: 0.01`) on the same cue (the father in green, The Our Father, Dec 22).
- The underside of a door beam flickers too when it is level with the wall's edge. `node tools/lesson-flicker-look.cjs <out folder> <lesson id>` finds the flicker a child would see, crooked pieces included; run it with `lesson-flicker-check.cjs` (Mary's house, Dec 22).
- Everybody in a lesson needs a name of their own, across all its scenes: two scenes that both had `m1` to `m8` stood eight people on one spot. (Dec 23, 2026)
- Never put code after a `//` comment on the same line: a `scene.add(m)` behind one left the roofs of `mercy-street` without their snow. Look at a picture after every kit edit. (Dec 23, 2026)
- A priest at home wears his cassock, never his vestments: `east-priest-cassock-idle`, `priest-cassock-idle`. (Dec 23, 2026)
- Fewer cuts: stay in one place about 5 seconds or more, and keep a quote in the scene it is about, without hopping home and back. (Dec 23, 2026)
- At the Great Entrance the Byzantine priest carries the chalice and the diskos (the Eastern paten), each under its veil (`veiled-chalice`, `veiled-diskos`); the spoon is seen only at Holy Communion. (Dec 23, 2026)
- Nobody makes the sign of the cross with the head bowed: a beard comes down over the hand. Head `ahead` for the cross, then bow. The clip check had reported it ("raised hand in his head"); one voxel counts. (Dec 23, 2026)
- Every Byzantine church has the icon screen painted in full (`icon-screen.js`, loaded by itself with `east` and `mary`): he liked it and wanted it in all the old videos too. (Dec 23, 2026)
- The window frame in Saint Nicholas' story shimmered: wood and wall shared faces inside the hole. Trim round an opening stands a few mm proud of the wall (`myra-house`). (Dec 23, 2026)
- **No cuts inside a scene.** One place is one shot: let the camera ease slowly (`ease: 5`) and frame it so nobody has to be hidden. A cut in the same place is only for a jump in time. Give each place about 5 seconds or more, and stay there through the quote instead of hopping home and back (his notes, The Jesus Prayer, Dec 23).
- Jesus walks with steps: `jesus-walk` (and `old-woman-walk`). `lesson-clip-check` now also finds people standing in rocks, hedges and mangers (the shepherds at Bethlehem, The Rosary, Dec 23).
- The walls and the little table of a Byzantine church have painted icons too (saints and feasts, `icon-screen.js`). A real picture of an icon (`tetrapod` with an `image:`) always stays. The table's icon fits the scene; `feast: icon-…` on the place chooses another. (Dec 23, 2026)
- The lintel of the Jerusalem gate flickered (Saint Stephen): its underside was level with the stones above it. After any change to a shared place, run `lesson-flicker-look.cjs` on the lessons that use it. (Dec 23, 2026)
- Say "the Virgin Mary", never only "Mary", in lines, answers and cards. An exact Bible quote stays as it is; Mary Magdalene and Martha's sister Mary get their full names, so nobody mixes them up (his note, Dec 22).
- `last-supper` sinks everyone 15 cm, and whoever has no `pose: sit` stands in the floor: use `john-supper` (kits/saints.js) with `pose: sit` for all thirteen (his note, Dec 22).
- John the Baptist's eyes had no shine: his hair and eyes were the very same color, so the eyes weren't found. `scripts/three.mjs` now sets the eyes one step apart by itself (Saint Andrew, his note, Dec 23).
- Nobody slides: a person with no walk model of his own takes real steps, made from his standing frames (`strideOf` in core.js); carrying something in `hold-out`, his arms stay out (Jesus by the Jordan, his note, Dec 23).
- Whoever talks has a small speech bubble over his head while his words are spoken, since nobody has a mouth: it comes by itself from a section's `voices:` (his note, Dec 23, for every saints video).
- A desert background is a real range of mountains with ridges, bands and bushes, never one flat row of hills (`desertRange` in kits/saints.js; his note, Dec 23).
- What the story says is handed over is seen going from hand to hand: `holds: { gold: king }`, then `thomas-i`, then `poor-b` (his note, Dec 23).
- A building stands on level ground that reaches past it on every side, never over the edge of a hill, and the hillside has grass in shades, flowers, rocks, bushes and a path (`shoreGround` in kits/saints.js, for the lake, Patras and India; his note, Dec 23).
- People never just vanish or pop in: `hide` shrinks them away and `show` grows them in, by themselves (`core.js`). At once only at a cut, or when one cue hides one body and shows another (Saint Andrew, his note, Dec 23, 2026).
- Someone from heaven or long ago comes in light: `light: tabor.come` with `show:` (Moses and Elijah, Saint James, Dec 23).
- A high mountain looks high: rock that drops away on every side, clouds below their feet, fields and a lake far down (`tabor`; Dec 23).
- Nobody stands in a mound: Jesus' raised rock is narrower than the room between him and the next person (`tabor`, Dec 23).
- Ground goes on behind and between houses, up to the hills. Sky under a house makes it float (`jerusalem-square`, Dec 23).
- A path is level with the grass, its stones in the same layer of blocks, so nobody's feet sink in (`santiago`, Dec 23).
- A saint from the saint pictures may hold his sign (Martha's plate). In a story, leave it off where it makes no sense: `recolor: { "#d8dce2": none }` (Dec 23).
- Say it the plain way: "for many days", not "for days and days" (Dec 23).
- Listen for a stray hiss between words ("that ... Jesus' tomb"): the voice stumbles on Jesus' before a t. Say "the tomb of Jesus" (Saint John, Dec 23).
