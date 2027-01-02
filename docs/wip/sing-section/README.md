# Sing: its own section? (his ideas, Jan 1, 2027)

**Voices, Jan 2, 2027 (his words):** "I'm going to be recording at least the first verse of all these songs… so let's put up new songs in bells only for now and I'll slowly start replacing all the first verses."
No more cloned singing for new songs. Deck the Halls, Jolly Old St. Nicholas, Baa Baa Black Sheep and Wayfaring Stranger stay bells and choir. 42 songs have a voice now.
The 12 new ones with a cloned voice keep it until he records them (his pick). Verse 1, then a bell turnaround, then bells only: built, see `docs/wip/sing-shelf.md`.

**Status:** live (Jan 1, 2027). "Watch & Sing" is now "Faith" (his pick), with no hymns on its page; the TV menu keeps its hymns. **Next step:** chords.

- Page: `hub/public/sing/`; shelves and cards: `hub/public/js/sing-cards.js`; songs: still Bell Tower's `hymns.js` (then `node tools/hymn-cards.mjs`).
- A song opens in Bell Tower's sing-along (`/belltower/?from=sing#/songs/<id>`) with Sing's top bar. Bell Tower's 🎵 Songbook button opens Sing.
- His albums and songs with videos stay in Watch (his pick). The Song Maker isn't linked: only he can save there.

![The page and the home page](built.png)

His words: "it's actually a good way for kids and adults to learn singing in a group… there's not much out there just for learning
hymns easily", and the songs "can get bigger way faster than the others cuz there's a lot less review".

| Idea | Recommendation | Already here |
|---|---|---|
| **Sing as its own section** | Its own tile and address; the same songs, recordings and stars underneath, old links keep working | The Songbook in Bell Tower, its cards in Watch & Sing, Song Maker (`/songs`), the TV version |
| **Adult courses on their own site** | Only a link in Angelio's parents section, once that site is live (built in another chat) | Watch & Sing's player, quizzes, the Studio |
| **Chords (a fake book)** | Chord names over the words, a key picker, a simple print page; guitar first, then piano and kalimba | Song Maker's 🎸 Chords and 📄 Lead sheet (`hub/public/js/leadsheet.js`) |

- **Watch out:** saved progress and sign-ins don't cross from angelio.org to another site name by themselves.
- **catholiccourses.org is his, on Cloudflare** (Jan 1, 2027).
- **Which songs the cloned voice sings well** (measured on 12 songs): one note to a syllable and a tune that moves. Away in a Manger
  stretches 1% of its syllables, O Little Town 4%, We Three Kings 5%; What Child Is This 23%, The First Noel 28%. Chants that stay on one
  note come out flat. Pick songs like the first kind.

## The adult site

Built in another chat ("Adult Catechism 2"), not here; its site is [PR #68](https://github.com/shalone86/angelio/pull/68). Ideas that come up here go to
that chat as a short summary for him to paste. Adult lessons go on catholiccourses.org, never on Angelio: Angelio only links to it. The old grown-up 3D
sacrament lessons on that PR (Confession, Marriage, Baptism, Confirmation and three scripts) are retired (Jan 1, 2027): don't ask him to review them.
