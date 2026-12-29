# Bell Tower Songbook: 24 songs (WIP)

**Dec 29, 2026:** he asked for two Marian hymns: Salve Regina (simple tone, St. Gregory Hymnal 1920, no. 280, pages 525-526) and It Is
Truly Proper (Dostojno jest', Prostopinije 1906, page 177; English Hapgood page 63). The second needs two half steps, so a tune line can
now say `fa#`: only the Songbook sings it, the tower has no such bell. Waiting for him to hear them before they go live.
**Status (Dec 14, 3:45 PM):** parts 1 and 2 merged (PRs 48, 49; live). Songbook: 21 songs + Westminster = 22 of 24; two spots stay
empty on his word (Jesus Christ Is Risen Today, All You Who Have Been Baptized). Now a draft PR on `claude/project-thread-027w2w`:
- **Two verses at most (his rule, Dec 14: "only 2 verses max, since this is for kids"):** every hymn keeps its first and last verse
  as printed. Holy, Holy, Holy: 1 and 4. Christ Is Risen: psalm verses "Let God arise" and "This is the day". Boh predvičnyj: 1 and 10
  (about 1.4 min at Easy, was 7). `test/hymns.test.js` fails if any hymn, in any language, has more than 2.
- **The Carillon follows the church year:** it rings the season's hymns first (Songbook ones too), then Old Hundredth and Joyful,
  Joyful. Left out: Silent Night's first line (Ding-Dong's) and the Songbook's chanted Christ Is Risen (the bells ring their own).
  `carillonHymns(tags)` in floors.js.
**Boh predvičnyj:** tune and words as printed in Kacan, Kolady (Bridgeport, 1958), pages 10-11; his pick, the one song not from
before 1931, so the 1958 notes and words may not be free to use. Line 1 once, lines 2-4 twice (repeat signs). Own language only.
**Next step:** he says merge (check main and running deploys first), then restart the branch from main.
**His swap picks (Dec 14, 1:55 PM):** On Jordan's Bank -> Come, Thou Long-Expected Jesus; Christ Is Born -> Creator of the Stars
of Night; Your Nativity -> Angels We Have Heard on High; Boh predvičnyj: tune as printed in 1958; We Bow Before Your Cross -> Forty
Days and Forty Nights (now Lord, Who Throughout These Forty Days); Jesus Christ Is Risen Today and All You Who Have Been Baptized:
leave the spots empty; O Heavenly King and Blessed Are You: fit the 1906 words to tones 6 and 8 (he heard them, "Put it in", 3:06 PM).
**Next step:** he says merge (check main and running deploys first), then restart the branch from main.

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
