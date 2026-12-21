# Letter Lane: the missing skills (Dec 21, 2026)

**Status:** built, tested, played in a phone-size browser. Not pushed or live yet (on the worktree branch).
**Next step:** the owner reads the card sentences below (`{{sound}}` = Mom's or Dad's recording of that sound plays); then merge to main. Wh/qu and the floss words are worth a look (list below).

All eight are **built into the code** (`skills.js`, `CODE_PATTERNS` in `phonics.js`), like the heart-word lessons: a Studio save can't remove or reorder them. No new menus: each is a level card in the right place; tapping it opens its "How it works" card, then play.

| Level id | Grade · where | What it does | What it doesn't |
|---|---|---|---|
| `p-last-sounds` | PreK L2, after First Sounds | Hear a word, pick its **last** letter (4 choices) | No x; choices never sound close (t/d, p/b, g/k, m/n…) and never appear in the word |
| `p-b-d` | PreK L2, after Last Sounds | Hear a word, tap **b or d**; or see a big letter, tap the picture that starts with it | Words never contain the twin letter (no *bed*) |
| `p-p-q` | PreK L2, after b or d | Same, **p or q** (pig, queen, quilt, quack) | Same |
| `k-vowels` | K L1, after Build It!, before the first short vowel | "Find the vowel" / "Find the consonant" among 3 letters | y and w are never asked |
| `k-middle-sounds` | K L2, after Short e (all 5 vowels known) | Hear a word, pick its **middle** vowel (3 choices, never close ones like e/i) | CVC words only |
| `k-swap` | K L2, after Middle Sounds | **Swap-a-Sound** (new game): a word's letters show, one box lit with `c ➜ h`; pick the new word's picture. 3 first-sound, 2 last, 3 middle swaps | Choices: the right word, the old word, one unrelated word |
| `k-floss` | K L2, after -ck | **-ff -ll -ss -zz** (puff, bell, kiss, buzz): the usual 8 questions (sound out, find, spell, read) | No ball/call/full (a, u say other sounds there) |
| `k-wh-qu` | K L2, after sh ch th | **wh** (when, whiff) and **qu** (quack, quilt, quiz), the usual 8 questions | wh isn't asked by ear: you can't hear wh vs w, so it is only read, never "which letters?" |

**Games:** reused: "first sound" look (letter choices), picture-word choices, "which picture starts with…" (b/d, p/q), and all four phonics games (floss, wh/qu). **New:** Swap-a-Sound only (plus tiny question types that reuse the same choice screen: last, middle, vowel, look).

