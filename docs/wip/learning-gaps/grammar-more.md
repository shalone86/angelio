# Grammar! commands, linking verbs, short forms

**Status:** built and tested (6 new levels, each played to the finish screen at 390x780 with one wrong answer, no page errors). Not pushed.
**Next step:** owner skims the sentences below. Not done: modal verbs; "St." and "Sept." left out on purpose (more than one meaning or spelling).

| Level id | Grade | Where | Does | Doesn't |
|---|---|---|---|---|
| `g2-commands-meet` Meet Commands | 2 | after "Sentence vs Fragment" | Telling or command? (both end with a period) | No question or exclamation marks |
| `g2-sentence-kinds` Four Kinds of Sentences | 2 | right after | Telling / Asking / Exclaiming / Command; every round has a command | No "Can you...?" requests, no commands with "!" |
| `g2-abbrev-meet` Meet Short Forms | 2 | before the proofreading levels | What word does Mr. / Dr. / Mon. / Dec. / Ave. stand for? | No St., Sept., Tue., Thu., in., ft. |
| `g3-linking-meet` Meet Linking Verbs | 3 | after Subject-Verb Agreement | Tap the linking verb (only am/is/are/was/were + a noun or describing word) | No "is running", no "looked at" |
| `g3-linking-pick` Action or Linking? | 3 | right after | Action verb or linking verb; adds seem, become, and a few looks/feels + a describing word | Never uses look/feel as an action |
| `g3-abbrev-write` Short Forms: Write It Right | 3 | before Sentence Builder | Pick the one written right: capital letter + period (Dr. not dr. or Dr) | No writing |

Open any with `#/play/<id>`: the card first, then play. Reused: the plain choice screen (sentence card + big buttons). New: only a question maker (`public/js/more.js`, mode `more-pick`); no new screens or menus. Short forms are spelled to the voice ("M R"), never read as written, so "Dr." can't be said "Drive".

![card](grammar-more-g2-commands-meet-card.png) ![question](grammar-more-g3-linking-meet-q.png) ![wrong](grammar-more-g2-sentence-kinds-wrong.png) ![short form](grammar-more-g3-abbrev-write-q.png) ![finish](grammar-more-g3-linking-pick-done.png)
Other shots: `grammar-more-<id>-card|q|wrong.png`.

## Cards (read aloud)
- **g2-commands-meet** — "A command tells someone to do something. Close the door. Wash your hands. A command starts with an action word, and the word you is hidden. You close the door. A telling sentence only tells a fact, like The door is open. Is it telling, or a command?" (shown: A command tells someone to do something. It starts with an action word. The word you is hidden: (You) close the door.)
- **g2-sentence-kinds** — "There are four kinds of sentences. A telling sentence tells something. It ends with a period. An asking sentence asks something. It ends with a question mark. An exclaiming sentence shows a big feeling. It ends with an exclamation point. And a command tells someone to do something. Wash your hands. It ends with a period." (shown: Telling (.) · Asking (?) · Exclaiming (!) · Command (.) tells someone to do something.)
- **g2-abbrev-meet** — "A short form is a short way to write a word. Mr, with a period, means Mister. Mrs, with a period, means Missus. Dr, before a name, means Doctor. Mon means Monday. Ave means Avenue. A short form starts with a capital letter and ends with a period." (shown: A short form (abbreviation) is a short way to write a word. It has a capital letter and ends with a period: Mr. = Mister, Dr. = Doctor, Mon. = Monday.)
- **g3-linking-meet** — "A linking verb links the subject to a word that tells about it. It shows no action. The cake is sweet. The word is links cake to sweet. The words am, is, are, was, and were are linking verbs. Tap the linking verb in each sentence." (shown: A linking verb links the subject to a word that tells about it. It shows no action. am · is · are · was · were)
- **g3-linking-pick** — "Some verbs show action, like run, kick, and sing. A linking verb shows no action. It links the subject to a word that tells about it. The words seem and become can link, too. The baby seems sleepy. Here is a trick: try the word is. The baby is sleepy still makes sense, so seems is a linking verb." (shown: An action verb shows something you can do (run, kick, sing). A linking verb links the subject to a word that tells about it (is, was, seems, became).)
- **g3-abbrev-write** — "When you write a short form, start with a capital letter and end with a period. Doctor is Dr, with a capital D and a period. Not a small d, and not without the period. Look for the one with both." (shown: A written short form starts with a capital letter and ends with a period: Dr. Mon. Ave. Not dr. and not Dr.)

## Practice items

**Command** (16): Close the door. · Wash your hands. · Sit down. · Pick up your toys. · Feed the dog. · Turn off the light. · Open your book. · Share your crayons. · Put on your coat. · Line up at the door. · Brush your teeth. · Water the plants. · Hold my hand. · Come and eat dinner. · Clap your hands. · Fold the towel.

**Telling** (16): The door is open. · My hands are clean. · The dog is sitting. · I put away my toys. · The dog eats dinner. · The light is on. · I opened my book. · We share our crayons. · My coat is red. · The class lines up at noon. · Dad brushes his teeth. · The plants need water. · Grandma holds my hand. · We eat dinner at six. · The kids clap for the band. · The towel is soft.

**Asking** (14): Where is my hat? · What time is it? · Do you like pizza? · Who is at the door? · Is the soup hot? · Why is the sky blue? · How old are you? · Which book is yours? · Did you feed the cat? · Are we there yet? · When does church start? · What is your name? · Is it going to rain? · Where do the ducks sleep?

**Exclaiming** (14): What a big dog! · Wow, that cake is huge! · I love my new bike! · That was so funny! · Hooray, we won! · How tall that tree is! · What a pretty rainbow! · I am so happy! · That is the best day ever! · Oh, the snow is so deep! · We did it! · The fireworks are so bright! · It is so cold today! · Yay, it is my birthday!

**Linking, level 1** (18): The cake **is** sweet. · Mia **is** my sister. · The kittens **are** tiny. · I **am** happy. · Dad **was** a baker. · The flowers **were** pretty. · My coat **is** red. · The soup **was** hot. · We **are** friends. · Grandpa **is** kind. · The sky **was** gray. · My shoes **are** wet. · Mom **is** a nurse. · The puppy **was** sleepy. · You **are** my pal. · The moon **is** bright. · The apples **are** ripe. · Tom **was** late.

**Action or linking** — linking (16): The soup is hot. · The kittens were soft. · I am ready. · We were tired. · The baby seems sleepy. · The room seemed quiet. · The pup seems sad. · Mia became a big sister. · The tadpole became a frog. · Ben became a good reader. · The weather is cold. · My dad is a pilot. · The sky looks gray. · The cake looks yummy. · Grandma feels happy. · The cat looked sleepy.

Action (16): The dog runs fast. · Mia kicks the ball. · We sang a song. · Dad cooked soup. · The bird flew away. · Tom jumped over the log. · I ate an apple. · The kids clap. · Grandma baked a pie. · The frog hops into the pond. · We pray before dinner. · She drew a picture. · The wind blew the leaves. · Ben carried the box. · The baby crawled to Mom. · I wash the dishes.

**Short forms** (18): Mr. = Mister · Mrs. = Missus · Dr. = Doctor · Mon. = Monday · Wed. = Wednesday · Fri. = Friday · Sat. = Saturday · Sun. = Sunday · Jan. = January · Feb. = February · Mar. = March · Apr. = April · Aug. = August · Oct. = October · Nov. = November · Dec. = December · Ave. = Avenue · Rd. = Road
Wrong choices in the write-it level: lowercase ("dr.") and no period ("Dr").
