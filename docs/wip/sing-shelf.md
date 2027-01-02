# Sing: the hymn Songbook as a shelf in Watch & Sing (ideas, WIP)

**Status (Dec 21, 2026):** "Repeat a line" is live in Bell Tower's Songbook (PR 58). Hymns in Watch & Sing are built on branch
`claude/fervent-hawking-nq55l8` (not merged, not live): a **Hymn of the day** card and a **Hymns** row below Songs.
**Next step:** deploy the branch (hub and Bell Tower), then he records Holy, Holy, Holy at angelio.org/studio/hymns/ and says how the timing and the sound are (see "Recording a hymn" below).

| Hymn of the day | Hymns row, below Songs | Repeat a line (live) |
|---|---|---|
| ![Hymn of the day](../img/watch-hymn-of-the-day.png) | ![Hymns row](../img/watch-hymns-row.png) | ![Repeating a line](../img/songbook-repeat-line.png) |

- **His pick (Dec 21):** the front page was getting full, so no new row at the top: one card of the day, the row at the bottom.
- **Does:** tapping a hymn opens Bell Tower's sing-along (`/belltower/?from=watch#/songs/<id>`); its ◀ leads back to Watch & Sing.
  The season's hymns come first; the hymn of the day is one of the season's.
- **Doesn't:** play inside Watch & Sing itself, show in search, or count as watched.
- **Cards are a made copy:** after changing a hymn in `apps/belltower/public/js/hymns.js`, run `node tools/hymn-cards.mjs`
  (`npm test` fails until you do). The local pictures show an empty Jesse Tree card: only the local stand-in.

## Fewer buttons under a song (his ask, Jan 2, 2027)

**Status:** built on `claude/song-screen-buttons-7qxqrx` (draft PR, Bell Tower v101), not live. **Next step:** he tries the preview, then says merge.

![Before, and a drawing of after](../img/songbook-buttons.png)

- **Why:** nine small buttons looked messy. His words: "this is for kids, so I dunno if menu diving is the best way": kids want play, bells or choir, and do re mi or real notes, "but not every kid wants that last one".
- **Always out:** ▶ Sing Along; Bells, Choir (and Voice on a song with a recording); Do re mi, Real notes. Tap the lit notes button again for plain colors.
- **Behind ⚙️:** speed, language, which real notes (in color, in black, as in the book), Voice + Bells, Restart.
- **Size:** he liked the look but found the first buttons huge: "20-30% smaller". Now about 25% off (Sing Along 48 px tall, was 64); a finger can still hit at least 44 px around each.
- **Title:** ‹ › are the songs before and after; ◀ goes back to all songs, so the bottom row is gone.
- **Practice a line:** still slows down by itself, and now goes back to the speed before when the line is tapped again.
- **Notes are kept per child** now (`belltower-songlook:v1`), as the voice is; a child starts from the device's older pick.
- **Also fixed:** in dark mode the staff lines of the real notes didn't show.
- **Not checked:** a real browser, phone or controller (only simulated pages).

## Verse 1, then "Now you sing!" (his pick, Jan 1, 2027)

**Status:** built; merged into `claude/zen-newton-8qjmg8` (Jan 2), live Jan 2. **Next step:** he brings in his first verse 1 recording on the Studio's Hymns page.

![Now you sing!](../img/songbook-now-you-sing.png)

- **Does:** a recording can sing verse 1 only (`verses: 1` in `sung.json`). After it, the bells play the tune's closing phrase, "Now you sing!" shows,
  and the bells carry the other verses. Studio → Hymns has "Verse 1 only / All verses", and a key for a recording brought in from elsewhere.
- **Starts on bells** until a child picks another way on a song with a recording; then every such song starts that way for that child.
- **Doesn't:** say "Now you sing!" out loud; change hymns whose recording sings every verse, or hymns with one verse.
- **Not checked:** a real iPhone; how the turnarounds sound on each tune (his ear decides).
- **Code:** `turnaroundOf` and `buildTrack({ voiced })` in `songbook.js`, `sungVerses` in `sung.js`; the recording keeps its place because verse 1's times don't move.

