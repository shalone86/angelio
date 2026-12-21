# Writing: the missing units (Dec 21, 2026)

**Status:** built and tested, in a worktree branch off `claude/intelligent-mendel-zw4z4h`; not pushed, not checked by the owner.
**Next step:** the owner skims the items below (or plays the 12 levels); then merge. Later: free-typed story/poem/report (needs a fair checker), a saint-story unit.

12 new levels (39 → 51). 4th grade went from 5 to 16 levels. No new menus: each is a stage in its grade's normal list; tapping it plays after its "Meet" card.

**Why these grades:** the ROADMAP lists story, poem, report and persuading paragraph under 3rd grade, but 3rd already has 8 levels (topic sentences, transitions, fact/opinion, "because") and 4th was the thin one. So only the first poem level (rhyming words, the simplest) is in 3rd; the rest are in 4th. 4th is split: Level 1 is story + opinion; Level 2 is poems, book report, proofreading, then the typing levels.

**Reused vs new kinds:** `choose` and `order` (existing) carry everything but proofreading. New kind `proof` (Level 2 of 4th): tap the mistake (a word, or the gap between words), then pick the mark. It uses an exact copy of Grammar!'s `proof.js` (`apps/write/public/js/proof.js`, drift-tested against `apps/grammar/public/js/proof.js`) and Grammar!'s own sentence banks, so each sentence is already checked to have exactly one mistake.

