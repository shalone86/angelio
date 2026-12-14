# Bell Tower Songbook: 24 songs (WIP)

**Status (Dec 14, afternoon):** part 1 merged as PR 48 (live 11:29 AM). Part 2 is draft PR 49 (branch `claude/project-thread-027w2w`),
merged with main and sw.js at v18. In it so far: `christ-risen-1906` (Bokšay p. 74, Hapgood English, Slavonic one per note),
`emmanuel` (4 verses), `adeste`, `sacred-head` (3 verses), `trisagion` (Bokšay p. 160 No. 1, sung once; the "Glory… now and
ever" part left out), `lord-have-mercy` (Bokšay p. 156: Amen, Lord have mercy x2, To thee O Lord). Words from Hymns Ancient and
Modern 1874 (archive.org `ancienthym00chur`) and Hapgood 1906 (archive.org `cu31924029363128`, full-text search). All tests pass.
**Won't fit the 7 bells (sharps or flats in the only public-domain tune):** We Bow Before Your Cross (Bokšay p. 105–106, G sharp),
Christ Is Born, Glorify Him! (p. 116, B and B flat), All You Who Have Been Baptized (p. 87), Jesus Christ Is Risen Today (EASTER
HYMN, F sharp). At the Cross: Dykes' tune has E flat; Mainz 1661 being checked.
**Not written out in Bokšay 1906:** O Heavenly King, Your Nativity, Blessed Are You (troparia sung to the tone melodies). Fitting
words to a tone melody would be our own fitting: his call.
**Boh predvičnyj:** words 1913 (PD); the oldest printed tune found is Kacan, *Kolady* (1958); MCI's 2007 copy is in G, D4 to D5,
no sharps or flats beyond the key (fits). Needs his OK to copy the folk tune from 1958.
**Christ Is Risen verses:** the church's English verses (MCI) and Slavonic verses (Papp 1969) aren't public domain; asked him.
**Next step:** On Jordan's Bank (WINCHESTER NEW), Come Holy Ghost (LAMBILLOTTE), Mainz Stabat Mater: notes from hymnary
MusicXML, words from Hymns A&M 1874 or another pre-1931 book. Then one question page for him about swaps. Merge only on his yes.

His picks (Dec 14): All year: Holy Holy Holy; Joyful Joyful; Praise God from Whom; Joy to the World; Westminster; Ut queant laxis;
Lord Have Mercy [en, cu]; Holy God (Trisagion) [en, cu]. Advent: O Come O Come Emmanuel; On Jordan's Bank; Christ Is Born [en, cu].
Christmas: Silent Night; O Come All Ye Faithful; Your Nativity [en, cu]; Boh predvičnyj [cu]. Lent: O Sacred Head; At the Cross Her
Station Keeping; We Bow Before Your Cross [en, cu]. Pascha: Christ Is Risen [en, cu]; Jesus Christ Is Risen Today; All You Who Have
Been Baptized [en, cu]. Pentecost: Come, Holy Ghost; O Heavenly King [en, cu]; Blessed Are You, O Christ Our God [en, cu].
English for Eastern songs: Hapgood 1906. He also asked: his daughter sang "la do re" instead of the words (fixed in part 1).

He asked (Dec 14): "Let's go for 24. We need specific Eastern ones as well. Like Lord have mercy, Trisagion, in English and slovak."

## Proposed 24 (8 in the game now + 16 new)

| Season | Songs (new ones in **bold**) |
|---|---|
| All year (8) | Holy Holy Holy, Joyful Joyful, Old Hundredth, Joy to the World, Westminster, Ut queant laxis, **Lord Have Mercy**, **Holy God (Trisagion)** |
| Advent (3) | **O Come O Come Emmanuel**, **On Jordan's Bank**, **Christ Is Born, Glorify Him!** |
| Christmas (4) | Silent Night, **O Come All Ye Faithful**, **Your Nativity, O Christ Our God**, **God Eternal Is Born (Boh predvičnyj)** |
| Lent (3) | **O Sacred Head Surrounded**, **At the Cross Her Station Keeping**, **We Bow Before Your Cross** |
| Pascha (3) | Christ Is Risen, **Jesus Christ Is Risen Today**, **All You Who Have Been Baptized** |
| Pentecost (3) | **Come, Holy Ghost**, **O Heavenly King**, **Blessed Are You, O Christ Our God** |

Swaps offered: Many Years, Holy God We Praise Thy Name, All Creatures; Creator of the Stars of Night, Come Thou Long-Expected Jesus; Angels We Have Heard on High, The First Noel, Theophany troparion; Let My Prayer Arise, Were You There, Forty Days; The Strife Is O'er, Shine Shine O New Jerusalem, The Angel Cried; Veni Creator, Veni Sancte Spiritus.

## Sources

- **Eastern tunes:** Bokšay & Malinič, *Cerkovnoje Prostopinije* (Uzhhorod 1906), public domain. Scan: mci.archpitt.org/books/Bokshai/ (contents page read Dec 14). Pages: Christ is risen 74, Paschal antiphons "All you who have been baptized" 87, Pentecost 94, "We bow to your Cross" 105, Nativity canon 116, Theophany 120, more "Lord, have mercy" 155, Liturgy litany 156, Trisagion 1–5 pp. 160–162, Many years 183, "Let my prayer" 186. Troparia (Nativity tone 4, Pentecost tone 8, Heavenly King tone 6) use the book's tone melodies: not listed by name.
- **Slovak words:** Škoviera, *Svätá božská liturgia v slovenskom jazyku pre kantorov* (SAV, 2025, copyrighted, so only to check short responses): Great Litany p. 65, Trisagion p. 78, "Jelícy / Krestú tvojemú" named pp. 53 and 61, "Kráľu nebeský" p. 64. Others: from his church book.
- **Boh predvičnyj:** words in the Uzhhorod Pisennik (1913) no. 33 (MCI song page); tune to check against Papp, *Duchovňi Pisňi* (1969) p. 141. English versions are 1969+, not public domain.
- **English for Eastern songs:** Hapgood, *Service Book* (1906), public domain, unless he picks his book's newer wording.

## Rules to keep when building

- Bells are diatonic, sol, to sol' (`LOW = -3`, `HIGH = 11` in notes.js): no sharps or flats. Check every tune; say which don't fit.
- Every tune and word public domain, copied note for note; unchecked tunes go in `WAITING`.
- Eastern songs are sung ("ah" voice) on the rhythm floor, like Christ Is Risen (`eastern: true`).
- Never write lyrics or translations ourselves.
