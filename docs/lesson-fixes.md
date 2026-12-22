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
- A lying figure is only his front: everything behind the chest is deleted so it lies flat; nothing is moved forward or added (`lying()`; his pick, Dec 20).
- Every eye has the white shine and blinks (the engine does it): no eyebrows, no smiling-eye arch, no moving pupil (his picks, Dec 20).
- Kneeling with other arms (forward, up in front, raised, out): use a `<body>-kneel-<pose>` figure, never a standing prayer pose on the floor. A child's arms are a sleeve and a hand (Dec 20).
- The sign of the cross is a cue (`cross`, or `cross-east` in a Byzantine church), never a wave or a reach standing in for it (Dec 20).
- People on the ground sit (`sit` on a floor mark, `sit-long`, `sit-cross`); mix the three in a crowd so they are not all alike (Dec 20).
- Sorrow is shown with `eyes: sad` (and a bowed head or kneeling), never with hands to the face or a hug: those poses were dropped as too blocky (his notes, Dec 20).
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