**Not done:** typed writing of a story/poem/report (the app can't check it fairly); the other Grammar! marks are all used (8 of 8). If Grammar!'s `proof.js` changes, copy it again or the write test fails.

| Level id | Grade · position | Does | Doesn't |
|---|---|---|---|
| `g3-poem-rhyme` (Meet Rhyming Words) | 3 · L2, #8 of 10 | Tap the word that rhymes, the rhyming pair, or the word that finishes a rhyme. | No writing a poem; only exact rhymes from a checked list. |
| `g4-story-order` (My Story in Order) | 4 · L1, #4 of 16 | Put a 4-part personal story in order (First, Next, Then, Last). | No typing a story. |
| `g4-story-open` (Beginnings and Endings) | 4 · L1, #5 of 16 | Pick the best beginning or ending sentence for a story. | Wrong choices are an ending/beginning or off-topic, never just weaker. |
| `g4-opinion-reasons` (Opinion and Reasons) | 4 · L1, #6 of 16 | Is this sentence a reason FOR the opinion? (yes / no) | No: off-topic or argues the other side. |
| `g4-opinion-link` (Linking Words: Because, Also, So) | 4 · L1, #7 of 16 | Pick because / also / so. | Wrong words make nonsense. |
| `g4-opinion-order` (Build a Persuading Paragraph) | 4 · L2, #8 of 16 | Order opinion, first reason, second reason, closing. | Order forced by I think / First / Also / That is why. |
| `g4-poem-beats` (Clap the Beats) | 4 · L2, #9 of 16 | How many beats (syllables) in a word or line? | Only words with a count that does not vary by speaker. |
| `g4-poem-aabb` (A Rhyme Pattern: AABB) | 4 · L2, #10 of 16 | Pick the line that finishes an AABB poem; which line rhymes with line N. | Only AABB. |
| `g4-report-parts` (Parts of a Book Report) | 4 · L2, #11 of 16 | Which part of a book report is this sentence? | Cues are plain (called, about, takes place, First, I liked). |
| `g4-report-story` (Fill In the Book Report) | 4 · L2, #12 of 16 | Read a short story I wrote; answer who, where, what happened, what I thought. | Answers are stated in the story. |
| `g4-proof-a` (Proofread with Marks) | 4 · L2, #13 of 16 | Tap the mistake, pick its mark: capital, small letter, period, take out. | One mistake per sentence (Grammar!'s bank). |
| `g4-proof-b` (Proofread: More Marks) | 4 · L2, #14 of 16 | Tap the mistake, pick its mark: comma, add a word, new paragraph, spelling. | One mistake per sentence (Grammar!'s bank). |

Open any with `/write/#/play/<id>`. Test: `apps/write/test/units.test.js` (rhymes vs a checked family list, AABB poems, beat counts, story/opinion order forced by the text, reasons balanced, proof items one mistake each, drift copy).

## 🎵 Meet Rhyming Words — `g3-poem-rhyme` (grade 3)

**Card:** Rhyming words end with the same sound: cat and hat , moon and spoon . They can start with different sounds. Poems love rhymes!

**Read aloud:** Meet rhyming words! Rhyming words end with the same sound. Cat and hat rhyme. Moon and spoon rhyme. Say the words out loud and listen to how they end.

**Example:** cat · hat moon · spoon cat · dog

- “cat” Which word rhymes with cat? **hat** (other: dog · sun)
- “moon” Which word rhymes with moon? **spoon** (other: star · cake)
- “bee” Which word rhymes with bee? **tree** (other: bird · bell)
- “night” Which word rhymes with night? **light** (other: moon · star)
- “rain” Which word rhymes with rain? **train** (other: road · snow)
- “fish” Which word rhymes with fish? **dish** (other: cat · frog)
- Which two words rhyme? **sun and fun** (other: sun and moon · sun and star)
- Which two words rhyme? **bell and well** (other: bell and door · bell and star)
- Which two words rhyme? **frog and log** (other: frog and cat · frog and bee)
- Which two words rhyme? **king and ring** (other: king and rain · king and sun)
- “Sam saw a big, green frog. / It sat upon a ___.” Which word makes the lines rhyme with frog? **log** (other: stone · leaf)
- “I saw a bee / Up in a ___.” Which word makes the lines rhyme with bee? **tree** (other: bush · flower)
- “We went out in the rain / And rode a big blue ___.” Which word makes the lines rhyme with rain? **train** (other: bus · car)
- “I have a pet cat. / It wears a funny ___.” Which word makes the lines rhyme with cat? **hat** (other: scarf · sock)

![g3-poem-rhyme](writing-units-g3-poem-rhyme-play.png)

## 📖 My Story in Order — `g4-story-order` (grade 4)

**Card:** A personal story tells what happened to you , in order: a beginning , a middle , and an end . Time words help: first, next, then, last .

**Read aloud:** Meet the personal story! It tells something that happened to you, in order. It has a beginning, a middle, and an end. Time words help the reader follow along: first, next, then, and last. Tap the story cards to put them in order.

**Example:** First, I put on my boots. Next, I grabbed my umbrella. Then I jumped in the puddles. Last, I dried my feet.

- **A Day at the Beach:** 1) First, I put on my swimsuit and grabbed my bucket. 2) Next, Dad and I carried everything to the sand. 3) Then I dug a deep hole. 4) Last, I filled the hole with water from the sea.
- **The Little Seed:** 1) I found a tiny seed on the ground. 2) I planted the seed in a pot of dirt. 3) I gave the seed water every day. 4) After two weeks, a green sprout popped out.
- **My Wobbly Tooth:** 1) On Monday, my tooth felt wobbly. 2) On Tuesday, I wiggled it with my tongue. 3) On Wednesday, my tooth fell out! 4) On Thursday, I showed my tooth to my class.
- **Baking Cookies:** 1) First, Mom and I mixed the dough. 2) Next, we rolled it flat and cut out stars. 3) Then we put the cookies in the oven. 4) Last, we ate the warm cookies with milk.
- **My Red Balloon:** 1) Grandpa gave me a red balloon at the fair. 2) I tied the balloon to my wrist. 3) The wind tugged the balloon up and up. 4) At sunset, I pulled the balloon back down and hugged it.
- **A Rainy Walk:** 1) First, I put on my yellow boots. 2) Next, I grabbed my big umbrella. 3) Then I jumped in every puddle. 4) Last, I took off my wet boots at the door.
- **Our New Puppy:** 1) My family went to a shelter to pick a puppy. 2) We chose a small brown puppy with floppy ears. 3) We brought the puppy home in the car. 4) That night, the puppy slept in a cozy bed.
- **Trimming the Tree:** 1) First, Dad carried the tree inside. 2) Next, we wrapped the lights around the tree. 3) Then we hung the shiny ornaments. 4) Last, I put the star on top.
- **My Lemonade Stand:** 1) Sam and I squeezed a bunch of lemons. 2) We mixed the lemon juice with water and sugar. 3) We poured the lemonade into cups at our stand. 4) A neighbor bought the very last cup.
- **Learning to Ride:** 1) At first, I rode my bike with training wheels. 2) Next, Dad took the training wheels off. 3) Then he held the seat while I pedaled. 4) Finally, I rode all by myself!
- **Fishing with Grandpa:** 1) Grandpa and I drove to the lake. 2) We sat on the dock and tossed in our lines. 3) A fish tugged on my line. 4) I reeled in the fish and let it go.
- **A Snowy Morning:** 1) Snow fell all night long. 2) When I woke up, the yard was white. 3) I put on my coat and boots. 4) Then I ran outside to build a snowman.

![g4-story-order](writing-units-g4-story-order-play.png)

## 🎬 Beginnings and Endings — `g4-story-open` (grade 4)

**Card:** A good beginning tells who and when or where . A good ending wraps up what happened. A beginning is not an ending, and neither is a new topic!

**Read aloud:** Meet beginnings and endings! A good beginning tells who the story is about, and when or where it happens. A good ending wraps up what happened. Pick the sentence that fits the blank.

