# Read Aloud: stories with questions (1st grade)

**Status:** built and tested on a branch, **not pushed, not live**. The five draft stories below wait for Dad to read the questions.
**Next step:** Dad reads each question below (✓ = the right answer). Change any in the Studio (Read Together → pick the story → ❓ Questions for Read Aloud → "Use these to edit"), or tell me what to change. Then push.

## What it does
- 1st grade gets a **Stories** row after its phonics levels: one card per story, with stars (one tap to play).
- The child reads the story page by page (big type, tap any word to hear it, "Read it to me"), then 3 or 4 questions: the question is read aloud, three big answers each with its own speaker, **Look back at the story** any time (returns to the same question).
- Wrong tap: kind line, try again. After two misses the answer shows, with the story sentence that tells it when that is easy to find. Stars = questions right first try; usual finish screen and sticker.
- Stories are Read Together readings, so they live in one place (the Studio). A reading becomes a story when it has questions: his own (saved in the Studio) win; otherwise a draft (`hub/public/data/fluency-quiz.json`) is used only if the story text is unchanged.
- Read Together ignores the questions. Works offline after one visit (and from a trip, for the draft stories).

## What it doesn't do (yet)
- Only 1st grade (Read Together levels 2–4). Other grades: one line in `apps/read/public/js/stories.js` (`STORY_GRADE`).
- Answers keep the order written (no shuffling).
- Studio-saved questions reach a device offline only after it has opened Read Aloud once online.

## Pictures
![menu](read-stories-menu.png) ![story](read-stories-story.png) ![question](read-stories-question.png) ![wrong](read-stories-wrong.png)
![Studio](read-stories-studio.png)

## The five stories

### 1. The Lost Chick (Read Together level 2)

> Chad has six chicks. Six chicks can peck and peck. Chad checks the chicks.
>
> But one chick is not in the pen! Chad runs and runs. “Chick! Chick!” he yells.
>
> Chad finds the chick in the mud. It is wet and thin. Chad hugs the chick. He puts it back with the rest. Six chicks! Yes!

1. **Where did Chad find the lost chick?** _(who/where)_
   - In the pen
   - ✓ In the mud
   - In the barn
2. **What did Chad do first?** _(first/next/last)_
   - He hugged the chick
   - He ran and yelled
   - ✓ He checked the chicks
3. **Why did Chad run and yell?** _(why)_
   - ✓ One chick was missing
   - The chicks were hungry
   - It started to rain
4. **How did Chad feel when he found the chick?** _(feeling)_
   - Mad at the chick
   - ✓ Happy to find it
   - Sad and tired

### 2. The Big Splash (Read Together level 2)

> Chip the frog sits on a log in the pond. Chip can hop. Chip can jump. Chip can swim.
>
> Splash! Chip jumps off the log. A big fish swims up. “Help!” said Chip.
>
> Chip swims and swims. He gets to the bank. Chip is on the bank. He is wet, but he is glad. The fish did not get him!

1. **Where did Chip sit at the start?** _(who/where)_
   - ✓ On a log
   - On the bank
   - On a rock
2. **Why did Chip yell for help?** _(why)_
   - He could not swim
   - ✓ A big fish swam up
   - The log was gone
3. **What did Chip do last?** _(first/next/last)_
   - He jumped off the log
   - He sat on the log
   - ✓ He got to the bank
4. **What is this story mostly about?** _(main idea)_
   - A frog who can not swim
   - A fish that sits on logs
   - ✓ A frog gets away

### 3. Fun at the Lake (Read Together level 3)

> Mike, Jane, and Dad go to the lake. Dad has a big hat on. Mike has a net and a line.
>
> A fish bit the line! Mike tugs and tugs. Dad helps. Jane yells, “Go, Mike, go!”
>
> It is a big fish! Dad gets the fish in the net. Mike has a smile. We take the fish home. We like fish!

1. **Who got the fish in the net?** _(who/where)_
   - Mike
   - Jane
   - ✓ Dad
2. **Why did Mike tug and tug?** _(why)_
   - His hat fell off
   - ✓ A fish bit the line
   - Jane said to stop
3. **What happened last?** _(first/next/last)_
   - ✓ They took the fish home
   - They went to the lake
   - A fish bit the line

### 4. It Rains and Rains (Read Together level 4)

> It rains and rains. Dean can not play at the beach. He feels sad.
>
> Mom said, “Dean, let's play a game.” Dean got a game. Mom got a pen.
>
> They play and play. Dean and Mom had a lot of fun. Then the rain was gone and Dean said, “I like rain!”

1. **Why could Dean not play at the beach?** _(why)_
   - ✓ It rained and rained
   - Mom said no
   - The beach was far
2. **What happened last?** _(first/next/last)_
   - Dean felt sad
   - Mom got a pen
   - ✓ Dean said he likes rain
3. **What is this story mostly about?** _(main idea)_
   - A fun day at the beach
   - ✓ A rainy day turns out fun
   - A boy who is always sad

### 5. The Little Seed (Read Together level 4)

> Dean has a seed. He put it in a pot.
>
> Each day Dean gave it water. He gave it sun. He did not give up.
>
> Then a green leaf came up! Then a bud. It is a red rose! Dean said, “I made a rose!”

1. **Where did Dean put the seed?** _(who/where)_
   - In a cup
   - ✓ In a pot
   - In a box
2. **What came up first?** _(first/next/last)_
   - A red rose
   - A bud
   - ✓ A green leaf
3. **What is this story mostly about?** _(main idea)_
   - ✓ Dean grows a rose
   - Dean buys a red rose
   - Dean loses his pot

## Tapping a story word (Dec 2026)
Same help as Read Together, not just the word said. Tap a word and a tray opens **under the text** (the story doesn't move): a decodable word splits into big chunks (`ch i ck s`) that light up as each sound is said (Mom's/Dad's recordings first), then the whole word. A ❤️ "word we just know" is said whole. Names are split too when they can be, else said whole. Tap a chunk to hear one sound; 🔊 repeats; ✕ or a tap elsewhere closes it.
Code: `apps/read/public/js/tapword.js` + `story-play.js` (`showWord`); word rules are an exact copy of `hub/public/js/fluency-words.js` (drift tested on both sides).
![](read-stories-tapword.png) ![](read-stories-tapword-heart.png) — compare Read Together: ![](read-together-tapword.png)
