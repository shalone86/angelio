# Which Way, Lord? The vocation adventure (his wife's idea, Dec 26, 2026)

> **Status (Dec 26, 2026):** on main: Growing Up, jobs, Marriage, surprises, the picture book, the priest's road, and his notes while his son played (Watch v209).
> Pushed to main Dec 26 (Watch v212): **"A life given to God"**: monk, nun, sister (teaches, cares for the sick, or crosses the sea), hermit (forest, cave or desert) and consecrated virgin.
> Pushed to main Dec 26 (Watch v215): the TV remote and **single life** (`single`, `goodWork`, `ask`, `sunday`). It can stay, or turn to any other road; in the West it opens the hermit's road directly. No road is closed now.
> Page: `apps/watch/public/which-way/` (angelio.org/watch/which-way/); story `js/which-way/story.js`; people `people.js`; data `node tools/which-way-build.mjs`; new places `workshop/three/kits/life-road.js`.
> On `claude/festive-bell-lc398m`, waiting for his yes: his second round of notes (`which-way-notes.md`).
> **Next step:** his yes, then the TV version (`tv-app.md`). At ship time bump Watch and hub sw.js past what main has.
>
> ![Single life](../img/which-way-single.jpg)
>
> ![A life given to God](../img/which-way-given.jpg)
>
> ![The priest's road](../img/which-way-priest.jpg)
>
> ![Which Way, Lord?](../img/which-way.jpg)


The approved scenes: `vocation-adventure-scenes.md`.
**Decided (Dec 26):** the name is **Which Way, Lord?** It lives in **Games**, with a card in Watch & Sing that opens the same game. Isometric for
picking a road, lesson view for the scenes. A cardinal very rarely becomes Pope (about 1 time in 20).

**The idea:** choose your adventure, like the Game of Life. Pick a boy or a girl, get baptized in the East or the West, then choose as you go:
marriage, priest, monk or nun, hermit, single life. Things happen and each pick can change the story a lot: college, seminary, build your
hermit's hut, sing in the choir or be a cantor, become a deacon, a catechist, a bishop, a cardinal, join the military.

## How to keep it buildable
- **Not a tree** (ten two-way choices would be 1,024 endings). A stack of short scenes, each saying who can meet it ("married", "East", "monk").
  A life is about 16 to 22 scenes: a few big choices, and surprises in between.
- **No wrong life, no losing.** Every ending is a good life lived for God. It ends with "Your life" as a picture book to look back on; then play another.
- One tap and it starts: the first screen is the boy or the girl. Everything read aloud. Reuse his people, churches and town.
- Scenes as plain data (picture or short clip, words, choices), so the same story can play on a TV later.

## The Church's rules decide the choices (check each against both catechisms and canon law when writing)
- Baptism: in the East, Chrismation and the Eucharist come with it; in the West they usually come later.
- Priest: in the East a married man may be ordained; in the West, normally not. **After** ordination nobody marries.
- Deacon: a married man may become one, East or West. Bishops: not married.
- Only a man can be ordained. A girl's story needs just as many choices: marriage, nun or sister, abbess, hermit, consecrated virgin, single life,
  cantor, catechist, teacher, doctor, soldier, missionary.
- A calling is found with prayer and other people's help; it isn't only a pick. "Pray about it" should be a real choice that changes what comes next.

## Order to build
He wants every calling in (Dec 26): marriage, priest, bishop, cardinal, Pope, monk, nun, sister, missionary sister, consecrated virgin, hermit,
single life, soldier. Build "Growing up" and "Marriage" first, let the kids play, then add one road at a time.
