# Spelling 🐝

Free grade 1 to 5 spelling, with everything read aloud. Part of [Angelio](https://angelio.org).
Play at **[angelio.org/spell/](https://angelio.org/spell/)**. The patterns come in the same order as
[Read Aloud](https://angelio.org/read/): first a child learns to read a pattern, then to spell it.

| | Level 1 | Level 2 |
|---|---|---|
| 1st Grade | Short a · i · o · u · e, **ck ll ss ff**, **sh ch th** | Blends (start, end), **-s / -es**, **-ing / -ed** |
| 2nd Grade | **Magic e**, ai/ay, ee/ea, oa/ow | igh and y, y says ee, bossy r, oi/oy ou/ow, tch dge |
| 3rd Grade | Endings: **drop the e**, **double it**, **y → i**, **f → ves** | Silent kn wr mb, -tion -ture -le, **ABC order** |
| 4th Grade | oo/ew/ue, au/aw, **soft c and g**, ph and gh say f | **Meet prefixes**, -ful -less -ness -ly, **Meet homophones**, **Meet guide words** |
| 5th Grade | **i before e**, double it in longer words, -able/-ible, -sion/-tion | **Meet word roots**, more homophones, guide words to the 3rd letter, more silent letters |
| ✏️ My Words | This week's list from school, typed on the grown-ups page | |

Each level: a "How it works" card, then 8 questions, easy to hard:

1. **Pick the spelling** of three (rain · rayn · rane). The wrong ones are real kid mistakes, never a real word that
   sounds the same (no "sale" for a sail).
2. **What's missing?** tr _ n → ai or ay (1st grade adds `🔊` buttons so kids can preview Mom/Dad phonetic sounds).
3. **Spell it** from letter tiles (1st & 2nd grade, with phonetic `🔊` preview buttons in 1st grade) or a full 26-letter QWERTY keyboard (3rd to 5th grade, or all grades via Grown-ups). Physical keyboard typing works everywhere, and right letters stay after a first miss.

4th and 5th grade: every word has a short sentence, read aloud and shown with the word left out (spelling-bee style).

- **Homophones:** "Which word fits?" (The wind ___ hard: blue · blew), then spell it. there/their/they're,
  to/too/two, your/you're and its/it's are in Grammar!, not here.
- **Guide words:** a dictionary page with two guide words. "Which word is on this page?" and "Where does cat go:
  before, on this page, or after?" 4th grade decides by the 1st or 2nd letter, 5th by the 2nd or 3rd.
- **Prefixes:** un + lock = ? Add the prefix and keep every letter (mis + spell = misspell).
- A **Meet …** level starts a new idea: more easy questions, fewer to spell.

Not yet: recorded word lists, sentences for 1st–3rd grade words.

## Code

- `public/js/spelling.js`: the levels, words and question maker (no DOM; tested in `test/spelling.test.js`).
  `public/js/spelling45.js`: the 4th and 5th grade levels (words, sentences) and the guide-word list.
  A word's tricky part is in brackets, `r(ai)n`; `alt` lists the other ways to spell it, which make the wrong choices.
- `public/js/app.js`: screens and interactions. Shared kit in `public/js/kit/` (master copy: `kit/` at the top).

```bash
npm test
npm run deploy -- spell   # from the top of the repo
```

## License

MIT, see [LICENSE](LICENSE). The name "Angelio" and its logo are not part of the license.
