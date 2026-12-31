# Angelio roadmap

Free learning games for kids at **angelio.org**, made by a Catholic family. Free with the device's
voice; donations welcome; a paid Pro voice (natural Cloudflare voice) with an access token later.

## Live

| App | Path | Grades | Repo |
|---|---|---|---|
| PreK Math | /snap/ | PreK | shalone86/snap-split |
| Regroup! | /regroup/ | 1–5 | shalone86/regroup |
| Doubles | /doubles/ | 1–5 | not on GitHub yet |
| Grammar! | /grammar/ | 1–5 | not on GitHub yet |
| Letter Lane | /letters/ | PreK–K | shalone86/letterlane |
| Read Aloud | /read/ | 1–5 | shalone86/readaloud |
| Articulate | /articulate/ (and articulate.shalonely.com, kept on purpose: a friend uses it) | All ages | shalone86/articulation |

## Read Together (Dec 3, 2026, live)
A parents-section page (`/read-together/`, not a game): a parent sits with a child who can read; 9 levels (K to 5th), ~20 readings each (sentences, paragraphs, little stories). Levels 8 and 9 (4th and 5th grade, Dec 6) add longer stories with word parts and roots, each ending with two questions to talk over together (Studio: "Talk it over"). Tap a stuck word: chunks; tap again: each sound, then the word. Tapped words come back until read cleanly 3 times. No stickers, scores or timer. Studio: Read Together (`content/reading/fluency.json`). **Later, maybe:** a words-per-minute timer for the parent; a Studio picker for the readings by word.

## Direction Update: Consolidating Pico Parish into Angelio (Nov 2026)

* **Sunsetting Standalone Pico Parish:** Pausing standalone PICO-8 pixel-art games, comics, and merch for Pico Parish to prevent double duty across separate art pipelines and focus on finishing Angelio for immediate family use.
* **Unified 3D Voxel Pipeline:** Standardizing kids' content on Angelio's 3D voxel style (MagicaVoxel / Blender / Three.js), which bridges web games, videos, and future picture books or physical merch without rebuilding assets.
* **San Pico Integration:**
    * **Game Hub Concept:** Evolve the Angelio games page into a lightweight San Pico parish town map where tapping buildings launches specific activities (schoolhouse for math/grammar, church for saints/catechism, library for reading).
    * **Saint of the Day Shorts:** Produce 1-minute Three.js voxel videos hosted by a parish character (e.g., Father Felix or Sister Sophia) using reusable town/chapel sets and personal voiceovers.
* **Video Format Split:**
    * **Lessons & Catechism Songs:** Full-screen personal intro/outro + selective picture-in-picture camera bubble during key teaching moments, dropping out during dense voxel action.
    * **Saint of the Day Videos:** Character-hosted (no on-camera setup required) for fast, sustainable production.
* **Back-Burner / Future:** Physical books, card games, and character plushies remain parked until the digital catalog and Angelio core suite are complete.

## Next up (Nov 30, 2026, after he tests today's work)

- **Fill every app up to 5th grade** where it stops short. Grammar!, Spelling and Writing reached 5th grade on Dec 6, 2026, then Doubles, and Read Aloud (draft PR, live once merged: syllable types, ph/gh, prefixes, Greek and Latin roots, word cousins). One app at a time, with "Meet …" intros where a new idea starts.
- ~~**Blind-spot batch 2**~~: redone Dec 20, 2026 (the old list was never written down): 40 found, 34 fixed, list in `docs/wip/learning-gaps/blind-spots.md`. Letter Lane's sentences: six "Meet …" heart-word lessons (is, I, see, on, has, to, have, fast, my, quack, for, ate, two) so every Kindergarten sentence is readable when met; Blend It! and Build It! now come before the short vowels. Also Dec 20: PreK Math "To 20" (count to 20, teen numbers, make 10, bridge to 20), Doubles ×0, 1, 3, 6, 7, 8, 9, 11, 12 strategy levels. What's still missing per app: `docs/wip/learning-gaps/README.md`.

## Characters and catechism lessons (Dec 15, 2026)

- **Character variations** (live): his characters, varied by his rules (`docs/character-rules.md`, `tools/char-variation.py`):
  nuns, monks, clergy, hats, Nativity and Advent people. On the Drawings page; uploaded to the Jesse Tree, Diorama,
  Monastery Porter and Watch & Sing slots. Next: the characters `workshop/plan/videos.yml` lists, and his
  `<body>-poses.vox` animations, copied onto every variation.
- **Catechism lessons, all of them, now** (his goal): every lesson a 3D click-along with the computer voice, no intro or
  outro for now, a fresh set (not the old prayer-corner house; keep the chalkboard). He approves each lesson, and each
  Jesse Tree scene (angelio.org/studio/jesse.html).
- **Later idea:** a Christmas-to-Epiphany (12 Days of Christmas) daily thing kids check each day, like the Jesse Tree.

## Family voices (Nov 21, 2026)

