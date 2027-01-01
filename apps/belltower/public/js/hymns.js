// The hymns Bell Tower rings. Every tune and every word here is public domain (all before 1931), copied note for note,
// with one exception he chose: Boh predvičnyj, as printed in 1958 (see its entry). test/hymns.test.js checks every line.
//
// A line: n is the melody (notes.js: "do re mi:2", ":" beats, "-" a rest). w is the words, one syllable per note:
// a syllable ending in "-" joins the next into one word, "_" holds the syllable before over one more note,
// and "~" keeps two short words on one note ("v~oň" shows as "v oň").
// A line with t (plain text) lights up as a whole on the sing-along, for lines whose words don't sit one per note.
// No words show while ringing; they come on the finish screen ("Sing it").
// seasons: when the hymn is rung (null = all year). Church year names come from season.js.
// verses: the later verses (lines is verse 1), one entry per line of lines: the words as w, or { t } for plain text.
// Two verses at most, for kids (his rule, Dec 14, 2026): the first and the last as printed. The tests check it.
// A verse line can bring its own notes ({ n, w } or { n, t }) when a chanted verse has more or fewer words.
// langs: the hymn in another language, { cu: { verses: [...] } } with every verse written out the same way.
// lang: the language of lines and verses when it isn't English ("cu", or "la" for Latin). It can still have English in langs.
// "--" at the end of a syllable keeps the word's own hyphen ("all-- un-" shows as "all-un…").
// "fa#" is a half step up, where the book prints a sharp the key doesn't have (songbook: true only; the tower has no such bell).
// chant: a Latin chant: the choir hums it first, not the bells (Eastern songs do this by themselves).
// carol: a Christmas carol (an Eastern one shows as a carol in the Songbook, not as chant).
// fun: a Christmas song or nursery rhyme that isn't about God: its own color, never the Hymn of the day.
// spiritual: an African American spiritual (its own tag in the Songbook).
// catechism: one of his Catechism songs, sung call and echo (his words and tune, not public domain; made with turns() below).
// turn on a line: "call" (the leader sings, an octave lower) or "echo" (the kids sing it back). Every call has its echo.
// shelf: the Songbook section it sits in, when its season doesn't say (Joy to the World rings all year).
// label on a line: a small heading over it in the words ("Tone 4").
// The bells ring verse 1 only; the Songbook sings every verse, in the language picked.
// songbook: true means the Songbook sings it; of the tower's rounds, only The Carillon rings it, in season.
import { parseLine } from "./notes.js";

/** A call-and-echo song: every line sung by the leader, then sung back by the kids. `to` is the echo's own notes, when
 *  they aren't the same (a breath before the next line comes in early). */
const turns = (lines) => lines.flatMap(({ n, w, to = n, label }) => [{ n, w, turn: "call", ...(label ? { label } : {}) }, { n: to, w, turn: "echo" }]);