**Example:** 🎬 Beginning: On Saturday, my family went to the beach. Middle: We dug a big hole in the sand. 🏁 Ending: At sunset, we drove home happy.

- “___ We dug a big hole in the sand. Then we filled it with water from the sea.” Which sentence is the best BEGINNING for this story? **On Saturday, my family went to the beach.** (other: And that was the end of our day at the beach. · My cat likes to sleep on the warm couch.)
- “___ Dad ran beside me as the balloon rose higher. Soon it danced in the wind above the trees.” Which sentence is the best BEGINNING for this story? **Last spring, Dad gave me a red balloon at the fair.** (other: We went home and ate dinner. · Pizza has cheese and tomato sauce on it.)
- “___ He wiggled out of the box and licked my chin. I named him Buddy.” Which sentence is the best BEGINNING for this story? **My family picked up our new puppy on a rainy Tuesday.** (other: That night, I fell asleep with Buddy beside me. · Rain helps flowers and trees grow.)
- “___ I kicked the ball past two players. Then my teammate passed it back and I scored!” Which sentence is the best BEGINNING for this story? **On Saturday morning, my team played our first soccer game.** (other: After the game, we all cheered and went for ice cream. · Our school library has a new shelf of books.)
- “___ The priest poured water on her head and said a blessing. Everyone clapped when she was named Anna.” Which sentence is the best BEGINNING for this story? **Last month, I went to my baby cousin's baptism.** (other: I waved good-bye to my cousin and went home. · My bike has a loud silver bell.)
- “___ We rolled the dough flat and cut it into stars. Then we baked the cookies until they smelled sweet.” Which sentence is the best BEGINNING for this story? **On a cold day, Mom and I decided to bake cookies.** (other: At last, we ate every warm cookie. · The moon goes around the Earth.)
- “On Saturday, my family went to the beach. We dug a big hole and filled it with water. ___” Which sentence is the best ENDING for this story? **At sunset, we waved good-bye to the sea and drove home happy.** (other: One sunny morning, we packed the car for the beach. · Spiders have eight legs and spin webs.)
- “My tooth was wobbly all week. On Friday, it finally fell out. ___” Which sentence is the best ENDING for this story? **I tucked it under my pillow and fell asleep with a big gap-toothed smile.** (other: On Monday, my tooth began to feel a little loose. · Dad's truck needs new tires.)
- “I rode my bike with training wheels. Then Dad took them off and ran beside me. ___” Which sentence is the best ENDING for this story? **At last, I pedaled all by myself, and Dad cheered!** (other: First, Dad bought me a shiny blue bike. · Apples grow on trees in the fall.)
- “Snow covered the yard. I rolled three big snowballs and stacked them up. ___” Which sentence is the best ENDING for this story? **I gave my snowman a carrot nose and a smile, and I felt proud.** (other: Last night, the snow began to fall. · Fish swim in lakes and rivers.)
- “Sam and I made lemonade. We set up a stand by the road. ___” Which sentence is the best ENDING for this story? **By the end of the day, every cup was sold and we were happy.** (other: Last Saturday, Sam and I wanted to make some money. · Cows give us milk.)
- “I lost my red mitten at the park. I looked under the slide and by the swings. ___” Which sentence is the best ENDING for this story? **Finally, I found it in the snow behind the bench, and I hugged it.** (other: It was a cold winter day at the park. · Ducks swim in the pond.)

![g4-story-open](writing-units-g4-story-open-play.png)

## 💭 Opinion and Reasons — `g4-opinion-reasons` (grade 4)

**Card:** An opinion says what you think. A reason tells why you think it. A reason has to help your opinion.

**Read aloud:** Meet opinions and reasons! An opinion says what you think. A reason tells why you think it. A reason has to help your opinion. Is each sentence a reason for the opinion?

**Example:** 💭 Opinion: Dogs are great pets. ✔ Reason: They love to play with us. ✘ Not a reason: My shoes are blue.

- “Opinion: Our class should get a pet fish. / A fish is quiet and easy to feed.” Is this sentence a reason FOR the opinion? **A reason** (other: Not a reason)
- “Opinion: Everyone should read every day. / Reading helps you learn new words.” Is this sentence a reason FOR the opinion? **A reason** (other: Not a reason)
- “Opinion: We should eat breakfast. / Breakfast gives you energy for school.” Is this sentence a reason FOR the opinion? **A reason** (other: Not a reason)
- “Opinion: We should recycle. / Recycling keeps our town clean.” Is this sentence a reason FOR the opinion? **A reason** (other: Not a reason)
- “Opinion: Everyone should say thank you. / It shows people that we are grateful.” Is this sentence a reason FOR the opinion? **A reason** (other: Not a reason)
- “Opinion: Our class should plant a garden. / We could grow tomatoes and share them.” Is this sentence a reason FOR the opinion? **A reason** (other: Not a reason)
- “Opinion: Recess should be longer. / Our teacher's desk is by the window.” Is this sentence a reason FOR the opinion? **Not a reason** (other: A reason)
- “Opinion: Dogs make the best pets. / Dogs can make the house muddy and noisy.” Is this sentence a reason FOR the opinion? **Not a reason** (other: A reason)
- “Opinion: Summer is the best season. / My teacher wrote on the board.” Is this sentence a reason FOR the opinion? **Not a reason** (other: A reason)
- “Opinion: Kids should go to bed early. / Staying up late is more fun than sleeping.” Is this sentence a reason FOR the opinion? **Not a reason** (other: A reason)
- “Opinion: We should be quiet in church. / Our parish picnic is in June.” Is this sentence a reason FOR the opinion? **Not a reason** (other: A reason)
- “Opinion: Kids should help with chores at home. / Kids should never have to do any chores.” Is this sentence a reason FOR the opinion? **Not a reason** (other: A reason)

![g4-opinion-reasons](writing-units-g4-opinion-reasons-play.png)

## 🔗 Linking Words: Because, Also, So — `g4-opinion-link` (grade 4)

**Card:** Linking words join your ideas. Because gives a reason. Also adds one more reason. So tells what happens as a result.

**Read aloud:** Meet linking words for opinions! Because gives a reason. Also adds one more reason. So tells the result. Pick the word that fits the blank.

**Example:** We should recycle because it keeps our town clean. Recycling saves trees. Also , it saves energy. It was cold, so I wore a coat.

- “We should recycle ___ it keeps our town clean.” Which linking word fits? **because** (other: but · also)
- “I love my dog ___ she plays with me every day.” Which linking word fits? **because** (other: or · then)
- “Kids should eat fruit ___ it is good for their bodies.” Which linking word fits? **because** (other: but · or)
- “We should be kind ___ everyone feels happy when we are.” Which linking word fits? **because** (other: also · but)
- “Reading helps you learn new words. ___, reading is fun.” Which linking word fits? **Also** (other: Because · Or)
- “Cats are quiet. ___, cats keep their fur clean.” Which linking word fits? **Also** (other: Because · Or)
- “Pizza is cheesy and hot. ___, pizza is easy to share.” Which linking word fits? **Also** (other: But · Because)
- “A garden gives us fresh food. ___, a garden is pretty to look at.” Which linking word fits? **Also** (other: Because · Or)
- “It was cold outside, ___ I wore my coat.” Which linking word fits? **so** (other: because · also)
- “I love animals, ___ I want to be a vet.” Which linking word fits? **so** (other: but · also)
- “Everyone needs sleep, ___ we should go to bed on time.” Which linking word fits? **so** (other: but · or)
- “The park has swings and a slide, ___ we should go there.” Which linking word fits? **so** (other: or · but)

![g4-opinion-link](writing-units-g4-opinion-link-play.png)

## 🗣️ Build a Persuading Paragraph — `g4-opinion-order` (grade 4)

**Card:** A persuading paragraph has four parts: your opinion , a first reason , a second reason (with also ), and a closing that says your opinion again.

**Read aloud:** Meet the persuading paragraph! It starts with your opinion. Then comes a first reason, then a second reason that often starts with also. It ends with a closing that says your opinion again. Put the four sentences in order.

**Example:** 1. I think recess should be longer. 2. First, running keeps us strong. 3. Also, a break helps us focus. 4. That is why recess should be longer.

- **Longer Recess:** 1) I think recess should be longer. 2) First, running and playing keeps our bodies strong. 3) Also, a break helps us focus when we go back to class. 4) That is why recess should be longer.
- **A Class Pet:** 1) I think our class should get a pet fish. 2) First, a fish is quiet, so it will not bother anyone. 3) Also, we can take turns feeding it, which teaches us to be responsible. 4) That is why a pet fish is right for our class.
- **Read Every Day:** 1) I believe everyone should read every day. 2) First, reading teaches us new words. 3) Also, stories help us imagine places we have never been. 4) That is why I read a little every day.
- **Recycling:** 1) I think our town should recycle. 2) First, recycling keeps our streets clean. 3) Also, it saves trees, water, and energy. 4) That is why everyone should recycle.
- **Saying Thank You:** 1) I think we should always say thank you. 2) First, it shows people that we notice their kindness. 3) Also, it makes the other person feel happy. 4) That is why I say thank you every time.
- **A Class Garden:** 1) I think our class should plant a garden. 2) First, we could grow tomatoes and beans to share. 3) Also, we would learn how plants grow. 4) That is why our class should plant a garden.
- **Early Bedtime:** 1) I think kids should go to bed early. 2) First, sleep gives our brains a rest. 3) Also, we feel happy and ready to learn the next day. 4) That is why kids should go to bed early.
- **The Best Pet:** 1) I think dogs make the best pets. 2) First, dogs are loyal and love to be with us. 3) Also, dogs are fun to play with outside. 4) That is why dogs are the best pets.
- **Quiet at Mass:** 1) I think we should be quiet during Mass. 2) First, quiet lets everyone hear the readings. 3) Also, it helps us pray. 4) That is why I stay quiet at Mass.
- **Being Kind:** 1) I think everyone should be kind. 2) First, kind words make other people feel safe. 3) Also, kindness spreads, and others are kind back. 4) That is why I try to be kind.
- **Library Visits:** 1) I think our family should visit the library every week. 2) First, the library lets us borrow books for free. 3) Also, we can find a new story each time. 4) That is why we should visit the library every week.
- **Walking to School:** 1) I think we should walk to school when we can. 2) First, walking is good exercise. 3) Also, it is a fun time to talk with a friend. 4) That is why I like to walk to school.