**b/d and p/q font:** Andika (the app's letter font) is *not* a mirror: b and d differ in width (59 vs 64 px at the test size) on purpose. These levels use Nunito 800, where d is an exact mirror of b (0.4% pixel difference), so the twins are as confusing as on paper and the right answer is still only the stick side.

**Tests:** `apps/letters/test/skills.test.js` (place and order, 8 questions, one right answer, no near-sounding choices, swap changes exactly one sound, no twin letters, survives a Studio save with lessons deleted/reordered). The existing heart-words test also checks that every wh/qu and floss sentence word is sounded out from taught sounds or a taught heart word.

## The card sentences (what the child sees, and hears)
### `p-last-sounds`: Meet the last sound
- **On the card:** Words have a last sound too. Say a word slowly, and listen to the very end.
- **Read aloud:** Words have a last sound too. Say a word slowly, and listen to the very end. Dog. Do... {{guh}}. Dog ends with {{guh}}, the letter g! Let's find the last sound.

### `p-b-d`: Meet b and d
- **On the card:** b and d look like twins, but they are not the same! b has its stick on the left: b for bus. d has its stick on the right: d for dog.
- **Read aloud:** These two letters look like twins, but they are not the same! The letter b has its stick on the left. B says {{buh}}, like bus. The letter d has its stick on the right. D says {{duh}}, like dog. Look at the stick, and listen to the sound!

### `p-p-q`: Meet p and q
- **On the card:** p and q look like twins, but they are not the same! p has its tail down on the left: p for pig. q has its tail down on the right: q for queen.
- **Read aloud:** These two letters look like twins, but they are not the same! The letter p has its tail down on the left. P says {{puh}}, like pig. The letter q has its tail down on the right. Q says {{kwuh}}, like queen. Look at the tail, and listen to the sound!

### `k-vowels`: Meet vowels and consonants
- **On the card:** Five letters are vowels: a e i o u. Every other letter is a consonant. Most words have a vowel in the middle: cat, pig, sun.
- **Read aloud:** Five letters are special. They are called vowels: a, e, i, o, u. Every other letter is a consonant, like b, c, d, and f. Most words have a vowel in the middle: cat, pig, sun. Let's find the vowels!

### `k-middle-sounds`: Meet the middle sound
- **On the card:** A word has a first sound, a middle sound, and a last sound. The middle sound is the vowel: cat.
- **Read aloud:** A word has a first sound, a middle sound, and a last sound. Cat. {{kuh}}, {{ah}}, {{tuh}}. The first sound is {{kuh}}. The middle sound is {{ah}}. The last sound is {{tuh}}. Let's find the middle sound!

### `k-swap`: Meet Swap-a-Sound
- **On the card:** Change one sound and you make a new word! Take away c, put in h: cat becomes hat.
- **Read aloud:** Change one sound, and you make a new word! Look. Cat. Take away {{kuh}}, and put in {{huh}}. Hat! Cat becomes hat. Let's swap some sounds!

### `k-floss`: ff, ll, ss, zz
- **On the card:** At the end of a short word, f, l, s and z come twice: puff, bell, kiss, buzz. Two letters, one sound!
- **Read aloud:** At the end of a short word, the last letter often comes twice. F, f says {{fff}}, like puff. L, l says {{lll}}, like bell. S, s says {{sss}}, like kiss. Z, z says {{zzz}}, like buzz. Two letters, one sound! Let's practice: puff, sniff, bell!

### `k-wh-qu`: wh and qu
- **On the card:** wh says w, like in when. qu says kw, like in quack. The letter q always has u with it.
- **Read aloud:** W, h together say {{wuh}}, like when, and whiff. Q, u together say {{kwuh}}, like quack, and quilt. The letter q always comes with its friend u. Two letters, one sound! Let's practice: wham, whiff, quack!



**-ff/-ll/-ss/-zz and wh/qu** cards are the normal phonics cards (`k-floss`, `k-wh-qu`, same as `k-ck`), text in `CODE_PATTERNS` (`phonics.js`):
- `k-floss` — "At the end of a short word, f, l, s and z come twice: puff, bell, kiss, buzz. Two letters, one sound!"
- `k-wh-qu` — "wh says w, like in when. qu says kw, like in quack. The letter q always has u with it."

## Screenshots (phone size, 2x)
Level list: ![](letters-skills-levels-k.png) ![](letters-skills-levels-k2.png)

| Card | Question |
|---|---|
| ![](letters-skills-p-last-sounds-card.png) | ![](letters-skills-p-last-sounds-q1.png) |
| ![](letters-skills-p-b-d-card.png) | ![](letters-skills-p-b-d-q1.png) ![](letters-skills-p-b-d-q6.png) |
| ![](letters-skills-p-p-q-card.png) | ![](letters-skills-p-p-q-q1.png) ![](letters-skills-p-p-q-q6.png) |
| ![](letters-skills-k-vowels-card.png) | ![](letters-skills-k-vowels-q1.png) |
| ![](letters-skills-k-middle-sounds-card.png) | ![](letters-skills-k-middle-sounds-q1.png) |
| ![](letters-skills-k-swap-card.png) | ![](letters-skills-k-swap-q1.png) ![](letters-skills-k-swap-q6.png) |
| ![](letters-skills-k-floss-card.png) | ![](letters-skills-k-floss-q1.png) |
| ![](letters-skills-k-wh-qu-card.png) | ![](letters-skills-k-wh-qu-q1.png) ![](letters-skills-k-wh-qu-q6.png) |
