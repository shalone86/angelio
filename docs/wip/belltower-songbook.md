# Bell Tower Songbook: 24 songs (WIP)

**Status:** proposal sent to Shalone as a tick-and-swap page (Dec 14). Nothing built yet.
**Next step:** when his picks come back, add the songs to `apps/belltower/public/js/hymns.js` on a draft PR. Merge only on his yes.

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