![g4-opinion-order](writing-units-g4-opinion-order-play.png)

## 👏 Clap the Beats — `g4-poem-beats` (grade 4)

**Card:** A beat is one part of a word that you hear when you clap it. cat has 1 beat, ap-ple has 2, ba-na-na has 3. Poems count beats in each line.

**Read aloud:** Meet beats! A beat is one part of a word that you clap. Cat has one beat. Apple has two beats: ap, ple. Banana has three beats: ba, na, na. Poems count the beats in each line. Say each word slowly and clap!

**Example:** cat → 👏 (1) ap · ple → 👏👏 (2) ba · na · na → 👏👏👏 (3)

- “cat” How many beats are in the word cat? **1 beat** (other: 2 beats · 3 beats)
- “star” How many beats are in the word star? **1 beat** (other: 2 beats · 3 beats)
- “tree” How many beats are in the word tree? **1 beat** (other: 2 beats · 3 beats)
- “apple” How many beats are in the word apple? **2 beats** (other: 1 beat · 3 beats)
- “rabbit” How many beats are in the word rabbit? **2 beats** (other: 1 beat · 3 beats)
- “puppy” How many beats are in the word puppy? **2 beats** (other: 1 beat · 3 beats)
- “monkey” How many beats are in the word monkey? **2 beats** (other: 1 beat · 3 beats)
- “banana” How many beats are in the word banana? **3 beats** (other: 2 beats · 4 beats)
- “umbrella” How many beats are in the word umbrella? **3 beats** (other: 2 beats · 4 beats)
- “butterfly” How many beats are in the word butterfly? **3 beats** (other: 2 beats · 4 beats)
- “dinosaur” How many beats are in the word dinosaur? **3 beats** (other: 2 beats · 4 beats)
- “watermelon” How many beats are in the word watermelon? **4 beats** (other: 3 beats · 5 beats)
- “helicopter” How many beats are in the word helicopter? **4 beats** (other: 3 beats · 5 beats)
- “Run and jump all day.” How many beats are in this line? Each word here has one beat. **5 beats** (other: 4 beats · 6 beats)
- “The big frog sat.” How many beats are in this line? Each word here has one beat. **4 beats** (other: 3 beats · 5 beats)
- “I love the warm sun.” How many beats are in this line? Each word here has one beat. **5 beats** (other: 4 beats · 6 beats)