export const HYMNS = [
  {
    id: "holy", title: "Holy, Holy, Holy", tune: "NICAEA", credit: "Words: Reginald Heber, 1826. Tune: John B. Dykes, 1861.",
    bpm: 84, seasons: null, part: "The first line",
    lines: [{ n: "do do mi mi sol:2 sol:2", w: "Ho- ly, ho- ly, ho- ly!" }],
  },
  {
    // The whole hymn for the Songbook: NICAEA read note for note from the public-domain score on hymnary.org
    // (D major, so do is D), with Heber's four verses; each verse holds a note in its own places.
    id: "holy-full", key: "D", title: "Holy, Holy, Holy", tune: "NICAEA", credit: "Words: Reginald Heber, 1826. Tune: John B. Dykes, 1861.",
    bpm: 84, seasons: null,
    lines: [
      { n: "do do mi mi sol:2 sol:2 la:1.5 la:.5 la la sol:2 mi:2", w: "Ho- ly, ho- ly, ho- ly! Lord _ God Al- might- y!" },
      { n: "sol:1.5 sol:.5 sol sol do' do' ti sol re sol la:1.5 sol:.5 sol:4", w: "Ear- ly in the morn- _ ing our song shall rise to Thee;" },
      { n: "do do mi mi sol sol sol:2 la:1.5 la:.5 la la sol:2 sol:2", w: "Ho- ly, ho- ly, ho- _ ly! mer- ci- ful and might- y!" },
      { n: "do':2 sol sol la:2 mi:2 fa re re:1.5 do:.5 do:4", w: "God in three Per- sons, bless- ed Trin- i- ty!" },
    ],
    verses: [
      [
        "Ho- ly, ho- ly, ho- ly! Lord _ God Al- might- y!",
        "All Thy works shall praise Thy Name, in earth, and sky, and sea;",
        "Ho- ly, ho- ly, ho- _ ly! mer- ci- ful and might- y!",
        "God in three Per- sons, bless- ed Trin- i- ty!",
      ],
    ],
  },
  {
    id: "silent-night-start", title: "Silent Night", tune: "STILLE NACHT", credit: "Words: Joseph Mohr, 1818, tr. John F. Young, 1859. Tune: Franz X. Gruber, 1818.",
    bpm: 150, seasons: ["christmas"], part: "The first line",
    lines: [
      { n: "sol:3 la sol:2 mi:6", w: "Si- _ lent night," },
      { n: "sol:3 la sol:2 mi:6", w: "Ho- _ ly night," },
    ],
  },
  {
    id: "westminster", title: "Westminster Quarters", tune: "WESTMINSTER QUARTERS", credit: "Tower clock chime, Cambridge, 1793.",
    bpm: 72, seasons: null,
    // with do on the low bell: the four chime bells are do, fa, sol and la. Each "change" is four notes; the clock rings
    // 1 change at quarter past, 2 at half past, 3 at quarter to, 4 on the hour (then the big bell counts the hour).
    changes: ["la sol fa do:2", "fa la sol do:2", "fa sol la fa:2", "la fa sol do:2", "do sol la fa:2"],
    lines: [],
  },
  {
    id: "guido", title: "Brother Guido's Notes", tune: "UT QUEANT LAXIS", credit: "Hymn for St. John the Baptist, 8th century. Note names: Guido of Arezzo, about 1030.",
    bpm: 80, seasons: null, part: "The first note of each line",
    lines: [
      { n: "do re mi fa sol la:2", w: "Ut re mi fa sol la" },
      { n: "la sol fa mi re do:2", w: "la sol fa mi re ut" },
    ],
  },
  {
    id: "joyful-short", title: "Joyful, Joyful", tune: "HYMN TO JOY", credit: "Words: Henry van Dyke, 1907. Tune: Ludwig van Beethoven, 1824.",
    bpm: 100, seasons: null, part: "Lines 1, 2 and 4",
    lines: [
      { n: "mi mi fa sol sol fa mi re do do re mi mi:1.5 re:.5 re:2", w: "Joy- ful, joy- ful, we a- dore Thee, God of glo- ry, Lord of love;" },
      { n: "mi mi fa sol sol fa mi re do do re mi re:1.5 do:.5 do:2", w: "Hearts un- fold like flowers be- fore Thee, Op'- ning to the sun a- bove." },
      { n: "mi mi fa sol sol fa mi re do do re mi re:1.5 do:.5 do:2", w: "Giv- er of im- mor- tal glad- ness, Fill us with the light of day!" },
    ],
  },
  {
    id: "joyful", title: "Joyful, Joyful", tune: "HYMN TO JOY", credit: "Words: Henry van Dyke, 1907. Tune: Ludwig van Beethoven, 1824.",
    bpm: 100, seasons: null,
    lines: [
      { n: "mi mi fa sol sol fa mi re do do re mi mi:1.5 re:.5 re:2", w: "Joy- ful, joy- ful, we a- dore Thee, God of glo- ry, Lord of love;" },
      { n: "mi mi fa sol sol fa mi re do do re mi re:1.5 do:.5 do:2", w: "Hearts un- fold like flowers be- fore Thee, Op'- ning to the sun a- bove." },
      { n: "re re mi do re mi:.5 fa:.5 mi do re mi:.5 fa:.5 mi re do re sol,:2", w: "Melt the clouds of sin and _ sad- ness; Drive the _ dark of doubt a- way;" },
      { n: "mi mi fa sol sol fa mi re do do re mi re:1.5 do:.5 do:2", w: "Giv- er of im- mor- tal glad- ness, Fill us with the light of day!" },
    ],
  },
  {
    id: "old-hundredth", title: "Praise God, from Whom All Blessings Flow", tune: "OLD HUNDREDTH", credit: "Words: Thomas Ken, 1674. Tune: Louis Bourgeois, 1551.",
    bpm: 84, seasons: null,
    lines: [
      { n: "do:2 do ti, la, sol, do re mi:2", w: "Praise God, from whom all bless- ings flow;" },
      { n: "mi:2 mi mi re do fa mi re:2", w: "Praise Him, all crea- tures here be- low;" },
      { n: "do:2 re mi re do la, ti, do:2", w: "Praise Him a- bove, ye heav'n- ly host;" },
      { n: "sol:2 mi do re fa mi re do:2", w: "Praise Fa- ther, Son, and Ho- ly Ghost." },
    ],
  },
  {
    id: "silent-night", title: "Silent Night", tune: "STILLE NACHT", credit: "Words: Joseph Mohr, 1818, tr. John F. Young, 1859. Tune: Franz X. Gruber, 1818.",
    bpm: 150, seasons: ["christmas"],
    lines: [
      { n: "sol:3 la sol:2 mi:6", w: "Si- _ lent night," },
      { n: "sol:3 la sol:2 mi:6", w: "Ho- _ ly night," },
      { n: "re':4 re':2 ti:6", w: "All is calm," },
      { n: "do':4 do':2 sol:6", w: "all is bright," },
      { n: "la:4 la:2 do':3 ti la:2 sol:3 la sol:2 mi:6", w: "Round yon Vir- gin Mo- ther _ and Child," },
      { n: "la:4 la:2 do':3 ti la:2 sol:3 la sol:2 mi:6", w: "Ho- ly In- fant so ten- der and mild," },
      { n: "re':4 re':2 fa':3 re' ti:2 do':6 mi':6", w: "Sleep in heav- en- ly peace, _" },
      { n: "do':3 sol mi:2 sol:3 fa re:2 do:12", w: "sleep _ in heav- en- ly peace." },
    ],
  },
  {
    // Christ Is Risen, the Paschal troparion as sung from the family's church book (read note for note from its page).
    // Words: only "Christ is risen!" where they sit one per note; the choir sings "ah" on the rest.
    id: "christ-risen", title: "Christ Is Risen", tune: "Paschal troparion", credit: "Eastern Catholic chant, as sung from your church's book.",
    bpm: 96, seasons: ["pascha"], eastern: true, part: "The bells' Christ Is Risen",
    lines: [
      { n: "sol, do mi sol:2", w: "Christ is ri- sen!" },
      { n: "sol mi fa re:2 do:2", w: "Christ _ is ri- sen!" },
      { n: "fa mi re:2 re:2 mi fa sol:2 mi:2", t: "(ah)" },
      { n: "fa mi re:2 re:2 mi fa sol:2 mi:2", t: "(ah)" },
      { n: "sol, sol, fa:3 mi re do re:2 re:2", t: "(ah)" },
      { n: "sol, sol, sol:3 fa mi re mi:2 mi:2", t: "(ah)" },
      { n: "sol, sol, la:3 sol fa mi re:2 re:2", t: "(ah)" },
      { n: "re:2 la:2 sol fa mi:4", w: "Christ is ri- _ sen!" },
      { n: "sol:2 sol:2 sol:2 mi:4", w: "Christ is ri- sen!" },
    ],
  },
  {
    // The Paschal troparion for the Songbook, whole, with the first and last of its four Easter psalm verses ("Let God
    // arise…", "This is the day…"; two verses at most, for kids) that come before it each time. Both read from Bokšay &
    // Malinič, Cerkovnoje Prostopinije (Uzhhorod, 1906), page 74 (G major, so do is G), with the Church Slavonic words one per
    // note. The book prints verse 1 note for note (pages 74-75) and says the other verses are sung the same way, each followed
    // by the troparion: verses 2-4 keep verse 1's chant (start on ti, do; say the words on re; its turn and its ending), with
    // their words as that book prints them on pages 84-85. Slavonic only (his pick, Jan 1, 2027): the public-domain English is
    // too far from the words his church sings (mci.archpitt.org).
    id: "christ-risen-1906", key: "G", title: "Christ Is Risen", tune: "Paschal troparion (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 92, seasons: ["pascha"], eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "ti, do re re re re re mi fa mi re re re re", w: "Da vo- skri- snit Boh, i ras- to- čat- sja vra- zi je- ho," },
      { n: "ti, do re re re re re re re re re re re do mi re do:2", w: "i da bi- žat ot li- ca je- ho ne- na- vi- dja- šči- ji je- ho." },
      { n: "sol, do re mi:2 re:2 sol:2 fa:2 fa:2 mi fa mi re", w: "Chri- stos _ vo- skre- se iz mer- tvych, _ _ _" },
      { n: "mi:2 sol sol fa mi re:2", w: "smer- ti- ju smerť po- prav," },
      { n: "mi fa:2 sol sol:.5 fa:.5 mi re:2", w: "i su- ščim vo _ hro- bich" },
      { n: "sol:2 fa:2 mi mi re:2", w: "ži- vot da- ro- vav." },
    ],
    verses: [
      [
        { n: "ti, do re re re re mi fa mi re", w: "Sej deň je- ho- že so- tvo- ri Ho- spoď," },
        { n: "ti, do re re re re re re do mi re do:2", w: "voz- ra- du- jem- sja i voz- ve- se- lim- sja v~oň." },
        { w: "Chri- stos _ vo- skre- se iz mer- tvych, _ _ _" },
        { w: "smer- ti- ju smerť po- prav," },
        { w: "i su- ščim vo _ hro- bich" },
        { w: "ži- vot da- ro- vav." },
      ],
    ],
  },
  {
    // The Trisagion ("Thrice-Holy") for the Songbook: chant No. 1 read note for note from Bokšay & Malinič, Cerkovnoje
    // Prostopinije (Uzhhorod, 1906), page 160 (D major, so do is D), with its Church Slavonic words one per note.
    // The book sings it three times; its "Glory… now and ever…" part is left out for now.
    // English: Orthodox Daily Prayers (St. Tikhon's, 1982; public domain in the US, gutenberg.org/ebooks/34981), because it is
    // closer to what his church sings than Hapgood (his pick, Jan 1, 2027).
    id: "trisagion", key: "D", title: "Holy God (Trisagion)", tune: "Trisagion No. 1 (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Orthodox Daily Prayers, 1982.",
    bpm: 84, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "sol:2 mi fa:2 mi:2", w: "Ho- ly God, _" },
      { n: "re mi fa:2 mi:2", w: "Ho- ly Might- y," },
      { n: "re mi fa sol la:2 la", w: "Ho- _ ly Im- mor- tal," },
      { n: "sol sol:2 fa fa mi:2", w: "have mer- cy on us." },
    ],
    langs: {
      cu: { verses: [[
        { n: "sol:2 mi fa:2 mi:2", w: "Svja- tyj Bo- že," },
        { n: "re mi fa:2 mi:2", w: "svja- tyj krip- kij," },
        { n: "re mi fa sol la:2", w: "svja- tyj bez- smert- nyj," },
        { n: "sol:2 fa fa mi:2", w: "po- mi- luj nas." },
      ]] },
    },
  },
  {
    // "Lord, have mercy" for the Songbook: the answers of the Great Litany at the start of the Divine Liturgy, read note
    // for note from Bokšay & Malinič, Cerkovnoje Prostopinije (Uzhhorod, 1906), page 156 (G major, so do is G):
    // "Amen", "Lord, have mercy" twice (two melodies), "To thee, O Lord". English: Hapgood's Service Book (1906).
    id: "lord-have-mercy", key: "G", title: "Lord, Have Mercy", tune: "Great Litany (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 84, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "do:2 re:2 do:2", w: "A- _ men." },
      { n: "re:2 re re mi re:2 do:2", w: "Lord, _ _ have mer- cy." },
      { n: "mi:2 fa sol:2 mi fa mi re:2 do:2", w: "Lord, _ have mer- _ _ _ cy." },
      { n: "do mi:2 re:2 re do:2", w: "To thee, O _ Lord." },
    ],
    langs: {
      cu: { verses: [[
        "A- _ miň.",
        "Ho- spo- di po- mi- luj.",
        "Ho- spo- di po- mi- _ _ luj.",
        "Te- bi Ho- spo- di.",
      ]] },
    },
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from Church Praise (1885), hymn 91.
    // Verses 1 and 4 (first and last there).
    id: "risen-today", key: "C", title: "Jesus Christ Is Risen Today", tune: "EASTER HYMN", credit: "Words: Latin, 14th century, tr. 1749; last verse Charles Wesley, 1740. Tune: Lyra Davidica, 1708.",
    bpm: 120, seasons: ["easter"], songbook: true,
    lines: [
      { n: "do mi sol do fa la la sol mi:.5 fa:.5 sol:.5 do:.5 fa mi:.5 fa:.5 mi re do:2", w: "Je- sus Christ is ris'n to- day, _ Al- _ _ _ _ le- _ lu- _ ia!" },
      { n: "fa sol la sol fa mi mi re mi:.5 fa:.5 sol:.5 do:.5 fa mi:.5 fa:.5 mi re do:2", w: "Our tri- um- phant ho- ly day, _ Al- _ _ _ _ le- _ lu- _ ia!" },
      { n: "ti do' re' sol do' re' mi':2 ti:.5 do':.5 re':.5 sol:.5 do' ti:.5 do':.5 ti la sol:2", w: "Who did once, up- on the cross, Al- _ _ _ _ le- _ lu- _ ia!" },
      { n: "sol:.5 la:.5 ti:.5 sol:.5 do' mi fa la la sol do':.5 ti:.5 do':.5 sol:.5 la:.5 ti:.5 do':.5 re':.5 do' ti do':2", w: "Suf- _ fer _ to re- deem our loss, _ Al- _ _ _ _ _ le- _ lu- _ ia!" },
    ],
    verses: [
      [
        "Sing we to our God a- bove, _ Al- _ _ _ _ le- _ lu- _ ia!",
        "Praise e- ter- nal as His love, _ Al- _ _ _ _ le- _ lu- _ ia!",
        "Praise Him, all you heav'n- ly host, Al- _ _ _ _ le- _ lu- _ ia!",
        "Fa- _ ther, _ Son, and Ho- ly Ghost, _ Al- _ _ _ _ _ le- _ lu- _ ia!",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from John Roberts's setting (1837).
    // Printed sharps, so only the Songbook sings it. Verses 1 and 5 (first and last there).
    id: "christ-lord-risen", key: "F", title: "Christ the Lord Is Risen Today", tune: "LLANFAIR", credit: "Words: Charles Wesley, 1739. Tune: Robert Williams, 1817.",
    bpm: 120, seasons: null, shelf: "easter", songbook: true,
    lines: [
      { n: "do do mi mi sol fa:.5 mi:.5 re:2 sol:1.5 fa:.5 mi fa:.5 mi:.5 re:2 do:2", w: "Christ, the Lord, is risen to- _ day, Al- _ _ le- _ lu- ia!" },
      { n: "do do mi mi sol fa:.5 mi:.5 re:2 sol:1.5 fa:.5 mi fa:.5 mi:.5 re:2 do:2", w: "Sons of men and an- gels _ say, Al- _ _ le- _ lu- ia!" },
      { n: "mi mi sol sol la:.5 sol:.5 fa:.5 mi:.5 re:2 mi:1.5 re:.5 mi fa# sol:2 sol:2", w: "Raise your joys and tri- _ umphs _ high, Al- _ _ le- lu- ia!" },
      { n: "do do mi mi sol fa:.5 mi:.5 re:2 sol:1.5 fa:.5 mi fa:.5 mi:.5 re:2 do:2", w: "Sing, ye heavens, and earth, re- _ ply, Al- _ _ le- _ lu- ia!" },
    ],
    verses: [
      [
        "Soar we now where Christ hath _ led, Al- _ _ le- _ lu- ia!",
        "Fol- l'wing our ex- al- ted _ Head, Al- _ _ le- _ lu- ia!",
        "Made like Him, like Him _ we _ rise, Al- _ _ le- lu- ia!",
        "Ours the cross, the grave, the _ skies, Al- _ _ le- _ lu- ia!",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from the Appendix to Hymns Ancient and Modern (1869), hymn 318.
    // Printed sharps, so only the Songbook sings it. Verses 1 and 5 (first and last there).
    id: "crown-him", key: "D", title: "Crown Him with Many Crowns", tune: "DIADEMATA", credit: "Words: Matthew Bridges, 1852. Tune: George J. Elvey, 1868.",
    bpm: 110, seasons: null, shelf: "easter", songbook: true,
    lines: [
      { n: "do do:.5 do:.5 mi mi la:3", w: "Crown Him with man- y crowns," },
      { n: "la sol do fa mi re:3", w: "the Lamb up- on His throne." },
      { n: "re mi sol la sol fa# mi:.5 re:.5 sol", w: "Hark! How the heav'n- ly an- them _ drowns" },
      { n: "do' ti do' la la sol:3", w: "all mu- sic but its own." },
      { n: "sol sol mi re do la:3", w: "A- wake, my soul, and sing" },
      { n: "la la fa# mi re ti:3", w: "of Him who died for thee," },
      { n: "ti do':1.5 ti:.5 la sol fa re mi", w: "And hail Him as thy match- less King" },
      { n: "sol fa mi re re do:4", w: "through all e- ter- ni- ty." },
    ],
    verses: [
      [
        "Crown Him the Lord of peace,",
        "Whose pow'r a scep- ter sways",
        "From pole to pole, that wars may _ cease,",
        "and all be prayer and praise.",
        "His reign shall know no end,",
        "and round His pierc- ed feet",
        "Fair flow'rs of pa- ra- dise ex- tend",
        "their fra- grance ev- er sweet.",
      ],
    ],
  },
  {
    // VENI EMMANUEL read note for note from the public-domain score on hymnary.org (G major, so do is G).
    // Words: the four verses as printed in Hymns Ancient and Modern (1874 edition, archive.org), each with its refrain,
    // set to the notes the way the score sets its verses ("victory" and "heavenly" sung in two syllables).
    // "Emmanuel" is held three beats, as it is usually sung in four-beat bars (his pick, Dec 30, 2026; the score had one, with a breath).
    id: "emmanuel", key: "G", title: "O Come, O Come, Emmanuel", tune: "VENI EMMANUEL",
    credit: "Words: John M. Neale, 1851, as in Hymns Ancient and Modern. Tune: French processional, arr. Thomas Helmore, 1856.",
    bpm: 84, seasons: ["advent"], songbook: true,
    lines: [
      { n: "la, do mi mi mi re fa mi re do:3", w: "O come, O come, Em- man- _ _ u- el," },
      { n: "re fa do la, do re ti, la, sol, la,:3", w: "And ran- som cap- tive Is- _ _ ra- el;" },
      { n: "re re la, la, ti, do:2 ti, la, sol,:3", w: "That mourns in lone- ly ex- _ ile here," },
      { n: "do re mi mi mi re fa mi re do:3", w: "Un- til the Son of God _ _ ap- pear." },
      { n: "sol sol:3 mi mi:3 mi re fa mi re do:3", w: "Re- joice! Re- joice! Em- man- _ _ u- el" },
      { n: "re mi do la, do re ti, la, sol, la,:3", w: "Shall come to Thee, O Is- _ _ ra- el!" },
    ],
    verses: [
      [
        "O come, Thou Key of Da- _ _ vid, come",
        "And o- pen wide our heaven- _ _ ly home;",
        "Make safe the way that leads _ on high,",
        "And close the path to mis- _ _ e- ry.",
        "Re- joice! Re- joice! Em- man- _ _ u- el",
        "Shall come to Thee, O Is- _ _ ra- el!",
      ],
    ],
  },
  {
    // CONDITOR ALME (plainsong, Mode iv) read note for note from The English Hymnal (1906, hymn 1, archive.org): the
    // square notes run from C to A with no B, so do is C and the chant ends on mi. Plainsong has no beat, so each note
    // gets one beat here and each line's last note two, for a breath. Words: the six verses as printed there
    // ("medicine" sung in two syllables); the Amen is left out.
    id: "creator-stars", key: "C", title: "Creator of the Stars of Night", tune: "CONDITOR ALME",
    credit: "Words: Latin, 7th century, tr. John M. Neale, as in The English Hymnal, 1906. Tune: plainsong, Mode 4.",
    bpm: 88, seasons: ["advent"], songbook: true,
    lines: [
      { n: "mi do mi sol la la fa sol:2", w: "Cre- a- tor of the stars of night," },
      { n: "sol la fa sol fa mi re mi:2", w: "Thy peo- ple's ev- er- last- ing light," },
      { n: "sol fa re mi fa mi re do:2", w: "Je- su, Re- deem- er, save us all," },
      { n: "do mi fa sol fa mi re mi:2", w: "And hear thy ser- vants when they call." },
    ],
    verses: [
      [
        "To God the Fa- ther, God the Son,",
        "And God the Spi- rit, Three in One,",
        "Laud, hon- our, might, and glo- ry be",
        "From age to age e- ter- nal- ly.",
      ],
    ],
  },
  {
    // STUTTGART read note for note from The Church Hymnal (Episcopal, 1915 edition, hymn 48, archive.org) and checked
    // against The English Hymnal (1906, hymn 40): both in G major, so do is G, with no sharps or flats outside the key.
    // Words: Charles Wesley's four verses as printed in that 1915 book.
    id: "long-expected", key: "G", title: "Come, Thou Long-Expected Jesus", tune: "STUTTGART",
    credit: "Words: Charles Wesley, 1744, as in The Church Hymnal, 1915. Tune: adapted from Psalmodia Sacra, Gotha, 1715.",
    bpm: 84, seasons: ["advent"], songbook: true,
    lines: [
      { n: "sol, sol, do do re re mi do", w: "Come, Thou long ex- pect- ed Je- sus," },
      { n: "sol sol la fa re sol mi:2", w: "Born to set Thy peo- ple free;" },
      { n: "mi mi re mi do re do ti,", w: "From our fears and sins re- lease us;" },
      { n: "do la, sol, do do ti, do:2", w: "Let us find our rest in Thee." },
    ],
    verses: [
      [
        "By Thine own e- ter- nal Spi- rit,",
        "Rule in all our hearts a- lone:",
        "By Thine all-- suf- fi- cient mer- it,",
        "Raise us to Thy glo- rious throne.",
      ],
    ],
  },
  {
    // ADESTE FIDELES read note for note from the public-domain score on hymnary.org (G major, so do is G), verse 1 set
    // syllable for syllable as the score sets it. Words: Hymns Ancient and Modern (1874 edition, hymn 42, archive.org).
    // The last verse has other syllables than verse 1, so it holds its notes in other places; every refrain is the same.
    id: "adeste", key: "G", title: "O Come, All Ye Faithful", tune: "ADESTE FIDELES",
    credit: "Words: Latin, 18th century, tr. Frederick Oakeley, 1841. Tune: John F. Wade, about 1751.",
    bpm: 96, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "do do:2 sol, do re:2 sol,:2", w: "O come, all ye faith- ful," },
      { n: "mi re mi fa mi:2 re", w: "Joy- ful and tri- um- phant;" },
      { n: "do do:2 ti, la, ti, do re mi ti,:2 la,:1.5 sol,:.5 sol,:4", w: "O come ye, O come _ ye, to Beth- _ le- hem," },
      { n: "sol:2 fa mi fa:2 mi:2", w: "Come and be- hold Him" },
      { n: "re mi do re ti,:1.5 la,:.5 sol,", w: "Born, the King of An- _ gels;" },
      { n: "do do ti, do re do:2 sol,", w: "O come, let us a- dore Him," },
      { n: "mi mi re mi fa mi:2 re", w: "O come, let us a- dore Him," },
      { n: "mi fa mi re do ti,:2 do fa mi:2 re:1.5 do:.5 do:4", w: "O come, let us a- dore Him, _ Christ _ the Lord." },
    ],
    verses: [
      [
        "Yea, Lord, we greet _ Thee,", "Born this hap- py morn- ing;", "Je- su, to Thee be _ glo- ry giv- _ _ en;",
        "Word of the Fa- ther,", "Now in flesh ap- pear- _ ing;",
        "O come, let us a- dore Him,", "O come, let us a- dore Him,", "O come, let us a- dore Him, _ Christ _ the Lord.",
      ],
    ],
  },
  {
    // GLORIA ("Old French Melody") read note for note from St. Basil's Hymnal (1918 edition, hymn 154, page 180,
    // archive.org), F major, so do is F, with no sharps or flats outside the key. The Gloria is sung twice, the second
    // time ending on do. Words: the four verses as printed there; verses 3 and 4 are printed as words only, so they go
    // to the notes the way verses 1 and 2 do ("Bethlehem" and "The Infant Christ" take the tune's two extra notes).
    id: "angels-heard", key: "F", title: "Angels We Have Heard on High", tune: "GLORIA",
    credit: "Words: French carol, tr. Bishop James Chadwick, as in St. Basil's Hymnal, 1918. Tune: old French melody.",
    bpm: 92, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "mi mi mi mi:.5 sol:.5 sol fa mi do:.5 -:.5", w: "An- gels we have _ heard on high, _ _" },
      { n: "mi mi:.5 re:.5 mi mi:.5 sol:.5 sol:1.5 fa:.5 mi -", w: "Sweet- ly _ sing- ing _ o'er the plains, _" },
      { n: "mi mi mi mi:.5 sol:.5 sol:1.5 fa:.5 mi do:.5 -:.5", w: "And the moun- tains _ in re- ply _ _" },
      { n: "mi mi:.5 re:.5 mi mi:.5 sol:.5 sol:1.5 fa:.5 mi -", w: "Ech- o _ back their _ joy- ous strains. _" },
      {
        n: "sol:2 la:.5 sol:.5 fa:.5 mi:.5 fa:2 sol:.5 fa:.5 mi:.5 re:.5 mi:2 fa:.5 mi:.5 re:.5 do:.5 re:1.5 sol,:.5 sol,:2 do re mi fa mi:2 re -",
        w: "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- o _",
      },
      {
        n: "sol:2 la:.5 sol:.5 fa:.5 mi:.5 fa:2 sol:.5 fa:.5 mi:.5 re:.5 mi:2 fa:.5 mi:.5 re:.5 do:.5 re:1.5 sol,:.5 sol,:2 do re mi fa mi:2 re:2 do:2 -:2",
        w: "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- _ o. _",
      },
    ],
    verses: [
      [
        "See with- in a _ man- ger laid, _ _",
        "Je- sus, _ Lord of _ heaven and earth! _",
        "Ma- ry, Jo- seph, _ lend your aid, _ _",
        "With us _ sing our _ Sav- iour's birth. _",
        "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- o _",
        "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- _ o. _",
      ],
    ],
  },
  {
    // The refrain of "Angels We Have Heard on High" on its own card, so it is found by the name people know it by.
    // The same notes and source as that hymn (St. Basil's Hymnal, 1918, hymn 154).
    id: "gloria-in-excelsis", key: "F", title: "Gloria in Excelsis Deo", tune: "GLORIA",
    credit: "The refrain of Angels We Have Heard on High. Tune: old French melody, as in St. Basil's Hymnal, 1918.",
    bpm: 92, seasons: ["christmas"], songbook: true,
    lines: [
      {
        n: "sol:2 la:.5 sol:.5 fa:.5 mi:.5 fa:2 sol:.5 fa:.5 mi:.5 re:.5 mi:2 fa:.5 mi:.5 re:.5 do:.5 re:1.5 sol,:.5 sol,:2 do re mi fa mi:2 re -",
        w: "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- o _",
      },
      {
        n: "sol:2 la:.5 sol:.5 fa:.5 mi:.5 fa:2 sol:.5 fa:.5 mi:.5 re:.5 mi:2 fa:.5 mi:.5 re:.5 do:.5 re:1.5 sol,:.5 sol,:2 do re mi fa mi:2 re:2 do:2 -:2",
        w: "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- _ o. _",
      },
    ],
  },
  {
    // MENDELSSOHN read note for note from the soprano of the Open Hymnal's public-domain score (F major, so do is F).
    // Words: verse 1 and "Hail the heav'nly Prince of Peace", the last verse in the hymnals that print three.
    id: "hark-herald", key: "F", title: "Hark! the Herald Angels Sing", tune: "MENDELSSOHN",
    credit: "Words: Charles Wesley, 1739, alt. Tune: Felix Mendelssohn, 1840, set by William H. Cummings, 1857.",
    bpm: 104, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "sol, do do:1.5 ti,:.5 do mi mi re", w: "Hark! the her- ald an- gels sing, _" },
      { n: "sol sol sol:1.5 fa:.5 mi re mi:2", w: "\"Glo- ry to the new- born King;" },
      { n: "sol, do do:1.5 ti,:.5 do mi mi re", w: "Peace on earth, and mer- cy mild, _" },
      { n: "sol re re:1.5 ti,:.5 ti, la, sol,:2", w: "God and sin- ners rec- on- ciled!\"" },
      { n: "sol sol sol do fa mi mi re", w: "Joy- ful, all ye na- tions rise, _" },
      { n: "sol sol sol do fa mi mi re", w: "Join the tri- umph of the skies; _" },
      { n: "la la la sol fa mi fa:2", w: "With th'an- gel- ic host pro- claim," },
      { n: "re mi:.5 fa:.5 sol:1.5 do:.5 do re mi:2", w: "\"Christ is _ born in Beth- le- hem!\"" },
      { n: "la:1.5 la:.5 la sol fa mi fa:2", w: "Hark! the her- ald an- gels sing," },
      { n: "re mi:.5 fa:.5 sol:1.5 do:.5 do re do:2", w: "\"Glo- ry _ to the new- born King!\"" },
    ],
    verses: [
      [
        "Hail the heav'n- ly Prince of Peace! _",
        "Hail the Sun of Right- eous- ness!",
        "Light and life to all He brings, _",
        "Ris'n with heal- ing in His wings.",
        "Mild He lays His glo- ry by, _",
        "Born that man no more may die, _",
        "Born to raise the sons of earth,",
        "Born to _ give them sec- ond birth.",
        "Hark! the her- ald an- gels sing,",
        "\"Glo- ry _ to the new- born King!\"",
      ],
    ],
  },
  {
    id: "joy-world", title: "Joy to the World", tune: "ANTIOCH", credit: "Words: Isaac Watts, 1719. Tune: arranged by Lowell Mason, 1839.",
    bpm: 150, seasons: null, shelf: "christmas", part: "The first two lines",
    lines: [
      { n: "do':2 ti:1.5 la:.5 sol:3 fa mi:2 re:2 do:3", w: "Joy to the world! the Lord is come;" },
      { n: "sol la:3 la ti:3 ti do':4", w: "Let earth re- ceive her King;" },
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from The Methodist Sunday School Hymnal (1911), hymn 66.
    // Verses 1 and 5 (first and last there).
    id: "first-noel", key: "D", title: "The First Noel", tune: "THE FIRST NOWELL", credit: "Traditional English carol.",
    bpm: 100, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "mi:.5 re:.5 do:1.5 re:.5 mi:.5 fa:.5 sol:2 la:.5 ti:.5 do' ti la sol:2", w: "The _ first _ No- _ el the _ an- gel did say" },
      { n: "la:.5 ti:.5 do' ti la sol la ti do' sol fa mi:2", w: "Was to cer- tain poor shep- herds in fields as they lay;" },
      { n: "mi:.5 re:.5 do:1.5 re:.5 mi:.5 fa:.5 sol:2 la:.5 ti:.5 do' ti la sol:2", w: "In _ fields _ where _ they lay _ tend- ing their sheep," },
      { n: "la:.5 ti:.5 do' ti la sol la ti do' sol fa mi:2", w: "On a cold win- ter's night _ that was _ so deep." },
      { n: "mi:.5 re:.5 do:1.5 re:.5 mi:.5 fa:.5 sol:2 do':.5 ti:.5 la:2 la sol:3", w: "No- _ el, _ No- _ el, No- _ el, No- el," },
      { n: "do' ti la sol la ti do' sol fa mi:2", w: "Born is the King _ of Is- _ ra- el." },
    ],
    verses: [
      [
        "Then _ did _ they _ know as- _ sur- _ ed- ly",
        "With- _ in _ that house _ the King _ did lie;",
        "One _ en- _ tered _ in then _ for _ to see,",   // our source misprints this "it them"
        "And _ found _ the Babe _ in pov- _ er- ty.",
        "No- _ el, _ No- _ el, No- _ el, No- el,",
        "Born is the King _ of Is- _ ra- el.",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from Hymnal for American Youth (1919), hymn 84.
    // Verses 1 and 3 (first and last there).
    id: "away-manger", key: "F", title: "Away in a Manger", tune: "MUELLER", credit: "Words: Philadelphia, 1885; last verse John T. McFarland. Tune: James R. Murray, 1887.",
    bpm: 100, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "sol sol:1.5 fa:.5 mi mi:1.5 re:.5 do do ti, la, sol,:2", w: "A- way in a man- ger, no crib for a bed," },
      { n: "sol, sol,:1.5 la,:.5 sol, sol, re ti, la, sol, do mi:2", w: "The lit- tle Lord Je- sus laid down His sweet head." },
      { n: "sol sol:1.5 fa:.5 mi mi:1.5 re:.5 do do ti, la, sol,:2", w: "The stars in the sky _ looked down where He lay," },
      { n: "sol, fa:1.5 mi:.5 re mi re do re la, ti, do:2", w: "The lit- tle Lord Je- sus, a- sleep on the hay." },
    ],
    verses: [
      [
        "Be near me, Lord Je- sus, I ask Thee to stay",
        "Close by me for- ev- er, and love me, I pray;",
        "Bless all the dear chil- dren in Thy ten- der care,",
        "And fit us for Hea- ven to live with Thee there.",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from The Chapel Hymnal (1898).
    // Printed sharps, so only the Songbook sings it. Verses 1 and 5 (first and last there).
    id: "little-town", key: "F", title: "O Little Town of Bethlehem", tune: "ST. LOUIS", credit: "Words: Phillips Brooks, 1867. Tune: Lewis H. Redner, 1868.",
    bpm: 100, seasons: null, shelf: "christmas", songbook: true,
    lines: [
      { n: "mi mi mi re# mi sol fa la,", w: "O lit- tle town of Beth- le- hem," },
      { n: "re do ti,:.5 do:.5 re sol, mi:3", w: "how still we _ see thee lie!" },
      { n: "mi mi mi la sol sol fa la,", w: "A- bove thy deep and dream- less sleep" },
      { n: "re do ti,:.5 do:.5 mi re do:3", w: "the si- lent _ stars go by." },
      { n: "mi mi mi re do ti,:2 ti,", w: "Yet in thy dark streets shin- eth" },
      { n: "ti, la, ti, do re mi:3", w: "the ev- er- last- ing Light;" },
      { n: "mi mi mi re# mi sol fa la,", w: "The hopes and fears of all the years" },
      { n: "la sol do mi:1.5 re:.5 do:3", w: "are met in thee to- night." },
    ],
    verses: [
      [
        "O ho- ly Child of Beth- le- hem,",
        "de- scend to _ us, we pray;",
        "Cast out our sin, and en- ter in,",
        "be born in _ us to- day.",
        "We hear the Christ- mas an- gels",
        "the great glad tid- ings tell;",
        "O come to us, a- bide with us,",
        "our Lord Em- man- u- el!",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from The Sunday School Hymnal and Service Book (1871).
    // Printed sharps, so only the Songbook sings it. Verses 1 and 3 (first and last there).
    id: "what-child", key: "D", title: "What Child Is This?", tune: "GREENSLEEVES", credit: "Words: William C. Dix, 1865. Tune: English, 16th century.",
    bpm: 80, seasons: null, shelf: "christmas", songbook: true,
    lines: [
      { n: "re:.5 fa sol:.5 la:.75 la#:.25 la:.5 sol mi:.5 do:.75 re:.25", w: "What Child is this _ who, laid to rest _" },
      { n: "mi:.5 fa re:.5 re:.75 do#:.25 re:.5 mi:1.5 la,", w: "On Ma- ry's lap _ is sleep- ing?" },
      { n: "re:.5 fa sol:.5 la:.75 la#:.25 la:.5 sol mi:.5 do:.75 re:.25", w: "Whom an- gels greet _ with an- thems sweet, _" },
      { n: "mi:.5 fa:.75 mi:.25 re:.5 do#:.75 ti,:.25 do#:.5 re:1.5 re:1.5", w: "While shep- _ herds watch _ are keep- ing?" },
      { n: "do':1.5 do':.75 ti:.25 la:.5 sol mi:.5 do:.75 re:.25", w: "This, this _ is Christ the King, _" },
      { n: "mi:.5 fa re:.5 re:.75 do#:.25 re:.5 mi do:.5 la,:1.5", w: "Whom shep- herds guard _ and an- gels sing;" },
      { n: "do':1.5 do':.75 ti:.25 la:.5 sol mi:.5 do:.75 re:.25", w: "Haste, haste, _ to bring Him laud, _" },
      { n: "mi:.5 fa:.75 mi:.25 re:.5 do#:.75 ti,:.25 do#:.5 re:1.5 re", w: "The Babe, _ the Son _ of Ma- ry." },
    ],
    verses: [
      [
        "So bring Him in- _ cense, gold and myrrh, _",
        "Come pea- sant, king _ to own Him;",
        "The King of kings _ sal- va- tion brings, _",
        "Let lov- _ ing hearts _ en- throne Him.",
        "Raise, raise _ a song on high, _",
        "The vir- gin sings _ her lul- la- by.",
        "Joy, joy _ for Christ is born, _",
        "The Babe, _ the Son _ of Ma- ry.",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from Carols Old and Carols New (1918 printing), carol 722.
    // Verses 1 and 5 (first and last there).
    id: "god-rest-ye", key: "G", title: "God Rest Ye Merry, Gentlemen", tune: "GOD REST YE MERRY", credit: "Traditional English carol.",
    bpm: 160, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "la, la, mi mi re do ti, la,", w: "God rest ye mer- ry, gen- tle- men," },
      { n: "sol, la, ti, do re mi:3", w: "let no- thing you dis- may," },
      { n: "la, la, mi mi re do ti, la,", w: "Re- mem- ber Christ our Sa- _ vior" },
      { n: "sol, la, ti, do re mi:3", w: "was born on Christ- mas Day;" },
      { n: "mi fa re mi fa sol la mi", w: "To save us all from Sa- tan's pow'r" },
      { n: "re do la, ti, do re:2", w: "when we were gone a- stray." },
      { n: "do re mi:2 fa mi mi re do ti, la,:2", w: "O _ ti- dings of com- _ fort and joy," },
      { n: "do:.5 ti,:.5 la, re:2", w: "com- fort and joy;" },
      { n: "do re mi fa sol la mi re do ti, la,:3", w: "O _ ti- _ dings of com- _ fort and joy." },
    ],
    verses: [
      [
        "The shep- herds at those ti- _ dings",
        "re- joic- ed much in mind,",
        "And left their flocks a- feed- _ ing",
        "in tem- pest, storm and wind,",
        "And went to Beth- l'em straight- a- way",
        "this bless- èd Babe to find.",
        "O _ ti- dings of com- _ fort and joy,",
        "com- fort and joy;",
        "O _ ti- _ dings of com- _ fort and joy.",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from Lowell Mason's setting.
    // Verses 1 and 4 (first and last there).
    id: "joy-world-full", key: "D", title: "Joy to the World", tune: "ANTIOCH", credit: "Words: Isaac Watts, 1719. Tune: arranged by Lowell Mason, 1836.",
    bpm: 80, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "do' ti:.75 la:.25 sol:1.5 fa:.5 mi re do:1.5", w: "Joy to the world, the Lord is come!" },
      { n: "sol:.5 la:1.5 la:.5 ti:1.5 ti:.5 do':1.5", w: "Let earth re- ceive her King;" },
      { n: "do':.5 do':.5 ti:.5 la:.5 sol:.5 sol:.75 fa:.25 mi:.5 do':.5 do':.5 ti:.5 la:.5 sol:.5 sol:.75 fa:.25 mi:.5", w: "Let ev- _ 'ry _ heart _ _ pre- pare _ Him _ room, _ _" },
      { n: "mi:.5 mi:.5 mi:.5 mi:.5 mi:.25 fa:.25 sol:1.5", w: "And Heav'n and na- ture _ sing," },
      { n: "fa:.25 mi:.25 re:.5 re:.5 re:.5 re:.25 mi:.25 fa:1.5", w: "And _ Heav'n and na- ture _ sing," },
      { n: "mi:.25 re:.25 do:.5 do' la:.5 sol:.75 fa:.25 mi:.5 fa:.5 mi re do:2", w: "And _ Heav'n, _ and Heav'n, _ _ and na- ture sing." },
    ],
    verses: [
      [
        "He rules the world with truth and grace,",
        "And makes the na- tions prove",
        "The glo- _ ries _ of _ _ His right- _ eous- _ ness, _ _",
        "And won- ders of His _ love,",
        "And _ won- ders of His _ love,",
        "And _ won- _ ders, won- _ _ ders, of His love.",
      ],
    ],
  },
  {
    // KINGS OF ORIENT read note for note from the Elmhurst Hymnal (1921, hymn 83, archive.org), in 3/8, G major (so do is G):
    // a beat here is a quarter note. The refrain's first "O" is held, as its fermata asks. Verses 1 and 5 (first and last there).
    id: "three-kings", key: "G", title: "We Three Kings", tune: "KINGS OF ORIENT", credit: "Words and tune: John H. Hopkins, 1862.",
    bpm: 84, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "mi re:.5 do la,:.5 ti,:.5 do:.5 ti,:.5 la,:1.5", w: "We three kings of O- ri- ent are," },
      { n: "mi re:.5 do la,:.5 ti,:.5 do:.5 ti,:.5 la,:1.5", w: "Bear- ing gifts we trav- erse a- far" },
      { n: "do do:.5 re re:.5 mi mi:.5 sol:.5 fa:.5 mi:.5", w: "Field and foun- tain, moor and moun- _ tain," },
      { n: "re:.5 mi:.5 re:.5 do ti,:.5 la,:1.5", w: "Fol- low- ing yon- der star." },
      { n: "ti,:2 re do do:.5 do sol,:.5 do la,:.5 do:1.5", w: "O _ star of won- der, star of night," },
      { n: "do do:.5 do sol,:.5 do la,:.5 do:1.5", w: "Star with roy- al beau- ty bright," },
      { n: "do do:.5 re mi:.5 fa mi:.5 re mi:.5", w: "West- ward lead- ing, still pro- ceed- ing," },
      { n: "do do:.5 do sol,:.5 do la,:.5 do:1.5", w: "Guide us to thy per- fect light." },
    ],
    verses: [
      [
        "Glo- rious now be- hold Him a- rise,",
        "King and God and Sac- _ ri- fice;",
        "Al- le- lu- ia, al- le- lu- _ ia!",
        "Earth _ to heav'n re- plies.",
        "O _ star of won- der, star of night,",
        "Star with roy- al beau- ty bright,",
        "West- ward lead- ing, still pro- ceed- ing,",
        "Guide us to thy per- fect light.",
      ],
    ],
  },
  {
    // The Theophany troparion (January 6). Tone 1 troparion melody read from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 1,
    // 2 flats ending on G, so do is B flat; its B natural and F sharp (do# and sol,#) only the Songbook sings. The book gives
    // the tone once, with its sample words; each phrase here keeps its notes and sings the reciting note as often as these
    // words need. Slavonic: the usual church text, Rusyn spelling. Slavonic only (his pick, Jan 1, 2027): the public-domain
    // English is too far from the words his church sings (mci.archpitt.org).
    id: "theophany-troparion", key: "Bb", title: "When in Jordan (Theophany)", tune: "Tone 1 troparion (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 104, seasons: null, shelf: "christmas", eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "la, ti, do ti, do re mi mi mi mi mi mi re do# re:2", w: "Vo Jor- da- ňi kre- šča- ju- šču- sja Te- bi, Ho- spo- _ di," },
      { n: "re:2 do ti, do re mi mi mi mi re do ti,:3", w: "Troj- če- sko- je ja- vi- sja po- klo- ne- ni- je:" },
      { n: "do re:2 do ti, do re:2 re mi mi mi mi mi re:2 re", w: "ro- di- te- ľev bo hlas svi- di- teľ- stvo- va- še Te- bi," },
      { n: "mi mi:2 re do do do do:2 ti, la, la, ti,:2 ti,", w: "voz- ľub- len- na- ho Ťa Sy- na i- me- nu- ja," },
      { n: "la, ti, do ti, re mi re do# re:2", w: "i Duch v~vi- ďi ho- lu- bi- _ ňi," },
      { n: "mi mi:2 re do ti, do re re mi mi re do ti,:3", w: "iz- vi- stvo- va- še slo- ve- se u- tver- žde- ni- je:" },
      { n: "do do:2 re do:1.5 ti,:.5 la, do ti,:2 la,:2", w: "jav- lej- sja Chri- _ ste Bo- _ že," },
      { n: "re re:2 re mi mi:2 re do ti,:2 la, sol,# la,:2", w: "i mir pro- svi- ščej, sla- va Te- _ _ bi." },
    ],
  },
  {
    // Boh predvičnyj, the Carpatho-Rusyn Christmas carol, the one song here that is not from before 1931: he chose it
    // ("Use the tune as printed in 1958", Dec 14, 2026), so the 1958 notes and words may not be free to use. Read note
    // for note from the soprano of Kacan, Kolady (Bridgeport, 1958), page 10 (G major, 2/4, so do is G), which matches
    // the melody on the Metropolitan Cantor Institute's page. Each verse sings the first line once, then lines 2 to 4
    // twice (the book's repeat signs). Words: verses 1 and 10 of the book's ten on page 11 (two verses at most, for
    // kids), copied as printed, spelling and all.
    // The English versions are newer, so it is sung in its own language only.
    id: "boh-predvicnyj", key: "G", title: "God Eternal Is Born (Boh predvičnyj)", tune: "BOH PREDVIČNYJ",
    credit: "Carpatho-Rusyn carol, as printed in Kacan, Kolady, Bridgeport, 1958.",
    bpm: 104, seasons: ["christmas"], eastern: true, carol: true, songbook: true, lang: "cu",
    lines: [
      { n: "do:2 ti, la, sol,:2 mi:2 re fa mi:2", w: "Boh pred- vič- ny na- ro- dil- sja," },
      { n: "do re:.5 mi:.5 fa:2 mi re mi:2", w: "Prij- sol _ dnes so ne- bes," },
      { n: "mi sol re:1.5 do:.5 ti, la, sol,:2", w: "A- by spas _ lud svoj ves," },
      { n: "mi mi re re do:2", w: "I u- ti- šil- sja." },
      { n: "do re:.5 mi:.5 fa:2 mi re mi:2", w: "Prij- sol _ dnes so ne- bes," },
      { n: "mi sol re:1.5 do:.5 ti, la, sol,:2", w: "A- by spas _ lud svoj ves," },
      { n: "mi mi re re do:2", w: "I u- ti- šil- sja." },
    ],
    verses: [
      [
        "Sla- va Bo- hu za- spi- vaj- me;",
        "Cest Sy- _ nu Bo- že- mu,",
        "I Spa- su _ na- še- mu",
        "Po- klon ot- daj- mo.",
        "Cest Sy- _ nu Bo- že- mu,",
        "I Spa- su _ na- še- mu",
        "Po- klon ot- daj- mo.",
      ],
    ],
  },
  {
    // PASSION CHORALE read note for note from the public-domain score on hymnary.org (no sharps or flats, so do is C;
    // the tune sits on la). Words: Henry W. Baker's three verses as printed in Hymns Ancient and Modern (1874 edition,
    // hymn 97, archive.org). Each line of the tune is two lines of the hymn; one syllable in each holds two notes.
    id: "sacred-head", key: "C", title: "O Sacred Head Surrounded", tune: "PASSION CHORALE",
    credit: "Words: Henry W. Baker, 1861. Tune: Hans Leo Hassler, 1601, as harmonized by J. S. Bach.",
    bpm: 76, seasons: ["lent", "holy-week"], songbook: true,
    lines: [
      { n: "mi la sol fa mi re:2 mi ti do' do' ti:.5 la:.5 ti la:3", w: "O sa- cred Head, sur- round- ed By crown of pier- _ cing thorn!" },
      { n: "mi la sol fa mi re:2 mi ti do' do' ti:.5 la:.5 ti la:3", w: "O bleed- ing Head, so wound- ed, Re- viled, and put _ to scorn!" },
      { n: "do' ti:.5 la:.5 sol la ti do':2 do' sol la sol fa fa mi:3", w: "Death's pal- _ lid hue comes o'er Thee, The glow of life de- cays," },
      { n: "do' ti:.5 do':.5 re' do' ti la:2 ti mi fa mi re sol mi:3", w: "Yet an- _ gel-- hosts a- dore Thee, And trem- ble as they gaze." },
    ],
    verses: [
      [
        "In this Thy bit- ter pas- sion, Good Shep- herd, think _ of me,",
        "With Thy most sweet com- pas- sion, Un- wor- thy though _ I be;",
        "Be- neath _ Thy Cross a- bid- ing, For ev- er would I rest;",
        "In Thy _ dear love con- fid- ing, And with Thy pres- ence blest.",
      ],
    ],
  },
  {
    // STABAT MATER (Mainz Gesangbuch, 1661) read note for note from Hymns Ancient and Modern (1874 edition, hymn 98, second
    // tune, archive.org), checked against the public-domain score on hymnary.org (F major, so do is F; the only natural
    // sign is in the alto). The tune is sung twice for each six-line verse. Words: the five verses as printed there.
    id: "stabat-mater", key: "F", title: "At the Cross Her Station Keeping", tune: "STABAT MATER (Mainz)",
    credit: "Words: Latin, 13th century, English as in Hymns Ancient and Modern, 1874. Tune: Mainz Gesangbuch, 1661.",
    bpm: 84, seasons: ["lent", "holy-week"], songbook: true,
    lines: [
      { n: "do re mi re mi sol fa mi", w: "At the Cross her sta- tion keep- ing" },
      { n: "mi re do ti, la, ti, la, sol,", w: "Stood the mourn- ful Mo- ther weep- ing," },
      { n: "re do re mi re:1.5 do:.5 do:2", w: "Where He hung, the dy- ing Lord;" },
      { n: "do re mi re mi sol fa mi", w: "For her soul of joy be- reav- èd," },
      { n: "mi re do ti, la, ti, la, sol,", w: "Bowed with an- guish, deep- ly griev- èd," },
      { n: "re do re mi re:1.5 do:.5 do:2", w: "Felt the sharp and pierc- ing sword." },
    ],
    verses: [
      [
        "Je- su, may such deep de- vo- tion",
        "Stir in me the same e- mo- tion,",
        "Fount of love, Re- deem- er kind.",
        "That my heart fresh ar- dour gain- ing",
        "And a pur- er love at- tain- ing,",
        "May with Thee ac- cept- ance find.",
      ],
    ],
  },
  {
    // ST. FLAVIAN read note for note from The Church Hymnal (Episcopal, 1915 edition, hymn 78, page 103, archive.org):
    // F major, so do is F, with no sharps or flats outside the key. Here in place of Forty Days and Forty Nights, whose
    // tune (HEINLEIN, hymn 79 on the same page) needs a B and a B flat. Words: the five verses as printed there.
    id: "forty-days", key: "F", title: "Lord, Who Throughout These Forty Days", tune: "ST. FLAVIAN",
    credit: "Words: Claudia F. Hernaman, 1873, as in The Church Hymnal, 1915. Tune: Day's Psalter, 1562.",
    bpm: 78, seasons: ["lent", "holy-week"], songbook: true,
    lines: [
      { n: "do do ti, do mi re re do", w: "Lord, Who through- out these for- ty days," },
      { n: "do fa mi do re mi:3", w: "For us didst fast and pray," },
      { n: "mi mi fa sol mi do re mi", w: "Teach us with Thee to mourn our sins," },
      { n: "mi re do do ti, do:3", w: "And close by Thee to stay." },
    ],
    verses: [
      [
        "A- bide with us, that so, this life",
        "Of suf- fering o- ver- past,",
        "An Eas- ter of un- end- ing joy",
        "We may at- tain at last!",
      ],
    ],
  },
  {
    // Tone 8 troparion from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 38, F major, so do is F. The book gives the tone
    // once, with its sample words; this keeps its lines' notes and sings the repeated (reciting) note more or fewer times so
    // these words fit, and some short lines leave out the short climb before the ending. Slavonic: the usual church text (the
    // troparion itself is centuries old), Rusyn spelling. Slavonic only (his pick, Jan 1, 2027): the public-domain English is
    // too far from the words his church sings (mci.archpitt.org).
    id: "blessed-are-you", key: "F", title: "Blessed Are You, O Christ Our God", tune: "Tone 8 troparion (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906 (tone 8).",
    bpm: 96, seasons: ["pentecost"], eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "do:2 mi:2 re:2 re:2 mi fa sol fa mi:2 sol:2 fa:2 mi:2", w: "Bla- ho- slo- ven je- si, Chri- _ ste Bo- že naš," },
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "i- že pre- mu- dry lov- cy jav- lej," },
      { n: "mi:2 re:2 mi:2 fa:2 sol fa mi re do mi re:2 do:2", w: "ni- spo- slav im Du- _ cha _ Svja- _ ta- ho," },
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "i ti- mi u- lo- vi- vyj vse- len- nu- ju," },
      { n: "mi:2 re:2 mi:2 fa:2 sol:2 sol fa mi re do mi re:2 do:2", w: "Če- lo- vi- ko- ljub- če, _ sla- _ va _ Te- bi." },
    ],
  },
  {
    // Tone 6 sticheron from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 32, 2 flats ending on G, so do is B flat. Fitted
    // the same way as Blessed Are You; the book's third line needs a B natural, which the bells don't have, so it is left out.
    // Slavonic: the usual church text, Rusyn spelling.
    // English: Orthodox Daily Prayers (St. Tikhon's, 1982; public domain in the US, gutenberg.org/ebooks/34981), because it is
    // closer to what his church sings than Hapgood (his pick, Jan 1, 2027).
    id: "heavenly-king", key: "Bb", title: "O Heavenly King", tune: "Tone 6 sticheron (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906 (tone 6). English: Orthodox Daily Prayers, 1982.",
    bpm: 92, seasons: ["pentecost"], eastern: true, songbook: true,
    lines: [
      { n: "fa sol la la la sol ti ti la:2", w: "O heav- en- ly King, the Com- fort- er," },
      { n: "do' re' do' ti la:2", w: "the Spir- it of Truth," },
      { n: "ti do' re' re' re' re' mi' re':2 re' do' ti:2", w: "who art ev- ery- where and fill- est all _ things," },
      { n: "do' do' do' do' do' do' do' re' do' ti la:2", w: "Treas- u- ry of bless- ings and Giv- er of life:" },
      { n: "ti do' re' mi' re':2 re' do' ti:2", w: "Come and a- bide in us, _ _" },
      { n: "do' do' do' do' do' re' re' do' ti la:2", w: "and cleanse us from ev- ery im- pur- i- ty," },
      { n: "ti do' ti do' re' mi':2 re' do' ti do' la:2", w: "and save _ our souls, O Good _ _ _ One." },
    ],
    langs: {
      cu: { verses: [[
        { n: "fa sol la la la la sol ti ti la:2", w: "Ca- rju ne- bes- nyj, U- ti- ši- te- ľu," },
        { n: "do' re' do' ti la:2", w: "Du- še i- sti- ny," },
        { n: "ti do' re' re' re' re' re' mi' re':2 re' do' ti:2", w: "i- že vez- di syj i vsja is- pol- ňa- _ jaj," },
        { n: "do' do' do' do' do' do' re' re' re' re' do' ti la:2", w: "So- kro- viš- če bla- hich i žiz- ni po- da- te- ľu," },
        { n: "ti do' re' mi' re':2 re' do' ti:2", w: "prij- di i vse- li- sja _ v~ny," },
        { n: "do' do' do' do' do' re' re' re' do' ti la:2", w: "i o- čis- ti ny ot vsja- ki- ja skver- ny," },
        { n: "la la ti do' ti do' re' mi':2 re' do' ti do' la:2", w: "i spa- si, Bla- _ že, du- šy na- _ _ _ ša." },
      ]] },
    },
  },
  {
    // LAMBILLOTTE (Louis Lambillotte, d. 1855) read note for note from St. Basil's Hymnal (1918 edition, hymn 186, pages
    // 218-219, archive.org), G major, so do is G (the only sharp outside the key is in the alto). The book sings the chorus
    // first and again after each verse (D.S. al Fine); here each verse is the chorus then that verse, so the chorus after
    // verse 3 is left out. Verse 3 is printed as words only, so it goes to the notes the way verses 1 and 2 do.
    id: "come-holy-ghost", key: "G", title: "Come, Holy Ghost", tune: "LAMBILLOTTE",
    credit: "Words: Veni Creator Spiritus, 9th century, English as in St. Basil's Hymnal, 1918. Tune: Louis Lambillotte (d. 1855).",
    bpm: 96, seasons: ["pentecost"], songbook: true,
    lines: [
      { n: "sol, sol, sol, do:3 re re re mi:3", w: "Come, Ho- ly Ghost, Cre- a- tor blest," },
      { n: "mi re mi sol fa mi mi fa mi re:3", w: "And in our hearts _ take up _ Thy rest;" },
      { n: "sol, sol, sol, do:3 re re re mi:3", w: "Come with Thy grace and heav'n- ly aid," },
      { n: "sol sol sol la:2 sol:.5 fa:.5 mi:2 re sol:3", w: "To fill the hearts which _ Thou hast made," },
      { n: "sol sol sol la:2 sol:.5 fa:.5 mi:2 re do:3", w: "To fill the hearts which _ Thou hast made." },
      { n: "mi re do sol,:3 sol, do re mi:3", w: "O Com- fort- er, to Thee we cry," },
      { n: "mi re mi sol fa mi mi fa mi re:3", w: "Thou heav'n- ly Gift _ of God _ Most High;" },
      { n: "fa mi re la,:2 la, la, ti, do re:3", w: "Thou Fount of life and fire _ of love," },
      { n: "fa mi re do ti, do mi:2 re do:3", w: "And sweet a- noint- _ ing from a- bove." },
    ],
    verses: [
      [
        "Come, Ho- ly Ghost, Cre- a- tor blest,",
        "And in our hearts _ take up _ Thy rest;",
        "Come with Thy grace and heav'n- ly aid,",
        "To fill the hearts which _ Thou hast made,",
        "To fill the hearts which _ Thou hast made.",
        "Praise we the Fa- ther and the Son,",
        "And Ho- ly Spi- _ rit with _ them One;",
        "And may the Son on us _ be- stow",
        "The gifts that from _ the Spi- rit flow.",
      ],
    ],
  },
  // ---- Added Dec 24, 2026: the Divine Liturgy, common tones, Catholic hymns and spirituals (docs/wip/sing-shelf.md) ----
  {
    // The Our Father on a reciting tone ("Recitando"), read note for note from Bokšay & Malinič, Cerkovnoje Prostopinije
    // (Uzhhorod, 1906), pages 178-179 (G major, so do is G), Church Slavonic one syllable per note. The English
    // (Hapgood's Service Book, 1906) is fitted the way a cantor does it: the repeated note is sung more or fewer times.
    id: "our-father-tone", key: "G", title: "Our Father (reciting tone)", tune: "Otče naš, recitando (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 116, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "do:.5 re:.5 mi:2 mi mi:2", w: "Our _ _ Fa- ther," },
      { n: "mi mi mi mi:2 re:2", w: "who art in heav- en," },
      { n: "re:2 re re re re re", w: "Hal- low- ed be thy Name;" },
      { n: "do mi:2 mi mi:2", w: "Thy king- dom come;" },
      { n: "mi:2 mi mi mi mi mi", w: "Thy will be done on earth," },
      { n: "mi mi mi mi mi:2 re:2", w: "As it is in heav- en." },
      { n: "re:2 re re re do mi:2 mi mi:2", w: "Give us this day our dai- ly bread." },
      { n: "mi:2 mi mi mi mi mi mi mi", w: "And for- give us our tres- pass- es," },
      { n: "mi mi mi mi mi mi mi mi mi mi:2 re:2", w: "As we for- give those who tres- pass a- gainst us;" },
      { n: "re:2 re re re re re do mi:2 mi:2", w: "And lead us not in- to temp- ta- tion;" },
      { n: "fa:2 fa fa fa fa mi sol:3 fa mi:2", w: "But de- liv- er us from e- _ vil." },
    ],
    langs: {
      cu: { verses: [[
        { n: "do:.5 re:.5 mi:2 mi mi:2", w: "Ot- _ _ če naš," },
        { n: "mi mi mi mi mi mi mi:2 re:2", w: "i- že je- si na ne- be- sich," },
        { n: "re:2 re re re re re re re", w: "da svja- tit- sja i- mja Tvo- je," },
        { n: "re re do mi:2 mi mi mi mi:2", w: "da prij- det car- stvi- je Tvo- je;" },
        { n: "mi:2 mi mi mi mi mi mi", w: "da bu- det vo- ľa Tvo- ja," },
        { n: "mi mi mi mi mi mi mi mi mi:2 re:2", w: "ja- ko na ne- be- si i na zem- li." },
        { n: "re:2 re re re do mi:2 mi mi:2", w: "Chlib naš na- sušč- nyj dažď nam dnes;" },
        { n: "mi:2 mi mi mi mi mi mi mi mi", w: "i o- sta- vi nam dol- hi na- ša," },
        { n: "mi mi mi mi mi mi mi mi mi mi mi mi:2 re:2", w: "ja- ko i my o- stav- ľa- jem dolž- ni- kom na- šim;" },
        { n: "re:2 re re re re re re re do mi:2 mi mi:2", w: "i ne vo- ve- di nas vo i- sku- še- ni- je;" },
        { n: "fa:2 fa fa fa fa fa mi sol:3 fa mi:2", w: "no iz- ba- vi nas ot lu- ka- va- ho." },
      ]] },
    },
  },
  {
    // "God is the Lord" (Boh Hospoď), the short verse each of the eight tones opens with, so the same words teach the tones.
    // Note for note from Cerkovnoje Prostopinije (1906): tone 2 page 6, tone 4 page 16, tone 5 page 22, tone 7 page 33,
    // tone 8 page 38. Tones 1, 3 and 6 need sharps or naturals the bells don't have, so they are left out. The tones are
    // printed in different keys, so there is no `key`. Slavonic only: the English doesn't fit these notes.
    id: "god-is-the-lord-tones", title: "God Is the Lord, in Five Tones (Boh Hospoď)", tune: "Boh Hospoď, tones 2, 4, 5, 7 and 8 (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 104, seasons: null, eastern: true, songbook: true, lang: "cu",
    lines: [
      { label: "Tone 2", n: "mi fa:2 sol sol:.5 fa:.5 mi:.5 sol:.5 fa mi re:2", w: "Boh Ho- spoď i _ ja- _ vi- sja nam," },
      { n: "mi fa:2 sol sol sol sol sol sol:.5 fa:.5 mi:.5 sol:.5 fa mi re:2", w: "bla- ho- slo- ven hrja- dyj vo i- _ mja _ Ho- spod- ne." },
      { label: "Tone 4", n: "do:2 re:2 mi fa sol la sol:2 fa:2 mi:2", w: "Boh Ho- spoď _ i ja- vi- sja nam," },
      { n: "fa:2 fa sol la sol:2 fa mi:2 sol fa mi fa mi:2 re:2 do:2", w: "bla- ho- slo- ven hrja- _ dyj vo _ i- mja Ho- spod- ne." },
      { label: "Tone 5", n: "re:2 mi:2 ti,:2 mi:.5 re:.5 do re:2 do ti, do:2", w: "Boh Ho- spoď i _ ja- vi- sja _ nam," },
      { n: "re:2 mi:2 ti,:2 do re mi mi mi:.5 re:.5 do re:2 mi re do ti, la,:2", w: "bla- ho- slo- ven hrja- dyj vo i- _ mja Ho- spod- _ _ _ ne." },
      { label: "Tone 7", n: "mi:2 fa mi re re re mi fa:2", w: "Boh Ho- spoď i ja- vi- sja nam," },
      { n: "fa sol la sol fa fa mi re mi fa mi:2 re:2 do:2", w: "bla- ho- slo- ven hrja- dyj vo _ i- mja Ho- spod- ne." },
      { label: "Tone 8", n: "do:2 mi:2 re:2 mi:2 fa:2 sol:2 fa:2 mi:2", w: "Boh Ho- spoď i ja- vi- sja nam," },
      { n: "mi:2 re:2 mi:2 fa:2 sol:2 sol:2 sol:2 sol fa mi re do mi re:2 do:2", w: "bla- ho- slo- ven hrja- dyj vo i- _ mja _ Ho- _ spod- ne." },
    ],
  },
  {
    // The entrance hymn for bright (Sunday) services, note for note from Cerkovnoje Prostopinije (1906), page 160 (D major, so
    // do is D). English: Hapgood's Service Book (1906), the Little Entrance, fitted by singing the repeated note more or less.
    id: "come-let-us-worship", key: "D", title: "O Come, Let Us Worship", tune: "Prijdite poklonimsja (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 100, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "sol fa mi fa sol:2 sol:2 sol:2 sol:2 sol sol sol sol la:2 sol fa mi:2", w: "O _ come, _ let us wor- ship and fall down be- fore Christ. _ _" },
      { n: "sol fa mi fa sol:2 sol do' ti la ti:2 la la sol:2", w: "Save, _ _ _ O Son _ _ _ _ of God, _" },
      { n: "sol fa mi fa sol:2 sol sol:2 sol sol sol:2", w: "who _ didst _ rise a- gain from the dead," },
      { n: "sol sol sol la sol fa mi:2", w: "us who sing _ un- to thee:" },
      { n: "fa sol la:2 sol la sol fa mi:2", w: "Al- _ _ _ _ le- lu- ia." },
    ],
    langs: {
      cu: { verses: [[
        { n: "sol fa mi fa sol:2 sol:2 sol:2 sol:2 sol:2 sol sol sol la:2 sol fa mi:2", w: "Pri- _ di- _ te po- klo- nim- sja, i pri- pa- dem ko Chri- stu," },
        "Spa- _ si _ nas Sy- _ _ _ _ ne Bo- žij,",
        { n: "sol fa mi fa sol:2 sol:2 sol:2 sol:2", w: "Vo- _ skre- _ syj iz mer- tvych," },
        { n: "sol la sol fa mi:2", w: "po- ju- šči- ja Ti:" },
        "Al- _ _ _ _ li- lu- ja.",
      ]] },
    },
  },
  {
    // Cherubic Hymn No. 1 read note for note from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 164 (D major, so do is D),
    // with its Church Slavonic words one per note, repeats and all. Slavonic only (his pick, Jan 1, 2027): the public-domain
    // English is too far from the words his church sings (mci.archpitt.org).
    id: "cherubic-hymn", key: "D", title: "The Cherubic Hymn", tune: "Cherubic Hymn No. 1 (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 88, seasons: null, eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "sol sol sol la:2 fa sol la sol:2", w: "I- že Che- ru- vi- _ _ mi" },
      { n: "mi:2 sol:2 fa:2 mi:2 re:2 re:2", w: "Che- ru- vi- mi taj- no," },
      { n: "mi mi re re sol sol fa fa", w: "Che- ru- vi- mi taj- no, taj- no," },
      { n: "mi mi re re sol sol fa fa", w: "Che- ru- vi- mi taj- no, taj- no," },
      { n: "sol sol la ti do' ti la sol", w: "ob- ra- zu- ju- šče, _ _ _" },
      { n: "sol la sol fa mi:2", w: "ob- ra- zu- ju- šče," },
      { n: "sol sol sol la:2 fa sol la sol:2", w: "i ži- vo- tvo- rja- _ _ ščej" },
      { n: "mi:2 sol:2 fa:2 mi:2 re:2 re:2", w: "Troj- ci tri- svja- tu- ju" },
      { n: "mi mi re re sol sol fa fa", w: "Troj- ci, Troj- ci tri- svja- tu- ju" },
      { n: "mi mi re re sol sol fa fa", w: "Troj- ci, Troj- ci tri- svja- tu- ju" },
      { n: "sol sol la ti do' ti la sol", w: "pisň pri- no- sja- šče, _ _ _" },
      { n: "sol la sol fa mi:2", w: "pisň pri- no- sja- šče," },
      { n: "sol:2 sol la:2 fa sol la sol:2", w: "vsja- ku- ju ny- _ _ ňi" },
      { n: "mi:2 sol:2 fa:2 mi:2 re:2 re:2", w: "ny- ňi ži- tej- sku- ju" },
      { n: "mi mi re re sol sol fa fa", w: "ny- ňi, ny- ňi ži- tej- sku- ju" },
      { n: "mi mi re re sol sol fa fa", w: "ny- ňi, ny- ňi ži- tej- sku- ju" },
      { n: "sol sol la ti do' ti la sol", w: "ot- ver- žim pe- čaľ, _ _ _" },
      { n: "sol la sol fa mi:2", w: "ot- ver- žim pe- čaľ." },
      { n: "sol:2 sol la fa sol la sol:2", w: "Ja- ko da Ca- _ _ rja," },
      { n: "mi sol fa mi re:2 re:2", w: "Ca- rja vsich pod- i- mem," },
      { n: "mi mi re re sol sol fa fa", w: "an- hel- ski- mi ne- vi- di- mo" },
      { n: "mi mi re:2 sol sol fa fa", w: "do- ri- no- si- ma čin- mi." },
      { n: "sol sol la ti do' ti la sol", w: "Al- li- lu- ja, al- li- lu- ja," },
      { n: "sol la sol fa:2 mi:2", w: "al- _ li- lu- ja." },
    ],
  },
  {
    // The second setting of "Jedinorodnyj" read note for note from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 158 (D
    // major, so do is D), with its Church Slavonic words one per note. Slavonic only (his pick, Jan 1, 2027): the
    // public-domain English is too far from the words his church sings (mci.archpitt.org).
    id: "only-begotten", key: "D", title: "O Only-begotten Son", tune: "Only-begotten Son, second setting (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 104, seasons: null, eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "do re mi:2 mi:2 mi re mi fa sol:2", w: "Sla- va Ot- cu, i _ _ Sy- nu," },
      { n: "re:2 sol:2 fa:2 mi:2 re:2 do:2", w: "i svja- to- mu Du- chu," },
      { n: "mi:2 mi:2 mi:2 mi re mi fa sol:2", w: "i ny- ňi, i _ _ pri- sno," },
      { n: "re:2 la:2 fa:2 mi:2 fa:2 mi:2 re:2 do:2", w: "i vo vi- ki vi- kov, a- miň." },
      { n: "re:2 re re sol:2 re do ti, la,:2 sol,:2", w: "Je- di- no- rod- _ _ _ _ nyj" },
      { n: "sol:2 sol sol sol:2 fa fa mi:2", w: "Sy- ne, i Slo- ve Bo- žij," },
      { n: "re:2 mi re re ti, do re:2 re re re mi re re re:2 do re mi:2 mi:2", w: "bez- smer- ten syj, i iz- vo- li- vyj spa- se- ni- ja na- še- ho ra- di" },
      { n: "sol:2 sol:2 fa:3 fa mi:2", w: "vo- plo- ti- ti- sja" },
      { n: "re:2 mi re re re mi fa:2 mi fa sol:2 fa mi:2", w: "ot svja- ty- ja Bo- ho- ro- _ _ _ di- cy" },
      { n: "re:2 mi re re mi fa:2 mi fa sol:2 fa mi:2", w: "i pri- sno- ďi- vy Ma- _ _ _ ri- i," },
      { n: "re:2 mi re re re ti, do re mi:2 mi mi mi:2", w: "ne- pre- lož- no vo- _ če- lo- vi- či- vyj- sja," },
      { n: "sol sol:3 fa:2 mi mi:3 re re:2", w: "ras- pnyj- sja, ras- pnyj- sja že," },
      { n: "mi:3 mi mi:3 la, la,:2", w: "Chri- ste Bo- že naš," },
      { n: "mi:2 mi mi mi:2 mi mi:2", w: "smer- ti- ju smerť po- prav," },
      { n: "sol:2 sol:2 sol:2 sol la sol fa mi", w: "je- din syj svja- ty- ja Troj- cy," },
      { n: "fa:2 fa:2 mi sol sol fa mi:2", w: "spro- slav- ľa- je- myj Ot- cu" },
      { n: "mi:2 mi:2 sol sol fa mi sol:3 fa mi:2", w: "i svja- to- mu Du- chu, spa- si nas." },
    ],
  },
  {
    // Svjat: "Holy, holy, holy", the first melody in Cerkovnoje Prostopinije (1906), page 176, note for note (G major, so do is G).
    // The English is Hapgood's Service Book (1906), fitted to those notes ("the" and "Hosanna in the" add a repeated note).
    id: "holy-lord-of-sabaoth", key: "G", title: "Holy, Holy, Holy, Lord of Sabaoth", tune: "Svjat (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 104, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "do:2 ti, do re:2 mi re do:2", w: "Ho- _ ly, Ho- _ _ ly," },
      { n: "mi:2 re mi fa mi re:2 do:2", w: "Ho- ly, Lord of Sab- a- oth;" },
      { n: "do re mi re mi fa:2 mi:2", w: "heav- en and earth are full _" },
      { n: "re do ti, do re:2 mi fa:2 mi re:2 do:2", w: "of _ _ _ thy _ glo- _ _ ry:" },
      { n: "do re mi mi mi mi mi", w: "Ho- san- na in the high- est:" },
      { n: "mi mi mi re mi fa:2 mi:2", w: "Bless- ed is he that com- eth" },
      { n: "re do re:2 mi mi fa:2 mi re do:2", w: "in the Name of the Lord. _ _ _" },
      { n: "re re:2 do ti, la, sol,:2", w: "Ho- san- _ _ _ na" },
      { n: "re mi fa:2 mi:2 re:2 do:2", w: "in the high- _ _ est." },
    ],
    langs: {
      cu: { verses: [[
        "Svjat, _ _ svjat, _ _ _",
        "svjat Ho- spoď Sa- _ va- ot;",
        "i- spolň ne- bo i zem- ľa",
        "sla- _ _ _ vy Tvo- je- _ _ ja,",
        { n: "do re mi mi mi mi", w: "o- san- na vo vyš- nich." },
        { n: "mi mi re mi fa:2 mi:2", w: "Bla- ho- slo- ven hrja- dyj" },
        { n: "re do re:2 mi fa:2 mi re do:2", w: "vo i- mja Ho- spod- _ _ ne," },
        "o- san- _ _ _ na",
        "vo _ vyš- _ _ nich.",
      ]] },
    },
  },
  {
    // Tebe pojem, the first melody in Cerkovnoje Prostopinije (1906), page 177, note for note (G major, so do is G). The book
    // sings the rest ("and we pray unto thee") to the Cherubic Hymn's melody, so this stops at "O Lord". Slavonic only (his
    // pick, Jan 1, 2027): the public-domain English is too far from the words his church sings (mci.archpitt.org).
    id: "we-praise-thee", key: "G", title: "We Praise Thee", tune: "Tebe pojem (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 96, seasons: null, eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "do do re mi:2", w: "Te- be po- jem," },
      { n: "re mi fa mi re:2 do:2", w: "Te- be bla- ho- slo- vim," },
      { n: "do re mi mi re mi", w: "Te- bi bla- ho- da- rim," },
      { n: "fa:2 mi:2 re do ti, do re:2 mi fa:2 mi re:2 do:2", w: "Ho- _ _ _ _ _ _ _ spo- _ _ di." },
    ],
  },
  {
    // Dostojno jest', read note for note from Bokšay & Malinič, Cerkovnoje Prostopinije (Uzhhorod, 1906), page 177 (G major,
    // so do is G), with its Church Slavonic words one per note. The book raises two notes a half step (a C sharp and a G
    // sharp): written fa# and do# here, which only the Songbook sings.
    // English: Orthodox Daily Prayers (St. Tikhon's, 1982; public domain in the US, gutenberg.org/ebooks/34981), because it is
    // closer to what his church sings than Hapgood (his pick, Jan 1, 2027).
    id: "truly-proper", key: "G", title: "It Is Truly Proper", tune: "Dostojno jesť (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Orthodox Daily Prayers, 1982.",
    bpm: 108, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "ti, do re re re do mi re:2", w: "It is tru- ly meet to bless you," },
      { n: "mi fa sol la sol:2 sol fa mi:2", w: "O _ The- o- to- _ _ kos," },
      { n: "la:2 sol sol sol sol fa# sol la sol fa mi:2", w: "ev- er-- bless- ed and most pure, _ _ _ _" },
      { n: "fa fa fa:2 sol sol fa mi re:2", w: "and _ the Moth- er of our God." },
      { n: "sol la:2 sol sol sol sol sol fa mi re:2", w: "More hon- or- a- ble than the Cher- u- bim," },
      { n: "sol sol la:2 sol sol sol sol sol sol sol sol fa mi re:2", w: "and more glo- ri- ous be- yond com- pare than the Ser- a- phim:" },
      { n: "re mi mi fa:2 fa fa mi fa fa mi re do#", w: "with- out de- file- ment you gave birth to God the Word:" },
      { n: "re:2 re mi fa:2 fa mi fa sol la sol la", w: "true The- o- to- _ _ _ _ _ kos, _" },
      { n: "mi:2 fa sol fa:2 mi:2 re:2", w: "we mag- ni- fy _ you." },
    ],
    langs: {
      cu: { verses: [[
        { n: "ti, do re mi re re do mi mi re:2", w: "Do- stoj- no jesť ja- ko vo- i- stin- nu" },
        { n: "mi fa sol sol sol la sol:2 sol fa mi:2", w: "bla- ži- ti Tja Bo- ho- ro- di- _ cu," },
        { n: "la:2 sol sol sol sol sol sol sol fa# sol la sol fa mi:2", w: "pri- sno- bla- žen- nu- ju, i pre- ne- po- _ roč- nu- ju," },
        { n: "fa fa:2 sol sol sol fa mi re:2", w: "i Ma- ter Bo- ha na- še- ho." },
        { n: "sol la:2 sol sol fa mi re:2", w: "Čest- nij- šu- ju Che- ru- vim," },
        { n: "sol sol la:2 sol sol sol sol sol sol sol fa mi re:2", w: "i slav- nij- šu- ju bez srav- ne- ni- ja Se- ra- fim," },
        { n: "re mi fa:2 fa mi fa mi re do#", w: "bez ist- li- ni- ja Bo- ha Slo- va" },
        { n: "re:2 re mi fa:2 fa mi fa sol la sol la", w: "rožd- šu- ju, su- šču- ju Bo- ho- ro- di- cu" },
        { n: "mi:2 fa sol fa:2 mi:2 re:2", w: "Tja ve- li- ča- _ jem." },
      ]] },
    },
  },
  {
    // Budi imja Hospodne, sung three times at the end of the Liturgy: the third melody in Cerkovnoje Prostopinije (1906), page 183,
    // note for note (G major, so do is G): the first line twice, then the last. English: Hapgood (1906), fitted to those notes.
    id: "blessed-be-the-name", key: "G", title: "Blessed Be the Name of the Lord", tune: "Budi imja Hospodne (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 112, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "do:2 re:2 mi fa sol sol sol sol", w: "Bless- ed be the Name of the Lord," },
      { n: "la sol fa mi fa:2 mi:2 re:2 do:2", w: "hence- forth and for ev- er- more. _" },
      { n: "do:2 re:2 mi fa sol sol sol sol", w: "Bless- ed be the Name of the Lord," },
      { n: "la sol fa mi fa:2 mi:2 re:2 do:2", w: "hence- forth and for ev- er- more. _" },
      { n: "la:2 la la la la la la sol:2 fa:2 mi:2", w: "Bless- ed be the Name of the Lord, _ _" },
      { n: "la sol fa mi fa:2 mi:2 re:2 do:2", w: "hence- forth and for ev- er- more. _" },
    ],
    langs: {
      cu: { verses: [[
        { n: "do:2 re:2 mi fa sol sol sol", w: "Bu- di i- mja Ho- spod- ne" },
        { n: "sol sol sol la sol sol fa mi fa:2 mi:2 re:2 do:2", w: "bla- ho- slo- ven- no ot ny- ni i do vi- ka." },
        { n: "do:2 re:2 mi fa sol sol sol", w: "Bu- di i- mja Ho- spod- ne" },
        { n: "sol sol sol la sol sol fa mi fa:2 mi:2 re:2 do:2", w: "bla- ho- slo- ven- no ot ny- ni i do vi- ka." },
        { n: "la:2 la la la la sol:2 fa:2 mi:2", w: "Bu- di i- mja Ho- spod- _ ne" },
        { n: "sol sol sol la sol sol fa mi fa:2 mi:2 re:2 do:2", w: "bla- ho- slo- ven- no ot ny- ni i do vi- ka." },
      ]] },
    },
  },
  {
    // Mnohaja lita, sung for birthdays and name days: No. 1 in Cerkovnoje Prostopinije (1906), page 183, note for note (G major, so do
    // is G). Line 1 is sung again as "i blahaja lita", line 3 is repeated, as printed. Slavonic only: Hapgood prints no English for it.
    id: "many-years", key: "G", title: "Many Years (Mnohaja Lita)", tune: "Mnohaja lita No. 1 (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906.",
    bpm: 96, seasons: null, eastern: true, songbook: true, lang: "cu",
    lines: [
      { n: "mi:1.5 fa:.5 sol la sol:2 fa:.5 mi:.5 fa:.5 sol:.5 mi:2", w: "Na mno- ha- _ ja li- _ _ _ ta," },
      { n: "mi:1.5 fa:.5 sol la sol:2 fa:.5 mi:.5 fa:.5 sol:.5 mi:2", w: "i bla- ha- _ ja li- _ _ _ ta," },
      { n: "fa:1.5 mi:.5 re:1.5 re:.5 la:1.5 la:.5 sol fa mi:2", w: "na mno- ha- ja i bla- ha- _ ja," },
      { n: "fa:1.5 mi:.5 re:1.5 re:.5 la:1.5 la:.5 sol fa mi:2", w: "na mno- ha- ja i bla- ha- _ ja," },
      { n: "sol do' la:2 fa la sol:2 fa:2 mi:2", w: "na _ mno- ha- ja li- _ ta." },
    ],
  },
  {
    // GROSSER GOTT read note for note from The St. Gregory Hymnal (1920), hymn 39, page 60 (F major, so do is F), with its
    // first and last verses as printed there.
    id: "holy-god", key: "F", title: "Holy God, We Praise Thy Name", tune: "GROSSER GOTT",
    credit: "Words: tr. Clarence Walworth, 1858, as in The St. Gregory Hymnal, 1920. Tune: Katholisches Gesangbuch, 1775.",
    bpm: 108, seasons: null, songbook: true,
    lines: [
      { n: "do:2 do do ti, do re mi re do:3", w: "Ho- ly God, _ we praise _ Thy Name," },
      { n: "mi:2 mi mi re do sol fa mi mi re:2", w: "Lord of all, _ we bow _ be- fore Thee;" },
      { n: "do:2 do do ti, do re mi re do:3", w: "All on earth _ Thy scep- _ tre claim," },
      { n: "mi:2 mi mi re do sol fa mi mi re:2", w: "All in Heav'n _ a- bove _ a- dore Thee," },
      { n: "re:2 mi fa:2 re mi:2 fa sol:3", w: "In- fi- nite Thy vast do- main," },
      { n: "la:2 la sol fa mi fa mi re do:3", w: "Ev- er- last- _ ing is _ Thy reign." },
    ],
    verses: [
      [
        "Ho- ly Fa- _ ther, Ho- _ ly Son,",
        "Ho- ly Spir- _ it, Three _ we name Thee,",
        "While in es- _ sence on- _ ly One,",
        "Un- di- vid- _ ed God _ we claim Thee:",
        "And a- dor- ing bend the knee,",
        "While we own _ the mys- _ ter- y.",
      ],
    ],
  },
  {
    // SALVE REGINA COELITUM read note for note from The St. Gregory Hymnal (1920), hymn 83, pages 129-130 (C major), with its first
    // and last verses as printed there.
    id: "hail-holy-queen", key: "C", title: "Hail, Holy Queen, Enthroned Above", tune: "SALVE REGINA COELITUM",
    credit: "Words: from the Salve Regina, as in The St. Gregory Hymnal, 1920. Tune: traditional.",
    bpm: 112, seasons: null, songbook: true,
    lines: [
      { n: "mi:.5 fa:.5 sol sol sol la sol:1.5 fa:.5 mi:2", w: "Hail, _ ho- ly Queen, en- thron'd a- bove," },
      { n: "fa:2 mi:2 re:2 do", w: "O Ma- ri- a!" },
      { n: "mi:.5 fa:.5 sol:.5 sol:.5 sol sol la sol:1.5 fa:.5 mi:2", w: "Hail, _ Moth- er of Mer- cy and of love!" },
      { n: "fa:2 mi:2 re:2 do", w: "O Ma- ri- a!" },
      { n: "do' ti la re':.5 do':.5 ti la sol:2", w: "Tri- umph, all ye _ Cher- u- bim," },
      { n: "do' ti la re':.5 do':.5 ti la sol:2", w: "Sing with us, ye _ Ser- a- phim," },
      { n: "do' re' mi' do' do' ti do':2", w: "Heav'n and earth re- sound the hymn:" },
      { n: "do' ti la:2 re' do' ti:2", w: "Sal- _ ve, sal- _ ve," },
      { n: "do' re' mi' do' re':2 do'", w: "sal- _ ve Re- gi- na!" },
    ],
    verses: [
      [
        "O _ cle- ment, gra- cious, Moth- er sweet,",
        "O Ma- ri- a!",
        "O _ Vir- _ gin Ma- ry, we en- treat,",
        "O Ma- ri- a!",
        "Tri- umph, all ye _ Cher- u- bim,",
        "Sing with us, ye _ Ser- a- phim,",
        "Heav'n and earth re- sound the hymn:",
        "Sal- _ ve, sal- _ ve,",
        "sal- _ ve Re- gi- na!",
      ],
    ],
  },
  {
    // The Salve Regina's simple tone, read note for note from The St. Gregory Hymnal (1920), no. 280, pages 525-526 ("Fifth Mode,
    // Solesmes"; written there with no sharps or flats, so do is C): an eighth is half a beat here, a quarter one beat, and its
    // rests are kept. The Latin sits one syllable per note as printed. English: the prayer as printed in
    // A Manual of Prayers (1888), pages 79-80, archive.org, which lights up a line at a time.
    id: "salve-regina", key: "C", title: "Salve Regina", tune: "Salve Regina, simple tone",
    credit: "Chant: Salve Regina, simple tone (Solesmes), as in The St. Gregory Hymnal, 1920. English: A Manual of Prayers, 1888.",
    bpm: 72, seasons: null, songbook: true, chant: true, lang: "la",
    lines: [
      { n: "do:.5 mi:.5 sol:.5 la:.5 sol", w: "Sal- ve Re- gi- na," },
      { n: "la:.5 do':.5 ti:.5 la:.5 sol:.5 la:.5 sol:.5 sol", w: "Ma- ter mi- se- ri- cor- di- ae:" },
      { n: "do':.5 sol:.5 la:.5 fa:.5 fa:.5 re", w: "Vi- ta, dul- ce- _ do," },
      { n: "mi:.5 fa:.5 sol:.5 mi:.5 mi:.5 re:.5 do -:.5", w: "et spes nos- tra, sal- _ ve. _" },
      { n: "sol:.5 la:.5 ti:.5 do':.5 sol", w: "Ad te cla- ma- mus," },
      { n: "la:.5 ti:.5 do':.5 ti:.5 la:.5 sol:.5 la:.5 sol -:.5", w: "ex- su- les, fi- li- i He- vae. _" },
      { n: "do':.5 sol:.5 la:.5 fa:.5 re:.5 mi", w: "Ad te su- spi- ra- mus," },
      { n: "mi:.5 sol:.5 la:.5 do':.5 la:.5 sol", w: "ge- men- tes et flen- tes" },
      { n: "la:.5 sol:.5 fa:.5 mi:.5 re:.5 mi:.5 re:.5 do -:.5", w: "in hac lac- ri- ma- rum val- le. _" },
      { n: "sol:.5 la:.5 ti:.5 do'", w: "E- ia er- go," },
      { n: "sol:.5 la:.5 do':.5 ti:.5 la:.5 sol", w: "Ad- vo- ca- ta nos- tra," },
      { n: "do':.5 sol:.5 la:.5 fa re:.5 mi:.5 fa:.5 sol:.5 fa:.5", w: "il- los tu- os mi- se- ri- cor- des" },
      { n: "la:.5 sol:.5 sol fa:.5 mi:.5 re:.5 mi:.5 re:.5 do -:.5", w: "o- cu- los ad nos con- ver- _ te. _" },
      { n: "sol:.5 la:.5 ti:.5 do':.5 do':.5 ti:.5 sol:.5 la:.5 sol:.5 sol:.5 la:.5 do':.5 ti:.5 la:.5 sol", w: "Et Je- _ sum, _ be- ne- di- ctum fru- ctum ven- tris tu- i," },
      { n: "do:.5 sol la:.5 do':.5 ti:.5 la:.5 sol:.5 mi", w: "no- bis post hoc ex- si- li- um" },
      { n: "fa:.5 mi:.5 re:.5 do -:.5", w: "o- sten- _ de. _" },
      { n: "mi:.5 fa:.5 sol:.5 mi:.5 mi:.5 do -:.5", w: "O _ _ cle- _ mens, _" },
      { n: "sol:.5 la:.5 ti:.5 do':.5 ti:.5 la:.5 sol:.5 sol -:.5", w: "O _ _ _ _ pi- _ a, _" },
      { n: "do':.5 do':.5 do':.5 sol:.5 la:.5 fa re:.5 mi:.5 fa:.5 sol", w: "O _ _ _ _ _ _ dul- _ cis" },
      { n: "do:.5 fa:.5 mi:.5 re:.5 do:.5 do", w: "Vir- go Ma- ri- _ a." },
    ],
    langs: {
      en: { verses: [[
        { t: "Hail, holy Queen," },
        { t: "Mother of mercy;" },
        { t: "our life, our sweetness," },
        { t: "and our hope." },
        { t: "To thee do we cry," },
        { t: "poor banished children of Eve;" },
        { t: "to thee do we send up our sighs," },
        { t: "mourning and weeping" },
        { t: "in this valley of tears." },
        { t: "Turn, then," },
        { t: "most gracious Advocate," },
        { t: "thine eyes of mercy" },
        { t: "towards us;" },
        { t: "and after this our exile," },
        { t: "show unto us" },
        { t: "the blessed fruit of thy womb, Jesus;" },
        { t: "O clement," },
        { t: "O pious," },
        { t: "O sweet" },
        { t: "Virgin Mary." },
      ]] },
    },
  },
  {
    // ST. CATHERINE read note for note from the Open Hymnal's public-domain score (openhymnal.org; G major, so do is G), which
    // took it from The Evangelical Hymnal, 1921. Verses 1 and 3 as printed there; the refrain after each.
    id: "faith-of-our-fathers", key: "G", title: "Faith of Our Fathers", tune: "ST. CATHERINE",
    credit: "Words: Frederick W. Faber, 1849. Tune: Henri F. Hemy, 1864, refrain by James G. Walton, 1874.",
    bpm: 112, seasons: null, songbook: true,
    lines: [
      { n: "mi re do do ti, do re la, ti, do:3", w: "Faith of our fa- _ thers, liv- _ ing still," },
      { n: "do ti, la, sol,:2 do do ti, do re:3", w: "In spite of dun- geon, fire _ and sword;" },
      { n: "mi re do do ti, do re la, ti, do:3", w: "O how our hearts _ beat high _ with joy" },
      { n: "do ti, la, sol,:2 mi re mi re do:3", w: "When- e'er we hear that glo- _ rious Word!" },
      { n: "fa fa fa mi:2 mi re:2 re mi:3", w: "Faith of our fa- thers, ho- ly faith!" },
      { n: "mi re do la,:2 do re:2 re do:3", w: "We will be true to thee till death." },
    ],
    verses: [
      [
        "Faith of our fa- _ thers, we _ will love",
        "Both friend and foe in all _ our strife;",
        "And preach thee, too, _ as love _ knows how,",
        "By kind- ly words and vir- _ tuous life.",
        "Faith of our fa- thers, ho- ly faith!",
        "We will be true to thee till death.",
      ],
    ],
  },
  {
    // ROYAL OAK read note for note from Songs of Praise (1925, hymn 203, archive.org; the tune's setting is from 1915): 2/4, a
    // flat major, written an octave up here so it stays on the bells. The refrain, its first verse, and its last, each with
    // the refrain after it. No key: the book's look would show the wrong octave.
    id: "all-things-bright", title: "All Things Bright and Beautiful", tune: "ROYAL OAK", credit: "Words: Cecil F. Alexander, 1848. Tune: English, 17th century, arr. Martin Shaw, 1915.",
    bpm: 80, seasons: null, songbook: true,
    lines: [
      { n: "sol':.5 mi':.5 fa':.5 mi':.5 re':.25 do':.25 ti:.25 la:.25 sol:.5 mi':.5 fa':.5 la:.5 ti:.5 la:.25 ti:.25 do':2", w: "All things bright and beau- _ ti- _ ful, All crea- tures great and _ small," },
      { n: "sol':.5 mi':.5 fa':.5 mi':.5 re':.25 do':.25 ti:.25 la:.25 sol:.5 mi':.5 fa':.5 la:.5 ti:.5 la:.25 ti:.25 do':1.5", w: "All things wise and won- _ der- _ ful, The Lord God made them _ all." },
      { n: "sol:.5 mi:.5 sol:.5 sol:.5 fa:.25 mi:.25 fa:.5 la la:.5 ti:.25 do':.25 re':.5 ti:.25 do':.25 re':.5 sol:1.5", w: "Each lit- tle flower that _ o- pens, Each lit- _ tle bird _ that sings," },
      { n: "do':.25 re':.25 mi':.5 re':.5 do':.5 re':.25 mi':.25 fa':.75 mi':.25 re':.5 mi':.25 fa':.25 sol':.5 la:.5 ti:.5 la:.25 ti:.25 do':2", w: "He _ made their glow- ing _ col- _ ours, He _ made their ti- ny _ wings:" },
      { n: "sol':.5 mi':.5 fa':.5 mi':.5 re':.25 do':.25 ti:.25 la:.25 sol:.5 mi':.5 fa':.5 la:.5 ti:.5 la:.25 ti:.25 do':2", w: "All things bright and beau- _ ti- _ ful, All crea- tures great and _ small," },
      { n: "sol':.5 mi':.5 fa':.5 mi':.5 re':.25 do':.25 ti:.25 la:.25 sol:.5 mi':.5 fa':.5 la:.5 ti:.5 la:.25 ti:.25 do':1.5", w: "All things wise and won- _ der- _ ful, The Lord God made them _ all." },
    ],
    verses: [
      [
        { n: "sol:.5 mi:.5 sol:.5 sol:.5 fa:.25 mi:.25 fa:.5 la", w: "He gave us eyes to _ see them," },
        { n: "la:.5 ti:.25 do':.25 re':.5 ti:.25 do':.25 re':.5 sol:1.5", w: "And lips _ that we _ might tell" },
        { n: "do':.25 re':.25 mi':.5 re':.5 do':.5 re':.25 mi':.25 fa':.75 mi':.25 re':.5", w: "How _ great is God Al- _ might- _ y," },
        { n: "mi':.25 fa':.25 sol':.5 la:.5 ti:.5 la:.25 ti:.25 do':2", w: "Who _ has made all things _ well." },
        { n: "sol':.5 mi':.5 fa':.5 mi':.5 re':.25 do':.25 ti:.25 la:.25 sol:.5 mi':.5 fa':.5 la:.5 ti:.5 la:.25 ti:.25 do':2", w: "All things bright and beau- _ ti- _ ful, All crea- tures great and _ small," },
        { n: "sol':.5 mi':.5 fa':.5 mi':.5 re':.25 do':.25 ti:.25 la:.25 sol:.5 mi':.5 fa':.5 la:.5 ti:.5 la:.25 ti:.25 do':1.5", w: "All things wise and won- _ der- _ ful, The Lord God made them _ all." },
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from The Chorale Book for England (1863), hymn 9.
    // Verses 1 and 5 (first and last there).
    id: "praise-to-the-lord", key: "G", title: "Praise to the Lord, the Almighty", tune: "LOBE DEN HERREN", credit: "Words: Joachim Neander, 1680, tr. Catherine Winkworth, 1863. Tune: 1665.",
    bpm: 120, seasons: null, songbook: true,
    lines: [
      { n: "do do sol mi:1.5 re:.5 do ti, la,", w: "Praise to the Lord, the Al- might- y," },
      { n: "sol, la, ti, do re:3 do:3", w: "the King of cre- a- tion!" },
      { n: "do do sol mi:1.5 re:.5 do ti, la,", w: "O my soul, praise Him, for He is" },
      { n: "sol, la, ti, do re:3 do:3", w: "thy health and sal- va- tion!" },
      { n: "sol sol sol la:3", w: "All ye who hear," },
      { n: "mi:1.5 fa:.5 sol sol:1.5 fa:.5 mi re:3", w: "now to His tem- ple draw near;" },
      { n: "sol, la, ti, do re mi re:3 do:3", w: "Praise Him in glad a- dor- a- tion." },
    ],
    verses: [
      [
        "Praise to the Lord, Who, when tem- pests",
        "their war- fare are wa- ging,",
        "Who, when the e- le- ments mad- ly",
        "a- round thee are ra- ging,",
        "Bid- deth them cease,",
        "turn- eth their fu- ry to peace,",
        "Whirl- winds and wa- ters as- suag- ing.",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from The English Hymnal (1906).
    // Verses 1 and 10 (first and last there).
    id: "all-the-saints", key: "G", title: "For All the Saints", tune: "SINE NOMINE", credit: "Words: William W. How, 1864. Tune: Ralph Vaughan Williams, 1906.",
    bpm: 130, seasons: null, songbook: true,
    lines: [
      { n: "sol mi re do:3 sol, la, do re sol, mi:4", w: "For all the saints, who from their la- bors rest," },
      { n: "re:2 re do ti,:2 ti,:2 do re ti, la, sol,:3", w: "Who Thee by faith be- fore the world con- fessed," },
      { n: "sol, do:2 do:2 sol:3 sol fa sol fa:.5 mi:.5 re:.5 do:.5 re:2", w: "Thy Name, O Je- sus, be for- ev- _ er _ blessed." },
      { n: "sol:2 la sol:.5 fa:.5 sol:2 do:3 re:.5 mi:.5 fa mi re:2 do:4", w: "Al- _ le- _ lu- ia, Al- _ _ le- lu- ia!" },
    ],
    verses: [
      [
        { n: "sol mi re do:3 sol, la, do re sol, mi:3", w: "But lo! there breaks a yet more glo- rious day;" },
        { n: "mi re:2 re do ti,:2 ti,:2 do re ti, la, sol,:3", w: "The saints _ tri- um- phant rise in bright ar- ray;" },
        "The King of glo- ry pass- es on _ His _ way.",
        "Al- _ le- _ lu- ia, Al- _ _ le- lu- ia!",
      ],
    ],
  },
  {
    // Notes and words: Open Hymnal Project (openhymnal.org, public domain) from The English Hymnal (1906), hymn 318.
    // Verses 1 and 4 (first and last there).
    id: "mortal-flesh", key: "F", title: "Let All Mortal Flesh Keep Silence", tune: "PICARDY", credit: "Words: Liturgy of St. James, tr. Gerard Moultrie, 1864. Tune: French carol.",
    bpm: 120, seasons: null, songbook: true,
    lines: [
      { n: "la, ti, do re mi:2 mi re mi:2 mi:2", w: "Let all mor- tal flesh keep _ si- lence," },
      { n: "mi mi fa sol fa:2 mi re mi:4", w: "And with fear and trem- bling _ stand;" },
      { n: "la, ti, do re mi:2 mi re mi:2 mi:2", w: "Pon- der no- thing earth- ly _ mind- ed," },
      { n: "mi mi fa sol fa:2 mi re mi:4", w: "For with bles- sing in His _ hand," },
      { n: "mi mi la mi re:3 do la, do mi do ti,:4", w: "Christ our God to earth de- scend- _ _ _ eth," },
      { n: "mi mi la mi re:2 ti, do la,:4", w: "Our full hom- age to de- _ mand." },
    ],
    verses: [
      [
        "At His feet the six wing- èd ser- aph,",
        "Che- ru- bim with sleep- less _ eye,",
        "Veil their fa- ces to the _ pre- sence,",
        "As with cease- less voice they _ cry:",
        "Al- le- lu- _ ia, Al- le- _ lu- _ ia",
        "Al- le- lu- ia, Lord Most _ High!",
      ],
    ],
  },
  {
    // Read note for note (top voice) from Religious Folk Songs of the Negro, as Sung on the Plantations (Hampton Institute, 1909), page 174
    // (F major, so do is F). The last bar of the verse follows the lower notes that climb into the chorus. The book spells the
    // words in dialect ("de", "Dat"); they are spelled plainly here. Order as printed: verse, then chorus; verses 1 and 2.
    id: "go-tell-it", key: "F", title: "Go Tell It on the Mountain", tune: "GO TELL IT", spiritual: true,
    credit: "African American spiritual, as in Religious Folk Songs of the Negro, Hampton Institute, 1909.",
    bpm: 96, seasons: ["christmas"], songbook: true,
    lines: [
      { n: "mi sol sol la sol mi:2 do re re do re mi:2 -", w: "When I was a seek- er I sought both night and day, _" },
      { n: "do mi sol sol la sol mi:2 do re re do la, sol,:2 la, ti,", w: "I asked the Lord to help me, And He showed me the way. _ _" },
      { n: "mi:2 mi:.75 re:.25 do:.75 la,:.25 sol,:2 do -", w: "Go tell it on the moun- tain, _" },
      { n: "re:.5 re re:.5 re do mi:.667 re:.667 mi:.667 do -", w: "O- ver the hills and ev- er- y- where; _" },
      { n: "mi:2 mi:.75 re:.25 do:.75 la,:.25 sol,:2 do -:.5", w: "Go tell it on the moun- tain, _" },
      { n: "do:.5 mi:.5 mi:1.5 re:.667 do:.667 re:.667 do:4", w: "That Je- sus Christ _ is born." },
    ],
    verses: [
      [
        { n: "mi sol sol la sol mi mi do re re do re mi:2 -", w: "He made me a watch- man _ Up- on a cit- y wall, _" },
        "And if I am a Chris- tian, I am the least of all. _ _",
        "Go tell it on the moun- tain, _",
        "O- ver the hills and ev- er- y- where; _",
        "Go tell it on the moun- tain, _",
        "That Je- sus Christ _ is born.",
      ],
    ],
  },
  {
    // Read note for note (top voice) from Religious Folk Songs of the Negro (Hampton Institute, 1909), page 162 (G major, so do is G).
    // Verses 1 and 5 as printed. The low voices' echo ("were you there?") is left out.
    id: "were-you-there", key: "G", title: "Were You There?", tune: "WERE YOU THERE", spiritual: true,
    credit: "African American spiritual, as in Religious Folk Songs of the Negro, Hampton Institute, 1909.",
    bpm: 76, seasons: ["lent", "holy-week"], songbook: true,
    lines: [
      { n: "sol, do mi:2 mi mi re do mi:1.5 re:.5 do:6", w: "Were you there when they cru- ci- fied my Lord?" },
      { n: "do mi sol:2 sol sol la sol sol:1.5 mi:.5 re", w: "Were you there when they cru- ci- fied my Lord?" },
      { n: "sol do':.75 la:.25 sol", w: "Oh! _ _ _" },
      { n: "la sol:2 mi mi:1.5 mi:.5 do:1.5 do:.5", w: "Some- times it caus- es me to" },
      { n: "re do do do la, sol,", w: "trem- ble, trem- ble, trem- ble," },
      { n: "do fa mi:2 mi mi re do mi:1.5 re:.5 do:4", w: "Were you there when they cru- ci- fied my Lord?" },
    ],
    verses: [
      [
        "Were you there when they laid Him in the tomb?",
        "Were you there when they laid Him in the tomb?",
        "Oh! _ _ _",
        "Some- times it caus- es me to",
        "trem- ble, trem- ble, trem- ble,",
        "Were you there when they laid Him in the tomb?",
      ],
    ],
  },
  {
    // Read note for note (top voice) from Religious Folk Songs of the Negro (Hampton Institute, 1909), page 156 (E major, so do is E).
    // Verses 1 and 3 as printed.
    id: "lord-i-want", key: "E", title: "Lord, I Want to Be a Christian", tune: "I WANT TO BE A CHRISTIAN", spiritual: true,
    credit: "African American spiritual, as in Religious Folk Songs of the Negro, Hampton Institute, 1909.",
    bpm: 84, seasons: null, songbook: true,
    lines: [
      { n: "do do mi:1.5 mi:.5 sol mi re do do:.5 do:.5 do mi:2", w: "Lord, I want to be a Chris- tian in-- a my heart," },
      { n: "sol:.5 sol:.5 la sol mi", w: "in-- a my heart, _" },
      { n: "do do mi:1.5 mi:.5 sol mi re do la,:.5 la,:.5 do do:4", w: "Lord, I want to be a Chris- tian in-- a my heart." },
      { n: "do':.5 do':.5 do' la:4 do':2", w: "In-- a my heart, _" },
      { n: "do':.5 do':.5 la sol:4 la:2", w: "in-- a my heart, _" },
      { n: "do do mi:1.5 mi:.5 sol mi re do la,:.5 la,:.5 do do:4", w: "Lord, I want to be a Chris- tian in-- a my heart." },
    ],
    verses: [
      [
        { n: "do do mi:1.5 mi:.5 sol:.5 sol:.5 mi re do do:.5 do:.5 do mi:2", w: "Lord, I want to be _ more ho- ly in-- a my heart," },
        "in-- a my heart, _",
        { n: "do do mi:1.5 mi:.5 sol:.5 sol:.5 mi re do la,:.5 la,:.5 do do:4", w: "Lord, I want to be _ more ho- ly in-- a my heart." },
        "In-- a my heart, _",
        "in-- a my heart, _",
        { n: "do do mi:1.5 mi:.5 sol:.5 sol:.5 mi re do la,:.5 la,:.5 do do:4", w: "Lord, I want to be _ more ho- ly in-- a my heart." },
      ],
    ],
  },
  {
    // Read note for note (top voice) from Religious Folk Songs of the Negro (Hampton Institute, 1909), page 118 (E flat major, so do is
    // E flat). Verse 1 only: the book prints the others as words, without saying how they go to the notes.
    id: "jacobs-ladder", key: "Eb", title: "We Are Climbing Jacob's Ladder", tune: "JACOB'S LADDER", spiritual: true,
    credit: "African American spiritual, as in Religious Folk Songs of the Negro, Hampton Institute, 1909.",
    bpm: 116, seasons: null, songbook: true,
    lines: [
      { n: "mi mi:3 mi mi:3 sol sol:3 sol mi:3", w: "We are climb- ing Ja- cob's lad- der," },
      { n: "re re:3 re re:3 fa la:3 la sol:3", w: "We are climb- ing Ja- cob's lad- der," },
      { n: "do' do':3 do' do':3 do' do':3 la sol:3", w: "We are climb- ing Ja- cob's lad- der," },
      { n: "sol mi:3 fa re:3 do:4", w: "Sol- dier of the cross." },
    ],
  },
  {
    // NEW BRITAIN read note for note from the Open Hymnal's public-domain score (openhymnal.org; G major, so do is G), which took it
    // from E. O. Excell's setting (1900). Verse 1 and the usual last verse.
    id: "amazing-grace", key: "G", title: "Amazing Grace", tune: "NEW BRITAIN",
    credit: "Words: John Newton, 1779; last verse before 1829. Tune: Virginia Harmony, 1831, as set by E. O. Excell, 1900.",
    bpm: 88, seasons: null, songbook: true,
    lines: [
      { n: "sol, do:2 mi:.5 do:.5 mi:2 re do:2 la, sol,:2", w: "A- maz- ing _ grace! how sweet the sound" },
      { n: "sol, do:2 mi:.5 do:.5 mi:2 re sol:5", w: "That saved a _ wretch like me!" },
      { n: "mi sol:1.5 mi:.5 sol:.5 mi:.5 do:2 sol, la,:1.5 do:.5 do:.5 la,:.5 sol,:2", w: "I once _ was _ lost, but now _ am _ found;" },
      { n: "sol, do:2 mi:.5 do:.5 mi:2 re do:5", w: "Was blind, but _ now I see." },
    ],
    verses: [
      [
        "When we've been _ there ten thou- sand years,",
        "Bright shin- ing _ as the sun,",
        "We've no _ less _ days to sing _ God's _ praise",
        "Than when we'd _ first be- gun.",
      ],
    ],
  },
  // ---- His Catechism songs, call and echo: one chorus and one verse (docs/wip/sing-shelf.md) ----
  {
    // His own song, words exactly as he sings them. The notes were worked out from his recording (the song on Watch & Sing):
    // C major, 89 beats a minute, one bar a line, the leader an octave under the echo. The chorus is its first eight lines;
    // the verse is the four saints in the middle. Two notes slide on the recording and are written as la and sol.
    id: "who-are-the-saints", title: "Who Are the Saints?", tune: "WHO ARE THE SAINTS",
    credit: "Words and music: Shalone Cason.", bpm: 89, seasons: null, songbook: true, catechism: true,
    lines: turns([
      { label: "Chorus", n: "do':1.5 re':.5 do':.5 do':1.5", w: "Who are the saints?" },
      { n: "do':.5 do':.5 do':.5 la:.5 sol:.5 mi:.5 mi:1", w: "Saints are bap- tized peo- _ ple" },
      { n: "do':.5 do':.5 do':.5 re':.5 mi':2", w: "Saints love Je- sus Christ" },
      { n: "do':.5 do':.5 do':.5 la:.5 mi:.5 mi:1.5", w: "We should be like the saints" },
      { label: "Verse", n: "do':.5 do':.5 re':.5 do':.5 do':1 do':1", w: "Pe- ter was the first pope" },
      { n: "do':.5 do':.5 la:.5 sol:.5 sol:2", w: "Nich- olas gave _ gifts" },
      { n: "do':.5 do':.5 re':.5 mi':.5 mi':2", to: "do':.5 do':.5 re':.5 mi':.5 mi':1.5", w: "Mar- y was a nun" },
      { n: "do':.25 do':.25 do':.5 do':.5 la:.5 sol:.5 mi:1.5", to: "do':.25 do':.25 do':.5 do':.5 la:.5 sol:.5 mi:2", w: "The- o- do- ra was a queen" },
    ]),
  },
  {
    // His own song, words exactly as he sings them. The notes were worked out from his recording (the song on Watch & Sing):
    // C major, 120 beats a minute, two bars a line. Each "We" comes in half a beat early, so the line before it is cut short.
    // On the recording the "i" of the last "Trinity" is la from the leader and sol in the echo; here both sing la, so the
    // kids copy just what they heard.
    id: "sign-of-the-cross", title: "The Sign of the Cross", tune: "THE SIGN OF THE CROSS",
    credit: "Words and music: Shalone Cason.", bpm: 120, seasons: null, songbook: true, catechism: true,
    lines: turns([
      { label: "Verse", n: "sol:1 sol:.5 la:.5 sol:1.5 sol:.5 sol:1 sol:.5 la:.5 sol:1 mi:1", to: "sol:1 sol:.5 la:.5 sol:1.5 sol:.5 sol:1 sol:.5 la:.5 sol:1 mi:.5", w: "Why do we make the sign of the cross? _" },
      { n: "mi:.5 fa:1 mi:1 re:1 do:1 re:1 do:1 sol:1 sol:.5", to: "mi:.5 fa:1 mi:1 re:1 do:1 re:1 do:1 sol:1 sol:1", w: "We make it be- cause God is ho- ly." },
      { n: "sol:1 sol:.5 la:.5 sol:1.5 sol:.5 sol:1 sol:.5 la:.5 sol:1 mi:1", to: "sol:1 sol:.5 la:.5 sol:1.5 sol:.5 sol:1 sol:.5 la:.5 sol:1 mi:.5", w: "Why do we make the sign of the cross? _" },
      { n: "mi:.5 fa:1 mi:1 re:1 do:1 re:1 do:1 sol:.5 sol:.5 sol:.5", to: "mi:.5 fa:1 mi:1 re:1 do:1 re:1 do:1 sol:.5 sol:.5 sol:1", w: "We make it be- cause God's a trin- i- ty." },
      { label: "Chorus", n: "fa:1 mi:1 re:1 do:1 re:1 do:1 re:1 sol,:1", w: "Fa- ther, Son, and Ho- ly Spir- it," },
      { n: "fa:1 mi:1 re:1 do:1 re:1 la:1 sol:2", w: "That's the Ho- ly Trin- i- ty." },
    ]),
  },
  {
    // His own song, words exactly as he sings them. The notes were worked out from his recording (the song on Watch & Sing):
    // F sharp major, 120 beats a minute, two bars a line. The verse is everything before the first "God created it all".
    id: "god-created-it-all", title: "God Created It All", tune: "GOD CREATED IT ALL",
    credit: "Words and music: Shalone Cason.", bpm: 120, seasons: null, songbook: true, catechism: true,
    lines: turns([
      { label: "Verse", n: "sol,:.5 la,:.5 do:.5 la,:1 mi:2 -:3.5", w: "God cre- a- ted us _" },
      { n: "sol,:.5 la,:.5 do:.5 sol,:.5 mi:1 mi:1 mi:.5 fa:.5 sol:.5 mi:.5 re:2", w: "He made us to live with Him _ for- ev- er" },
      { n: "sol,:.5 la,:.5 do:.5 la,:.5 sol,:.5 mi:2 -:3.5", w: "God cre- a- ted the sun _" },
      { n: "sol,:.5 la,:.5 sol,:.5 mi:1.5 mi:.5 mi:1 fa:.5 sol:.5 mi:.5 re:2", w: "He made the moon, the stars, and the clouds _" },
      { n: "sol,:.5 la,:.5 do:.5 la,:.5 sol,:.5 mi:2 -:3.5", w: "God cre- a- ted the birds _" },
      { n: "sol,:.5 la,:.5 sol,:.5 mi:1.5 mi:.5 mi:1 mi:.5 sol:.5 mi:.5 re:.5 re:.5 do:1", w: "He made the cats, the dogs, and the an- i- mals _" },
      { label: "Chorus", n: "sol,:.5 la,:.5 do:.5 la,:.5 sol,:.5 mi:2 -:3.5", w: "God cre- a- ted it all _" },
      { n: "sol,:.5 la,:.5 do:.5 mi:1 mi:.5 mi:1 mi:.5 fa:.5 sol:.5 mi:.5 re:.5 do:1.5", w: "And we should take care of His _ cre- a- tion _" },
    ]),
  },
  // --- Songs to sing together that aren't hymns, and folk hymns (his ask, Jan 1, 2027) ---
  // Tunes checked note for note against flutetunes.com and Wikipedia's printed scores; all public domain (before 1931).
  // Rudolph (1949) and Frosty (1950) are still under copyright: not here. fun: true gives a song its own color and the "Just for fun"
  // tag, and keeps it out of the Hymn of the day; the Christmas ones sit last on the Christmas shelf, the rest on "Just for fun".
  {
    // The first day, then the twelfth with every gift: first and last, like his rule for verses.
    id: "twelve-days", key: "F", title: "The Twelve Days of Christmas", tune: "TWELVE DAYS", fun: true, shelf: "christmas",
    credit: "Words: English, 1780. Tune: traditional, as set by Frederic Austin, 1909.",
    bpm: 104, seasons: null, songbook: true,
    lines: [
      { n: "sol,:.5 sol,:.5 sol, do:.5 do:.5 do ti,:.5 do:.5 re:.5 mi:.5 fa:.5 re:.5 mi:1.5", w: "On the first day of Christ- mas my true love gave to me:" },
      { n: "fa:.5 sol la:.5 fa:.5 mi:.5 do:.5 re do:3", w: "a par- tridge _ in a pear tree." },
      { n: "sol,:.5 sol,:.5 sol, do:.5 do:.5 do ti,:.5 do:.5 re:.5 mi:.5 fa:.5 re:.5 mi:2", w: "On the twelfth day of Christ- mas my true love gave to me:" },
      { n: "sol re:.5 mi:.5 fa:.5 re:.5", w: "twelve drum- mers drum- ming," },
      { n: "sol:.5 sol:.5 re:.5 mi:.5 fa:.5 re:.5", w: "'lev- en pi- pers pi- ping," },
      { n: "sol re:.5 mi:.5 fa:.5 re:.5", w: "ten lords a-- leap- ing," },
      { n: "sol re:.5 mi:.5 fa:.5 re:.5", w: "nine la- dies danc- ing," },
      { n: "sol re:.5 mi:.5 fa:.5 re:.5", w: "eight maids a-- milk- ing," },
      { n: "sol:.5 sol:.5 re:.5 mi:.5 fa:.5 re:.5", w: "sev- en swans a-- swim- ming," },
      { n: "sol re:.5 mi:.5 fa:.5 re:.5", w: "six geese a-- lay- ing," },
      { n: "sol:2 la:.5 fa#:1.5 sol:4", w: "five gold- en rings!" },
      { n: "sol:.5 fa:.5 mi:.5 re:.5 do fa la, do", w: "Four _ call- ing birds, three French hens," },
      { n: "re:.5 do:.5 ti,:.5 la,:.5 sol,", w: "two _ tur- tle doves," },
      { n: "mi:.5 fa:.5 sol la:.5 fa:.5 mi:.5 do:.5 re do:4", w: "and a par- tridge _ in a pear tree!" },
    ],
  },
  {
    id: "jingle-bells", key: "G", title: "Jingle Bells", tune: "JINGLE BELLS", fun: true, shelf: "christmas",
    credit: "Words and tune: James Lord Pierpont, 1857.",
    bpm: 92, seasons: null, songbook: true,
    lines: [
      { n: "sol,:.5 mi:.5 re:.5 do:.5 sol,:1.5", w: "Dash- ing through the snow" },
      { n: "sol,:.25 sol,:.25 sol,:.5 mi:.5 re:.5 do:.5 la,:2", w: "in a one-- horse o- pen sleigh," },
      { n: "la,:.5 fa:.5 mi:.5 re:.5 ti,:2", w: "O'er the fields we go," },
      { n: "sol:.5 sol:.5 fa:.5 re:.5 mi:2", w: "laugh- ing all the way." },
      { n: "sol,:.5 mi:.5 re:.5 do:.5 sol,:2", w: "Bells on bob- tail ring," },
      { n: "sol,:.5 mi:.5 re:.5 do:.5 la,:1.5", w: "mak- ing spir- its bright;" },
      { n: "la,:.5 la,:.5 fa:.5 mi:.5 re:.5 sol:.5 sol:.5 sol:.5 sol:.5 la:.5 sol:.5 fa:.5 re:.5 do sol", w: "what fun it is to ride and sing a sleigh- ing song to- night! Oh," },
      { n: "mi:.5 mi:.5 mi mi:.5 mi:.5 mi mi:.5 sol:.5 do:.75 re:.25 mi:2", w: "Jin- gle bells, jin- gle bells, jin- gle all the way!" },
      { n: "fa:.5 fa:.5 fa:.75 fa:.25 fa:.5 mi:.5 mi:.5 mi:.25 mi:.25 mi:.5 re:.5 re:.5 mi:.5 re sol", w: "Oh, what fun it is to ride in a one-- horse o- pen sleigh, hey!" },
      { n: "mi:.5 mi:.5 mi mi:.5 mi:.5 mi mi:.5 sol:.5 do:.75 re:.25 mi:2", w: "Jin- gle bells, jin- gle bells, jin- gle all the way!" },
      { n: "fa:.5 fa:.5 fa:.75 fa:.25 fa:.5 mi:.5 mi:.5 mi:.25 mi:.25 sol:.5 sol:.5 fa:.5 re:.5 do:2", w: "Oh, what fun it is to ride in a one-- horse o- pen sleigh!" },
    ],
  },
  {
    id: "deck-the-halls", key: "F", title: "Deck the Halls", tune: "NOS GALAN", fun: true, shelf: "christmas",
    credit: "Words: Thomas Oliphant, 1862. Tune: Welsh, 16th century.",
    bpm: 112, seasons: null, songbook: true,
    lines: [
      { n: "sol:1.5 fa:.5 mi re do re mi do", w: "Deck the halls with boughs of hol- ly," },
      { n: "re:.5 mi:.5 fa:.5 re:.5 mi:1.5 re:.5 do ti, do:2", w: "Fa la la la la la la la la!" },
      { n: "sol:1.5 fa:.5 mi re do re mi do", w: "'Tis the sea- son to be jol- ly," },
      { n: "re:.5 mi:.5 fa:.5 re:.5 mi:1.5 re:.5 do ti, do:2", w: "Fa la la la la la la la la!" },
      { n: "re:1.5 mi:.5 fa re mi:1.5 fa:.5 sol re", w: "Don we now our gay ap- par- el," },
      { n: "mi:.5 fa#:.5 sol la:.5 ti:.5 do' ti la sol:2", w: "Fa la la la la la la la la!" },
      { n: "sol:1.5 fa:.5 mi re do re mi do", w: "Troll the an- cient Yule- tide car- ol," },
      { n: "la:.5 la:.5 la:.5 la:.5 sol:1.5 fa:.5 mi re do:2", w: "Fa la la la la la la la la!" },
    ],
    verses: [
      [
        "Fast a- way the old year pass- es,",
        "Fa la la la la la la la la!",
        "Hail the new, ye lads and lass- es,",
        "Fa la la la la la la la la!",
        "Sing we joy- ous, all to- geth- er,",
        "Fa la la la la la la la la!",
        "Heed- less of the wind and weath- er,",
        "Fa la la la la la la la la!",
      ],
    ],
  },
  {
    id: "merry-christmas", key: "G", title: "We Wish You a Merry Christmas", tune: "WE WISH YOU", fun: true, shelf: "christmas",
    credit: "Traditional English carol.",
    bpm: 138, seasons: null, songbook: true,
    lines: [
      { n: "sol, do do:.5 re:.5 do:.5 ti,:.5 la, la,", w: "We wish you a mer- ry Christ- mas," },
      { n: "la, re re:.5 mi:.5 re:.5 do:.5 ti, sol,", w: "We wish you a mer- ry Christ- mas," },
      { n: "sol, mi mi:.5 fa:.5 mi:.5 re:.5 do la, sol,:.5 sol,:.5 la, re ti, do:2", w: "We wish you a mer- ry Christ- mas and a hap- py New Year!" },
      { n: "sol, do do do ti,:2 ti, do ti, la, sol,:2", w: "Good ti- dings we bring to you and your kin;" },
      { n: "re mi re:.5 re:.5 do:.5 do:.5 sol sol, sol,:.5 sol,:.5 la, re ti, do:3", w: "We wish you a mer- ry Christ- mas and a hap- py New Year!" },
    ],
  },
  {
    id: "up-on-the-housetop", key: "Eb", title: "Up on the Housetop", tune: "HANBY", fun: true, shelf: "christmas",
    credit: "Words and tune: Benjamin Hanby, 1864.",
    bpm: 132, seasons: null, songbook: true,
    lines: [
      { n: "sol sol:.5 la:.5 sol mi do mi sol:2", w: "Up on the house- top rein- deer pause," },
      { n: "la la sol mi re sol sol:2", w: "Out jumps good old San- ta Claus;" },
      { n: "sol sol:.5 la:.5 sol mi:.5 re:.5 do mi sol:2", w: "Down through the chim- ney with lots of toys," },
      { n: "la la:.5 la:.5 sol mi:.5 mi:.5 re sol do:2", w: "All for the lit- tle ones' Christ- mas joys." },
      { n: "fa fa la:2 sol sol:.5 sol:.5 mi:2", w: "Ho, ho, ho! Who would- n't go?" },
      { n: "re fa fa:2 mi sol:.5 sol:.5 do:2", w: "Ho, ho, ho! Who would- n't go?" },
      { n: "sol sol:.5 la:.5 sol mi fa sol la:2", w: "Up on the house- top, click, click, click," },
      { n: "sol sol:.5 la:.5 sol mi:.5 mi:.5 re sol do:2", w: "Down through the chim- ney with good Saint Nick!" },
    ],
    verses: [
      [
        { n: "sol sol:.5 la:.5 sol mi:.5 re:.5 do mi sol:2", w: "First comes the stock- ing of lit- tle Nell;" },
        "Oh, dear San- ta, fill it well!",
        "Give her a dol- ly that laughs and cries,",
        "One that will o- pen and shut her eyes.",
        "Ho, ho, ho! Who would- n't go?",
        "Ho, ho, ho! Who would- n't go?",
        "Up on the house- top, click, click, click,",
        "Down through the chim- ney with good Saint Nick!",
      ],
    ],
  },
  {
    id: "jolly-old-st-nicholas", key: "G", title: "Jolly Old Saint Nicholas", tune: "ST. NICHOLAS", fun: true, shelf: "christmas",
    credit: "Words: Emily Huntington Miller, 1865. Tune: 1874.",
    bpm: 92, seasons: null, songbook: true,
    lines: [
      { n: "mi:.5 mi:.5 mi:.5 mi:.5 re:.5 re:.5 re", w: "Jol- ly old Saint Nich- o- las," },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:2", w: "lean your ear this way!" },
      { n: "la,:.5 la,:.5 la,:.5 la,:.5 sol,:.5 sol,:.5 do", w: "Don't you tell a sin- gle soul" },
      { n: "ti,:.5 do:.5 re:.5 mi:.5 re:2", w: "what I'm going to say:" },
      { n: "mi:.5 mi:.5 mi:.5 mi:.5 re:.5 re:.5 re", w: "Christ- mas Eve is com- ing soon;" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:2", w: "now, you dear old man," },
      { n: "la,:.5 la,:.5 la,:.5 la,:.5 sol,:.5 sol,:.5 do", w: "Whis- per what you'll bring to me;" },
      { n: "re:.5 do:.5 re:.5 mi:.5 do:2", w: "tell me if you can." },
    ],
    verses: [
      [
        "When the clock is strik- ing twelve,",
        "when I'm fast a- sleep,",
        "Down the chim- ney broad and black",
        "with your pack you'll creep;",
        "All the stock- ings you will find",
        "hang- ing in a row;",
        "Mine will be the short- est one,",
        "you'll be sure to know.",
      ],
    ],
  },
  {
    id: "twinkle", key: "C", title: "Twinkle, Twinkle, Little Star", tune: "AH! VOUS DIRAI-JE", fun: true,
    credit: "Words: Jane Taylor, 1806. Tune: French, 1761.",
    bpm: 100, seasons: null, songbook: true,
    lines: [
      { n: "do do sol sol la la sol:2", w: "Twin- kle, twin- kle, lit- tle star," },
      { n: "fa fa mi mi re re do:2", w: "How I won- der what you are!" },
      { n: "sol sol fa fa mi mi re:2", w: "Up a- bove the world so high," },
      { n: "sol sol fa fa mi mi re:2", w: "Like a dia- mond in the sky." },
      { n: "do do sol sol la la sol:2", w: "Twin- kle, twin- kle, lit- tle star," },
      { n: "fa fa mi mi re re do:2", w: "How I won- der what you are!" },
    ],
    verses: [
      [
        "When the bla- zing sun is gone,",
        "When he noth- ing shines up- on,",
        "Then you show your lit- tle light,",
        "Twin- kle, twin- kle, all the night.",
        "Twin- kle, twin- kle, lit- tle star,",
        "How I won- der what you are!",
      ],
    ],
  },
  {
    id: "row-your-boat", key: "C", title: "Row, Row, Row Your Boat", tune: "ROW YOUR BOAT", fun: true,
    credit: "Words: 1852. Tune: Eliphalet Oram Lyte, 1881.",
    bpm: 112, seasons: null, songbook: true,
    lines: [
      { n: "do:1.5 do:1.5 do re:.5 mi:1.5", w: "Row, row, row your boat" },
      { n: "mi re:.5 mi fa:.5 sol:3", w: "gent- ly down the stream," },
      { n: "do':.5 do':.5 do':.5 sol:.5 sol:.5 sol:.5 mi:.5 mi:.5 mi:.5 do:.5 do:.5 do:.5", w: "mer- ri- ly, mer- ri- ly, mer- ri- ly, mer- ri- ly," },
      { n: "sol fa:.5 mi re:.5 do:3", w: "life is but a dream!" },
    ],
  },
  {
    id: "old-macdonald", key: "G", title: "Old MacDonald Had a Farm", tune: "OLD MACDONALD", fun: true,
    credit: "Traditional, in print by 1917.",
    bpm: 126, seasons: null, songbook: true,
    lines: [
      { n: "do do do sol, la, la, sol,:2", w: "Old Mac- Don- ald had a farm," },
      { n: "mi mi re re do:3", w: "E-- I-- E-- I-- O!" },
      { n: "sol, do do do sol, la, la, sol,:2", w: "And on that farm he had a cow," },
      { n: "mi mi re re do:3", w: "E-- I-- E-- I-- O!" },
      { n: "sol,:.5 sol,:.5 do do do sol,:.5 sol,:.5 do do do:2", w: "With a moo, moo here, and a moo, moo there," },
      { n: "do:.5 do:.5 do do:.5 do:.5 do do:.5 do:.5 do:.5 do:.5 do do", w: "Here a moo, there a moo, ev- 'ry- where a moo, moo," },
      { n: "do do do sol, la, la, sol,:2", w: "Old Mac- Don- ald had a farm," },
      { n: "mi mi re re do:4", w: "E-- I-- E-- I-- O!" },
    ],
    verses: [
      [
        "Old Mac- Don- ald had a farm,",
        "E-- I-- E-- I-- O!",
        "And on that farm he had a duck,",
        "E-- I-- E-- I-- O!",
        "With a quack, quack here, and a quack, quack there,",
        "Here a quack, there a quack, ev- 'ry- where a quack, quack,",
        "Old Mac- Don- ald had a farm,",
        "E-- I-- E-- I-- O!",
      ],
    ],
  },
  {
    id: "baa-black-sheep", key: "D", title: "Baa, Baa, Black Sheep", tune: "BAA BAA BLACK SHEEP", fun: true,
    credit: "Words: English, 1744. Tune: after a French tune, 1761.",
    bpm: 104, seasons: null, songbook: true,
    lines: [
      { n: "do do sol sol la:.5 ti:.5 do':.5 la:.5 sol:2", w: "Baa, baa, black sheep, have you an- y wool?" },
      { n: "fa fa mi mi re re do:2", w: "Yes, sir, yes, sir, three bags full;" },
      { n: "sol sol:.5 sol:.5 fa fa:.5 fa:.5 mi mi:.5 mi:.5 re:1.5", w: "One for the mas- ter, and one for the dame," },
      { n: "re:.5 sol sol:.5 sol:.5 fa:.5 sol:.5 la:.5 fa:.5 mi re:.5 re:.5 do:2", w: "And one for the lit- tle boy who lives down the lane." },
    ],
  },
  {
    id: "london-bridge", key: "F", title: "London Bridge Is Falling Down", tune: "LONDON BRIDGE", fun: true,
    credit: "Words: English, 1744. Tune: 1879.",
    bpm: 120, seasons: null, songbook: true,
    lines: [
      { n: "sol:1.5 la:.5 sol fa mi fa sol:2", w: "Lon- don Bridge is fall- ing down," },
      { n: "re mi fa:2", w: "fall- ing down," },
      { n: "mi fa sol:2", w: "fall- ing down," },
      { n: "sol:1.5 la:.5 sol fa mi fa sol:2", w: "Lon- don Bridge is fall- ing down," },
      { n: "re:2 sol:2 mi do:3", w: "my fair la- dy." },
    ],
    verses: [
      [
        "Build it up with wood and clay,",
        "wood and clay,",
        "wood and clay,",
        "Build it up with wood and clay,",
        "my fair la- dy.",
      ],
    ],
  },
  {
    id: "hickory-dickory", key: "D", title: "Hickory Dickory Dock", tune: "HICKORY DICKORY DOCK", fun: true,
    credit: "Words: English, 1744. Tune: James William Elliott, 1870.",
    bpm: 100, seasons: null, songbook: true,
    lines: [
      { n: "mi:.5 fa:.5 sol:.5 sol:.5 la:.5 ti:.5 do':2.5", w: "Hick- o- ry, dick- o- ry, dock," },
      { n: "sol:.5 mi sol:.5 sol ti:.5 do':2.5", w: "the mouse ran up the clock;" },
      { n: "sol:.5 do' do':.5 ti ti:.5 la la:.5 sol:1.5", w: "The clock struck one, the mouse ran down," },
      { n: "sol:.5 la:.5 sol:.5 fa:.5 mi:.5 re:.5 do:3", w: "hick- o- ry, dick- o- ry, dock!" },
    ],
  },
  {
    id: "come-thou-fount", key: "D", title: "Come, Thou Fount of Every Blessing", tune: "NETTLETON",
    credit: "Words: Robert Robinson, 1758. Tune: Wyeth's Repository, 1813.",
    bpm: 84, seasons: null, songbook: true,
    lines: [
      { n: "mi:.5 re:.5 do do mi:.5 sol:.5 re re", w: "Come, Thou Fount of ev- 'ry bless- ing," },
      { n: "mi:.5 sol:.5 la sol mi:.5 re:.5 do:2", w: "Tune my heart to sing Thy grace;" },
      { n: "mi:.5 re:.5 do do mi:.5 sol:.5 re re", w: "Streams of mer- cy, nev- er ceas- ing," },
      { n: "mi:.5 sol:.5 la sol mi:.5 re:.5 do:2", w: "Call for songs of loud- est praise." },
      { n: "sol:.5 la:.25 ti:.25 do' ti la:.5 sol:.5 la:.5 sol:.5 mi", w: "Teach me _ some me- lo- dious son- _ net," },
      { n: "sol:.5 la:.25 ti:.25 do' ti la:.5 sol:.5 do':2", w: "Sung by _ flam- ing tongues a- bove;" },
      { n: "mi:.5 re:.5 do do mi:.5 sol:.5 re re", w: "Praise the mount! I'm fixed up- on it," },
      { n: "mi:.5 sol:.5 la sol mi:.5 re:.5 do:2", w: "Mount of Thy re- deem- ing love." },
    ],
    verses: [
      [
        "O to grace how great a debt- or",
        "Dai- ly I'm con- strained to be!",
        "Let Thy good- ness, like a fet- ter,",
        "Bind my wan- d'ring heart to Thee.",
        "Prone to _ wan- der, Lord, I feel _ it,",
        "Prone to _ leave the God I love;",
        "Here's my heart, O take and seal it,",
        "Seal it for Thy courts a- bove.",
      ],
    ],
  },
  {
    id: "simple-gifts", key: "F", title: "Simple Gifts", tune: "SIMPLE GIFTS",
    credit: "Shaker song: words and tune by Joseph Brackett, 1848.",
    bpm: 104, seasons: null, songbook: true,
    lines: [
      { n: "sol,:.5 sol,:.5 do do:.5 re:.5 mi:.5 do:.5 mi:.5 fa:.5 sol sol:.5 fa:.5 mi", w: "'Tis the gift to be sim- ple, 'tis the gift to be free," },
      { n: "re:.5 do:.5 re re re do re:.5 mi:.5 re:.5 ti,:.5 sol,", w: "'Tis the gift to come down where we ought to be," },
      { n: "sol, do do:.5 re:.5 mi:.5 do:.5 mi:.5 fa:.5 sol sol:.5 fa:.5 mi", w: "And when we find our- selves in the place just _ right," },
      { n: "re:.5 do:.5 re re mi mi:.5 re:.5 do do:.5 re:.5 do:2", w: "'Twill be in the val- ley of love and de- light." },
      { n: "sol:2 mi:1.5 re:.5 mi:.5 fa:.5 mi:.5 re:.5 do", w: "When true sim- plic- i- ty is gained," },
      { n: "do:.5 re:.5 mi mi:.5 fa:.5 sol fa:.5 mi:.5 re re:.5 mi:.5 re", w: "To _ bow and to bend we _ shan't be a- shamed;" },
      { n: "sol, do:.5 ti,:.5 do:.5 re:.5 mi:.5 do:.5 mi:.5 fa:.5 sol", w: "To turn, _ turn _ will be our de- light," },
      { n: "sol:.5 fa:.5 mi mi:.5 re:.5 re re mi mi:.5 re:.5 do:1.5 re:.5 do:2", w: "Till by turn- ing, _ turn- ing we come _ round _ right." },
    ],
  },
  {
    // In the minor: it starts and ends on la.
    id: "wayfaring-stranger", key: "F", title: "Wayfaring Stranger", tune: "WAYFARING STRANGER",
    credit: "American folk hymn: words, 1858; tune traditional.",
    bpm: 92, seasons: null, songbook: true,
    lines: [
      { n: "la,:.5 la,:.5 mi:.5 mi:2.5 re:.5 mi:.5 re:.5 do:.5 la,:2", w: "I am a poor way- far- ing stran- ger," },
      { n: "la,:.5 la,:.5 mi:.5 re:2.5 la,:.5 do:.5 re:.5 mi:2.5", w: "While trav- 'ling through this world of woe," },
      { n: "la,:.5 la,:.5 mi:.5 mi:2.5 re:.5 mi:.5 re:.5 do:.5 la,:2", w: "Yet there's no sick- ness, toil nor dan- ger" },
      { n: "la,:.5 la,:.5 mi:.5 re:2.5 do:.5 la,:.5 sol,:.5 la,:2.5", w: "In that bright world to which I go." },
      { n: "mi:.5 mi:.5 sol:.5 la:2.5 sol:.5 la:.5 sol:.5 fa:.5 mi:2", w: "I'm go- ing there to see my Fa- ther;" },
      { n: "mi:.5 mi:.5 sol:.5 la:2.5 sol:.5 la:.5 sol:.5 mi:2.5", w: "I'm go- ing there no more to roam;" },
      { n: "mi:.5 fa:.5 sol:.5 mi:2.5 do:.5 re:.5 mi:.5 do:.5 la,:2", w: "I'm just a-- go- ing o- ver Jor- dan," },
      { n: "la,:.5 la,:.5 mi:.5 re:2.5 do:.5 ti,:.5 sol,:.5 la,:2.5", w: "I'm just a-- go- ing o- ver home." },
    ],
  },
  {
    id: "gather-at-the-river", key: "D", title: "Shall We Gather at the River", tune: "HANSON PLACE",
    credit: "Words and tune: Robert Lowry, 1864.",
    bpm: 92, seasons: null, songbook: true,
    lines: [
      { n: "mi mi mi:.75 re:.25 mi:.75 fa:.25 sol:2 mi:2", w: "Shall we gath- er at the riv- er," },
      { n: "fa fa fa:.75 sol:.25 fa:.75 mi:.25 re:4", w: "Where bright an- gel feet have trod," },
      { n: "mi mi mi:.75 re:.25 mi:.75 fa:.25 sol:2 mi:1", w: "With its crys- tal tide for- ev- er" },
      { n: "mi:.5 fa:.5 re re:.5 mi:.5 fa mi:.5 re:.5 do:4", w: "Flow- ing by the _ throne of _ God?" },
      { n: "la la do':.75 ti:.25 do':.75 la:.25 sol:2 mi:1.5", w: "Yes, we'll gath- er at the riv- er," },
      { n: "mi:.5 fa:.75 mi:.25 fa:.75 mi:.25 fa:.75 mi:.25 fa:.5 re:.5 mi:2 sol:2", w: "The beau- ti- ful, the beau- ti- ful _ riv- er;" },
      { n: "la:.75 la:.25 la:.75 la:.25 do':.75 ti:.25 do':.75 la:.25 sol:2 mi", w: "Gath- er with the saints _ at the riv- er" },
      { n: "mi re re:.75 mi:.25 fa mi:.5 re:.5 do:4", w: "That flows by the throne of _ God." },
    ],
    verses: [
      [
        "Soon we'll reach the shin- ing riv- er,",
        "Soon our pil- grim- age will cease;",
        "Soon our hap- py hearts will quiv- er",
        "With the mel- o- _ dy of _ peace.",
        "Yes, we'll gath- er at the riv- er,",
        "The beau- ti- ful, the beau- ti- ful _ riv- er;",
        "Gath- er with the saints _ at the riv- er",
        "That flows by the throne of _ God.",
      ],
    ],
  },
  {
    id: "swing-low", key: "G", title: "Swing Low, Sweet Chariot", tune: "SWING LOW", spiritual: true,
    credit: "African American spiritual, by Wallace Willis; Fisk Jubilee Singers, 1872.",
    bpm: 80, seasons: null, songbook: true,
    lines: [
      { n: "mi do:3 mi do:1.5 do:.5 la,:.5 sol,:1.5", w: "Swing low, sweet char- i- ot, _" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:.5 mi:.5 sol sol:3", w: "Com- ing for to car- ry me home," },
      { n: "la:.5 sol:.5 mi:3 sol do:1.5 do:.5 la,:.5 sol,:1.5", w: "Swing _ low, sweet char- i- ot, _" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:.5 mi:.5 re do:3", w: "Com- ing for to car- ry me home." },
      { n: "mi sol do:.5 la,:.5 do do:.5 do:.5 do:.5 do:.5 do la,:.5 sol,:1.5", w: "I looked o- ver Jor- dan, and what did I see, _" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:.5 mi:.5 sol sol:3", w: "Com- ing for to car- ry me home?" },
      { n: "sol la:.5 sol:.5 mi mi do do:.5 do:.5 do la,:.5 sol,:1.5", w: "A band of an- gels com- ing af- ter me, _" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:.5 mi:.5 re do:3", w: "Com- ing for to car- ry me home." },
      { n: "mi do:3 mi do:1.5 do:.5 la,:.5 sol,:1.5", w: "Swing low, sweet char- i- ot, _" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:.5 mi:.5 sol sol:3", w: "Com- ing for to car- ry me home," },
      { n: "la:.5 sol:.5 mi:3 sol do:1.5 do:.5 la,:.5 sol,:1.5", w: "Swing _ low, sweet char- i- ot, _" },
      { n: "do:.5 do:.5 do:.5 do:.5 mi:.5 mi:.5 re do:3", w: "Com- ing for to car- ry me home." },
    ],
  },
  {
    id: "when-the-saints", key: "G", title: "When the Saints Go Marching In", tune: "WHEN THE SAINTS", spiritual: true,
    credit: "African American spiritual, traditional.",
    bpm: 150, seasons: null, songbook: true,
    lines: [
      { n: "do mi fa sol:5", w: "Oh, when the saints" },
      { n: "do mi fa sol:5", w: "go march- ing in," },
      { n: "do mi fa sol:2 mi:2 do:2 mi:2 re:5", w: "Oh, when the saints go march- ing in," },
      { n: "mi mi re do:3 do mi:2 sol sol sol fa:4", w: "Oh, Lord, I want to be in that num- ber," },
      { n: "fa mi fa sol:2 mi:2 do:2 re:2 do:5", w: "Oh, when the saints go march- ing in." },
    ],
    verses: [
      [
        "Oh, when the sun",
        "re- fuse to shine,",
        "Oh, when the sun re- fuse to shine,",
        "Oh, Lord, I want to be in that num- ber,",
        "Oh, when the sun re- fuse to shine.",
      ],
    ],
  },
];

// Songs still being worked on: nothing shows or rings them. Move one into HYMNS when he says it's right.
// "Jesus Teaches God Is Love": he says some of its notes are wrong (Dec 24, 2026); which line is still to ask.
export const DRAFTS = [
  {
    // His own song, words exactly as he sings them. The notes were worked out from his recording (the song on Watch & Sing):
    // A major, 90 beats a minute, one bar a line. "That", "Into" and "We" come in early, so the line before them is cut short.
    // On the recording all of this is sung twice; the first two lines, which also end the song, begin the chorus.
    id: "jesus-teaches-god-is-love", title: "Jesus Teaches God Is Love", tune: "JESUS TEACHES GOD IS LOVE",
    credit: "Words and music: Shalone Cason.", bpm: 90, seasons: null, songbook: true, catechism: true,
    lines: turns([
      { label: "Chorus", n: "mi:.5 mi:.5 sol:.75 sol:.75 la:1.5", to: "mi:.5 mi:.5 sol:.75 sol:.75 la:1", w: "Je- sus teach- es us" },
      { n: "la:.5 la:1.5 sol:.5 mi:.5 ti,:1", to: "la:.5 la:1.5 sol:.5 mi:.5 ti,:1.5", w: "That God is love _" },
      { n: "mi:.5 mi:.5 sol:1.5 la:1.5", to: "mi:.5 mi:.5 sol:1.5 la:.5", w: "Je- sus brings us" },
      { n: "la:.5 la:.5 la:1 la:.5 sol:.5 mi:1", to: "la:.5 la:.5 la:1 la:.5 sol:.5 mi:2", w: "In- to God's fam- i- ly" },
      { label: "Verse", n: "la:.5 la:.5 ti:.5 la:.5 do':2", to: "la:.5 la:.5 ti:.5 la:.5 do':1.5", w: "When we go to church" },
      { n: "la:.5 la:1 sol:1 mi:1.5", to: "la:.5 la:1 sol:1 mi:2", w: "We wor- ship God" },
      { n: "la:.5 la:.5 ti:.5 la:.5 do':1 la:1", w: "Go to church on Sun- day" },
      { n: "la:.5 la:.5 sol:1 mi:2", w: "And on feast days" },
    ]),
  },
];

// Tunes from the plan that wait for a note-for-note check against a printed source before they ring here.
export const WAITING = [
  "Immaculate Mary (LOURDES HYMN)",
  "Ut queant laxis (the whole chant)",
];

export const hymnById = (id) => HYMNS.find((h) => h.id === id) ?? null;

/** Names of the languages a hymn can be sung in, as the Songbook shows them. */
export const LANG_NAMES = { en: "English", la: "Latin", cu: "Slavonic" };
/** The languages a hymn comes in: its lines' language (English unless `lang` says) first, then any in `langs`. */
export const languagesOf = (h) => [h?.lang ?? "en", ...Object.keys(h?.langs ?? {})];

/** Every verse of a hymn in one language, each a list of lines { n, w } or { n, t } with the tune's notes. */
export function versesOf(h, lang = "en") {
  const fill = (verse) => verse.map((v, i) => {
    // A verse line sings its tune line's notes, unless it brings its own (a chanted verse with more or fewer words).
    const n = v?.n ?? h.lines[i]?.n ?? "";
    if (typeof v === "string") return { n, w: v };
    return v?.w ? { n, w: v.w } : { n, t: v?.t ?? "" };
  });
  if (h?.langs?.[lang]) return h.langs[lang].verses.map(fill);
  return [h.lines.map((l) => ({ ...l })), ...(h.verses ?? []).map(fill)];
}
/** In season: a hymn with no `seasons` rings all year; `tags` is one season name or a list (church.js seasonTags). */
export const inSeason = (h, tags) => !h.seasons || [tags].flat().some((t) => h.seasons.includes(t));

/** A line's words, one entry per note: { syl, word, start } (syl is null on a held note; word: which word it's in). */
export function syllables(line) {
  if (!line.w) return null;
  let word = -1, joining = false;
  return line.w.trim().split(/\s+/).map((tok) => {
    if (tok === "_") return { syl: null, word: Math.max(0, word), start: false };
    const start = !joining;
    if (start) word++;
    joining = tok.endsWith("-");
    // "~" keeps two words on one note ("v~oň" is sung as one syllable and shown as "v oň").
    return { syl: (joining ? tok.slice(0, -1) : tok).replaceAll("~", " "), word, start };
  });
}

/** A line's words for showing, in order, with the notes each one covers: [{ text, from, to }]. */
export function wordsOf(line) {
  if (!line.w) return [{ text: line.t ?? "", from: 0, to: Infinity }];
  const out = [];
  syllables(line).forEach((s, i) => {
    const w = (out[s.word] ??= { text: "", from: i, to: i });
    if (s.syl !== null) w.text += s.syl;
    w.to = i;
  });
  return out;
}

/** Every note of the chosen lines in order: { d, beats, line, at } (at: the note's place in its line). */
export function notesOf(hymn, lines = null) {
  const pick = lines ?? hymn.lines.map((_, i) => i);
  return pick.flatMap((li) => parseLine(hymn.lines[li].n).map((n, at) => ({ ...n, line: li, at })));
}