## Song Maker: he writes the songs himself (his ask, Dec 26, 2026)

**Status:** live at angelio.org/songs (Dec 27, 2026); it can go on the home screen. **Next step:** he writes one on his phone and says what's slow or confusing.

![Writing a song, pasting a tune, and trying it as a sing-along](../img/song-maker.png)

**Chords and lead sheets** (his ask, Dec 27, 2026): 🎸 Chords, tap a note, tap a chord, or let it guess. 📄 Lead sheet prints it.
![Chords, and the printed lead sheet](../img/song-maker-chords.png)

- **Does:** type the words (split into syllables), tap colored notes; 3, 5, 6 or 8 notes, or pick his own (8 at most). Each line: Echo, Leader,
  Kids or Everyone. Repeat a line or a whole part: the same, new words, or a new tune; "Chorus again" follows the chorus when it changes;
  copy a few notes and paste both, the tune or the words. Play it live; MIDI keyboard (not on iPhone or iPad), MIDI file in and out.
- **Then:** "Put it on the site" adds it to the Songbook and Watch & Sing by itself. His older Catechism songs open in it too, the
  unfinished "Jesus Teaches God Is Love" among them.
- **Doesn't:** sharps, flats, chords or harmony; words from a MIDI file; sing the words (bells or choir, until he records it on the Hymns page).
- **Not checked:** a real iPhone, a real MIDI keyboard.

## Sections, and Christmas carols (his ask, Dec 24, 2026)

![The Songbook in sections, and the carols on Watch & Sing](../img/songbook-sections.png)

- **Why:** he couldn't find his Catechism songs: they were live, but last in a list of 39.
- **Does:** the Songbook and Watch & Sing's "All hymns" page are in sections (`shelfOf` in `songbook.js`), the season's first. Christmas
  Carols lead all through Advent and Christmas, with their own row on Watch & Sing's home page then. The Hymns row shows his call-and-echo songs early.
- **New:** Hark! the Herald Angels Sing (verses 1 and 3), and Gloria in Excelsis Deo (the refrain of Angels We Have Heard, on its own card).
- **Doesn't have:** the rest of Joy to the World (only its first two lines are here).

## 15 new songs (his ask, Dec 24, 2026): live

| Divine Liturgy (1906 Prostopinije) | Catholic | Spirituals and gospel |
|---|---|---|
| Our Father on a reciting tone, God Is the Lord (tones 2, 4, 5, 7, 8), O Come Let Us Worship, Holy Holy Holy Lord of Sabaoth, We Praise Thee, Blessed Be the Name, Many Years | Holy God We Praise Thy Name, Hail Holy Queen, Faith of Our Fathers | Go Tell It, Were You There, Lord I Want to Be a Christian, Jacob's Ladder, Amazing Grace |

- **Sources** are in the comment above each song in `hymns.js`; all public domain, read from the printed page.
- **Doesn't have:** tones 1, 3 and 6 (they need sharps or naturals the bells don't have; so does "Let my prayer arise"); the
  Epistle reader's own tone (no printed public-domain source found yet; he could record it); Immaculate Mary (no pre-1931 source with its
  usual English found); Blessed Assurance (one sharp); Balm in Gilead (in Gospel Pearls, 1921, no. 158: not read yet).
- **Ask him to check by ear:** the English fitted to Eastern notes (repeated notes added or dropped), and the Slavonic spelling.

## His Catechism songs as sing-alongs (Dec 24, 2026)

**Status:** "Who Are the Saints?", "The Sign of the Cross" and "God Created It All" are live. "Jesus Teaches God Is Love" is off the
site (`DRAFTS` in `hymns.js`): he says some notes are wrong and had no time to say which (Dec 24).
**Next step:** when he's ready, ask which line sounds off and fix it. No new song until he has tried these with his kids.