![g4-poem-beats](writing-units-g4-poem-beats-play.png)

## 🎼 A Rhyme Pattern: AABB — `g4-poem-aabb` (grade 4)

**Card:** Many poems use a rhyme pattern . In AABB , lines 1 and 2 rhyme, and lines 3 and 4 rhyme.

**Read aloud:** Meet the rhyme pattern A, A, B, B! In this pattern, lines one and two rhyme with each other, and lines three and four rhyme with each other. Say the last word of each line to hear it.

**Example:** 1. The sun comes up, the sky is gold. 2. The morning air is fresh and cold. 3. My puppy runs to play and hop, 4. He jumps and jumps and cannot stop.

- “The sun comes up, the sky is gold. / The morning air is fresh and cold. / My puppy runs to play and hop, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **He jumps and jumps and cannot stop.** (other: We eat our lunch and drink some milk. · Then I pack my bag for school.)
- “I have a shiny red balloon. / It bobs and floats up to the moon. / I hold the string and watch it sway, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **It dances in the wind all day.** (other: Then I run home to eat my pie. · I like to look at the stars at night.)
- “A frog sat down upon a log. / He saw a hungry, wet brown dog. / The rain came down, the sky was gray, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **So the frog hopped home to stay.** (other: The frog said hello to a bee. · Then the sun came out at noon.)
- “The sun goes down, the day is done. / I thank God for everyone. / I kneel down softly by my bed, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **And say my prayers with a bowed head.** (other: Then I eat a piece of toast. · My shoes are by the door.)
- “I climbed a hill to look around. / I heard a funny, buzzing sound. / A bee zoomed by and flew away, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **It hummed a tune the whole day.** (other: Then I went inside to eat lunch. · The grass was green and tall.)
- “Snow falls down on the sleepy town. / It wraps the trees in a white gown. / I make a snowman, big and fat, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **I give him a funny black hat.** (other: Then I drink warm cocoa. · We walk to church on Sunday.)
- “The fish swim by, so quick and bright. / They sparkle in the soft moonlight. / A crab walks sideways on the sand, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **I wave to him with my hand.** (other: I fill my pail with shells. · The boat is far away.)
- “My teddy bear sits on the chair. / He has soft brown fuzzy hair. / At night he hugs me nice and tight, / ___” Which line finishes the poem so that lines 3 and 4 rhyme? **And we both dream till morning light.** (other: Then I wake and eat a snack. · He is the best bear in town.)
- “1. My kite flies up so high, / 2. It touches the sky. / 3. The string is long and red, / 4. It dances over my head.” Which line rhymes with line 3? **Line 4** (other: Line 1 · Line 2)
- “1. I like to hop and skip. / 2. I take a little trip. / 3. We pick red apples from the tree, / 4. And share them all with you and me.” Which line rhymes with line 1? **Line 2** (other: Line 3 · Line 4)
- “1. The moon is bright. / 2. It lights the night. / 3. A little owl sits in a tree. / 4. She hoots at you and me.” Which line rhymes with line 2? **Line 1** (other: Line 3 · Line 4)
- “1. The rain drums on the tin. / 2. I hear it, and I grin. / 3. A rainbow comes out bright, / 4. It fills the sky with light.” Which line rhymes with line 3? **Line 4** (other: Line 1 · Line 2)

