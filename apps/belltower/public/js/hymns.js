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
// A verse line can bring its own notes ({ n, w } or { n, t }) when a chanted verse has more or fewer words.
// langs: the hymn in another language, { cu: { verses: [...] } } with every verse written out the same way.
// lang: the language of lines and verses when it isn't English ("cu" for a song sung only in its own language).
// carol: a Christmas carol (an Eastern one shows as a carol in the Songbook, not as chant).
// The bells ring verse 1 only; the Songbook sings every verse, in the language picked.
// songbook: true means the Songbook sings it but the tower's rounds don't ring it (yet).
import { parseLine } from "./notes.js";

export const HYMNS = [
  {
    id: "holy", title: "Holy, Holy, Holy", tune: "NICAEA", credit: "Words: Reginald Heber, 1826. Tune: John B. Dykes, 1861.",
    bpm: 84, seasons: null, part: "The first line",
    lines: [{ n: "do do mi mi sol:2 sol:2", w: "Ho- ly, ho- ly, ho- ly!" }],
  },
  {
    // The whole hymn for the Songbook: NICAEA read note for note from the public-domain score on hymnary.org
    // (D major, so do is D), with Heber's four verses; each verse holds a note in its own places.
    id: "holy-full", title: "Holy, Holy, Holy", tune: "NICAEA", credit: "Words: Reginald Heber, 1826. Tune: John B. Dykes, 1861.",
    bpm: 84, seasons: null,
    lines: [
      { n: "do do mi mi sol:2 sol:2 la:1.5 la:.5 la la sol:2 mi:2", w: "Ho- ly, ho- ly, ho- ly! Lord _ God Al- might- y!" },
      { n: "sol:1.5 sol:.5 sol sol do' do' ti sol re sol la:1.5 sol:.5 sol:4", w: "Ear- ly in the morn- _ ing our song shall rise to Thee;" },
      { n: "do do mi mi sol sol sol:2 la:1.5 la:.5 la la sol:2 sol:2", w: "Ho- ly, ho- ly, ho- _ ly! mer- ci- ful and might- y!" },
      { n: "do':2 sol sol la:2 mi:2 fa re re:1.5 do:.5 do:4", w: "God in three Per- sons, bless- ed Trin- i- ty!" },
    ],
    verses: [
      [
        "Ho- ly, ho- ly, ho- ly! all the saints a- dore Thee,",
        "Cast- ing down their gold- en crowns a- round the glass- y sea;",
        "Cher- u- bim and ser- a- phim fall- ing down be- fore Thee,",
        "Which wert, and art, and ev- er- more shalt be.",
      ],
      [
        "Ho- ly, ho- ly, ho- ly! though the dark- ness hide Thee,",
        "Though the eye of sin- ful man Thy glo- ry may not see;",
        "On- ly Thou art ho- _ ly; there is none be- side Thee,",
        "Per- fect in pow'r, in love, and pu- ri- ty.",
      ],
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
    id: "joy-world", title: "Joy to the World", tune: "ANTIOCH", credit: "Words: Isaac Watts, 1719. Tune: arranged by Lowell Mason, 1839.",
    bpm: 150, seasons: null, part: "The first two lines",
    lines: [
      { n: "do':2 ti:1.5 la:.5 sol:3 fa mi:2 re:2 do:3", w: "Joy to the world! the Lord is come;" },
      { n: "sol la:3 la ti:3 ti do':4", w: "Let earth re- ceive her King;" },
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
      { n: "re':4 re':2 fa':3 re' ti:2 do':6 mi':6", t: "Sleep in heav'nly peace," },
      { n: "do':3 sol mi:2 sol:3 fa re:2 do:12", t: "sleep in heav'nly peace." },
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
    // The Paschal troparion for the Songbook, whole, with the four Easter psalm verses ("Let God arise…") that come
    // before it each time. Both read from Bokšay & Malinič, Cerkovnoje Prostopinije (Uzhhorod, 1906), page 74 (G major,
    // so do is G), with the Church Slavonic words one per note. The book prints verse 1 note for note (pages 74-75) and
    // says the other verses are sung the same way, each followed by the troparion: verses 2-4 keep verse 1's chant
    // (start on ti, do; say the words on re; its turn and its ending), with their words as that book prints them on
    // pages 84-85. English: Isabel F. Hapgood's Service Book (1906), which lights up a line at a time.
    id: "christ-risen-1906", title: "Christ Is Risen", tune: "Paschal troparion (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 92, seasons: ["pascha"], eastern: true, songbook: true,
    lines: [
      { n: "ti, do re re re re re mi fa mi re re re re", t: "Let God arise, and let his enemies be scattered," },
      { n: "ti, do re re re re re re re re re re re do mi re do:2", t: "and let them also that hate him flee before him." },
      { n: "sol, do re mi:2 re:2 sol:2 fa:2 fa:2 mi fa mi re", t: "Christ is risen from the dead," },
      { n: "mi:2 sol sol fa mi re:2", t: "trampling down Death by death," },
      { n: "mi fa:2 sol sol:.5 fa:.5 mi re:2", t: "and upon those in the tomb" },
      { n: "sol:2 fa:2 mi mi re:2", t: "bestowing life." },
    ],
    verses: [
      [
        { n: "ti, do re mi fa mi re re re re re", t: "Like as the smoke vanisheth, so shall they vanish," },
        { n: "ti, do re re re re do mi re do:2", t: "and like as wax melteth at the fire." },
        { t: "Christ is risen from the dead," }, { t: "trampling down Death by death," },
        { t: "and upon those in the tomb" }, { t: "bestowing life." },
      ],
      [
        { n: "ti, do re re re re re re re re mi fa mi re re", t: "So let the ungodly perish at the presence of God," },
        { n: "ti, do re re re re re do mi re do:2", t: "but let the righteous rejoice." },
        { t: "Christ is risen from the dead," }, { t: "trampling down Death by death," },
        { t: "and upon those in the tomb" }, { t: "bestowing life." },
      ],
      [
        { n: "ti, do re re re re mi fa mi re", t: "This is the day which the Lord hath made:" },
        { n: "ti, do re re re re re re do mi re do:2", t: "we will rejoice and be glad in it." },
        { t: "Christ is risen from the dead," }, { t: "trampling down Death by death," },
        { t: "and upon those in the tomb" }, { t: "bestowing life." },
      ],
    ],
    langs: {
      cu: { verses: [
        [
          "Da vo- skri- snit Boh, i ras- to- čat- sja vra- zi je- ho,",
          "i da bi- žat ot li- ca je- ho ne- na- vi- dja- šči- ji je- ho.",
          "Chri- stos _ vo- skre- se iz mer- tvych, _ _ _", "smer- ti- ju smerť po- prav,",
          "i su- ščim vo _ hro- bich", "ži- vot da- ro- vav.",
        ],
        [
          { n: "ti, do re mi fa mi re re re re re", w: "Ja- ko iz- či- za- jet dym, da is- čiz- nut," },
          { n: "ti, do re re re re do mi re do:2", w: "ja- ko ta- jet vosk ot li- ca oh- nja." },
          "Chri- stos _ vo- skre- se iz mer- tvych, _ _ _", "smer- ti- ju smerť po- prav,",
          "i su- ščim vo _ hro- bich", "ži- vot da- ro- vav.",
        ],
        [
          { n: "ti, do re re re re re re re re mi fa mi re re", w: "Ta- ko da po- hib- nut hriš- ni- cy ot li- ca Bo- ži- ja," },
          { n: "ti, do re re re re re do mi re do:2", w: "a pra- ved- ni- cy da voz- ve- se- ljat- sja." },
          "Chri- stos _ vo- skre- se iz mer- tvych, _ _ _", "smer- ti- ju smerť po- prav,",
          "i su- ščim vo _ hro- bich", "ži- vot da- ro- vav.",
        ],
        [
          { n: "ti, do re re re re mi fa mi re", w: "Sej deň je- ho- že so- tvo- ri Ho- spoď," },
          { n: "ti, do re re re re re re do mi re do:2", w: "voz- ra- du- jem- sja i voz- ve- se- lim- sja v~oň." },
          "Chri- stos _ vo- skre- se iz mer- tvych, _ _ _", "smer- ti- ju smerť po- prav,",
          "i su- ščim vo _ hro- bich", "ži- vot da- ro- vav.",
        ],
      ] },
    },
  },
  {
    // The Trisagion ("Thrice-Holy") for the Songbook: chant No. 1 read note for note from Bokšay & Malinič, Cerkovnoje
    // Prostopinije (Uzhhorod, 1906), page 160 (D major, so do is D), with its Church Slavonic words one per note.
    // The book sings it three times; its "Glory… now and ever…" part is left out for now.
    // English: Isabel F. Hapgood's Service Book (1906), a line at a time.
    id: "trisagion", title: "Holy God (Trisagion)", tune: "Trisagion No. 1 (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 84, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "sol:2 mi fa:2 mi:2", t: "O Holy God," },
      { n: "re mi fa:2 mi:2", t: "Holy Mighty," },
      { n: "re mi fa sol la:2", t: "Holy Immortal One," },
      { n: "sol:2 fa fa mi:2", t: "have mercy upon us." },
    ],
    langs: {
      cu: { verses: [[
        "Svja- tyj Bo- že,",
        "svja- tyj krip- kij,",
        "svja- tyj bez- smert- nyj,",
        "po- mi- luj nas.",
      ]] },
    },
  },
  {
    // "Lord, have mercy" for the Songbook: the answers of the Great Litany at the start of the Divine Liturgy, read note
    // for note from Bokšay & Malinič, Cerkovnoje Prostopinije (Uzhhorod, 1906), page 156 (G major, so do is G):
    // "Amen", "Lord, have mercy" twice (two melodies), "To thee, O Lord". English: Hapgood's Service Book (1906).
    id: "lord-have-mercy", title: "Lord, Have Mercy", tune: "Great Litany (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 84, seasons: null, eastern: true, songbook: true,
    lines: [
      { n: "do:2 re:2 do:2", t: "Amen." },
      { n: "re:2 re re mi re:2 do:2", t: "Lord, have mercy." },
      { n: "mi:2 fa sol:2 mi fa mi re:2 do:2", t: "Lord, have mercy." },
      { n: "do mi:2 re:2 re do:2", t: "To thee, O Lord." },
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
    // VENI EMMANUEL read note for note from the public-domain score on hymnary.org (G major, so do is G).
    // Words: the four verses as printed in Hymns Ancient and Modern (1874 edition, archive.org), each with its refrain,
    // set to the notes the way the score sets its verses ("victory" and "heavenly" sung in two syllables).
    id: "emmanuel", title: "O Come, O Come, Emmanuel", tune: "VENI EMMANUEL",
    credit: "Words: John M. Neale, 1851, as in Hymns Ancient and Modern. Tune: French processional, arr. Thomas Helmore, 1856.",
    bpm: 84, seasons: ["advent"], songbook: true,
    lines: [
      { n: "la, do mi mi mi re fa mi re do", w: "O come, O come, Em- man- _ _ u- el," },
      { n: "re fa do la, do re ti, la, sol, la,:3", w: "And ran- som cap- tive Is- _ _ ra- el;" },
      { n: "re re la, la, ti, do:2 ti, la, sol,:3", w: "That mourns in lone- ly ex- _ ile here," },
      { n: "do re mi mi mi re fa mi re do:3", w: "Un- til the Son of God _ _ ap- pear." },
      { n: "sol sol:3 mi mi:3 mi re fa mi re do", w: "Re- joice! Re- joice! Em- man- _ _ u- el" },
      { n: "re mi do la, do re ti, la, sol, la,:3", w: "Shall come to Thee, O Is- _ _ ra- el!" },
    ],
    verses: [
      [
        "O come, Thou Rod of Jes- _ _ se, free",
        "Thine own from Sa- tan's ty- _ _ ran- ny;",
        "From depths of hell Thy peo- _ ple save,",
        "And give them vic- tory o'er _ _ the grave.",
        "Re- joice! Re- joice! Em- man- _ _ u- el",
        "Shall come to Thee, O Is- _ _ ra- el!",
      ],
      [
        "O come, Thou Day-- Spring, come _ _ and cheer",
        "Our spi- rits by Thine Ad- _ _ vent here;",
        "Dis- perse the gloom- y clouds _ of night,",
        "And death's dark sha- dows put _ _ to flight.",
        "Re- joice! Re- joice! Em- man- _ _ u- el",
        "Shall come to Thee, O Is- _ _ ra- el!",
      ],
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
    id: "creator-stars", title: "Creator of the Stars of Night", tune: "CONDITOR ALME",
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
        "Thou, griev- ing that the an- cient curse",
        "Should doom to death a u- ni- verse,",
        "Hast found the med- icine, full of grace,",
        "To save and heal a ru- ined race.",
      ],
      [
        "Thou cam'st, the Bride- groom of the bride,",
        "As drew the world to eve- ning-- tide;",
        "Pro- ceed- ing from a vir- gin shrine,",
        "The spot- less Vic- tim all di- vine:",
      ],
      [
        "At whose dread name, ma- jes- tic now,",
        "All knees must bend, all hearts must bow;",
        "And things ce- les- tial thee shall own,",
        "And things ter- res- trial, Lord a- lone.",
      ],
      [
        "O thou whose com- ing is with dread",
        "To judge and doom the quick and dead,",
        "Pre- serve us, while we dwell be- low,",
        "From ev- ery in- sult of the foe.",
      ],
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
    id: "long-expected", title: "Come, Thou Long-Expected Jesus", tune: "STUTTGART",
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
        "Is- rael's strength and con- so- la- tion,",
        "Hope of all the earth Thou art;",
        "Dear de- sire of ev- ery na- tion,",
        "Joy of ev- ery long- ing heart.",
      ],
      [
        "Born Thy peo- ple to de- liv- er,",
        "Born a child, and yet a King,",
        "Born to reign in us for ev- er,",
        "Now Thy gra- cious king- dom bring.",
      ],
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
    // Verses 2 to 4 don't have verse 1's syllables, so their lines light up whole; every refrain is sung note for note.
    id: "adeste", title: "O Come, All Ye Faithful", tune: "ADESTE FIDELES",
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
        { t: "God of God," }, { t: "Light of Light," }, { t: "Lo! He abhors not the Virgin's womb;" }, { t: "Very God," },
        { t: "Begotten, not created;" },
        "O come, let us a- dore Him,", "O come, let us a- dore Him,", "O come, let us a- dore Him, _ Christ _ the Lord.",
      ],
      [
        { t: "Sing, choirs of angels," }, { t: "Sing in exultation," }, { t: "Sing, all ye citizens of heaven above," },
        { t: "Glory to God" }, { t: "In the highest;" },
        "O come, let us a- dore Him,", "O come, let us a- dore Him,", "O come, let us a- dore Him, _ Christ _ the Lord.",
      ],
      [
        { t: "Yea, Lord, we greet Thee," }, { t: "Born this happy morning;" }, { t: "Jesu, to Thee be glory given;" },
        { t: "Word of the Father," }, { t: "Now in flesh appearing;" },
        "O come, let us a- dore Him,", "O come, let us a- dore Him,", "O come, let us a- dore Him, _ Christ _ the Lord.",
      ],
    ],
  },
  {
    // GLORIA ("Old French Melody") read note for note from St. Basil's Hymnal (1918 edition, hymn 154, page 180,
    // archive.org), F major, so do is F, with no sharps or flats outside the key. The Gloria is sung twice, the second
    // time ending on do. Words: the four verses as printed there; verses 3 and 4 are printed as words only, so they go
    // to the notes the way verses 1 and 2 do ("Bethlehem" and "The Infant Christ" take the tune's two extra notes).
    id: "angels-heard", title: "Angels We Have Heard on High", tune: "GLORIA",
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
        "Shep- herds, why this _ ju- bi- lee? _ _",
        "Why your _ joy- ous _ strains pro- long? _",
        "Say what may the _ ti- dings be, _ _",
        "Which in- _ spire your _ heav'n- ly song. _",
        "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- o _",
        "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- _ o. _",
      ],
      [
        "Come to Beth- le- hem, come and see, _ _",
        "Him whose _ birth the _ an- gels sing; _",
        "Come a- dore on _ bend- ed knee, _ _",
        "The In- fant Christ, the _ new-- born King. _",
        "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- o _",
        "Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a in ex- cel- sis De- _ o. _",
      ],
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
    // Boh predvičnyj, the Carpatho-Rusyn Christmas carol, the one song here that is not from before 1931: he chose it
    // ("Use the tune as printed in 1958", Dec 14, 2026), so the 1958 notes and words may not be free to use. Read note
    // for note from the soprano of Kacan, Kolady (Bridgeport, 1958), page 10 (G major, 2/4, so do is G), which matches
    // the melody on the Metropolitan Cantor Institute's page. Each verse sings the first line once, then lines 2 to 4
    // twice (the book's repeat signs). Words: the book's ten verses on page 11, copied as printed, spelling and all.
    // One line has a syllable fewer than the tune ("V Viflejem mista", verse 5), so two of its syllables hold over.
    // The English versions are newer, so it is sung in its own language only.
    id: "boh-predvicnyj", title: "God Eternal Is Born (Boh predvičnyj)", tune: "BOH PREDVIČNYJ",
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
        "V~Vif- le- je- mi na- ro- dil- sja,",
        "Mes- si- _ ja, Chris- tos naš,",
        "Hos- pod naš _ dla vsich naš",
        "Nam na- ro- dil- sja.",
        "Mes- si- _ ja, Chris- tos naš,",
        "Hos- pod naš _ dla vsich naš",
        "Nam na- ro- dil- sja.",
      ],
      [
        "Voz- vis- til to An- hel Bo- žij:",
        "Na pe- _ red pas- ty- ram",
        "A po- tom _ zviz- dar- jam",
        "I zem- nym zvir- jam.",
        "Na pe- _ red pas- ty- ram",
        "A po- tom _ zviz- dar- jam",
        "I zem- nym zvir- jam.",
      ],
      [
        "V~Vif- le- je- mi nad ver- te- pom",
        "Zviz- da _ sta, hdi Chris- ta",
        "Ne- vis- ta, _ pre- čis- ta",
        "Sy- na ro- di- la.",
        "Zviz- da _ sta, hdi Chris- ta",
        "Ne- vis- ta, _ pre- čis- ta",
        "Sy- na ro- di- la.",
      ],
      [
        "Tri- je Ca- ry i- dut s~da- ry",
        "V~Vif- le- _ jem mi- _ sta",
        "Hde di- va, _ Pre- čis- ta,",
        "Sy- na po- vi- la.",
        "V~Vif- le- _ jem mi- _ sta",
        "Hde di- va, _ Pre- čis- ta,",
        "Sy- na po- vi- la.",
      ],
      [
        "Zviz- da jim to oz- naj- mi- la:",
        "V~ber- lo- _ zi, u- bo- zi,",
        "Pri vo- li, _ pri os- li,",
        "Jim iz- ja- vi- la.",
        "V~ber- lo- _ zi, u- bo- zi,",
        "Pri vo- li, _ pri os- li,",
        "Jim iz- ja- vi- la.",
      ],
      [
        "Tri- je Ca- ry! Hde i- de- te",
        "My i- _ dem v~Vif- le- jem—",
        "S~po- klo- nom _ spo- ko- jem,",
        "I po- ver- nem- sja.",
        "My i- _ dem v~Vif- le- jem—",
        "S~po- klo- nom _ spo- ko- jem,",
        "I po- ver- nem- sja.",
      ],
      [
        "I- nym pu- tem po- ver- nu- li,",
        "Po- ha- _ nu bes- tyd- nu,",
        "Bez- bož- nu _ I- ro- du,",
        "Ne- po- vi- da- li.",
        "Po- ha- _ nu bes- tyd- nu,",
        "Bez- bož- nu _ I- ro- du,",
        "Ne- po- vi- da- li.",
      ],
      [
        "Io- si- fu v~sni An- hel vis- til:",
        "S~dit- jat- _ kom, iz s~mat- kom,",
        "S~Byd- lat- kom _ s~os- lat- kom",
        "Naj sja cho- ro- nat.",
        "S~dit- jat- _ kom, iz s~mat- kom,",
        "S~Byd- lat- kom _ s~os- lat- kom",
        "Naj sja cho- ro- nat.",
      ],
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
    id: "sacred-head", title: "O Sacred Head Surrounded", tune: "PASSION CHORALE",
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
        "I see Thy strength and vig- our All fad- ing in _ the strife,",
        "And death with cru- el rig- our Be- reav- ing Thee _ of life;",
        "O ag- _ o- ny and dy- ing! O love to sin- ners free!",
        "Je- su, _ all grace sup- ply- ing, O turn Thy Face on me.",
      ],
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
    id: "stabat-mater", title: "At the Cross Her Station Keeping", tune: "STABAT MATER (Mainz)",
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
        "Oh, how sad and sore dis- tress- èd,",
        "Now was she, that Mo- ther bless- èd",
        "Of the sole- be- got- ten One;",
        "Deep the woe of her af- flic- tion",
        "When she saw the Cru- ci- fix- ion",
        "Of her ev- er- glo- rious Son.",
      ],
      [
        "Who, on Christ's dear Mo- ther gaz- ing",
        "Pierced by an- guish so a- maz- ing,",
        "Born of wo- man, would not weep?",
        "Who, on Christ's dear Mo- ther think- ing",
        "Such a cup of sor- row drink- ing,",
        "Would not share her sor- rows deep",
      ],
      [
        "For His peo- ple's sins chas- tis- èd",
        "She be- held her Son de- spis- èd,",
        "Scourged, and crowned with thorns en- twined.",
        "Saw Him then from judg- ment tak- en,",
        "And in death by all for- sak- en,",
        "Till His Spi- rit He re- signed.",
      ],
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
    id: "forty-days", title: "Lord, Who Throughout These Forty Days", tune: "ST. FLAVIAN",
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
        "As Thou with Sa- tan didst con- tend,",
        "And didst the vic- tory win,",
        "O give us strength in Thee to fight,",
        "In Thee to con- quer sin.",
      ],
      [
        "As Thou didst hun- ger bear and thirst,",
        "So teach us, gra- cious Lord,",
        "To die to self, and chief- ly live",
        "By Thy most ho- ly Word.",
      ],
      [
        "And through these days of pen- i- tence,",
        "And through Thy Pas- sion-- tide,",
        "Yea, ev- er- more, in life and death,",
        "Je- su! with us a- bide.",
      ],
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
    // these words fit, and some short lines leave out the short climb before the ending. English: Hapgood's Service Book
    // (1906), page 247, as printed. Slavonic: the usual church text (the troparion itself is centuries old), Rusyn spelling.
    id: "blessed-are-you", title: "Blessed Are You, O Christ Our God", tune: "Tone 8 troparion (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906 (tone 8). English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 96, seasons: ["pentecost"], eastern: true, songbook: true,
    lines: [
      // A (the book's first line), sung once to "re" and with no "sol" recitation
      { n: "do:2 mi:2 re:2 mi fa sol fa mi:2 sol:2 fa:2 mi:2", w: "Bless- ed art _ _ thou, _ O Christ our God," },
      // C (the book's third line)
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "who hast re- vealed fish- ers most wise, _" },
      // B (the book's second line), without its short climb
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 sol fa mi re do mi re:2 do:2", w: "send- ing down up- on them the Ho- _ ly _ Spir- _ it, _" },
      // C again
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "and there- by catch- ing the u- ni- verse as in a net." },
      // D (the book's last line)
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 sol:2 sol fa mi re do mi re:2 do:2", w: "O Christ our God, who lov- est man- kind, _ glo- _ ry _ to thee." },
    ],
    langs: {
      cu: { verses: [[
        { n: "do:2 mi:2 re:2 re:2 mi fa sol fa mi:2 sol:2 fa:2 mi:2", w: "Bla- ho- slo- ven je- si, Chri- _ ste Bo- že naš," },
        { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "i- že pre- mu- dry lov- cy jav- lej," },
        { n: "mi:2 re:2 mi:2 fa:2 sol fa mi re do mi re:2 do:2", w: "ni- spo- slav im Du- _ cha _ Svja- _ ta- ho," },
        { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "i ti- mi u- lo- vi- vyj vse- len- nu- ju," },
        { n: "mi:2 re:2 mi:2 fa:2 sol:2 sol fa mi re do mi re:2 do:2", w: "Če- lo- vi- ko- ljub- če, _ sla- _ va _ Te- bi." },
      ]] },
    },
  },
  {
    // Tone 6 sticheron from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 32, 2 flats ending on G, so do is B flat. Fitted
    // the same way as Blessed Are You; the book's third line needs a B natural, which the bells don't have, so it is left
    // out. English: Hapgood's Service Book (1906), page 250, as printed. Slavonic: the usual church text, Rusyn spelling.
    id: "heavenly-king", title: "O Heavenly King", tune: "Tone 6 sticheron (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906 (tone 6). English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 92, seasons: ["pentecost"], eastern: true, songbook: true,
    lines: [
      // A (the book's first line)
      { n: "fa sol la la la sol ti ti la:2", w: "O heav- en- ly King, the Com- fort- er," },
      // D (the book's fourth line)
      { n: "do' re' do' ti la:2", w: "Spir- _ it of Truth," },
      // B (the book's second line)
      { n: "ti do' re' re' re' re' re' mi' re':2 re' do' ti:2", w: "who art in all pla- ces and fill- est all _ things;" },
      // D
      { n: "do' do' do' do' do' do' re' re' do' ti la:2", w: "Treas- u- ry of good things and Giv- er of life:" },
      // B (as the book's fifth line)
      { n: "ti do' re' re' re' re' mi' re':2 re' do' ti:2", w: "Come, and take up thine a- bode in us, _ _" },
      // D
      { n: "do' do' do' re' re' do' ti la:2", w: "and cleanse us from ev- er- y stain;" },
      // F (the book's last line)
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
    id: "come-holy-ghost", title: "Come, Holy Ghost", tune: "LAMBILLOTTE",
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
        "O Ho- ly Ghost, through Thee a- lone,",
        "Know we the Fath- _ er and _ the Son,",
        "Be this our nev- er- chang- _ ing creed,",
        "That Thou dost from _ them both pro- ceed.",
      ],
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
];

// Tunes from the plan that wait for a note-for-note check against a printed source before they ring here.
export const WAITING = [
  "Immaculate Mary (LOURDES HYMN)", "Holy God, We Praise Thy Name (GROSSER GOTT)",
  "Ut queant laxis (the whole chant)",
];

export const hymnById = (id) => HYMNS.find((h) => h.id === id) ?? null;

/** Names of the languages a hymn can be sung in, as the Songbook shows them. */
export const LANG_NAMES = { en: "English", cu: "Slavonic" };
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
  if (lang !== "en" && h?.langs?.[lang]) return h.langs[lang].verses.map(fill);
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