![Who Are the Saints? as call and echo](../img/songbook-call-and-echo.png)

- **Does:** every line twice, 🎤 Leader (an octave lower) then 🙌 Echo; one chorus, one verse; the words follow along.
- **Doesn't yet:** start from its lesson's page.
- **How the notes were found:** his voice was separated from the recording, then its pitch was compared note by note with
  what we wrote: 86 of 90 land within a half step (octaves aside). Three of the other four are the first or last note of a line.
  The Sign of the Cross: 104 of 108. God Created It All: 124 of 136 (10 more are just past a half step).
  Jesus Teaches God Is Love: all 39 of the leader's, 20 of the 39 echoes (the kids sing those more freely, so the echo copies the leader).

His wish: one short song per Catechism lesson, 1 verse and 1 chorus, call and echo only, so catechists sing it before class.
The plan of 32 songs is in ROADMAP.md ("Catechism Music Series"). Words from his recordings (speech-to-text) and lead sheets:

| Already call and echo: trim to 1 verse + chorus | Set to a nursery tune (notes known): needs shorter, echoed words |
|---|---|
| Who are the Saints, Jesus Teaches God is Love, God Created It All, Sign of the Cross, Jesus Wants Us to Forgive, Jesus is Lord, Who is Jesus Christ ("Glory to Jesus!" answers), Blessings | Eucharist (Baa Baa Black Sheep), Baptism (Mary Had a Little Lamb), Body of Christ (Head, Shoulders), Priest Indeed (If You're Happy), I Love to Pray (Apples and Bananas), We Hope to Go to Heaven (A Tisket A Tasket), When We Go to Mass (Mulberry Bush) |

The words are his: never write them. He can type them in the Song Maker (above).

## Five looks for the notes

One button in the sing-along steps through them and remembers the last:
🎨 Colors → 🎨 do re mi → 🎼 Color notes → 🎼 Notes → 📖 As in the book. All five are live (PRs 60, 61).

| 🎼 Color notes | 🎼 Notes | 📖 As in the book (Holy God, in D) |
|---|---|---|
| ![Color notes](../img/songbook-look-color-notes.png) | ![Black notes](../img/songbook-look-notes.png) | ![As in the book](../img/songbook-look-book.png) |

- **Does:** a real five-line staff with a treble clef; note shapes show the length (eighth, quarter, half, whole, dotted).
- **One syllable under each note (his rule, Dec 21):** the ribbon shows "Ho-" then "ly," each under its own note and lit with
  it, never the whole word under the first note; a held note shows a line (—). On the branch, not live. The verse text
  below the ribbon still shows whole words.
- **Doesn't:** show rests, bar lines or a time signature (the hymn data has no measures), or join eighth notes with a beam.
- **Looks 3 and 4 are always in C:** do sits on the line under the staff for every hymn, no sharps or flats.
- **As in the book:** notes, sharps or flats, and the sound move to the key the source prints (`key` on the hymn in hymns.js,
  taken from the source noted there, never guessed). 16 hymns have it. Five don't, so the button skips it for them: Brother
  Guido's Notes, Joyful Joyful, Joy to the World, Praise God from Whom, Silent Night. To add one: its key from a public-domain score.
- **AI singing try-out (his picks, Dec 21):** Holy, Holy, Holy (English, one verse), with a free singing tool, on his Mac.
  Verse 1 is ready as a MIDI file with the words on the notes: `docs/wip/sing-tryout/holy-verse1.mid`, made by
  `node tools/sing-midi.mjs holy-full <out.mid>` (any hymn id; it sounds in the hymn's printed key).
  Tried on his Mac, Dec 21: VOCALOID6 (his pick) is there only as a plug-in for Logic Pro, and it has **no voice installed**
  ("No voice has been installed"), so it can't sing yet. No clip made. Either he installs a VOCALOID6 voice, or try a free
  program (OpenUtau or Synthesizer V Basic).
  His pick after that: OpenUtau (free). Installed Dec 21: OpenUtau 0.1.576 in Applications, and the free CHiAKi v1.8.2
  voice (huggingface.co/chiakic/chiaki-diffsinger) in `~/Library/OpenUtau/Singers/Chiaki`. Its terms, read Dec 21: works may
  be published in a free app, with a credit to CHiAKi as the singing voice (a credit names the voice: weigh it against
  "no notes about AI on the site").
  **First clip made, Dec 21:** `docs/wip/sing-tryout/holy-verse1-chiaki.m4a` (46 s, verse 1, in D). How: `node tools/sing-midi.mjs
  holy-full <out.mid> --openutau`, then in OpenUtau: File, Open the .mid; singer CHiAKi; phonemizer "DIFFS EN"; File, Export
  Audio, Mixdown To Wav File. Nothing tuned: default settings. He hasn't heard it yet. A speech-to-text model got about
  half the words from it (it heard "Holy, holy, holy", "in the morning our song shall", "mighty God", "blessed"; it missed
  "Lord God Almighty", "rise to Thee", "merciful", "three Persons", "Trinity"): such models do badly on singing, so his ear decides.
  **More voices, Dec 21 (he asked):** five more clips in `docs/wip/sing-tryout/`, same verse, default settings.
  - `holy-verse1-lem.m4a`, `-lem-phascogale.m4a`, `-lem-quoll.m4a`: the free Lem voice (DS 2.5, wik-wav.neocities.org), a low
    voice in three colours, sung an octave lower (D3 to D4). Terms, read Dec 21: free, hymns allowed, the voice must be named
    "Lem", no NFT or crypto. It needs the OpenVPI vocoder (installed in `~/Library/OpenUtau/Dependencies`). Quieter than CHiAKi.
  - `holy-verse1-chiaki-boy.m4a`, `-chiaki-boy-deep.m4a`: CHiAKi with the gender curve at +42 and +100 (her boy voices).
  - The speech-to-text model got nearly every word from the three Lem clips (all but "merciful and mighty"), about half
    from CHiAKi and her light boy voice, and little from the deep boy voice. A weak signal; his ear decides.
  - **His verdict, Dec 21: not good enough.** "A large accent that is super distracting", and "straight up robots. My kids
    wouldn't care, but parents would." He's thinking of recording it himself. So: no free OpenUtau voice (CHiAKi, Lem) on the
    site. Not tried: paid voices made from native English singers.
  - How: each clip has a `.ustx` project beside it (made from `holy-verse1-lem.ustx` by changing the singer, the octave, the
    `genc` curve or the `clr` voice colour). In OpenUtau: File, Open; File, Export Audio, Mixdown To Wav File.
  Before using a voice: read its terms for use in a free app. Slavonic: try AI too; real voices only if it says the words wrong. Bell Tower's "no AI voices" line is gone
  (his rule, Dec 21: AI wherever it does the job, no notes about AI on the site; see CLAUDE.md).

## His own voice, cloned (his ask, Dec 27, 2026)

**Status:** all nine hymns are LIVE in the Songbook as 🎤 Voice, every verse (Dec 29, his yes). Checked on angelio.org: all nine list, download and play. Uploaded at his ask straight to R2 with the environment's `CLOUDFLARE_API_TOKEN` (no Studio key needed): run each `verses.py` file through the Studio page's own cut (lead 0.6), PUT to `content/hymns/audio/<id>-en.wav`, then add it to `content/hymns/sung.json` (last; keep what is in it). His voice doesn't go through the repo, which is public. **Now (his ask, Dec 29: "My daughter really wanted a real voice to sing along with, let's especially do the christmas ones next"):** Silent Night, Angels We Have Heard, the Gloria, Adeste, Hark, Joy to the World, Go Tell It (`verses.py make silent adeste angels hark joy gotell gloria`); then the other English hymns. Not Boh predvičnyj: the tool can't sing Church Slavonic. **He says the Our Father has the worst pronunciation of all:** redo or he sings it. **Later:** Mom's samples. Weak spot: "Hallowed" in the Our Father sounds like "hello it" to speech-to-text after six tries.
**Mom's voice (his ask, Dec 29):** recorder page claude.ai/artifact/45cjdRFcTTnkwEiPb45Eby (slug 18f069dc-0b6f-418f-b1a2-3b942e3076d0, code in `sing-tryout/clone/recorder-mom/`), private to him, so she sings on his phone. Collect like his: `takes/<m-mountain|m-sounds|m-grace|m-silent>/parts`. Nothing recorded yet.

- **Tool:** SoulX-Singer (github.com/Soul-AILab/SoulX-Singer, Apache 2.0): notes + words + a few seconds of a voice; it makes its own English, so no
  accent carried over from CHiAKi or Lem. No graphics card needed: about 2.5 to 3 minutes per line, 11 a verse. Python 3.10, torch 2.2, `model.pt`
  (the faster `model-mf.pt` has no published code yet). There is also a Mac app from the same makers, Loxi Singer Studio (not tried).
- **Sample used:** 8 seconds, three leader lines of "Who Are the Saints?", separated from the music.
- **Measured:** notes within a half step 47 of 48 (A, whole words) and 46 of 48 (B, split by syllable). Speech-to-text heard every word but one in each:
  A "persons" as "burns"; B "and mighty" as "Almighty".
- **Scripts:** `sing-tryout/clone/` (`make.py` notes and sample, `run.py` sings, `chk.py` checks). Paths inside are that session's.
- **Recorder page (his ask, Dec 29):** claude.ai/artifact/EkRvpNGRJ4Esg4FxjQCYKS, private to him; code in `sing-tryout/clone/recorder/`. Four songs
  to sing and tick off (two needed, two extra), from his phone's browser or a Voice Memo. To collect: `db_list` on `takes`, then on
  `takes/<song>/parts` with `as_file`, then `clone/unpack.py <file> out.wav` (44.1 kHz).
  First take (Holy, Dec 29): unusable, it fades in from silence over all 42 seconds (about 1.9 dB a second; cause on the phone not found). Its last
  10 seconds are clean, so his mic, room and singing are fine. The page now records with the phone's own recorder and warns about a fade.
  The Studio's Hymns page records the old way (`hub/public/studio/hymns/`): check it on his phone for the same fade.
- **All four samples saved, Dec 29, all usable** (no fade; every word heard; the clipping is under 0.1 ms at a time). He sings Holy with do near G#2, lower than take B.
  Being made from its line "Early in the morning…" (`clone/make2.py`): Holy in his key and in B's, and Amazing Grace, which he never recorded.
  Next: his verdict, then a spiritual from the "Go Tell It" sample and a chant from the Our Father one.
- **His verdict on the three clips (Dec 29): "all sound good but could be better, like more precise hitting of the notes", and more clarity.**
  Clarity: the clone copies the sample's background noise (pauses at -29 dB in both), so the sample is cleaned first (demucs, vocals only: about -38 to -50 dB).
  Notes: `clone/tune.py` puts each note on pitch after singing (within 1/10 of a half step: Holy 19 to 41 of 48, Amazing Grace 10 to 25 of 35).
- **His verdict on the cleaned, tuned set (Dec 29):** Amazing Grace and Were You There? are good enough. Holy is usable but "doesn't sound like me" with a slight
  accent. The Our Father chant is the worst: "a lot of accent", "too fast, not like chant at all".
  Now: Holy and the chant again from the "Go Tell It" sample (the cleanest one), the chant about half as fast, and a batch: Lord, I Want to Be a Christian;
  Jacob's Ladder; Faith of Our Fathers; Holy God, We Praise Thy Name; Joyful, Joyful. `clone/hymn.py` makes any English hymn (dictionary pronunciations).
- **Batch of Dec 29, all from the "Go Tell It" sample, tuned.** Speech-to-text heard every word right. Notes within 1/10 of a half step (within 1/4):
  Holy 42 of 48 (48), chant 25 of 45 (39), Lord I Want to Be a Christian 41 of 51 (49), Jacob's Ladder 24 of 29 (29), Faith of Our Fathers 30 of 54 (45),
  Holy God 43 of 54 (52), Joyful 38 of 62 (58). The chant and Faith of Our Fathers are the least exact. Accent and likeness: only he can judge.
- **His plan and rule (Dec 29):** the clone sings most hymns; he records the few it can't (Slavonic, any we can't get right). "better goofy and
  available to learn that just bells and a synth choir." **A new hymn goes straight on the site once the checker hears every word right**, and he is told which;
  one with a wrong word waits for him. Goofy vowels are fine; a word that sounds like another word is not. The Our Father stays up while a better one is tried.
- **Order:** the carols, then emmanuel, old, queen, ghost, forty, expected, stars, sacred, stabat, king, worship, sabaoth, praise, name, blessed (names in
  `verses.py`; about 3 hours of singing), then the chants whose words aren't split by syllable (christ-risen-1906, trisagion, lord-have-mercy).
- **Slavonic cheat sheet (his ask, Dec 29):** the Studio's Hymns page sounds out every Slavonic line under it, strong syllable in capitals, with a sound key
  (`hub/public/studio/hymns/slavonic.js`). Sounds and most accents: the Byzantine Catholic Hymnal (Metropolitan Cantor Institute, 2007) and its Rusyn alphabet
  sheet. Accents not marked there are in `ALSO`, from the usual Church Slavonic: he should check those. Left hooks off as printed: Prijsol, Cest, lud.
- **Dec 30:** 22 hymns live; the grown-ups' note (`SYNTHETIC_NOTE`) is live. Held for his ear: Hail, Holy Queen ("Sing with us" glitched, retakes `qs`),
  Emmanuel ("strange pacing": the Songbook has the free-rhythm version, "Emmanuel" ends on 1 beat; trying the common 3-beat hold, `fix5` takes 0-2;
  if he likes it, change `emmanuel` lines 1 and 5 in hymns.js to end `do:3`), Our Father (samples pc and prompt3, `ask2/`).
  Being redone: we-praise-thee, come-let-us-worship, heavenly-king, holy-lord-of-sabaoth (`fix5`). Still to sing: stabat, blessed, sacred.
- **Voice + Bells** (his ask, Dec 30: "The bells give you the best melodic idea to match, the voice gives you an idea of how the words should
  sound"): the sound button goes Bells, Voice + Bells, Voice, Choir. The bells ring in the voice's key (`do` in `sung.json`, else the printed key), from
  middle C up: lower ones muddied Silent Night.
- **Dec 31:** 31 live, Our Father redone from sample prompt3 (his pick, C), Emmanuel with the 3-beat hold, O Sacred Head. blessed-are-you and stabat-mater approved.
  No voice yet (12): christ-risen-1906, trisagion, lord-have-mercy, truly-proper (English, can be cloned); salve-regina (Latin); boh-predvicnyj, god-is-the-lord-tones,
  many-years (Slavonic, he records); who-are-the-saints, sign-of-the-cross, god-created-it-all (his own songs); guido.
  Every new hymn now passes four checks: `words.py`, `slips.py` (off-pitch notes; `unslip.py` moves just those), `rude.py` ("emotion" once sounded like something awful), then `golive.py`.
- **New songs (Dec 31, his pick: all four groups), on the branch, not live:** The First Noel, Away in a Manger, O Little Town, What Child, God Rest Ye, Joy to the World (whole),
  We Three Kings; Jesus Christ Is Risen Today, Christ the Lord Is Risen Today, Crown Him; All Things Bright, Praise to the Lord, For All the Saints, Let All Mortal Flesh.
  Sources: Open Hymnal Project text (`newhymns/abc.py`, `add.py`) and two scans on archive.org (in the notes in `hymns.js`). First and last printed verse.
  **Next:** the clone sings them (`clone/songs.sh`, safe to run again), then live with his yes. Then from the 1906 Prostopinije scan (mci.archpitt.org/books/Bokshai/):
  Only-begotten Son (p. 157-159), Cherubic Hymn (No. 1, p. 164: fits the bells). The Theophany troparion isn't in it (only the canon, p. 120).
- **His three Catechism songs:** he wants to hear the clone try them ("But I might end up recording them"). Send him the mp3s; don't put them up without his yes.
- **Eastern chants (Jan 1, 2027):** he picked the **rhythm of speech** (strong syllables longer, small words quick, a breath after each phrase). It is in the Songbook for the free
  chants: `node tools/chant-pace.mjs` writes `chant-pace.js`; voice, bells and words all follow it. Recordings from before keep the old beat (`isSteady` in `sung.js`).
- **Words, checked against his church's pew book** (MCI, © 2006, so not copied): most tunes match, the 1906 English often doesn't.
  English kept: Our Father, Lord Have Mercy, Holy Lord of Sabaoth, Come Let Us Worship, Blessed Be the Name. English from *Orthodox Daily Prayers* (1982, public domain in the US,
  gutenberg.org/ebooks/34981), much closer: Truly Proper, O Heavenly King, Holy God. **Slavonic only:** Cherubic Hymn, Christ Is Risen, When in Jordan, Only-begotten Son, Blessed Are You,
  We Praise Thee. He does not want to ask for permission. **Going live:** put up the new voice for Our Father, Come Let Us Worship, Holy Lord, Blessed Be the Name and O Heavenly King
  right after the deploy (O Heavenly King's old recording sings the old words).
- **His songs:** God Created It All is live (32). The Sign of the Cross: no, he didn't pick the clone. Who Are the Saints: "Theodora" still unclear.
- **His voice stays out of the repo** and off outside services unless he says so.

## Stand-in until he records: the tune on "la" or "doo" (his idea, Dec 21): no

Tried on Holy, Holy, Holy verse 1 with CHiAKi and Lem (`docs/wip/sing-tryout/holy-verse1-{chiaki,lem}-{la,doo}.m4a`).
**His verdict (Dec 21): "there's a strong accent for some reason, even on la and doo. So just keep the choir for now."**
So no AI voice sings in the Songbook; hymns keep the coded choir and bells until he records them.

## Recording a hymn: the Studio's Hymns page (his ask, Dec 21: "in the angelio studio leave me a section where I can record the hymns")

**angelio.org/studio/hymns/** (`hub/public/studio/hymns/`). Built on the branch, not live; he hasn't recorded anything yet.

- **What he does:** picks a hymn (and its language), puts on headphones, presses Record: four clicks, then the tune,
  and he sings every verse in one take while the words light up line by line. Then Listen (with the tune under it),
  "Voice earlier / later" in 30 ms steps if they aren't together, and Save. "Take it down" removes a recording.
  Options: the tune on or off, a click on the beat, the tune an octave lower. A hymn he has sung shows 🎤 in the list.
- **Recorded somewhere else (Logic):** "Download the guide", sing to it from bar 1, bounce the voice alone,
  "Bring in a recording".
- **Where it goes:** the Studio holds the master, like its other content: R2 `content/hymns/audio/<id>-<lang>.wav`
  (one channel, 32 kHz, cut to the hymn, evened out) and the list `content/hymns/sung.json`
  ({ id: { lang: { lead, saved, bytes } } }; lead = seconds before the first note). A replaced or removed take is kept in
  `content/hymns/history/`. Anyone may read `/api/hymns/sung` and `/api/hymns/audio?id=&lang=` (answers Range requests).
- **In the Songbook:** `js/sung.js` asks for the list once (`loadSung`); a hymn with a recording opens on 🎤 Voice, and
  the button steps Voice, Bells, Choir. The recording keeps step with the ribbon at Slow, Easy and Normal (it plays
  slower at the same pitch) and with "repeat a line". No sw.js change is needed when he saves a recording.
- **Code:** `take.js` (what the guide plays, cutting a take, the WAV; tested in `hub/test/hymns-take.test.js`),
  `rec-worklet.js` (the microphone, timed on the same clock as the guide), `hymns.js` (the page), routes in
  `hub/worker/studio.js` and `hub/worker/index.js` (`hub/test/hymns-sung.test.js`).
- **Doesn't yet:** back the recordings up to GitHub with the nightly Studio backup (they are only in R2 and its history
  folder); save them for Trip mode's offline download; move to another key with "As in the book" (the recording is in
  the printed key); make the file smaller than WAV (about 3.8 MB a minute).
- **Checked Dec 21** in a browser against the real hub worker code with a stand-in microphone (a steady tone): record,
  listen, nudge, save, the Songbook picking 🎤 Voice and fetching the recording, reload, save the timing, take down,
  download the guide, bring in a file. **Not checked:** a real microphone and a real voice, how close the automatic
  timing lands on his Mac or iPad (Bluetooth headphones add delay; wired is safer), Safari.
- **Older path, still works:** `node tools/sing-guide.mjs <id> guide.wav` and `node tools/sung-add.mjs <id> take.wav`
  ship a recording inside the app (`SUNG` in `js/sung.js`) instead of the Studio. The Studio's recording wins.

## Why

His daughter doesn't like the Bell Tower game but loves singing from its Songbook. He wants families, kids above all,
to learn the most common hymns West and East, and Slavonic hymns with the right pronunciation and notes.

## His picks (Dec 20)

| Question | Pick |
|---|---|
| Where it lives | A "Sing" shelf inside Watch & Sing. Bell Tower keeps using the same hymn list. |
| Real voices | Our family records them (Dad, Mom, kids), a verse each, in the Studio. Start with 3 or 4 hymns. |
| What first | Learn mode on the 26 hymns already there, before adding more. |

## Learn mode (first thing to try)

- Slow down, repeat one line, tap a word to hear it said.
- Tap a hymn, it starts: no menu first.
- Slavonic: each word said slowly, by a real voice (his or a cantor's), never a made-up one.

## Later

- Grow toward the 40 or so most common hymns, West and East. Never write words or translations ourselves.
- Sung voices in the choir (AI first, family where AI can't), replacing the coded "ah" hymn by hymn.
- Hymn list editable in the Studio (the Studio comes first).

## To check before building

- **mci.archpitt.org, read Dec 21** (`About_this_site.html`; its contact page not read). Learning there is free; copying into our app is not covered:
  - Sheet music: "may be downloaded for private use or (with the permission of your priest or bishop) for use in church."
  - Recordings: "may be freely downloaded for personal study; it may not be redistributed without permission."
  - Words and translations: no rule stated. Nothing about other websites or apps.
  - So: fine to link to MCI and to learn from it. To copy its notes, words or recordings into Angelio, ask MCI first.
  - **His pick (Dec 21): public domain only.** Nothing copied from MCI; link to it for more.
  - Needs no permission: the 1906 Bokšay tunes, Hapgood's 1906 English (both public domain), and our own family recordings.
- Where the hymn list lives once two apps share it (`apps/belltower/public/js/hymns.js` now): one master, copies tested.
- Bells only have sol, to sol' with no sharps or flats. A sung shelf doesn't need that limit: which waiting tunes it frees.
