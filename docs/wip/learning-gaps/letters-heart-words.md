# Letter Lane: heart-word lessons (Dec 20, 2026)

**Status:** done on branch, tests pass (not pushed). **Next step:** owner looks at the pictures, then merge.
His sentences and words are untouched. Six small "Meet …" lessons teach the words the sentences needed.

## New lessons (K, built into the app like "Meet the and a")

| Lesson (id) | Words | Sits before | Level |
|---|---|---|---|
| 🙋 Meet is and I (`k-heart-is-i`) | is, I | Short i | 1 |
| 👀 Meet see and on (`k-heart-see-on`) | see, on | Short i | 1 |
| ✋ Meet has and to (`k-heart-has-to`) | has, to | Short o | 1 |
| 💨 Meet have and fast (`k-heart-have-fast`) | have, fast | Short e | 2 |
| 🦆 Meet my and quack (`k-heart-my-quack`) | my, quack | ck at the end | 2 |
| 🎁 Meet for, ate and two (`k-heart-for-ate-two`) | for, ate, two | Two Words in One | 2 |

Same shape as "Meet the and a": a card read aloud, then 8 "hear the word, tap it" questions (each word asked 3–4 times).
Not tied to saved progress: a child already past the lesson they sit before is not sent back to them.

## Untaught words (checked in menu order by `apps/*/test/hearts.test.js`)

| Lesson | Before | After |
|---|---|---|
| Short i | is, I, see, on | none |
| Short o | has, is | none |
| Short u | is, to, I | none |
| Short e | is, I, have, see, fast | none |
| ck | quack, my, is | none |
| sh, ch, th | I, see, is | none |
| Two Words in One | I, see, for, my, has, ate | none |
| Adding -s | two | none |
| Read Little Sentences | is | none |

13 distinct words: is, I, see, on, has, to, have, fast, quack, my, for, ate, two.

## What it does / doesn't

- Does: every K sentence word is either sounded out from sounds taught so far, or taught as a heart word first. The test fails if a lesson (or a future edit) breaks this. It reuses Read Together's rules (`fluency-words.js`: heart words, chunk splitting).
- Doesn't: no sentence rewritten. No "tricky word" mark on cards (the app has none), so *quack*, *fast*, *ate* are taught in a Meet lesson too. PreK has no sentences.
- Doesn't check sentences saved in the Studio (see below), only the repo's copy.

## The Studio point

The Studio's saved copy replaces only the **phonics lessons** (`PATTERNS`: pictures, words, sentences). "Meet the and a" was never in it: it is code (`reading.js` + `lessons.js`), and so are the new six. So **no merge is needed and nothing is missing from the Studio's copy**: the six always show, placed just before the lesson they are for (tested with an old Studio copy that lacks one lesson). If he deletes e.g. Short o in the Studio, "Meet has and to" disappears with it. They don't appear in the Studio editor (neither does "Meet the and a"): to change their words, change `HEART_LESSONS` in `reading.js`.
Risk: if his saved sentences differ from the repo's, they may use words not taught here. The test can't see them.

## Pictures

![menu](letters-heart-menu.png) ![lesson](letters-heart-lesson.png)
