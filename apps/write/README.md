# Writing Skills 📝

Free grade 1 to 5 writing skills, with everything read aloud. Part of [Angelio](https://angelio.org).
Play at **[angelio.org/write/](https://angelio.org/write/)**.

| | Level 1 | Level 2 |
|---|---|---|
| 1st Grade | Complete sentence?, Build a sentence, Finish the sentence | Add describing words, Picture stories, Parts of a letter |
| 2nd Grade | Stretch the sentence, Combine sentences, Fix run-ons | Beginning/middle/end, How-to order, Friendly letters & envelopes |
| 3rd Grade | Topic sentences, What doesn't belong?, Concluding sentences | Transition words, Fact or opinion?, Order the paragraph |
| 4th Grade | Show, don't tell · Short summaries · Be the editor | |
| 5th Grade | Meet the Essay, Build the essay, Back it up, Give an example | Linking words, Hook the reader, Let them talk, Trim extra words, Link & type |

Each level begins with a short "How it works" card, then 6 questions across four interactive modes:

1. **Build a sentence:** tap word cards in order to build a sentence matching a scene.
2. **Choose & hear:** pick strong sentences, transitions, greetings, summaries, or revisions (tap `🔊` next to any choice to hear it first).
3. **Order it:** snap story parts, how-to steps, letters, envelopes, or paragraph sentences into labeled slots.
4. **Tap what doesn't belong:** read a 4-sentence paragraph and tap the one sentence that wandered off topic.

## Code

- `public/js/writing-data.js`: the choose, build and order levels (handcrafted prompts, passages, letters, paragraphs and essays).
- `public/js/writing-write-data.js`: the keyboard writing levels (typing, editing and free writing with a live checklist).
- **Words vs. directions on a card:** `text` holds only the words (a line may start with a label from
  `PASSAGE_LABELS`, shown as a small chip). What to do goes in `todo`, shown in its own purple ✏️ box below;
  put words to type in `[brackets]` there (`"Add at the end: [on the warm rug]"`). A test fails if directions land in `text`.
- `public/js/writing-check.js`: the live checklist. Free writing must use **real words** (no made-up or filler
  words, no word typed twice, small typos forgiven, one unknown word let go) and stay on the prompt's topic.
  The word list (`writing-wordlist.js`, common words from [SCOWL](http://wordlist.aspell.net/) plus kid, sound and
  church words) is made by `node scripts/make-words.mjs <scowl>/final`; add missing words to its EXTRA list.
- `public/js/writing-marks.js`: after a wrong Check on a typed answer, finds **what to fix** without showing the
  answer: a misspelled word (red wavy line), a letter that needs a capital or should be small (yellow letter), a wrong
  or extra mark or space (red box), or a dashed gap where something is missing. A mark goes away once the child edits
  that spot. A sentence too different from every right answer gets no marks, just the spoken hint.
- `public/js/writing.js`: level lookup, seeded shuffling, and question generator (no DOM; tested in `test/writing.test.js`).
- `public/js/app.js`: screens and interactions. Shared kit in `public/js/kit/` (master copy: `kit/` at the top).

```bash
npm test
npm run deploy -- write   # from the top of the repo
```

## License

MIT, see [LICENSE](LICENSE). The name "Angelio" and its logo are not part of the license.
The word list in `public/js/writing-wordlist.js` is from SCOWL, copyright Kevin Atkinson, under the notice at the top of that file.