![g4-poem-aabb](writing-units-g4-poem-aabb-play.png)

## 📚 Parts of a Book Report — `g4-report-parts` (grade 4)

**Card:** A book report tells about a book you read. It has five parts: the title , who it is about, where it happens, what happened , and what I thought .

**Read aloud:** Meet the book report! A book report tells about a book you read. It has five parts: the title, who it is about, where it happens, what happened, and what you thought. Which part is each sentence?

**Example:** 📕 Title: The Little Red Boat 🙂 Who: Ben and his dog 📍 Where: a lake 🎬 What happened: the boat leaks 💭 What I thought: I liked Max!

- “The book is called The Little Red Boat.” Which part of a book report is this sentence? **Title** (other: Who · Where)
- “My book is named Rosa's Garden.” Which part of a book report is this sentence? **Title** (other: What happened · What I thought)
- “It is about a boy named Ben and his dog, Max.” Which part of a book report is this sentence? **Who** (other: Title · Where)
- “The story is about a girl named Rosa and her grandmother.” Which part of a book report is this sentence? **Who** (other: Where · What I thought)
- “The story is about a boy named Pablo who rings a church bell.” Which part of a book report is this sentence? **Who** (other: Title · What happened)
- “The story takes place at a quiet lake.” Which part of a book report is this sentence? **Where** (other: Who · What I thought)
- “It happens in a small yellow house with a garden.” Which part of a book report is this sentence? **Where** (other: Title · What happened)
- “First, Ben's boat began to leak.” Which part of a book report is this sentence? **What happened** (other: Who · Where)
- “In the end, Rosa picked red tomatoes from her plants.” Which part of a book report is this sentence? **What happened** (other: Title · What I thought)
- “Then Pablo's uncle tied a new rope to the bell.” Which part of a book report is this sentence? **What happened** (other: Where · What I thought)
- “I liked this book because Max was so funny.” Which part of a book report is this sentence? **What I thought** (other: Title · Where)
- “I think everyone should read this book because it made me smile.” Which part of a book report is this sentence? **What I thought** (other: Who · What happened)

![g4-report-parts](writing-units-g4-report-parts-play.png)

## 📝 Fill In the Book Report — `g4-report-story` (grade 4)

**Card:** Read the story, then fill in the report. Who and where are in the story. What happened goes in order. What I thought is your own opinion.

**Read aloud:** Read the short story, then fill in the parts of the book report. Who and where are told in the story. What happened goes in order. What I thought is your own opinion, not a fact from the story.

**Example:** Who: the people or animals in the story Where: the place What happened: first, next, last What I thought: I liked it because…