Family and friends record the lines every game says most (the 48 shared ones first; more per game if they like), and
kids pick whose voice reads to them: "Who reads to you?" on angelio.org and in every game's grown-ups page (the pick is
shared by every game). The owner adds a person at angelio.org/admin/voices.html and sends them their own recording link
(angelio.org/voice/?t=…, no key); a family-only voice (a child's) plays only on devices with a family code. A line that
person didn't record is read by Mom, then Dad, then the robot. Each person's recordings download as a .zip for the family.
Code: hub `worker/voices.js`, `public/voice/`, `public/admin/voices.html`; the games' `kit/tts.js` (chosenVoice).
Ideas for later: lines for each game (Read Aloud's stories stay robot), a photo instead of an emoji.

## Backburner (remind the owner after each new thing we finish)

**Paid speech checks.** Reading aloud stays free (device voice). "Say it out loud" checking costs
real money (Whisper on Workers AI), so it needs a family code.

Nov 18, 2026, a different road to consider first: **speech checks on the device**. Whisper's small models run inside
the browser (WebGPU) on recent phones, tablets and computers: free, private (the voice never leaves the device), and
nothing to pay or keep running, which fits "Angelio is meant to be finished". The model files (about 40–150 MB, pinned)
would be hosted on angelio.org and downloaded once. Plan: try it in Articulate and Read Aloud; keep the Cloudflare check
(free 20 a day) for devices that can't; payments (Gumroad license keys, no webhooks) only if still wanted after that.

Nov 21, 2026, first on-device test (his Mom and Dad recordings from the sounds page, run through the same Whisper
models a browser downloads, transformers.js, quantized): **whisper-base.en** (75 MB, downloaded once) heard 25 of 27
whole words and wrongly accepted none of 702 wrong-word pairs; about 0.6 s a word on a plain computer processor.
whisper-tiny.en (40 MB) was close behind (24/27, faster). Words built from Dad's separate syllables ("can"+"dul") were
heard 17 of 25 times. Single letter sounds ("tuh", "shh") don't work: Whisper turns them into words or nothing, so
letter-sound checks stay out. The checker compares how words sound (numbers as words, spellings simplified; short
words keep their vowels, so "bit" is never accepted for "bot"). The test page for real phones and the kids' own voices
is **angelio.org/speech/** ("Say the Word": pick a model, who's talking, words; Copy the results and send them to
Claude). The engine and the models are on angelio.org (R2 `models/`, served by the hub at /models/), nothing from
outside sites; the checker is `hub/public/js/sounds-like.js`. Then Articulate and Read Aloud.

Phase 1 (done, free codes, no payments):
- Codes live in the shared KV store `angelio-codes` (binding `CODES`); logic in `worker/codes.js`
  (same file in app-template and every app). The owner makes codes at angelio.org/admin/
  (needs the `ADMIN_KEY` secret on the angelio Worker).
- Parents enter a code once on the hub (localStorage `angelio:code`); every app on angelio.org sends
  it as header `x-angelio-code`. Articulate's Settings has its own box for articulate.shalonely.com.
- With var `REQUIRE_CODE = "true"`, an app's Worker allows `FREE_PER_DAY` (20) free checks a day per
  network, then needs a code with checks left this month. `SPEECH_DAILY_CAP` (500) and
  `TTS_DAILY_CAP` (3000, live in every game now) are site-wide safety caps per day.
- Articulate: **on since Nov 13, 2026** (`REQUIRE_CODE` in articulation's wrangler.jsonc vars; set it
  to "false" and deploy to open speech checks again).

Phase 2 (when sharing publicly): payments (Stripe or Lemon Squeezy) that create a code automatically
and email it, plus terms and a refund policy.

## The finish line (decided Nov 18, 2026): Angelio is meant to be finished

Goal: a complete package. "If I'm gone, here's Angelio: it's done, go enjoy it." Not a feed that needs feeding.
Every app has a last level; when it's done it's frozen (bug fixes only), and new ideas go to "Maybe someday".

**Done checklist (per app; then mark it "1.0, finished"):**
1. A one-line finish line: "Done means a child can ___, across these grades", and the last level exists.
2. Every level's questions checked by tests.
3. Played start to finish by a real child on a phone, an iPad and a computer; bugs fixed.
4. Every fixed line recorded by Mom or Dad (Lines in angelio.org/admin/sounds) or, later, baked into audio files.
5. Works offline after the first visit.
6. Its content in the Studio's master copy, backed up to GitHub.
7. No dated words (years, prices, current events, "new!", popular characters).
8. The grown-ups page says what it covers and for which ages.
9. Marked "1.0, finished" here.

**The finish lines** (drafted Dec 26, 2026, for him to correct). "Done means a child can…"

| App | For | Done means a child can… |
|---|---|---|
| PreK Math | PreK–K | count, add and take away to 20, and sort, match shapes, compare and finish patterns |
| Regroup! | 1–5 | add and take away any numbers with trading, up to 6 digits, decimals and money, and say why the little 1 moves |
| Doubles | 1–5 | multiply and divide, from doubles and the times tables to 2-digit numbers and decimals |
| Fraction Feast | 1–5 | name, compare, add, take away, multiply and divide fractions, and match them to decimals and percents |
| Measure, Time & Money | K–5 | measure, tell time, count money, change units, and read a graph |
| Maps & Grids | K–5 | find their way on a map and a grid, name shapes and angles, and find volume |
| Letter Lane | PreK–K | say every letter's sound, blend and build short words, and read a little sentence |
| Read Aloud | 1–5 | sound out a long new word by its parts, and read a story and say what it means |
| Spelling | 1–5 | spell a new word from its pattern, its ending or its root |
| Grammar! | 1–5 | write a correct sentence, name every part of speech in it, and find and fix mistakes |
| Writing Skills | 1–5 | go from one whole sentence to a planned essay, and edit it |
| Articulate | All ages | hear, say and check every English sound |
| Watch & Sing | All ages | tell what we believe, how we celebrate, live and pray, and the Church's story from Pentecost to today |
| Candle Rack | All ages | get a church ready for Mass and the Divine Liturgy, and keep its lights burning |
| Mass Usher | All ages | count seats, plan ahead and keep every family together |
| Monastery Porter | All ages | listen, follow a rule, and welcome or send away kindly |
| Saints Match | All ages | know 36 saints of East and West by their signs |
| Garden Givers | All ages | guard a garden and fill orders for people who need food |
| Procession! | All ages | look ahead and clear the way to church in time |
| Bell Tower | All ages | ring a real hymn from the notes on a staff |
| Convent Kitchen | All ages | follow a recipe in order, and tell a saint's story that goes with it |

**What Angelio will be when it's done:**
- Math (6 tiles total): PreK Math (PreK–K; was Snap & Split), Regroup!, Doubles, Fraction Feast, plus Measurement, Time & Money and Maps, Grids & Geometry (PreK–3 essentials for v1.0; optional Grade 4–5 cap inside the same apps, never new apps).
- Reading & Writing (6 tiles total): Letter Lane, Read Aloud, Grammar!, Articulate, plus Spelling and Writing Skills (PreK–3 essentials for v1.0; optional Grade 4–5 cap inside the same apps; no separate Word Workshop app).
- Faith: the four pillars below as Watch & Sing lessons with quizzes, plus Prayers, Catechism sorting, and a salvation-history
  timeline (about 20 events, Creation to the Church). Music: open-ended, his to make as he likes.
- Out (owner's leaning, Nov 18): general history apps (World, U.S., Catholic history as a whole) and Civics. Through 3rd grade
  they aren't core, there's no science either, and they don't have a clean drag-and-drop shape. Salvation history stays (Pillar 1).

**Faith lessons: the four pillars** (the shape of both the Catechism of the Catholic Church / its Compendium and Christ – Our
Pascha; East and West shown side by side where they differ). About 45 lessons, then the lessons are done; saints, popes,
comics and seasons are a welcome "bonus shelf", not required.
1. What we believe (the Creed, ~12): God and Creation; the story of salvation from Adam to Jesus; Jesus' life, death,
   Resurrection and Ascension; the Holy Spirit; the Church; Mary and the saints; heaven.
2. How we celebrate (~10): the seven Sacraments (Confirmation / Chrismation); the Mass / Divine Liturgy; the church and icons;
   the Church year.
3. How we live (~12): the two great commandments; the Ten Commandments; the Beatitudes; works of mercy; virtues; sin,
   sorrow and forgiveness.
4. How we pray (~10): the Our Father line by line; the Sign of the Cross (both ways); Hail Mary, Glory Be; the Jesus Prayer;
   the Rosary; morning and night prayers.
**Where the 63 lessons sit (sorted Nov 18):**
- Pillar 1, believe (11): the Resurrection; angels (What are angels, Cherubim, Seraphim, the order and number, evil
  angels, Michael, Gabriel, Raphael); the Church (Why are there bad people in the Church?, Infallibility, What is the
  Byzantine Catholic Church?).
- Pillar 2, celebrate (27): the Church year (Advent, the Advent wreath, Gaudete, the Jesse tree, nativity scenes, the
  Christmas tree, Epiphany, Ash Wednesday, Lent, Laetare, Passiontide, veiling statues, Palm Sunday, Holy Week, Holy
  Saturday, Pascha, the day of Easter, Easter traditions, Eastertide); church and liturgy (statues and paintings, bowing and
  kneeling, staying home from Mass, the Byzantine rite, what Byzantine means, inside a Byzantine church).
- Pillar 3, live (3): the Golden Rule, penance, ideas for penance.
- Pillar 4, pray (13): an introduction to prayer, the need, the difference it makes, conditions, posture, attention, vocal,
  mental, public and private; the Sign of the Cross (two lessons, East and West); the Stations of the Cross.
- Saints, popes and history (10): St Aidan, St Valentine, St Frances Cabrini, St Gabriel of Our Lady of Sorrows, St
  Vladimir, Blessed Stepinac, the Brothers of the Sacred Heart, Pope Francis, Pope Leo XIV, the conclave. Plus a comic
  (A Legend for Easter). Evergreen note: tell popes as history ("Pope Francis led the Church from 2013…"), never "our pope".

**Gaps (about 32 core lessons left, then the lessons are done):**
- Pillar 1 (~10): God the Father and Creation; the Trinity; the Bible story (also the timeline); Jesus became man (the
  Incarnation); Jesus' life and miracles; the Cross; the Ascension; the Holy Spirit and Pentecost; Mary; heaven and the
  communion of saints.
- Pillar 2 (~8): the seven Sacraments, one each (Baptism; Confirmation / Chrismation; the Eucharist; Confession; Anointing of
  the Sick; Marriage; Holy Orders); the parts of the Mass / Divine Liturgy. The Church year is already complete.
- Pillar 3 (~8): the two great commandments; the Ten Commandments (two or three lessons); the Beatitudes; the works of mercy;
  the virtues; sin, sorrow and forgiveness.
- Pillar 4 (~6): the Our Father, line by line; the Hail Mary; the Glory Be; the Jesus Prayer; the Rosary; morning and night
  prayers. (How to pray is already well covered.)

**Videos: the stopping point** (owner, Nov 18). Most of the 63 videos will be redone (years old, some talking head, clip or
generated art, some robot voice): Pico Parish pixel style throughout, his face in each one (the kids love it), East and West
together, up to date. The old scripts are a head start. The video set is finished when every pillar lesson (~45) and every
church history stop (~25) has its new video and quiz: about 70 in all. Old videos all stay, in Watch & Sing's Classic Videos (owner, Dec 22, 2026);
saints, popes and seasonal extras beyond that are a bonus shelf. Music stays open-ended beyond the 32-song Catechism Music Series below.
- **Lesson Studio Procedural VFX (`workshop/video/`):** Reserve MagicaVoxel VFX marker hexes (e.g., flame tip, smoke/incense emitter) and render deterministic per-frame flickering radial candle glow, curling rising smoke puffs, and halo shimmer directly in `workshop/video/voxel-draw.js` and `Voxel.tsx` (zero external 3D software required).
- **Side series (owner, Dec 16, 2026):** the main "whole Catechism" set (about 30 core videos) stays the heart of it, but
  since the 3D lessons are made in code, side series are cheap: Feasts and Fasts, East and West (Midnight Mass, the Easter
  Vigil, Ash Wednesday (Latin), Clean Monday and Great Lent with the Lenten bows), A Walk Through the Divine Liturgy, and
  A Walk Through the Mass. In `workshop/plan/videos.yml` (courses feasts, liturgy-walk, mass-walk).
- **A host for each section, and a "whole Catechism" place (owner, Dec 19, 2026; a note, to work out with him later):**
  - Each section of the Catechism series gets its own host: What We Believe, How We Worship, How We Live, How We Pray,
    and Church History (the five courses in `workshop/plan/videos.yml`). Sometimes the host is a monk or a nun.
  - Church History is four era series, each with its own finish line, all hosted by Grandpa (his picks, Dec 23, 2026):
    Early Church (8 stops), Middle Ages (8), Missions and Reform (5), Modern (6). Grandpa tells each like family history,
    with one guest per era (computer voice, no names yet; 2 men and 2 women, 2 East and 2 West): a desert mother in
    Egypt, an Irish monk scribe, a mission sister in Mexico after Guadalupe, and a Greek Catholic monk keeping the faith
    in secret under communism (a monk, not a priest, so it doesn't sound like church authority). The stops stay one
    list in time order, so the timeline game still runs across all 27. In `workshop/plan/videos.yml`.
  - Watch & Sing gets a new tab for learning the whole Catechism in order. Like Today's Lesson, parents should reach it
    in one tap from the Watch page, and maybe from the home page too. (First part, Dec 24, 2026: Today's Lesson has a Catechism
    card, one lesson a day in order.)
  - It also gets its own section, like courses: each section of the Catechism is a course of its own.
  - Supper scenes show big families (at least 2 adults and 4 kids, a different family in each video, sometimes
    grandparents or a priest, monk or nun as a guest): `docs/3d-tricks.md`.
- **"Is it pagan?" videos (owner, Dec 4, 2026):** three new 2–3 minute videos, any age, to send anyone who says a feast is
  pagan: Christmas (first, as soon as it's ready: Tom Schmidt's 2026 find that Victorinus had December 25 from a bishop
  who died about 251, before Rome's sun temple), Halloween (All Hallows' Eve, the vigil of All Saints) and Easter (Pascha
  means Passover; Polycarp and Anicetus). CCC and Christ – Our Pascha quotes in each. Lessons `celebrate/03`–`05`, in
  `workshop/plan/videos.yml`: a starter Christmas script and two outlines, for him to put in his own words.

## Catechism Music Series (32 Songs)
**Song Maker** (Dec 27, 2026): he writes each song on his phone at angelio.org/songs and it becomes a sing-along (`docs/wip/sing-shelf.md`).
Companion songs paired with `workshop/plan/videos.yml` and procedural voxel music videos (`voxel-draw.js` / `Voxel.tsx`).
Fewer words and more repeats keep kids listening (owner, Dec 2, 2026), so each song keeps to a few core ideas; 11 and 13
are list songs (a line or two per sacrament or season over a shared chorus). **Source quotes for every song**
(Catechism and Christ – Our Pascha, East and West; no lyrics, the words are his): `workshop/plan/song-quotes.yml`,
checked with `npm run check-songs` in `workshop/` (the CoP ones need his Mac).

### 1. The Creed — What We Believe (`believe`, 7 songs)
Upbeat, storytelling-style tracks walking through salvation history:
1. **Maker of Heaven and Earth** (`who-is-god`)
2. **Three in One** (`what-is-the-trinity`)
3. **Messengers & Warriors** (`what-are-angels`, `who-is-saint-michael-the-archangel`)
4. **From Adam to Jesus** (`the-story-of-salvation`)
5. **God Became Man** (`why-did-god-become-man`, `the-life-of-jesus`, `who-is-mary`)
6. **Cross, Tomb & Sky** (`why-did-jesus-die-on-the-cross`, `what-is-the-resurrection-of-christ`, `what-is-the-ascension`)
7. **Fire & One Church** (working name; `who-is-the-holy-spirit`, `what-is-the-church`, `why-are-there-bad-people-in-the-church`, `what-is-infallibility`): heaven moved to 32

### 2. The Sacraments — How We Worship (`celebrate`, 6 songs)
Concrete, visual voxel tracks (with East/West side-by-side and Schoolhouse Rock!-style list):
8. **Water & Light** (`what-is-baptism`)
9. **Bread & Wine** (`what-is-the-eucharist`): only the Eucharist and the Real Presence; the Mass and the Divine Liturgy are 25 and 26
10. **Clean Slate** (`what-is-confession`)
11. **The Other Four** (`what-is-confirmation`, `what-is-anointing-of-the-sick`, `what-is-marriage`, `what-is-holy-orders`)
12. **Inside God's House** (`why-are-there-statues-and-paintings-in-churches`, `what-is-the-byzantine-rite`, `what-does-byzantine-mean`, `inside-a-byzantine-church`)
13. **Seasons of the Year** (`what-is-advent`, `what-is-christmas`, `what-is-lent`, `what-is-holy-week`, `what-does-pascha-mean`)

### 3. The Commandments & Beatitudes — How We Live (`live`, 5 songs)
Call-and-response grooves and two-chord vamps:
14. **Love God, Love Neighbor** (`what-is-the-golden-rule-moral-lesson`, `what-are-virtues`)
15. **Ten Ways to Love** (`the-ten-commandments-loving-god`, `the-ten-commandments-loving-others`)
16. **Sunday Is for Rest** (`when-and-why-should-we-stay-home-from-mass`)
17. **Blessed Are...** (`what-are-the-beatitudes`)
18. **Hands & Heart** (`what-are-the-works-of-mercy`, `what-is-penance`)

### 4. Prayer — How We Talk to God (`pray`, 6 songs)
Slower, melodic, lullaby-adjacent tracks for morning and bedtime routines:
19. **Talking to God** (`an-introduction-to-prayer`, `what-is-vocal-prayer`, `why-should-we-make-the-sign-of-the-cross`, `the-sign-of-the-cross`)
20. **Our Father** (`the-our-father`)
21. **Hail Mary** (`the-hail-mary`)
22. **Glory Be** (`the-glory-be`)
23. **Beads & Breath** (`the-jesus-prayer`, `the-rosary`)
24. **Morning & Night** (`morning-and-night-prayers`): the Stations moved to 31

### 5. Added Dec 2, 2026 (8 songs; working names)
Which tradition leads each one:
25. **The Mass** (`what-happens-at-mass`): West leads
26. **The Divine Liturgy** (`what-happens-at-mass`): East leads
27. **The Hours**: both
28. **Vespers**: East leads
29. **Adoration**: West leads
30. **Lord, Have Mercy** (the litanies): both
31. **Lent & Fasting** (`what-is-lent`, `what-are-the-stations-of-the-cross`): both; Ash Wednesday, Clean Monday, the Great Fast, both ways of fasting, the Stations
32. **Heaven & the Saints** (`what-is-heaven`): both; heaven and the communion of saints

**Church history, East and West, very short** (owner, Nov 18): one walk from Pentecost to today, joined to the salvation
history timeline, so parents have it in one place. Fenced: about 25 stops, a couple per few centuries; each stop is one short
card (and maybe a video) with a saint or pope; a drag-the-stops-in-order game. Draft stops, for him to change:
Pentecost · Peter and Paul in Rome · the martyrs (St Perpetua) · Constantine, the Church set free (313) · the Council of Nicaea and the
Creed (325; St Nicholas, St Athanasius) · the desert fathers (St Anthony) · St Augustine · St Patrick · St Benedict and the monks ·
Hagia Sophia · Pope St Gregory the Great · Sts Cyril and Methodius · St Vladimir and the baptism of Kyiv (988) · East and West
grow apart (1054), and the Eastern Catholic Churches that later returned to union · St Francis and St Dominic · St Thomas Aquinas ·
Our Lady of Guadalupe (1531) · the Council of Trent and the missionaries (St Francis Xavier) · the Union of Brest (1596) · St
Martin de Porres and St Rose of Lima · St Kateri Tekakwitha · St Thérèse · Lourdes and Fátima · martyrs under communism (Blessed
Stepinac and the Greek Catholic martyrs) · the Second Vatican Council · St John Paul II and St Teresa of Calcutta · today: one
Church, East and West, in every country. Keep contested history as gently hedged as the sources are.
Not a separate game: a Watch & Sing course ("Church history"), each stop a short video with its quiz. Two new kinds of quiz
question for it (and reusable anywhere): **timeline** (drag the events into order along a line, with dates shown after) and
**map** (tap where it happened on a simple world or Mediterranean map). The Studio's quiz builder gets both.

**Games for Angelio** (talked through Nov 18, 2026). Real games, like Blessed! and Candles! on Pico Parish: replaying
is the content, so they never need new levels.

*The rule for every game: easy to play, hard to master* (Pac-Man, Crossy Road, Vampire Survivors):
- **Floor:** one tap action, everything read aloud, and the first 30 seconds anyone can do. No "Game over": a run ends
  gently (a timer, or three little misses) with "You served 12 meals!" and their own best score.
- **Ceiling:** it speeds up and adds more at once; **streaks** multiply the score (a miss only resets the streak);
  **risk for reward** (wait for the bigger prize, or take the safe one); **patterns** a focused player learns; and between
  rounds, **pick one of three** small upgrades (Vampire Survivors), so every run plays a little differently.
- **Fresh with no upkeep:** random every run; a **"today's game"** seed worked out on the device (the same day gives
  everyone the same run); the **Church year** from the date (Advent, Christmas, Lent, Easter, feast days, saint of the
  day), so it changes through the year and repeats every year; stickers as unlocks.
- **Done when it has:** the loop, 6 to 10 unlocks, the endless and daily modes, the seasons, all read aloud. Then frozen.

*The seven games:*
1. **Saints Cooking.** Tap the ingredients in the recipe's order. Ramp: orders queue up with a timer each; recipes get
   more steps; two or three orders at once (which first?); a perfect streak earns tips. Between days, pick one of three:
   a faster oven, a helper saint who does one step, a bigger tip jar. Saints Martha and Lawrence (cooks' patrons); feast
   days bring their own recipes.
2. **Candles**, as up to three tap games from the Pico Parish one (Nov 18, 2026; the PICO-8 Candles is a Vampire Survivors
   style game: walk, auto-prayer, candles left behind, grace, pick one of three, 12 combos, a 5-minute day). Art: test page
   https://claude.ai/artifact/FFkp1FnQTM6aEeBn78PFqM (A: PICO-8 as is, B: crisp pixels + smooth light and words, C: voxels
   made automatically from his drawings).
   - **Candle Rack** (first; he wants to play it). **v1 live Nov 21, 2026 at angelio.org/candles/** (Nov 22: stages,
     Byzantine church, taper, combos, family looks, censer smoke, the endless Adoration at Night; see apps/candles/README.md) (apps/candles): the round
     before Mass, lighting, just in time, chains, intentions, drafts, the lamp, the bells and procession, the season's color,
     his priest models, stand-in boxes for the rest. Next: pick-one-of-three upgrades, the Byzantine church, Church-year events,
     today's game. Decided Nov 19, 2026: **voxels only**, his own MagicaVoxel models
     (.vox, uploaded on the Studio's Drawings page, where the checklist of people and church pieces lives); pixel versions
     can be redone later. **Each round is the time before Mass or the Divine Liturgy**: getting the sanctuary ready ("Mass
     starts in 3 minutes"), the priest (hurrying) or server comes by, people come early to pray and light candles for their
     intentions; when time runs out the bells ring and the priest processes in (slow walk). The game says so plainly:
     nobody tends candles all through Mass. One church inside, candles go out, tap to light. Ramp: candles burn at
     different speeds; relight just before one goes out for a "just in time" bonus; swipe along a row to light it in one
     go (a chain); prayer intentions in colors (light the right color); drafts when the door opens (it creaks first);
     the sanctuary lamp must never go out; pick one of three between rounds (longer wicks, glass covers, an altar server
     who keeps one row lit, a bigger rack). Church year: the Advent wreath in order, Candlemas, the Easter Vigil (one
     flame passed through a dark church), All Souls.
   - **Light the Town**: the Pico Parish game without walking. Tap where a candle goes; people walk to the light; the
     upgrades, combos, events and orders stay.
   - **Lamplighter** (Crossy Road style): tap to hop up the streets at dusk, swipe sideways, light lamps and windows;
     wind, processions and carts cross. Endless; the voxel look fits it best.
3. **Saints Match.** **Demo live Nov 23, 2026 at angelio.org/match/** (`apps/match`): arcade memory cards with Catholic saints (fun first, learning tangential), using animated idling voxel `-idle.vox` portraits and a 3D head-region golden glow halo (`headHaloSpot` in `portraits.js`) placed behind every saint's head/hair (Nov 24: live preview replacing the overhead voxel ring so the owner can test how it looks).
   - **Arcade loop:** 2-second starting flash on every board (cards start face-up so fast players can chain right away); wave-after-wave 1:30 stages (clearing a board deals the next); decaying combo multiplier (×2–×5, ×6 with St. Carlo); **Saint ↔ Symbol** pairs (St. Peter ↔ keys, St. Paul ↔ sword); a **✨ Golden Halo pair** per board triggering **Feast Rush** (2× points); and visible **🌬️ Wind Swaps** where two face-down cards glide across to swap places (matching one earns a **Sharp Eye ⚡** bonus).
   - **6 stages + Endless (male/female parity on every stage except The Apostles):** (1) *The Apostles* (6 male), (2) *Early Church* (3M + 3F), (3) *Eastern Church* (3M + 3F), (4) *Western Church* (3M + 3F), (5) *Modern Saints* (3M + 3F), (6) *Patron Saints* (3M + 3F), plus **All Saints Rush** (endless, opens with 2★ on Apostles: 40 s clock, +time per match & board clear, ramping 4→6→8 pairs mixing all 36 saints).
   - **6 unlockable Patron Helpers** (3M + 3F, each with an upside and trade-off; pickable on home and right on the finish / play-next screen): St. Anthony (🔍 find a pair), St. Lucy (🕯️ longer peek & Feast Rush, faster wind swaps), St. John Chrysostom (🐝 symbol bonus, shorter peek), St. Clare (☀️ first mistake each wave forgiven, lower max combo), St. Carlo Acutis (💻 fast ×6 combo & +rush time, short peek), St. Cecilia (🎵 long combo timer, stops wind swaps).
   - **Voice & young kids note:** Per-card read-aloud during fast tapping was turned off because rapid flips cut off speech (the bubble still shows saint names and blurbs silently alongside SFX). *Next / open design question:* figure out a good way to share saint names and short stories aloud for younger kids without slowing down fast tapping — e.g., an optional quick "Meet the Saints" pack intro before a stage starts, or a tap-to-hear Saint Album.
   - **Arcade games sticker rule (Nov 23, 2026):** Across all 5 Angelio games (`candles`, `usher`, `porter`, `match`, `garden`), `byStars: true` gives a **giant sticker at 3 stars regardless of mistakes**, a **mini sticker at 2 stars**, and no new sticker below 2 stars.
4. **Choir.** Tap on the beat (built from Boba Beats). Ramp: the tempo rises, 1 lane then 2 then 3, held notes, perfect vs
   good timing, a combo meter; easy mode counts loose taps. Cantor sheet music becomes its harder levels, not a new game. Needs recordings of people's voices, so down the list.
5. **Garden Givers.** **Demo live Nov 23, 2026 at angelio.org/garden/** (`apps/garden`): 3D voxel monastery garden and harvest game.
   - **Core loop:** Keep bugs, birds, squirrels, and night critters off the fruit and veggies growing in the garden beds, orchard trees, and herb planters. Tap ripe produce matching Food Bank orders to harvest and auto-deliver (showing up to 2 courier monks at a time walking baskets down to the food bank wagon). Order rewards decay toward 0 and then tick negative points if kept waiting.
   - **4 timed stages (0:45 each) + Endless Harvest:** (1) *The Garden* (vegetable beds only), (2) *The Orchard* (adds fruit trees), (3) *The Herb Garden* (adds herbs to pick & protect), (4) *Night Vigil* (protects all food types at night; no picking or delivery; `1★` just for playing, `250 / 425` for `2★ / 3★`), plus (5) **Endless Harvest** (opens with 2★ on *The Garden*; `500 / 1600` for `2★ / 3★`: more bugs and critters arrive every 30 seconds until the eaten-produce meter fills at `maxEaten: 10`).
   - **Starters & 4 unlockable gardeners (2 monks, 2 nuns):** Choose **Brother Gardener** or **Sister Gardener** starters (reusing shared `monk` / `nun` models), plus **Brother Bug-Shooer** (auto-shoos bugs), **Sister Double Harvest** (1 tap = 2 items), **Brother Patient** (orders stay fresh longer before losing points), and **Sister Green Thumb** (crops ripen and regrow faster), pickable on home and finish screens.
9. **Procession!** **v1 live at angelio.org/procession/** (`apps/procession/`, ported from PICO-8 `carts/procession.p8`):
   - **Core loop + touch steering:** Walk ahead of the parish procession to patch potholes, light street lamps, mend broken bridges, and wave cars, people, pups, and trucks off the road — OR tap `◀ ▶` / swipe the bottom lane bar (`Q`/`E` keys) to steer the procession cleanly across 3 lanes around single-lane trouble!
   - **5 routes & 5 unlockable crew:** *Parish Town*, *Market Day*, *River Crossing* (Washed-Out Bridge boss), *Candlelight Vigil* (night + wind gusts), and endless *Feast Procession* (rotating 60s stretches + all 4 bosses), plus Sacristan, Hospitality, Groundskeeper, Choir Director, and Monsignor.
   - **16 upgrades & 4 synergies:** Full pick-1-of-3 roguelite pool (*Thurifer*, *The Angelus*, *Parish Council*, *Aspergillum*), `byStars: true` voxel stickers + Parish Bells + Today's Challenge (`+25 🔔`).
   - **8-game Angelio finish line (decided Nov 27, 2026):** Live (8 — set complete!): Candle Rack, Mass Usher, Monastery Porter, Saints Match, Garden Givers, Procession!, Bell Tower (`apps/belltower/`), and Convent Kitchen (`apps/kitchen/`).
10. **Bell Tower.** **v1 built Dec 5, 2026** (`apps/belltower/`, angelio.org/belltower/):
   - **Core loop:** copy the bells (Follow), ring on the beat as lights slide down the ropes, then read the notes off a staff, in color and then in ink. Every tune is a real public-domain hymn (`hymns.js`); no words while ringing, a sing-along on the finish screen.
   - **9 floors:** Ding-Dong, The Clock, The Eastern Belfry (wooden board, choir "ah" at Pascha), Brother Guido's Six, Ring of Eight, Lights Out, The Carillon, plus endless Change Ringing and Hymn Medley. Today's Challenge, the Angelus at noon, the Bell Ringer's Book (18 one-line facts).
   - **Ringers, no upgrades:** Brother or Sister Ringer, then 6 saints who join at 2★, each with a strength and a catch (`ringers.js`).
   - **Every sound made in code** (`audio.js`): bells, the choir's "ah", the board. **Next:** the 3D voxel belfry (props on his checklist), the waiting hymns, a handbell duet for two.
**Art rule for every game (owner, Nov 30, 2026):** voxel **characters are always his own** (people, priests,
monks, nuns, the players): never generated. **Props, animals and buildings may be procedural** (made in code), but each one
goes on his Drawings checklist (angelio.org/studio/draw/) with a downloadable .vox, so he can tweak or replace it; his
upload always wins over the procedural one.

**Next after the character art: outfits (owner, Nov 30, 2026).** Revisit Crossy Road style outfit changes: skins for the
player characters in the games (unlocked with bells or stars), for more replayability than the Voxel Diorama alone. First
he finishes all the character art the games need; outfits come after. Per game (his plan):
- **Skins on the player:** the new bell game (replacing Choir), Procession, Garden Givers, Mass Usher and Saints Cooking,
  where you see your character.
- **Decorations instead:**
  - **Monastery Porter:** garden pieces you pick to sit near you at the gate (bushes, flowers…).
  - **Candle Rack:** statue choices in the Roman church and icon choices on the Byzantine iconostasis.
- **Bells vs. skins (decided Nov 30, 2026):** they don't compete. **Bells buy diorama things** (the Prize Box);
  **skins are earned by playing that game** (stars or milestones, e.g. 3 stars on every stage, 100 families seated), never bought.

**Voxel Diorama: a toy box, not a game (ideas, Nov 30, 2026).** His kids love Sticker World as it is, so first watch whether
they go back to the diorama on their own; if they still pick Sticker World, do only the first two below and let Prize Boxes
also give Sticker World stickers (bells feed what they already love). Ideas, from why artists make dioramas (a story frozen
in one moment, light, showing it off):
- **Nativity scene** (the crèche, the classic Catholic diorama): set up your own manger scene; later an Easter garden and saints' stories.
- **Day and night:** a time-of-day slider; candles and lanterns kids place glow at night.
- **Seasons:** snow at Christmas, flowers at Easter, the liturgical colors, changing through the year.
- **Posing and little stories:** turn characters to face each other, give one a speech bubble.
- **Photo mode:** hide the buttons, zoom, snap a picture to keep.
- **Tap to bring it alive:** the bell rings, a sheep baas, the fountain splashes.

**Games page (Nov 22, 2026): angelio.org/games/** ("🎮 Games" in the top menu; a banner on the home page). Every
app in the "games" group of hub/public/js/apps.js, with your best score and stars, and the coming-soon games; it can be
added to a phone's home screen as "Angelio Games". **Parish Map (confirmed Nov 24, 2026):** turn `/games/` into a living
parish map drawn in his voxels, with buildings anchored to the games — **Chapel** (Candle Rack & Mass Usher), **Monastery**
(Monastery Porter), **Garden** (Garden Givers), and **Social Hall** (Saints Match) — growing and lighting up as kids earn
stars and bells across the whole site, aligned with the liturgical season.

**Arcade Staying Power & Same-Device 2-Player (confirmed Nov 24, 2026):** Keep zero online accounts and zero kid data
collection while giving every game "one more run" depth without heavy downloads:
- **Same-device 2-player:** left/right co-op on **Candle Rack**, split-screen two doors on **Monastery Porter**, split-screen two gardens on **Garden Givers**, turn-based 2-player on **Saints Match**, and pass-and-play seed duel on **Mass Usher** (splitting pews on screen would be too crowded).
- **Parish Bells & expanded character unlocks:** every completed round drops local Parish Bells/coins toward more unlockable characters, habits, and props built by recoloring/accessorizing shared `.vox` models (`looks.js` markers) at near-zero download cost.
- **Bite-sized rotating missions & post-3★ Hard Mode:** short per-game goals beyond raw score, optional Hard Mode toggles earning Gold Crowns, plus deterministic **Today's Challenge** runs (`rng(YYYYMMDD)`).

**2D Sticker World & 3D Voxel Room (confirmed Nov 24, 2026):** Keep **two separate places** rather than replacing the 2D board:
- **2D Sticker World (`/stickers/`):** Keep as a dedicated 2D sticker playground (kids love placing flat stickers) and expand it with **more playset stages** and **even more stickers**.
- **3D Voxel Diorama & Prize Box (live Nov 26, 2026 at `/games/diorama/` + Studio editor at `/studio/diorama/`):** Kids earn **Parish Bells (🔔)** across all 5 arcade games (`25 / 40 / 60` + `+25` Today's Challenge bonus) to open zero-duplicate **Prize Boxes** (`100 🔔`, plus 1 free Welcome Box) unlocking **30 figurines/props** and **14 unlockable worlds** (Chapel free + Garden, Courtyard, Byzantine, Meadow, Hall, Christmas, Hilltop Shrine, The Moon, Clouds, Woodland Cabin, Sunny Suburb, Mount Fuji, Islands). Studio Drawings checklist includes all backdrop `.vox` items (`80 × 12 × 28` 1:1 guide) and Studio's Diorama Scene Editor publishes new worlds straight to the live site.
  - **Decorate the backdrop** (Dec 2026): pick a bell, wreath, lantern, banner, flower box, weathervane or small
    animal and the spots it fits glow on the church. Six spots on every backdrop (`spots.js`); his own uploaded ones get theirs from their shape. No new
    mode. Doesn't: free placement on walls, or houses (his designs come later). **Next step:** his son tries it; fix what comes up.
    ![Glowing spots, then decorated](docs/img/diorama-decorate.png)
  - **Seasonal decorations** (Dec 2026): free on a season tab during Advent, Christmas, All Hallows' Eve and All Saints (Oct 15 to Nov 2),
    Lent and Easter; packed away after, back in the same spot next year. Props made in code (`catalog.js` SEASON_PIECES); the nativity
    people appear once he draws them (Drawings: "Voxel Diorama: seasons"). Preview any season: `/games/diorama/?demo&season=easter`.
    ![Each season's props on the Chapel](docs/img/diorama-seasons.png)
  - **New prizes** (Dec 23, 2026, his ask): a tab next to All with the last 12 things out of a box, newest first. Tap a figure or
    pose to place it, a world to visit it. Saved as `recent` (`store.js`), joined across a kid's devices (`kit/sync-merge.js`).
    Older saves: figures only, in the order they were won; a kid who syncs starts from the next box.
- **Collectible Tiers & Watch & Sing Rewards (Nov 24, 2026):** Learning games award 2D stickers (`art:` / emoji); the 5 arcade games now award 3D voxel stickers (`vox:`, 18 isometric SVGs baked from `art/vox/` via `tools/vox-stickers.mjs` as the genesis of the Voxel Desk). For **Watch & Sing** songs and videos (planned):
  - **Stained-glass medallions (`glass:`):** glowing stained-glass stickers tied to songs and videos.
  - **Video desk icons / figurines:** topic-based collectibles for each video — either designed in MagicaVoxel (`.vox`, serving double duty as both baked 2D Sticker World stickers and real 3D figurines that sit on the **3D Voxel Desk**) or generated as topic SVGs.
- **MagicaVoxel `MATL` Experiment (Nov 24, 2026):** Previewing Emit, Glass, Metal, and Cloud materials only on the Studio Drawings checklist (`/studio/draw/`) first before deciding whether/how to bring them into games and Lesson Studio.
- **Larger 4-Player Voxel WebJS Game (idea parked, Nov 24, 2026):** A bigger standalone 4-player couch game built with the libre web/Three.js voxel stack (`vox.js` / `voxmat.js`) and 4-controller support (`navigator.getGamepads()`), freely distributed on the web / itch.io and optionally packaged as a full offline desktop download via **Electron** (concept & gameplay TBD).
- **Marble3, a game engine to look at (noted Dec 4, 2026; an idea, not a plan):** [marble3.dev](https://marble3.dev/) (MIT) is a small browser game engine on three.js with real physics (Bullet as WebAssembly: bodies, raycasts, collisions), a walking character controller, phone controls (stick, swipe-look, jump), noise-made voxel terrain and a plain-HTML score and hint layer. Where it might help:
  - **New games:** the 4-player couch game above, **Lamplighter**, or a walk-around **Parish Map**: anything where a character moves through a 3D world and bumps, falls or jumps.
  - **Games we have:** real tumbling, rolling and stacking where the tap games fake it today (**Procession!** traffic, **Garden Givers** critters, the **Voxel Diorama**'s "tap to bring it alive").
  - **The catch:** it's young (v0.4) and needs npm, TypeScript, a build step (Vite) and a newer three.js (r163). Our games load three.js r128 from one file with no build, walk people with `steer.js` and use no physics engine, and every file (its .wasm too) must go on a game's trip-mode list. Its first-person, WASD style suits older kids more than one-tap play. Try it in one small test game before touching a live one.

6. **Mass Usher.** Seat arriving families in the church pews (a gentle Tetris). **Demo live Nov 22, 2026 at
   angelio.org/usher/** (apps/usher): a flat top-down church to try the game itself (tap a pew to walk the family there,
   swipe to scoot, tap again to seat, split families, people who won't scoot 📌, a quick bonus, two minutes to Mass);
   next: the other seating habits, late arrivals, packed Christmas and Easter, his voxel church. Notes, Nov 21, 2026:
   - **Screen & layout:** One screen filled with pews, the altar, and the front doors to the narthex. You stand at the
     front doors as people arrive in families of various sizes.
   - **Loop & controls:** Tap a pew (one with free spots, or one you want to clear space in) to walk over there with the
     family. Once at the pew, you can swipe/slide along the pew first to get seated people to move down and make space
     (if there is any), then tap the pew again to seat however many can fit. If you have leftovers, tap a different pew
     to walk over and seat the rest (you can tap two pews—or even multiple pews when Mass is busy—to split a family).
     Once the whole family is seated, you autowalk back to the front doors to get more people, going back and forth all
     round.
   - **Seating habits:** Some people will sit on the edges, some only in the middle, etc., affecting how they scoot when
     you slide a pew.
   - **Scoring:** More points if you seat each family together; splitting a family loses points, and the further apart
     you split the family, the fewer points you get.
   - **Ramp:** Families of different sizes, the clock until Mass starts, late arrivals, and packed Christmas and Easter
     Masses.
7. **Coloring.** Tap to fill his drawings (no brushes or layers). The one game with no score; done is a set of pages plus
   seasonal pages. The picture saves to the device only.
8. **Monastery Porter.** **Demo live Nov 23, 2026 at angelio.org/porter/** (apps/porter; see its README). You keep the
   monastery door, like St. Benedict's porter (Rule ch. 66: he answers every knock "Thanks be to God") and the porter saints
   André Bessette and Conrad of Parzham. A voxel gate seen from above; visitors line up on the path, knock and say who
   they are (read aloud, with a picture over their head); you tap 👋 Welcome or 🙋 Come back later (never "go away"; no
   tap-twice-to-dismiss, since little kids double-tap). Stages: Sunday Mass, Guest Day (only the expected), the Great
   Silence (only those who live there and people in trouble); someone in trouble always comes in. Visitors who wait too long
   go home; the gentle reason is read out after a wrong answer. Not villains: a goat, a peddler with too many pots, a lost
   tourist, a child who wants to ring the bell. Next: weather, monks going out, more stages, his porter and gate drawings.
   Round 2 (Nov 23, 2026, his playtest): faster (visitors every 4 s down to 2, no waiting for the voice), three buttons
   (🚪 Door held open costs points after 2 s; 👋 Welcome for special guests: a bishop, the abbot, the mayor, Mother Abbess,
   "Glory to Jesus Christ!"; 🙋 Send away), a combo multiplier for higher scores, many more people who don't belong on Sunday
   and ten kinds of animals (his drawings on the Drawings page), varied welcomes, and an endless Feast Day Crowd that ends
   when six are waiting at the gate.
   Round 3 (Nov 23, 2026): the feast day gets busier every minute; six unlockable porters (three monks: André, the old
   brother, the brother with the dog; three nuns: Sister Portress, Sister with the Bell, the Respected Sister); and
   **collisions**: a shared steering module (`hub/public/js/steer.js`, tested) so people walk around each other, with lanes on
   the path. Nov 23: steer.js is in Candle Rack too (paused in Mass Usher for now while we tune it). Dec 18: it is now `kit/steer.js`, the one walking module (walls, routes, turning; Porter, Candle Rack, Mass Usher and the 3D lessons; `docs/wip/keep-clear.md`); the servers come out of the deacon's doors in both churches. Answers work as soon as a visitor appears (Send away was grayed
   out for the half second while they stepped up).
   Round 4 (Nov 23, 2026): one quick move per person — swipe up or tap the gate (or Welcome) to welcome them in (important
   guests earn bonus points with no separate button or hold), swipe sideways (or Send away) to gently push them off the path,
   and an automatic door that opens and closes by itself. Brothers walk out through the gate to the garden, bakery or bell
   tower (steering around oncoming visitors); sending someone in too soon causes a funny little stumble that breaks your combo.
   The six porters' skills are updated for the new controls (Old Brother's visitors wait longer; Respected Sister prevents bumps).
   Both **Brother Porter** and **Sister Porter** are available as starters (reusing `monk`/`nun` models), and unlocked characters can also be swapped right on the finish / play-next screen in Monastery Porter, Mass Usher (all male ushers), and Saints Match.

Peters Pence (Balatro-style cards) is too hard for PreK: it moves to Pico Parish.

**Things that need upkeep, and the fix:**
- The robot voice (a Cloudflare AI model that can be retired): Mom and Dad record the fixed lines (539 sentences listed by
  tools/voice-lines.mjs, recorded a few at a time), then the rest baked once into audio files so nothing calls the AI.
- Paid family codes: keep paying optional; free checks must keep working forever.
- Keys and the Studio: needed only while editing; the apps run without them.
- Domain and Cloudflare: prepay angelio.org about 10 years with auto-renew; keep the plan cheap.
- "Keys to the house": a one-page note for someone trusted (domain, Cloudflare, GitHub, yearly costs); an open license;
  a plain copy of the site that runs anywhere once the voice is baked.

## NOW: the Angelio Studio (decided Nov 16, 2026; before any other new features)

Why: with the kids videos and songs moving in, the owner must be able to see, add and edit everything
without AI or code (like Ghost was). Decisions so far:
- **Content lives in GitHub** as plain data files; every Studio save is a commit (history, undo), and
  Cloudflare republishes. Videos, pictures and downloads live in R2 (bucket `watch-media`).
- **People:** the owner first; can add people as full admins or limited to some sections (Cloudflare
  Access for sign-in, roles kept with the content). Visitors and kids still have no accounts and no data.
- **One repo** for all of Angelio (apps, modules, kit, content, studio); the per-app repos become archives.
- **Kids site retires:** kids.methodiusmedia.com was never promoted; Watch & Sing (shalone86/watch,
  preview at watch.ariyandhamma.workers.dev) replaces it. The Methodius hub points to Angelio
  (maybe two tabs: Learn and Watch).
- **Three layers:** the kit (voice, stickers, stars, offline), modules (game templates: video lessons +
  quiz, songs & albums, phonics, number blocks, sentences, Sticker World…, each declaring its content's
  shape) and content (everything he writes). An app = modules + content + name + icon + address.
- **Studio v1:** library of everything; editors with a live preview using the real game code; uploads
  (thumbnail from a frame, MP3 made from a song's video); quiz builder (choice, word tiles, order, match);
  drafts and publish; history and undo; trash; export everything.

Progress, Nov 17, 2026: **Studio v1 for Watch & Sing is live** at angelio.org/studio (admin key). His choices: saves go live
at once (R2 `watch-media`: content/watch/library.json; the watch Worker serves it as data/library.json), every save keeps
the old version (content/watch/history/, History → Look / Bring back), nightly + "Back up now" copy to GitHub once a
GITHUB_TOKEN secret is on the angelio Worker; sign-in is his admin key (helpers with Cloudflare Access later). Editors:
lessons (video and picture uploads, picture from a video frame, courses, quiz builder: pick/true-false/blank/order/match,
"checked, ready for kids", words), songs (credits, downloads with uploads, albums, lead sheet link), courses and albums
(order). Hide instead of delete; live preview with the real Watch & Sing (?studio). Rules in hub/public/js/watch-content.js
(nothing broken can be saved). The Ghost import is retired. Every old song has its MP3; new ones are exported from Logic and uploaded as a download. Next: drafts,
trash, export, then the Studio for the games' content.
Nov 18, 2026: **Studio for the reading lessons** (angelio.org/studio/reading.html): Letter Lane and Read Aloud's phonics
lessons (grade, level, order, what it teaches, How it works card, picture words as chunks with a live chunk preview, more
words, sentences with word counts per grade), hide = draft (saveable unfinished), preview in the real game. Both apps load
the saved lessons (/api/content/reading; their own copy when offline or before the first save). Rules shared by the page
and server (hub/public/js/reading-content.js); backups include them. Next: letters, rhymes and beats lists; Grammar's content.
Nov 18, 2026: **Drawings** (angelio.org/studio/draw/): the Lesson Studio's Pixel art editor (a copy, phone layout) with
a checklist per game (hub/public/js/art-content.js CHECKLISTS; Candle Rack's Roman and Byzantine pieces first). Saved to R2
(content/art/drawings.json, old versions and trash kept), backed up to GitHub (art/drawings/), readable by anyone at /api/art
(Claude and the games read them there). Seeded with his nuns, priests, deacons, candle, shrines and churches from sdcourses.
Progress: **one repo done** (Nov 16, 2026: hub/, apps/*, template/, with every app's history; shared install,
`npm test` for everything, safe deploy, kit check). Next: the kit shared for real (no copies), and Watch & Sing's
content as the master copy (no longer imported from Ghost).

Order: (1) one repo + all content as validated data files (Watch & Sing first) → (2) Studio v1 for
Watch & Sing → (3) Studio for every game's content → (4) "New app" wizard → (5) open-source kit
(the H5P idea for kids: learning games, video courses and song albums with a visual studio, run on Cloudflare).
After (2): sdcourses' Lesson Studio gets "Send to Angelio" (upload the video and thumbnail, save the lesson
and its quiz through the Studio; true/false → two choices, fill-ins get two "wrong words" for word tiles).

## Recorded sounds (Nov 2026)

The robot voice can't say lone letter sounds well ("tuh" comes out "too", "ih" like "eh"). A grown-up records each
sound once at **angelio.org/admin/sounds** (needs the admin key); recordings are trimmed and evened out in the
browser, stored in the shared KV store (`clip:<sound>`, index `clips:index`), and Letter Lane and Read Aloud play them
wherever a sound is marked `{{tuh}}` in spoken text (kit `tts.js` → `setClips`). Unrecorded sounds still use the voice.

## Next apps

- ~~**PreK math beyond counting**~~: Nov 18, 2026, in **PreK Math** (kept as the one PreK math app, so Math stays 4 tiles):
  topics Numbers (blocks), Shapes (find, more shapes, shapes all around), Colors & sorting (find a color, sort by color, sort
  by shape, which one doesn't belong), Patterns (AB, ABB/AAB, ABC/AABB), More or fewer (more/fewer, same, big and small,
  longer, taller). Shapes are drawn (apps/snap/public/js/prek.js + prek-view.js). Next ideas: position words (above, below,
  next to), making your own pattern, counting to 20.

- ~~**Phonics & reading, PreK–K**~~: live as **Letter Lane** (angelio.org/letters/). Nov 17, 2026: follows the Hooked on
  Phonics outline, two levels per grade: PreK all 26 letters, big/little both ways, first sounds, rhymes, beats; K short
  vowels one at a time, blend/build, -ck, sh ch th, compound words, adding -s. Next: sight words, letter tracing.
- ~~**Reading, grades 1–3**~~: live as **Read Aloud** (angelio.org/read/). Nov 17, 2026: 1st blends (start/end), two-part
  words, -ing/-er/-ed/-es/-ly; 2nd long vowels (magic e, teams, y), bossy r, oi/ou, soft c/g, silent letters, tch/dge;
  3rd big words, oo/aw, prefixes, -tion/-ture/-le, -ful/-less/-ness. 8 questions a level incl. spell-it and
  pick-the-sentence. Both apps share `reading.js`/`phonics.js` (`grades.js` picks the grades). Next: **say it out loud**
  checks on the sentences (Articulate's recorder; family codes), sight words, short stories with comprehension questions.
- ~~**Lead sheet maker**~~: live Nov 17, 2026 at angelio.org/admin/leadsheet.html (admin key). His pick: the vamp card's
  content in the color-chords look (each section's chord loop as colored tiles, colored chord tags over the words,
  chorus boxed, guitar chord boxes, melody staff per section). Melody from a Logic MIDI file or played in on a MIDI
  keyboard (Chrome/Edge); key −/+ and Print on angelio.org/leadsheet/?id=<song>; Watch & Sing song pages link it (and
  hide the old PDF). Code: hub/public/js/leadsheet.js, abcjs 6.7.2 (MIT) in hub/public/vendor. Next ideas: melodies
  pulled from the vocals (less reliable than MIDI), ukulele boxes, sing-along that follows the melody.
- ~~**Spelling**~~ (1–3, built Nov 26, 2026 in `apps/spell/`, `angelio.org/spell/`, ready to deploy): hear a word, pick the
  right spelling of three, fill the missing part, and build it from letter tiles, in the same phonics order as
  Read Aloud (short vowels, -ck/ll/ss/ff, sh/ch/th, blends, magic e, vowel teams, bossy r, endings), plus suffix
  rules (drop e, double, y → i, f → ves), silent letters, ABC order, and **My Words** (weekly school lists a
  parent types in). **4th–5th grade** (Dec 6, 2026): oo/ew/ue, au/aw, soft c and g, ph/gh, Meet prefixes,
  -ful/-less/-ness/-ly, Meet homophones, Meet guide words; i before e, doubling in longer words, -able/-ible,
  -sion/-tion, Meet word roots, more homophones, guide words to the 3rd letter, more silent letters. Every 4th–5th
  word has a sentence read aloud and shown with a blank. there/their/they're, to/too/two, your/you're, its/it's stay
  in Grammar!. **1st–3rd grade words got sentences too** (all 248, Dec 21, 2026; `docs/wip/learning-gaps/spell-sentences.md`). Next: recorded word lists.
- ~~**Writing skills**~~ (1–4, live Nov 26, 2026 in `apps/write/`, `angelio.org/write/`): 29 levels across Grades 1–4
  (21 concept/sentence/paragraph/letter levels + 8 dedicated `⌨️ Write` QWERTY keyboard levels with glowing beginner hints,
  draft editing in place, and a live Grade 3–4 Writer's Checklist) — complete sentences, building/finishing/expanding/combining
  sentences, fixing run-ons, beginning/middle/end, how-to steps, friendly letters & envelopes, topic/closing sentences,
  "what doesn't belong", transitions, fact vs. opinion + reasons, ordering paragraphs, "show don't tell", summaries, and editing drafts.
  **Dec 21, 2026: +12 levels (51 total), built, not yet checked by the owner** (`docs/wip/learning-gaps/writing-units.md`): personal story
  (My Story in Order, Beginnings and Endings), persuading paragraph (Opinion and Reasons, Because/Also/So, Build a Persuading Paragraph),
  poems (rhyming words in 3rd; clap the beats and AABB in 4th), book report (parts, fill it in), and proofreading with Grammar!'s eight
  marks (two levels, 4th grade). 4th grade now has 16 levels. Not done: free typed story/poem/report, a saint story unit.
  **5th grade** (Dec 2026, 9 levels, now 39 in all): Meet the Essay (tap the introduction, body and conclusion), Build the Essay,
  Back It Up (evidence for a reason), Give an Example (free writing), Link Your Ideas (in contrast, similarly, consequently,
  specifically, in addition), Hook the Reader, Let Them Talk (dialogue), Trim the Extra Words, Link & Type.
- ~~**Fractions**~~: live as **Fraction Feast** (angelio.org/fractions/). Next ideas: animate equivalent fractions (cut each half into 2 → 4 quarters), fractions greater than 1, grade 4.
- **Multiplication & division beyond Doubles** (folded into **Doubles**, G4–5 cap): arrays → area model, dealing into groups, remainders. Built Dec 6, 2026.
- ~~**Measurement, Time & Money**~~ (K–5, built Nov 28, 2026 in `apps/measure/`, `angelio.org/measure/`, ready to deploy): 33 levels across Grades K–5 (mean, median, mode and 2 more bar-graph levels added Dec 21, 2026; 18 core levels + 5 Montessori-style concept introductions before coins, clocks, rulers starting at `0`, liquids/mass, and unit conversions), plus animated **🎬 Watch how** demos and K–1 answer audio previews — draggable align-to-`0` ruler (`in`, `¼`/`½`/`¾` in, `cm`), spinning analog clock (`:00`, `:30`, 5 min, exact min, elapsed time, schedules), US coins & bills (`build-money` & making change), tilting balance scale, pouring liquid pitchers (`cups/pt/qt/gal`, `mL/L`), perimeter & area grids, calendars, tally/picture/bar graphs, and fractional (`⅛`/`¼`/`½`) line plots.
- ~~**Maps, Grids & Geometry**~~ (K–5, built Nov 27, 2026 in `apps/maps/`, `angelio.org/maps/`, ready to deploy): 23 levels across Grades K–5 (18 core levels + 5 Montessori-style concept introductions before polygons, lines, angles, quadrilaterals, and protractors), plus animated **🎬 Watch how** problem walkthroughs on every level and K–1 answer audio previews —
  position words (`Find the picture left of the kitten`), grid step paths, sides & corners, Match/No match symmetry + lines of symmetry, town/parish map keys, grid addresses (`A3`, `B4`),
  compass rose (`The School is ___ of the Bakery`) & block scale (exit-edge dashed trail starting past the start square), polygons, varied-prompt mirror grid, points/segments/rays/lines,
  angles with Corner Tester, quadrilaterals, reading & plotting Quadrant I `(x, y)` coordinates, protractors & missing angles,
  and 3D unit-cube volume (`L × W × H` + interactive layer builder). Pairs well with the history apps' maps later.
- **Catholic history**: saints, the early Church, councils and great moments on drag-and-drop timelines; maps of missions and pilgrimages.
- **World history**: build timelines and maps yourself (drag events, place civilizations), memory games.
- **U.S. history**: interactive maps and timelines from the first peoples to today.
- Possibly on the hub later: **Hablar** (Spanish, hablar.shalonely.com).
- **Articulate keeps both addresses**: articulate.shalonely.com must keep working (no redirect). Don't set HOME_URL for it.

## Ideas from the owner's workbooks (Nov 2026)

Topics only: we write all our own sentences, pictures and wording.

**Grammar! (existing app): new levels**
- ~~**Proofreading marks**~~ **built (Dec 21, 2026, branch not yet merged; 5 levels, grades 2–3, eight marks; `docs/wip/learning-gaps/grammar-proofreading.md`)**. Original idea: (grades 2–3), a good "editor" level: tap a mistake, choose the real mark, and see it
  drawn on the sentence: ≡ capitalize, ⊙ add a period, ? add a question mark, ∧ add a word, the loop to take
  out, a circle for spelling, ¶ indent, and quotation marks. A final "fix this paragraph" round uses them all.
- ~~**Usage pairs**~~: done (Nov 2026): A or An, I/Me & We/Us (grade 1); Is/Are & Was/Were, Has/Have/Had & Do/Does,
  Sees/Runs/Gives & Saw/Ran/Gave (grade 2). Proofreading marks: done.
- **Verbs**: helping verbs, verbs that don't show action (is, am, are, was), adding -ed/-ing with spelling changes
  (hop → hopped, make → making), irregular verbs (already partly there).
- **Sentences**: naming part and action part (subject and predicate), kinds of sentences (telling, asking,
  exclaiming, commanding), joining two sentences with *and*/*but*, adding describing words, beginning
  sentences in different ways, writing clear sentences.
- **Mechanics**: initials, titles of respect (Mr., Mrs., Dr., Fr., Sr.), names of places, days, months and
  holidays (with feast days: All Saints' Day, Christmas, Easter), titles of books and songs, commas in place
  names and dates, apostrophes.
- **Words** (folded into **Read Aloud**, **Grammar!**, and **Spelling** — no separate "Word Workshop" app): rhyming words, synonyms and antonyms, homographs, homophones
  **Dec 21, 2026: built in Read Aloud** — 13 "what does it mean?" levels, 1st to 5th grade (opposites, same-meaning words, synonyms, antonyms, word clues, prefix, suffix and root meanings, two-meaning words): `docs/wip/learning-gaps/read-meaning.md`. Homophones and rhyme-sets still open.
  (Articulate already has a homophone list), troublesome words (to/too/two, their/there/they're), compound
  words, prefixes and suffixes.
- **Research skills**: ABC order (to the 1st, 2nd letter), dictionary guide words, parts of a book (title page,
  table of contents, glossary), fact or fantasy.

**Writing Skills (planned app): the writing units, in order**
- Grade 1: words → what is a sentence → a sentence about a picture → writing and completing sentences →
  writing a paragraph → writing a letter.
- Grade 2: a sentence about a picture → a personal story → a friendly letter (and addressing an envelope) →
  a paragraph that describes → a story (beginning, middle, end) → a how-to paragraph (first, next, then, last).
- Grade 3: main idea and supporting details, order in a paragraph, personal narrative, a poem, an information
  paragraph, a book report, a persuading paragraph.
- How it could work: a picture scene and a word bank → build the sentence by tapping words → the voice reads it
  back → proofread it with the marks from Grammar!. Natural faith touches: a thank-you letter to a grandparent
  or godparent, a how-to paragraph ("how to set the table for Sunday dinner"), a story about a saint.

**Math (from the math workbook cover)**
- Telling time and metric units → the Measurement app above.
- Problem solving → word problems in Regroup! and Doubles ("12 children came to Mass, then 9 more…"), read aloud,
  with the blocks to model them.

## Curriculum essentials without bloat (Nov 20, 2026)

Reviewed against PreK–5 Math & ELA scopes (IXL PreK–Grade 5). Core rule: **zero new Reading/Writing tiles** (stay at 6: the 4 live + Spelling and Writing Skills already on the hub) and **at most 2 new Math tiles** (Measurement and Maps & Grids already on the roadmap, making 6 Math tiles total). Drop standalone *Word Workshop*, *Comprehension*, *Geometry*, and *Multiplication 3–4* app ideas by folding them into existing apps.

**All learning apps extend through Grades 4–5 (owner note, Nov 27, 2026):** Rather than leaving Grades 4–5 as an optional maybe-later extra, extend all existing K–3/1–4 learning apps (`Regroup!`, `Doubles`, `Fraction Feast`, `Read Aloud`, `Grammar!`, `Spelling`, `Writing Skills` → Grade 5) and finish **Measurement, Time & Money** through Grade 5 as well, keeping each subject inside the existing 6-tile footprint (never new apps).

### Math (6 tiles total)
- **PreK Math** (was Snap & Split) *(PreK → PreK–K)*: Add **count to 20 / teen numbers**, **Make 10 & bridge to 20** (two ten-frames), **3D solid shapes**, **sides & corners**, and **position words**.
- **Regroup!** *(1–3 → extend to 4–5)*: **`< > =` for 2- and 3-digit numbers (1st/2nd) and even/odd (2nd) built Dec 21, 2026.** Add **compare (`< > =`) & order**, **even/odd**, **rounding (10/100)**, and **word problems**, plus **G4–5 cap** (**Decimals** world using the same colored trading lanes, multi-digit arithmetic). **Number Sense 4–5 (Dec 6, 2026):** big numbers to 999,999, compare & order (`< > =`), ten times as much, decimal places to thousandths, comparing decimals, ten times & one tenth.
- **Doubles** *(1–5)*: **Grades 4–5 built (Dec 6, 2026)**, each worked by tapping: times tens and hundreds, Meet the Area Model (1 × 2-digit, 1 × 3-digit, 2 × 2-digit), Meet Remainders, leftover stories (round up, full groups, leftovers), sharing tens then ones, factor pairs and primes; Meet Order of Operations, words to expressions, × and ÷ by 10, 100, 1,000 and powers of 10, Meet the Stacked Way, 2-digit divisors (partial quotients), decimal and money doubles and halves, groups of tenths; an All-Stars round each. Strategy levels for ×0, 1, 3, 6, 7, 8, 9, 11, 12 built (Dec 20, 2026; `docs/wip/learning-gaps/doubles-tables.md`). Still to add: Area & Perimeter below, Doubles Sense for 4–5. Earlier plan: Add **`×0, 1, 3, 6, 7, 8, 9` strategy levels** (facts to 12), **Area & Perimeter** on the existing array grid, and **word problems**, plus **G4–5 cap** (area-model multi-digit ×, division with remainders, factors/primes, order of operations).
- **Fraction Feast** *(1–3 → extend to 4–5)*: **n/n = 1 (3rd) and ½ = 0.5, ¼ = 0.25, ¾ = 0.75 (4th) built Dec 21, 2026** (`docs/wip/learning-gaps/math-small-gaps.md`). Add **fractions = whole numbers** and ordering, plus **G4–5 cap** (mixed numbers / fractions > 1, add/subtract fractions, multiply fractions, fractions ↔ decimals).
- **Measurement, Time & Money** *(K–5 — expands planned A8 into 4 tabs)*:
  1. **Rulers, Weight & Volume** *(+ G4–5 unit conversions)*
  2. **Clocks, Elapsed Time & Calendars**
  3. **Money** *(coins, bills, counting, making change)*
  4. **Charts & Graphs** *(tallies, picture/bar graphs, line plots; G4–5 mean/median/mode, built Dec 21, 2026)*
- **Maps, Grids & Geometry** *(K–5, built Nov 27, 2026 in `apps/maps/`, ready to deploy)*: Directions, grid paths & addresses, compass rose & block scale, polygons, mirror grid & lines of symmetry, points/segments/rays/lines, angles (+ Corner Tester), quadrilaterals, Quadrant I `(x, y)` coordinates, protractors & missing angles, and 3D unit-cube volume.

### Reading & Writing (6 tiles total — no new tiles)
- **Letter Lane** *(PreK–K)*: ~~Sight / Heart words, ending & middle sounds, Swap-a-Sound, confused letters (`b/d`, `p/q`), vowels vs. consonants, `wh/qu`, `-ff/-ll/-ss/-zz`~~ all built Dec 21, 2026 (built into the code so a Studio save can't remove them; `docs/wip/learning-gaps/letters-skills.md`). Not built: `x` words, letter tracing.
- **Read Aloud** *(1–3, optional G4–5)*: Add **Sight / Heart words** (G1–2), **open vs. closed syllables**, **Short Stories with comprehension questions** (4–6 graded stories per grade covering sequence, main idea, character/setting, cause/effect, inference; G4–5 theme/POV/author's purpose), and **Word Meaning** (synonyms/antonyms, context clues, affix meanings; G4–5 Greek/Latin roots & similes/idioms).
- **Grammar!** *(1–5)*: **Grades 4–5 built (Dec 6, 2026)**: Meet Subject & Predicate, run-ons, and/but/so/or, prepositional phrases, Meet the Helping Verbs (-ing), who/which/whose/where, sound-alike words, adjective or adverb; Meet the Perfect Tenses, keeping the time the same, because/although/unless, either/neither/both, myself/themselves, commas (yes, names, little questions), titles; an All-Stars round each. **Grammar Sense 4–5 built (Dec 6, 2026)**: one quick question per 4th or 5th grade topic each round, new sentences (5th adds one 4th-grade review). Proofreading marks built Dec 21, 2026 (grades 2–3). Writing's "proofread with the marks" can now use them (not wired: see the notes file). Commands + four kinds of sentences (grade 2), linking verbs (grade 3) and abbreviations (grades 2–3) built Dec 21, 2026 (`docs/wip/learning-gaps/grammar-more.md`). Still to add: modal verbs. Earlier plan: Add **Proofreading marks** *(next up)*, **run-ons**, **4 sentence types**, **subject & predicate**, **helping/linking verbs & future tense**, **confused homophones** (`to/too/two`, `there/their/they're`, `your/you're`, `its/it's`), and **abbreviations/titles**. *(G4–5 cap: 6 compact levels — compound/complex sentences, prepositional phrases, progressive/perfect/modal verbs, reflexive/relative pronouns, adj vs. adv, title formatting.)*
- **Spelling** *(1–5; 1–3 built Nov 26, 4–5 Dec 6, 2026, in `apps/spell/`)*: Phonics-order spelling + parent lists + **suffix spelling rules** (drop `e`, double consonant, `y → i`, `-f/-fe`) + **ABC order**; 4th–5th: prefixes, suffixes, homophones in sentences, **guide words**, word roots *(Dec 6, 2026)*.
- **Writing Skills** *(live Nov 26, 2026 in `apps/write/`, `angelio.org/write/`, 39 levels through Grade 5)*: Sentence building/expanding/combining, scaffolded QWERTY typing (`⌨️ Write` track across Grades 1–5), paragraph ordering + **"doesn't belong"**, **topic & concluding sentences**, transitions, **fact vs. opinion + reasons**, friendly letters & envelopes. *(G4: show don't tell, short summarizing, in-place draft editing & open-ended checklist writing. G5: essay structure, evidence and examples, bigger linking words, hooks, dialogue, trimming wordy sentences.)*
- **Articulate**: Keep as-is.

### Explicitly Out (to prevent bloat)
- Financial literacy (taxes, pay stubs, credit), Roman numerals, stem-and-leaf plots, Grade 5 pre-algebra/variables, formal research/plagiarism drills, poetry rhyme schemes, and standalone Comprehension / Vocabulary / Geometry / Multiplication-2 apps.

## Catechism with the game styles we already have (owner's idea, Nov 2026)

Each idea reuses a piece that already works, so they're cheaper to build than new game types. A natural
anchor: **First Reconciliation and First Communion prep (grade 2)**, plus the Montessori-based
**Catechesis of the Good Shepherd**, which fits the Montessori colors and materials already in Grammar!.

| Game style we have | Catechism version |
|---|---|
| Sentence order (Grammar!) | **Prayer Builder**: put the lines of the Sign of the Cross, Glory Be, Our Father, Hail Mary, Apostles' Creed in order, read aloud |
| Fill the blank (Grammar!) | **Finish the prayer** line by line; later, short Bible verses |
| Sort into groups (Montessori classify) | Seven sacraments (initiation, healing, service), works of mercy (corporal or spiritual), virtues (theological or cardinal), commandments (love God or love neighbor) |
| Colors and symbols (Montessori colors) | **Liturgical colors**: purple for Advent and Lent, white for Christmas and Easter, green for Ordinary Time, red for Pentecost and martyrs; "what color will Father wear?" |
| Drag-and-drop timeline (planned for history) | The **Church year** wheel; the **parts of the Mass** in order; salvation history (Creation, Noah, Abraham, Moses, David, Jesus, Pentecost) |
| Bead bars and counting (Doubles!) | **Rosary**: count a decade (10 Hail Marys), 5 decades, the 4 sets of mysteries and their days |
| Speech checks (Articulate) | **Say the prayer** and see each word light up; memorize a verse. A good reason for family codes |
| Sticker World playsets | **Build the sanctuary**: place the altar, tabernacle, ambo, crucifix, candles and font, each named and explained (like the atrium model in Good Shepherd) |
| Q and A choice (Sense modes) | Simple catechism questions ("Who made you? God made me.") and **saints and their symbols** (St. Peter's keys, St. Francis's animals, St. Patrick's shamrock) |

Content needs care: follow the Catechism and a children's catechism (for example the Baltimore No. 1
questions, public domain).

## Civics (owner's idea, Nov 2026): "how our government works", nonpartisan

- **Three branches** (a tree with three branches): sort jobs into legislative (makes laws), executive
  (carries them out), judicial (decides what laws mean); checks and balances as a see-saw.
- **How a bill becomes a law**: an idea → a bill → the House and the Senate vote → the President signs or
  vetoes → it becomes a law. Drag the steps along a path, like a board game.
- **Voting**: a class election (vote for the class pet's name), secret ballots, counting with tally
  marks (a math tie-in), majority wins; who can vote, how to register, why every vote counts.
- **Forms of government**: monarchy, democracy (direct), republic (representatives), dictatorship;
  "who decides?" scenarios to match.
- **History of democracy** (on the history timeline): Athens, the Roman Republic, Magna Carta, the
  Mayflower Compact, the Declaration of Independence, the Constitution and Bill of Rights, women's
  suffrage, the Voting Rights Act.
- **Local government**: mayor, city council, school board, fire and police; "who do we call?" (a
  pothole, a new park); a Sticker World **"Build your town"** playset.
- **Symbols and rights**: the flag, the Capitol, the White House, the Liberty Bell; rights and
  responsibilities. A natural tie-in with Catholic social teaching: the common good, the dignity of
  every person, and subsidiarity (solve things at the most local level first).

## Maybe someday (not part of 1.0)

- **Vocation adventure** (his wife's idea, Dec 26, 2026; he wants it on the site and on TV): a choose-your-life game, from Baptism on. `docs/wip/vocation-adventure.md`
- **Angelio on TV** (Dec 26, 2026): Roku and Fire TV (he has both to test on), lessons and the adventure played with the remote. `docs/wip/tv-app.md` **Next after Fire TV: Which Way, Lord? on Roku**, as filmed scenes with choices to click (his ask, Dec 31: "don't let me forget").

## Platform

- **Catholic words and themes** in questions across all apps (counting rosary beads, saints' names in grammar sentences, feast days in the calendar questions). Plan: keep each app's question banks in data files so a "Catholic" set can be swapped in.
- **Pro voice access token**: all apps share angelio.org, so one token in localStorage (e.g. `angelio:token`) can unlock the Pro voice everywhere; each app's Worker checks it before calling Workers AI, and the device voice is the free default.
- **Donations**: a donate link on the hub (and a small "Support Angelio" link on each app's grown-ups page).
- **Shared look**: every app built from shalone86/app-template (lesson cards, varied prompts, voice with fallback, sounds, motion, offline).
- **Back to the hub**: a small "Angelio" link in each app's top bar.
- **Accounts stay optional** (or never): progress lives on the device; an export/import code for moving between devices.