- “The Little Red Boat / Ben has a small red boat. One sunny morning, Ben and his dog, Max, sail across Pine Lake. A leak makes the boat fill with water. Ben and Max paddle back to shore. At home, Ben fixes the leak with tape.” Who is the story about? **Ben and his dog, Max** (other: A girl and her cat · A fish and a frog)
- “The Little Red Boat / Ben has a small red boat. One sunny morning, Ben and his dog, Max, sail across Pine Lake. A leak makes the boat fill with water. Ben and Max paddle back to shore. At home, Ben fixes the leak with tape.” Where does the story happen? **On Pine Lake** (other: In a big city · On a farm)
- “The Little Red Boat / Ben has a small red boat. One sunny morning, Ben and his dog, Max, sail across Pine Lake. A leak makes the boat fill with water. Ben and Max paddle back to shore. At home, Ben fixes the leak with tape.” What happened last? **Ben fixed the leak with tape.** (other: The boat filled with water. · Ben and Max sailed across the lake.)
- “The Little Red Boat / Ben has a small red boat. One sunny morning, Ben and his dog, Max, sail across Pine Lake. A leak makes the boat fill with water. Ben and Max paddle back to shore. At home, Ben fixes the leak with tape.” Which sentence tells what the reader THOUGHT about the story? **I liked this story because Max was brave.** (other: Ben has a small red boat. · A leak makes the boat fill with water.)
- “Rosa's Garden / Rosa lives with her grandmother in a small yellow house. Every spring, Rosa plants tomatoes in the garden behind the house. One day, the plants are too dry and droopy. Rosa waters them every morning. By summer, the plants are full of red tomatoes.” Who is the story about? **Rosa and her grandmother** (other: Rosa and her baby brother · A farmer and his horse)
- “Rosa's Garden / Rosa lives with her grandmother in a small yellow house. Every spring, Rosa plants tomatoes in the garden behind the house. One day, the plants are too dry and droopy. Rosa waters them every morning. By summer, the plants are full of red tomatoes.” What does Rosa plant? **Tomatoes** (other: Carrots · Flowers)
- “Rosa's Garden / Rosa lives with her grandmother in a small yellow house. Every spring, Rosa plants tomatoes in the garden behind the house. One day, the plants are too dry and droopy. Rosa waters them every morning. By summer, the plants are full of red tomatoes.” What happened last? **The plants were full of red tomatoes.** (other: Rosa planted tomatoes. · The plants were dry and droopy.)
- “Rosa's Garden / Rosa lives with her grandmother in a small yellow house. Every spring, Rosa plants tomatoes in the garden behind the house. One day, the plants are too dry and droopy. Rosa waters them every morning. By summer, the plants are full of red tomatoes.” Which sentence tells what the reader THOUGHT about the story? **I think this book is sweet because Rosa never gave up.** (other: Rosa waters the plants every morning. · Rosa lives in a small yellow house.)
- “Pablo and the Bell / Pablo is a boy who loves to ring the bell at his village church. One Sunday, the rope breaks and the bell is silent. Pablo asks his uncle to tie a new rope. Then Pablo rings the bell, and everyone smiles.” Who is the story about? **Pablo and his uncle** (other: Mia and Leo · Ben and Max)
- “Pablo and the Bell / Pablo is a boy who loves to ring the bell at his village church. One Sunday, the rope breaks and the bell is silent. Pablo asks his uncle to tie a new rope. Then Pablo rings the bell, and everyone smiles.” Where does Pablo ring the bell? **At his village church** (other: At the park · At school)
- “Pablo and the Bell / Pablo is a boy who loves to ring the bell at his village church. One Sunday, the rope breaks and the bell is silent. Pablo asks his uncle to tie a new rope. Then Pablo rings the bell, and everyone smiles.” What goes wrong in the middle? **The rope breaks.** (other: The bell is lost. · Pablo is late.)
- “Pablo and the Bell / Pablo is a boy who loves to ring the bell at his village church. One Sunday, the rope breaks and the bell is silent. Pablo asks his uncle to tie a new rope. Then Pablo rings the bell, and everyone smiles.” Which sentence tells what the reader THOUGHT about the story? **I liked the happy ending.** (other: Pablo asks his uncle for a new rope. · The bell is silent on Sunday.)
- “The Snow Day / Mia and her brother Leo wake up to a snowy morning. School is closed. They build a snowman in the yard. Then they drink hot cocoa by the fire.” Who is the story about? **Mia and her brother Leo** (other: Pablo and his uncle · Rosa and her grandmother)
- “The Snow Day / Mia and her brother Leo wake up to a snowy morning. School is closed. They build a snowman in the yard. Then they drink hot cocoa by the fire.” Where do Mia and Leo build the snowman? **In the yard** (other: At school · In the kitchen)
- “The Snow Day / Mia and her brother Leo wake up to a snowy morning. School is closed. They build a snowman in the yard. Then they drink hot cocoa by the fire.” What happened last? **They drank hot cocoa by the fire.** (other: They built a snowman. · They woke up to snow.)
- “The Snow Day / Mia and her brother Leo wake up to a snowy morning. School is closed. They build a snowman in the yard. Then they drink hot cocoa by the fire.” Which sentence tells what the reader THOUGHT about the story? **I wish I had a snow day like this.** (other: School is closed. · They build a snowman in the yard.)

![g4-report-story](writing-units-g4-report-story-play.png)

## ✏️ Proofread with Marks — `g4-proof-a` (grade 4)

**Card:** Editors fix writing with proofreading marks : little drawings that say what to change. Find the mistake, tap it, then pick its mark.

**Read aloud:** Meet proofreading marks! Editors use little drawings to show what to fix. Three lines under a letter: make it a capital letter. A slash through a big letter: make it a small letter. A circle with a dot: add a period. A loop and a line through a word: take it out. Tap each mark to hear it. Then find the mistake, tap it, and pick the mark that fixes it.

**Example:** Capital letter Small letter Add a period Take it out Tap each mark to hear it!

- [capital] the dog ran to the gate. → The dog ran to the gate.
- [capital] we sing at church on Sunday. → We sing at church on Sunday.
- [capital] My cat is named luna. → My cat is named Luna.
- [capital] We go to the park on saturday. → We go to the park on Saturday.
- [lower] We saw a Bird in the tree. → We saw a bird in the tree.
- [lower] The Cake was warm and sweet. → The cake was warm and sweet.
- [lower] I like to Run in the park. → I like to run in the park.
- [lower] Dad cooked Soup for dinner. → Dad cooked soup for dinner.
- [period] The cat sat on the mat → The cat sat on the mat.
- [period] We pray before dinner → We pray before dinner.
- [period] Dad drove us to church → Dad drove us to church.
- [period] I have a red balloon → I have a red balloon.
- [delete] The cat sat on on the mat. → The cat sat on the mat.
- [delete] We went to to the park. → We went to the park.
- [delete] I like like pizza. → I like pizza.
- [delete] My dog dog barks at the mail carrier. → My dog barks at the mail carrier.

![g4-proof-a](writing-units-g4-proof-a-play.png)

## 📝 Proofread: More Marks — `g4-proof-b` (grade 4)

**Card:** Four more proofreading marks : a comma , a missing word , a new paragraph , and spelling . Find the mistake, tap it, then pick its mark.

**Read aloud:** Meet four more proofreading marks! A comma on a pointy arrow: add a comma. A pointy arrow with a word above it: a word is missing here. A backwards P: start a new paragraph. A circle around a word: fix the spelling. Tap each mark to hear it. Then find the mistake, tap it, and pick the mark.

**Example:** Add a comma Add a word New paragraph Fix spelling Tap each mark to hear it!

- [comma] Mia was born on June 3 2018. → Mia was born on June 3, 2018.
- [comma] We saw fireworks on July 4 2020. → We saw fireworks on July 4, 2020.
- [comma] My cousin lives in Miami Florida. → My cousin lives in Miami, Florida.
- [comma] Grandma lives in Dallas Texas. → Grandma lives in Dallas, Texas.
- [insert] The dog ran the park. → The dog ran to the park.
- [insert] I want go to the zoo. → I want to go to the zoo.
- [insert] We eat lunch noon. → We eat lunch at noon.
- [insert] Mia has red kite. → Mia has a red kite.
- [paragraph] Saturday was a fun day. We swam in the lake. Sunday was a quiet day. We went to church. → Saturday was a fun day. We swam in the lake. ¶ Sunday was a quiet day. We went to church.
- [paragraph] My cat is gray and soft. She naps in the sun. My dog is big and brown. He runs in the yard. → My cat is gray and soft. She naps in the sun. ¶ My dog is big and brown. He runs in the yard.
- [paragraph] Spring is warm and green. Tiny seeds start to grow. Winter is cold and white. Snow covers the ground. → Spring is warm and green. Tiny seeds start to grow. ¶ Winter is cold and white. Snow covers the ground.
- [paragraph] I eat breakfast in the morning. Then I pack my bag. I read a book at night. Then I say my prayers. → I eat breakfast in the morning. Then I pack my bag. ¶ I read a book at night. Then I say my prayers.
- [spell] My freind came over to play. → My friend came over to play.
- [spell] We walk to scool every day. → We walk to school every day.
- [spell] I was late becuase it rained. → I was late because it rained.
- [spell] Many peple go to church on Sunday. → Many people go to church on Sunday.

![g4-proof-b](writing-units-g4-proof-b-play.png)

## Screenshots
Each level has `writing-units-<id>-card.png` (the Meet card), `-play.png` (a question), `-finish.png`; proofreading also `-mark.png` (mark tray). Played at 390x780, 2x, headless Chromium, one wrong answer each, no page errors.
