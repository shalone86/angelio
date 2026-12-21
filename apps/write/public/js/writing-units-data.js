// Writing units added Dec 2026 (docs/wip/learning-gaps/writing-units.md): personal story, persuading paragraph, poem,
// book report, and proofreading with Grammar!'s marks. Merged into LEVELS by writing-data.js (after each grade's base levels).
// Rule (owner's): only things with ONE defensible answer. Wrong choices are clearly wrong (off-topic, an ending where an opening
// goes, an argument for the other side), never merely weaker. test/units.test.js checks rhymes, beats, orders and marks.

import { BANKS, MARKS, spotOf, markSvg } from "./proof.js";

const readable = (t) => String(t).replace(/___/g, "blank").replace(/\n/g, " ");
/** A choose item: `text` is the card (optional), `say` is built from it so every item is read aloud. */
const pick = (emoji, text, prompt, choices, answer, hint, why, short = true) => ({
  emoji, ...(text ? { text } : {}), prompt, say: `${text ? readable(text) + " " : ""}${prompt}`, choices, answer, hint, why, ...(short ? { short: true } : {}),
});
/** An order item. */
const ordered = (emoji, title, prompt, labels, steps, hint, why) => ({ emoji, title, prompt, say: `${title}. ${prompt}`, labels, steps, hint, why });

const STORY_LABELS = ["First", "Next", "Then", "Last"];
const OP_LABELS = ["Opinion", "First reason", "Second reason", "Closing"];

// ───────── 1. Personal story ─────────
const storyOrder = {
  id: "g4-story-order", grade: 4, level: 1, kind: "order", perRound: 4, title: "My Story in Order", emoji: "📖",
  teach: "A <b>personal story</b> tells what happened to <b>you</b>, in order: a <b>beginning</b>, a <b>middle</b>, and an <b>end</b>. Time words help: <b>first, next, then, last</b>.",
  say: "Meet the personal story! It tells something that happened to you, in order. It has a beginning, a middle, and an end. Time words help the reader follow along: first, next, then, and last. Tap the story cards to put them in order.",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">First, I put on my boots.</div><div class="ex-chip lesson-focus">Next, I grabbed my umbrella.</div><div class="ex-chip lesson-focus">Then I jumped in the puddles.</div><div class="ex-chip good lesson-focus">Last, I dried my feet.</div></div>`,
  items: [
    ordered("🏰", "A Day at the Beach", "Put my story in order.", STORY_LABELS,
      ["First, I put on my swimsuit and grabbed my bucket.", "Next, Dad and I carried everything to the sand.", "Then I dug a deep hole.", "Last, I filled the hole with water from the sea."],
      "Follow the time words: first, next, then, last.", "The time words say the order: first, next, then, last."),
    ordered("🌱", "The Little Seed", "Put my story in order.", STORY_LABELS,
      ["I found a tiny seed on the ground.", "I planted the seed in a pot of dirt.", "I gave the seed water every day.", "After two weeks, a green sprout popped out."],
      "A seed is found, then planted, then watered, and then it sprouts.", "You find the seed, plant it, water it, and then it sprouts."),
    ordered("🦷", "My Wobbly Tooth", "Put my story in order.", STORY_LABELS,
      ["On Monday, my tooth felt wobbly.", "On Tuesday, I wiggled it with my tongue.", "On Wednesday, my tooth fell out!", "On Thursday, I showed my tooth to my class."],
      "The days of the week go in order: Monday, Tuesday, Wednesday, Thursday.", "Monday, Tuesday, Wednesday, Thursday: the days tell the order."),
    ordered("🍪", "Baking Cookies", "Put my story in order.", STORY_LABELS,
      ["First, Mom and I mixed the dough.", "Next, we rolled it flat and cut out stars.", "Then we put the cookies in the oven.", "Last, we ate the warm cookies with milk."],
      "Follow the time words: first, next, then, last.", "First mix, next roll, then bake, and last eat!"),
    ordered("🎈", "My Red Balloon", "Put my story in order.", STORY_LABELS,
      ["Grandpa gave me a red balloon at the fair.", "I tied the balloon to my wrist.", "The wind tugged the balloon up and up.", "At sunset, I pulled the balloon back down and hugged it."],
      "The balloon is given first. Later sentences say 'the balloon'.", "First you get the balloon, then tie it, then the wind tugs it, and at sunset you pull it down."),
    ordered("☔", "A Rainy Walk", "Put my story in order.", STORY_LABELS,
      ["First, I put on my yellow boots.", "Next, I grabbed my big umbrella.", "Then I jumped in every puddle.", "Last, I took off my wet boots at the door."],
      "Follow the time words: first, next, then, last.", "Boots first, umbrella next, puddles then, and wet boots off last."),
    ordered("🐶", "Our New Puppy", "Put my story in order.", STORY_LABELS,
      ["My family went to a shelter to pick a puppy.", "We chose a small brown puppy with floppy ears.", "We brought the puppy home in the car.", "That night, the puppy slept in a cozy bed."],
      "You pick a puppy, choose one, bring it home, and then it sleeps.", "First you go to pick one, then choose, then go home, and then the puppy sleeps."),
    ordered("🎄", "Trimming the Tree", "Put my story in order.", STORY_LABELS,
      ["First, Dad carried the tree inside.", "Next, we wrapped the lights around the tree.", "Then we hung the shiny ornaments.", "Last, I put the star on top."],
      "Follow the time words: first, next, then, last.", "The tree comes in first, then lights, then ornaments, and the star goes last."),
    ordered("🍋", "My Lemonade Stand", "Put my story in order.", STORY_LABELS,
      ["Sam and I squeezed a bunch of lemons.", "We mixed the lemon juice with water and sugar.", "We poured the lemonade into cups at our stand.", "A neighbor bought the very last cup."],
      "You squeeze, then mix, then pour, then sell.", "Squeeze the lemons, mix the lemonade, pour it, and sell it."),
    ordered("🚲", "Learning to Ride", "Put my story in order.", STORY_LABELS,
      ["At first, I rode my bike with training wheels.", "Next, Dad took the training wheels off.", "Then he held the seat while I pedaled.", "Finally, I rode all by myself!"],
      "Follow the time words: at first, next, then, finally.", "At first, next, then, finally: that is the order."),
    ordered("🎣", "Fishing with Grandpa", "Put my story in order.", STORY_LABELS,
      ["Grandpa and I drove to the lake.", "We sat on the dock and tossed in our lines.", "A fish tugged on my line.", "I reeled in the fish and let it go."],
      "You get to the lake before you fish, and you catch the fish before you let it go.", "Drive to the lake, toss in the lines, feel a tug, then reel it in."),
    ordered("⛄", "A Snowy Morning", "Put my story in order.", STORY_LABELS,
      ["Snow fell all night long.", "When I woke up, the yard was white.", "I put on my coat and boots.", "Then I ran outside to build a snowman."],
      "The snow falls first, then you wake up and see it.", "Snow falls, you wake up, you bundle up, and then you go build."),
  ],
};

const OPEN_ASK = "Which sentence is the best BEGINNING for this story?";
const CLOSE_ASK = "Which sentence is the best ENDING for this story?";
const storyOpen = {
  id: "g4-story-open", grade: 4, level: 1, kind: "choose", title: "Beginnings and Endings", emoji: "🎬",
  teach: "A good <b>beginning</b> tells <b>who</b> and <b>when or where</b>. A good <b>ending</b> wraps up what happened. A beginning is not an ending, and neither is a new topic!",
  say: "Meet beginnings and endings! A good beginning tells who the story is about, and when or where it happens. A good ending wraps up what happened. Pick the sentence that fits the blank.",
  example: `<div class="ex-stack"><div class="ex-chip good lesson-focus">🎬 Beginning: On Saturday, my family went to the beach.</div><div class="ex-chip">Middle: We dug a big hole in the sand.</div><div class="ex-chip good lesson-focus">🏁 Ending: At sunset, we drove home happy.</div></div>`,
  items: [
    pick("🏖️", "___ We dug a big hole in the sand. Then we filled it with water from the sea.", OPEN_ASK,
      ["On Saturday, my family went to the beach.", "And that was the end of our day at the beach.", "My cat likes to sleep on the warm couch."], "On Saturday, my family went to the beach.",
      "A beginning says who and when. The others are an ending and a different topic.", "It tells who and when, and it leads into the sand and sea.", false),
    pick("🎈", "___ Dad ran beside me as the balloon rose higher. Soon it danced in the wind above the trees.", OPEN_ASK,
      ["Last spring, Dad gave me a red balloon at the fair.", "We went home and ate dinner.", "Pizza has cheese and tomato sauce on it."], "Last spring, Dad gave me a red balloon at the fair.",
      "Look for the sentence that starts this balloon story.", "It tells who and when, and the story is about the balloon.", false),
    pick("🐶", "___ He wiggled out of the box and licked my chin. I named him Buddy.", OPEN_ASK,
      ["My family picked up our new puppy on a rainy Tuesday.", "That night, I fell asleep with Buddy beside me.", "Rain helps flowers and trees grow."], "My family picked up our new puppy on a rainy Tuesday.",
      "The story needs to say who 'he' is, and when it began.", "It tells us about the puppy and when it happened.", false),
    pick("⚽", "___ I kicked the ball past two players. Then my teammate passed it back and I scored!", OPEN_ASK,
      ["On Saturday morning, my team played our first soccer game.", "After the game, we all cheered and went for ice cream.", "Our school library has a new shelf of books."], "On Saturday morning, my team played our first soccer game.",
      "A beginning tells who and when. One choice is an ending.", "It tells who and when, and the soccer story follows.", false),
    pick("⛪", "___ The priest poured water on her head and said a blessing. Everyone clapped when she was named Anna.", OPEN_ASK,
      ["Last month, I went to my baby cousin's baptism.", "I waved good-bye to my cousin and went home.", "My bike has a loud silver bell."], "Last month, I went to my baby cousin's baptism.",
      "Which sentence tells where the story starts?", "It tells who and when, and what comes next is the baptism.", false),
    pick("🍪", "___ We rolled the dough flat and cut it into stars. Then we baked the cookies until they smelled sweet.", OPEN_ASK,
      ["On a cold day, Mom and I decided to bake cookies.", "At last, we ate every warm cookie.", "The moon goes around the Earth."], "On a cold day, Mom and I decided to bake cookies.",
      "A beginning tells who and when. One choice is an ending.", "It tells who and when, and the baking comes after.", false),
    pick("🏖️", "On Saturday, my family went to the beach. We dug a big hole and filled it with water. ___", CLOSE_ASK,
      ["At sunset, we waved good-bye to the sea and drove home happy.", "One sunny morning, we packed the car for the beach.", "Spiders have eight legs and spin webs."], "At sunset, we waved good-bye to the sea and drove home happy.",
      "An ending wraps up the story. One choice is a beginning.", "It wraps up the day at the beach.", false),
    pick("🦷", "My tooth was wobbly all week. On Friday, it finally fell out. ___", CLOSE_ASK,
      ["I tucked it under my pillow and fell asleep with a big gap-toothed smile.", "On Monday, my tooth began to feel a little loose.", "Dad's truck needs new tires."], "I tucked it under my pillow and fell asleep with a big gap-toothed smile.",
      "An ending comes after the tooth falls out.", "It wraps up the story after the tooth fell out.", false),
    pick("🚲", "I rode my bike with training wheels. Then Dad took them off and ran beside me. ___", CLOSE_ASK,
      ["At last, I pedaled all by myself, and Dad cheered!", "First, Dad bought me a shiny blue bike.", "Apples grow on trees in the fall."], "At last, I pedaled all by myself, and Dad cheered!",
      "The ending tells how it turned out.", "It tells how the bike story turned out.", false),
    pick("⛄", "Snow covered the yard. I rolled three big snowballs and stacked them up. ___", CLOSE_ASK,
      ["I gave my snowman a carrot nose and a smile, and I felt proud.", "Last night, the snow began to fall.", "Fish swim in lakes and rivers."], "I gave my snowman a carrot nose and a smile, and I felt proud.",
      "An ending finishes the snowman story.", "It finishes the snowman story.", false),
    pick("🍋", "Sam and I made lemonade. We set up a stand by the road. ___", CLOSE_ASK,
      ["By the end of the day, every cup was sold and we were happy.", "Last Saturday, Sam and I wanted to make some money.", "Cows give us milk."], "By the end of the day, every cup was sold and we were happy.",
      "An ending says how the day finished.", "It tells how the lemonade day finished.", false),
    pick("🧤", "I lost my red mitten at the park. I looked under the slide and by the swings. ___", CLOSE_ASK,
      ["Finally, I found it in the snow behind the bench, and I hugged it.", "It was a cold winter day at the park.", "Ducks swim in the pond."], "Finally, I found it in the snow behind the bench, and I hugged it.",
      "An ending tells what happened in the end.", "It tells how the mitten story ended.", false),
  ],
};

// ───────── 2. Persuading paragraph ─────────
const REASON_ASK = "Is this sentence a reason FOR the opinion?";
const YES = "A reason", NO = "Not a reason";
const reasonItem = (emoji, opinion, sentence, yes, hint, why) => pick(emoji, `Opinion: ${opinion}\n${sentence}`, REASON_ASK, [YES, NO], yes ? YES : NO, hint, why);
const opinionReasons = {
  id: "g4-opinion-reasons", grade: 4, level: 1, kind: "choose", title: "Opinion and Reasons", emoji: "💭",
  teach: "An <b>opinion</b> says what you think. A <b>reason</b> tells <b>why</b> you think it. A reason has to help your opinion.",
  say: "Meet opinions and reasons! An opinion says what you think. A reason tells why you think it. A reason has to help your opinion. Is each sentence a reason for the opinion?",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">💭 Opinion: Dogs are great pets.</div><div class="ex-chip good lesson-focus">✔ Reason: They love to play with us.</div><div class="ex-chip warn lesson-focus">✘ Not a reason: My shoes are blue.</div></div>`,
  items: [
    reasonItem("🐟", "Our class should get a pet fish.", "A fish is quiet and easy to feed.", true, "Does being quiet and easy to feed help a pet fish?", "Quiet and easy to feed are good reasons to get a fish."),
    reasonItem("📚", "Everyone should read every day.", "Reading helps you learn new words.", true, "Does learning new words help the opinion about reading?", "Learning new words is a reason to read."),
    reasonItem("🥣", "We should eat breakfast.", "Breakfast gives you energy for school.", true, "Does energy for school help the opinion about breakfast?", "Energy for school is a reason to eat breakfast."),
    reasonItem("♻️", "We should recycle.", "Recycling keeps our town clean.", true, "Does a clean town help the opinion about recycling?", "A clean town is a reason to recycle."),
    reasonItem("🙏", "Everyone should say thank you.", "It shows people that we are grateful.", true, "Does showing we are grateful help the opinion?", "Showing we are grateful is a reason to say thank you."),
    reasonItem("🌱", "Our class should plant a garden.", "We could grow tomatoes and share them.", true, "Does growing food to share help the opinion about a garden?", "Growing food to share is a reason to plant a garden."),
    reasonItem("🏃", "Recess should be longer.", "Our teacher's desk is by the window.", false, "Does the desk's spot tell why recess should be longer?", "The desk has nothing to do with recess."),
    reasonItem("🐕", "Dogs make the best pets.", "Dogs can make the house muddy and noisy.", false, "Is this a reason for dogs, or against them?", "Muddy and noisy is a reason against dogs, not for them."),
    reasonItem("☀️", "Summer is the best season.", "My teacher wrote on the board.", false, "Does this tell why summer is the best?", "Writing on the board has nothing to do with summer."),
    reasonItem("🛏️", "Kids should go to bed early.", "Staying up late is more fun than sleeping.", false, "Does this help kids go to bed early?", "It argues for staying up late, so it is not a reason for the opinion."),
    reasonItem("⛪", "We should be quiet in church.", "Our parish picnic is in June.", false, "Does a picnic tell why we should be quiet in church?", "The picnic has nothing to do with being quiet in church."),
    reasonItem("🧹", "Kids should help with chores at home.", "Kids should never have to do any chores.", false, "Does this agree with the opinion, or argue the other way?", "It argues the other way, so it is not a reason for the opinion."),
  ],
};

const LINK_ASK = "Which linking word fits?";
const link = (emoji, text, choices, answer, hint, why) => pick(emoji, text, LINK_ASK, choices, answer, hint, why);
const opinionLink = {
  id: "g4-opinion-link", grade: 4, level: 1, kind: "choose", title: "Linking Words: Because, Also, So", emoji: "🔗",
  teach: "<b>Linking words</b> join your ideas. <b>Because</b> gives a reason. <b>Also</b> adds one more reason. <b>So</b> tells what happens as a result.",
  say: "Meet linking words for opinions! Because gives a reason. Also adds one more reason. So tells the result. Pick the word that fits the blank.",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">We should recycle <b>because</b> it keeps our town clean.</div><div class="ex-chip lesson-focus">Recycling saves trees. <b>Also</b>, it saves energy.</div><div class="ex-chip lesson-focus">It was cold, <b>so</b> I wore a coat.</div></div>`,
  items: [
    link("♻️", "We should recycle ___ it keeps our town clean.", ["because", "but", "also"], "because", "Which word gives the reason?", "Because gives the reason we should recycle."),
    link("🐕", "I love my dog ___ she plays with me every day.", ["because", "or", "then"], "because", "Which word gives the reason I love my dog?", "Because gives the reason."),
    link("🍎", "Kids should eat fruit ___ it is good for their bodies.", ["because", "but", "or"], "because", "Which word gives the reason?", "Because gives the reason kids should eat fruit."),
    link("🤝", "We should be kind ___ everyone feels happy when we are.", ["because", "also", "but"], "because", "Which word gives the reason?", "Because gives the reason we should be kind."),
    link("📖", "Reading helps you learn new words. ___, reading is fun.", ["Also", "Because", "Or"], "Also", "Which word adds one more reason?", "Also adds one more reason to read."),
    link("🐱", "Cats are quiet. ___, cats keep their fur clean.", ["Also", "Because", "Or"], "Also", "Which word adds one more reason?", "Also adds one more thing good about cats."),
    link("🍕", "Pizza is cheesy and hot. ___, pizza is easy to share.", ["Also", "But", "Because"], "Also", "Which word adds one more reason?", "Also adds one more reason pizza is great."),
    link("🌻", "A garden gives us fresh food. ___, a garden is pretty to look at.", ["Also", "Because", "Or"], "Also", "Which word adds one more reason?", "Also adds one more reason for a garden."),
    link("🧥", "It was cold outside, ___ I wore my coat.", ["so", "because", "also"], "so", "Which word tells the result?", "So tells the result: it was cold, so I wore a coat."),
    link("🐾", "I love animals, ___ I want to be a vet.", ["so", "but", "also"], "so", "Which word tells the result?", "So tells the result of loving animals."),
    link("😴", "Everyone needs sleep, ___ we should go to bed on time.", ["so", "but", "or"], "so", "Which word tells the result?", "So tells what we should do because everyone needs sleep."),
    link("🛝", "The park has swings and a slide, ___ we should go there.", ["so", "or", "but"], "so", "Which word tells the result?", "So tells what we should do because of the swings and slide."),
  ],
};

const opinionOrder = {
  id: "g4-opinion-order", grade: 4, level: 2, kind: "order", perRound: 4, title: "Build a Persuading Paragraph", emoji: "🗣️",
  teach: "A <b>persuading paragraph</b> has four parts: your <b>opinion</b>, a <b>first reason</b>, a <b>second reason</b> (with <b>also</b>), and a <b>closing</b> that says your opinion again.",
  say: "Meet the persuading paragraph! It starts with your opinion. Then comes a first reason, then a second reason that often starts with also. It ends with a closing that says your opinion again. Put the four sentences in order.",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">1. I think recess should be longer.</div><div class="ex-chip lesson-focus">2. First, running keeps us strong.</div><div class="ex-chip lesson-focus">3. Also, a break helps us focus.</div><div class="ex-chip good lesson-focus">4. That is why recess should be longer.</div></div>`,
  items: [
    ordered("🏃", "Longer Recess", "Put the paragraph in order.", OP_LABELS,
      ["I think recess should be longer.", "First, running and playing keeps our bodies strong.", "Also, a break helps us focus when we go back to class.", "That is why recess should be longer."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🐟", "A Class Pet", "Put the paragraph in order.", OP_LABELS,
      ["I think our class should get a pet fish.", "First, a fish is quiet, so it will not bother anyone.", "Also, we can take turns feeding it, which teaches us to be responsible.", "That is why a pet fish is right for our class."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("📚", "Read Every Day", "Put the paragraph in order.", OP_LABELS,
      ["I believe everyone should read every day.", "First, reading teaches us new words.", "Also, stories help us imagine places we have never been.", "That is why I read a little every day."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("♻️", "Recycling", "Put the paragraph in order.", OP_LABELS,
      ["I think our town should recycle.", "First, recycling keeps our streets clean.", "Also, it saves trees, water, and energy.", "That is why everyone should recycle."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🙏", "Saying Thank You", "Put the paragraph in order.", OP_LABELS,
      ["I think we should always say thank you.", "First, it shows people that we notice their kindness.", "Also, it makes the other person feel happy.", "That is why I say thank you every time."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🌱", "A Class Garden", "Put the paragraph in order.", OP_LABELS,
      ["I think our class should plant a garden.", "First, we could grow tomatoes and beans to share.", "Also, we would learn how plants grow.", "That is why our class should plant a garden."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🛏️", "Early Bedtime", "Put the paragraph in order.", OP_LABELS,
      ["I think kids should go to bed early.", "First, sleep gives our brains a rest.", "Also, we feel happy and ready to learn the next day.", "That is why kids should go to bed early."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🐕", "The Best Pet", "Put the paragraph in order.", OP_LABELS,
      ["I think dogs make the best pets.", "First, dogs are loyal and love to be with us.", "Also, dogs are fun to play with outside.", "That is why dogs are the best pets."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("⛪", "Quiet at Mass", "Put the paragraph in order.", OP_LABELS,
      ["I think we should be quiet during Mass.", "First, quiet lets everyone hear the readings.", "Also, it helps us pray.", "That is why I stay quiet at Mass."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🤝", "Being Kind", "Put the paragraph in order.", OP_LABELS,
      ["I think everyone should be kind.", "First, kind words make other people feel safe.", "Also, kindness spreads, and others are kind back.", "That is why I try to be kind."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🏛️", "Library Visits", "Put the paragraph in order.", OP_LABELS,
      ["I think our family should visit the library every week.", "First, the library lets us borrow books for free.", "Also, we can find a new story each time.", "That is why we should visit the library every week."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
    ordered("🚶", "Walking to School", "Put the paragraph in order.", OP_LABELS,
      ["I think we should walk to school when we can.", "First, walking is good exercise.", "Also, it is a fun time to talk with a friend.", "That is why I like to walk to school."],
      "The opinion comes first. 'First' comes before 'Also'. The closing says 'That is why'.", "Opinion, first reason, also a second reason, and a closing."),
  ],
};

// ───────── 3. Poem ─────────
const rw = (emoji, word, choices, answer) => pick(emoji, word, `Which word rhymes with ${word}?`, choices, answer,
  `Say ${word} and each choice out loud. Listen to the ends.`, `${answer} and ${word} end with the same sound.`);
const pair = (emoji, choices, answer) => pick(emoji, "", "Which two words rhyme?", choices, answer, "Say each pair out loud. Listen for the same ending sound.", `${answer} end with the same sound.`);
const fillRhyme = (emoji, lines, endWord, choices, answer) => pick(emoji, lines, `Which word makes the lines rhyme with ${endWord}?`, choices, answer,
  `Say ${endWord}. Which choice ends with the same sound?`, `${answer} and ${endWord} end with the same sound.`);
const poemRhyme = {
  id: "g3-poem-rhyme", grade: 3, level: 2, kind: "choose", title: "Meet Rhyming Words", emoji: "🎵",
  teach: "<b>Rhyming words</b> end with the same sound: <b>cat</b> and <b>hat</b>, <b>moon</b> and <b>spoon</b>. They can start with different sounds. Poems love rhymes!",
  say: "Meet rhyming words! Rhyming words end with the same sound. Cat and hat rhyme. Moon and spoon rhyme. Say the words out loud and listen to how they end.",
  example: `<div class="ex-stack"><div class="ex-chip good lesson-focus">cat · hat</div><div class="ex-chip good lesson-focus">moon · spoon</div><div class="ex-chip warn lesson-focus">cat · dog</div></div>`,
  items: [
    rw("🐱", "cat", ["hat", "dog", "sun"], "hat"),
    rw("🌙", "moon", ["spoon", "star", "cake"], "spoon"),
    rw("🐝", "bee", ["tree", "bird", "bell"], "tree"),
    rw("🌃", "night", ["light", "moon", "star"], "light"),
    rw("🌧️", "rain", ["train", "road", "snow"], "train"),
    rw("🐟", "fish", ["dish", "cat", "frog"], "dish"),
    pair("☀️", ["sun and fun", "sun and moon", "sun and star"], "sun and fun"),
    pair("🔔", ["bell and well", "bell and door", "bell and star"], "bell and well"),
    pair("🐸", ["frog and log", "frog and cat", "frog and bee"], "frog and log"),
    pair("👑", ["king and ring", "king and rain", "king and sun"], "king and ring"),
    fillRhyme("🐸", "Sam saw a big, green frog.\nIt sat upon a ___.", "frog", ["log", "stone", "leaf"], "log"),
    fillRhyme("🐝", "I saw a bee\nUp in a ___.", "bee", ["tree", "bush", "flower"], "tree"),
    fillRhyme("🌧️", "We went out in the rain\nAnd rode a big blue ___.", "rain", ["train", "bus", "car"], "train"),
    fillRhyme("🐱", "I have a pet cat.\nIt wears a funny ___.", "cat", ["hat", "scarf", "sock"], "hat"),
  ],
};

const BEAT_WORDS = [
  ["🐱", "cat", 1], ["⭐", "star", 1], ["🌳", "tree", 1],
  ["🍎", "apple", 2], ["🐰", "rabbit", 2], ["🐶", "puppy", 2], ["🐒", "monkey", 2],
  ["🍌", "banana", 3], ["☂️", "umbrella", 3], ["🦋", "butterfly", 3], ["🦕", "dinosaur", 3],
  ["🍉", "watermelon", 4], ["🚁", "helicopter", 4],
];
const beatChoices = (n) => (n === 1 ? ["1 beat", "2 beats", "3 beats"] : n === 2 ? ["1 beat", "2 beats", "3 beats"] : n === 3 ? ["2 beats", "3 beats", "4 beats"] : ["3 beats", "4 beats", "5 beats"]);
const beatWord = ([emoji, word, n]) => pick(emoji, word, `How many beats are in the word ${word}?`, beatChoices(n), `${n} beat${n > 1 ? "s" : ""}`,
  `Say ${word} slowly and clap each part.`, `${word} has ${n} beat${n > 1 ? "s" : ""}: you clap ${n} time${n > 1 ? "s" : ""}.`);
const beatLine = (emoji, line, n) => pick(emoji, line, "How many beats are in this line? Each word here has one beat.", n === 4 ? ["3 beats", "4 beats", "5 beats"] : n === 5 ? ["4 beats", "5 beats", "6 beats"] : ["5 beats", "6 beats", "7 beats"], `${n} beats`,
  "Each word here is one beat. Count the words.", `${line.replace(/[.,!?]/g, "").split(/\s+/).length} words, one beat each: ${n} beats.`);
const poemBeats = {
  id: "g4-poem-beats", grade: 4, level: 2, kind: "choose", title: "Clap the Beats", emoji: "👏",
  teach: "A <b>beat</b> is one part of a word that you hear when you clap it. <b>cat</b> has 1 beat, <b>ap-ple</b> has 2, <b>ba-na-na</b> has 3. Poems count beats in each line.",
  say: "Meet beats! A beat is one part of a word that you clap. Cat has one beat. Apple has two beats: ap, ple. Banana has three beats: ba, na, na. Poems count the beats in each line. Say each word slowly and clap!",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">cat → 👏 (1)</div><div class="ex-chip lesson-focus">ap · ple → 👏👏 (2)</div><div class="ex-chip lesson-focus">ba · na · na → 👏👏👏 (3)</div></div>`,
  items: [
    ...BEAT_WORDS.map(beatWord),
    beatLine("🏃", "Run and jump all day.", 5),
    beatLine("🐸", "The big frog sat.", 4),
    beatLine("🌞", "I love the warm sun.", 5),
  ],
};
const LAST = "Which line finishes the poem so that lines 3 and 4 rhyme?";
const poemAABB = (emoji, lines, answer, wrong, hint) => pick(emoji, lines, LAST, [answer, ...wrong], answer, hint, "Its last word rhymes with the last word of line 3.", false);
const whichLine = (emoji, lines, n, choices, answer) => pick(emoji, lines, `Which line rhymes with line ${n}?`, choices, answer,
  "Say the last word of each line. Which ends the same way?", `${answer} ends with the same sound as line ${n}.`);
const poemPattern = {
  id: "g4-poem-aabb", grade: 4, level: 2, kind: "choose", title: "A Rhyme Pattern: AABB", emoji: "🎼",
  teach: "Many poems use a <b>rhyme pattern</b>. In <b>AABB</b>, lines <b>1 and 2</b> rhyme, and lines <b>3 and 4</b> rhyme.",
  say: "Meet the rhyme pattern A, A, B, B! In this pattern, lines one and two rhyme with each other, and lines three and four rhyme with each other. Say the last word of each line to hear it.",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">1. The sun comes up, the sky is gold.</div><div class="ex-chip lesson-focus">2. The morning air is fresh and cold.</div><div class="ex-chip good lesson-focus">3. My puppy runs to play and hop,</div><div class="ex-chip good lesson-focus">4. He jumps and jumps and cannot stop.</div></div>`,
  items: [
    poemAABB("🌅", "The sun comes up, the sky is gold.\nThe morning air is fresh and cold.\nMy puppy runs to play and hop,\n___", "He jumps and jumps and cannot stop.", ["We eat our lunch and drink some milk.", "Then I pack my bag for school."], "Line 3 ends with hop. Find a last word that rhymes with hop."),
    poemAABB("🎈", "I have a shiny red balloon.\nIt bobs and floats up to the moon.\nI hold the string and watch it sway,\n___", "It dances in the wind all day.", ["Then I run home to eat my pie.", "I like to look at the stars at night."], "Line 3 ends with sway. Find a last word that rhymes with sway."),
    poemAABB("🐸", "A frog sat down upon a log.\nHe saw a hungry, wet brown dog.\nThe rain came down, the sky was gray,\n___", "So the frog hopped home to stay.", ["The frog said hello to a bee.", "Then the sun came out at noon."], "Line 3 ends with gray. Find a last word that rhymes with gray."),
    poemAABB("🌙", "The sun goes down, the day is done.\nI thank God for everyone.\nI kneel down softly by my bed,\n___", "And say my prayers with a bowed head.", ["Then I eat a piece of toast.", "My shoes are by the door."], "Line 3 ends with bed. Find a last word that rhymes with bed."),
    poemAABB("🐝", "I climbed a hill to look around.\nI heard a funny, buzzing sound.\nA bee zoomed by and flew away,\n___", "It hummed a tune the whole day.", ["Then I went inside to eat lunch.", "The grass was green and tall."], "Line 3 ends with away. Find a last word that rhymes with away."),
    poemAABB("⛄", "Snow falls down on the sleepy town.\nIt wraps the trees in a white gown.\nI make a snowman, big and fat,\n___", "I give him a funny black hat.", ["Then I drink warm cocoa.", "We walk to church on Sunday."], "Line 3 ends with fat. Find a last word that rhymes with fat."),
    poemAABB("🦀", "The fish swim by, so quick and bright.\nThey sparkle in the soft moonlight.\nA crab walks sideways on the sand,\n___", "I wave to him with my hand.", ["I fill my pail with shells.", "The boat is far away."], "Line 3 ends with sand. Find a last word that rhymes with sand."),
    poemAABB("🧸", "My teddy bear sits on the chair.\nHe has soft brown fuzzy hair.\nAt night he hugs me nice and tight,\n___", "And we both dream till morning light.", ["Then I wake and eat a snack.", "He is the best bear in town."], "Line 3 ends with tight. Find a last word that rhymes with tight."),
    whichLine("🎈", "1. My kite flies up so high,\n2. It touches the sky.\n3. The string is long and red,\n4. It dances over my head.", 3, ["Line 1", "Line 2", "Line 4"], "Line 4"),
    whichLine("🏃", "1. I like to hop and skip.\n2. I take a little trip.\n3. We pick red apples from the tree,\n4. And share them all with you and me.", 1, ["Line 2", "Line 3", "Line 4"], "Line 2"),
    whichLine("🦉", "1. The moon is bright.\n2. It lights the night.\n3. A little owl sits in a tree.\n4. She hoots at you and me.", 2, ["Line 1", "Line 3", "Line 4"], "Line 1"),
    whichLine("🌈", "1. The rain drums on the tin.\n2. I hear it, and I grin.\n3. A rainbow comes out bright,\n4. It fills the sky with light.", 3, ["Line 1", "Line 2", "Line 4"], "Line 4"),
  ],
};

// ───────── 4. Book report ─────────
const part = (emoji, sentence, answer, others) => pick(emoji, sentence, "Which part of a book report is this sentence?", [answer, ...others], answer,
  { Title: "It names the book.", Who: "It tells who the book is about.", Where: "It tells the place of the story.", "What happened": "It tells what the characters did.", "What I thought": "It says what the reader likes or thinks." }[answer],
  { Title: "The title is the name of the book.", Who: "This part names the characters.", Where: "This part tells where the story happens.", "What happened": "This part tells what happens in the story.", "What I thought": "This part tells what the reader thinks." }[answer]);
const reportParts = {
  id: "g4-report-parts", grade: 4, level: 2, kind: "choose", title: "Parts of a Book Report", emoji: "📚",
  teach: "A <b>book report</b> tells about a book you read. It has five parts: the <b>title</b>, <b>who</b> it is about, <b>where</b> it happens, <b>what happened</b>, and <b>what I thought</b>.",
  say: "Meet the book report! A book report tells about a book you read. It has five parts: the title, who it is about, where it happens, what happened, and what you thought. Which part is each sentence?",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">📕 Title: The Little Red Boat</div><div class="ex-chip lesson-focus">🙂 Who: Ben and his dog</div><div class="ex-chip lesson-focus">📍 Where: a lake</div><div class="ex-chip lesson-focus">🎬 What happened: the boat leaks</div><div class="ex-chip good lesson-focus">💭 What I thought: I liked Max!</div></div>`,
  items: [
    part("📕", "The book is called The Little Red Boat.", "Title", ["Who", "Where"]),
    part("📗", "My book is named Rosa's Garden.", "Title", ["What happened", "What I thought"]),
    part("🙂", "It is about a boy named Ben and his dog, Max.", "Who", ["Title", "Where"]),
    part("👧", "The story is about a girl named Rosa and her grandmother.", "Who", ["Where", "What I thought"]),
    part("🔔", "The story is about a boy named Pablo who rings a church bell.", "Who", ["Title", "What happened"]),
    part("📍", "The story takes place at a quiet lake.", "Where", ["Who", "What I thought"]),
    part("🏡", "It happens in a small yellow house with a garden.", "Where", ["Title", "What happened"]),
    part("🎬", "First, Ben's boat began to leak.", "What happened", ["Who", "Where"]),
    part("🎬", "In the end, Rosa picked red tomatoes from her plants.", "What happened", ["Title", "What I thought"]),
    part("🎬", "Then Pablo's uncle tied a new rope to the bell.", "What happened", ["Where", "What I thought"]),
    part("💭", "I liked this book because Max was so funny.", "What I thought", ["Title", "Where"]),
    part("💭", "I think everyone should read this book because it made me smile.", "What I thought", ["Who", "What happened"]),
  ],
};

const STORIES = {
  boat: "The Little Red Boat\nBen has a small red boat. One sunny morning, Ben and his dog, Max, sail across Pine Lake. A leak makes the boat fill with water. Ben and Max paddle back to shore. At home, Ben fixes the leak with tape.",
  garden: "Rosa's Garden\nRosa lives with her grandmother in a small yellow house. Every spring, Rosa plants tomatoes in the garden behind the house. One day, the plants are too dry and droopy. Rosa waters them every morning. By summer, the plants are full of red tomatoes.",
  bell: "Pablo and the Bell\nPablo is a boy who loves to ring the bell at his village church. One Sunday, the rope breaks and the bell is silent. Pablo asks his uncle to tie a new rope. Then Pablo rings the bell, and everyone smiles.",
  snow: "The Snow Day\nMia and her brother Leo wake up to a snowy morning. School is closed. They build a snowman in the yard. Then they drink hot cocoa by the fire.",
};
const q = (emoji, story, prompt, choices, answer, hint, why) => pick(emoji, STORIES[story], prompt, choices, answer, hint, why, false);
const THOUGHT = "Which sentence tells what the reader THOUGHT about the story?";
const reportStory = {
  id: "g4-report-story", grade: 4, level: 2, kind: "choose", title: "Fill In the Book Report", emoji: "📝",
  teach: "Read the story, then fill in the report. <b>Who</b> and <b>where</b> are in the story. <b>What happened</b> goes in order. <b>What I thought</b> is your own opinion.",
  say: "Read the short story, then fill in the parts of the book report. Who and where are told in the story. What happened goes in order. What I thought is your own opinion, not a fact from the story.",
  example: `<div class="ex-stack"><div class="ex-chip lesson-focus">Who: the people or animals in the story</div><div class="ex-chip lesson-focus">Where: the place</div><div class="ex-chip lesson-focus">What happened: first, next, last</div><div class="ex-chip good lesson-focus">What I thought: I liked it because…</div></div>`,
  items: [
    q("⛵", "boat", "Who is the story about?", ["Ben and his dog, Max", "A girl and her cat", "A fish and a frog"], "Ben and his dog, Max", "Look for the names in the story.", "The story is about Ben and his dog, Max."),
    q("⛵", "boat", "Where does the story happen?", ["On Pine Lake", "In a big city", "On a farm"], "On Pine Lake", "Look for the place in the story.", "Ben and Max sail across Pine Lake."),
    q("⛵", "boat", "What happened last?", ["Ben fixed the leak with tape.", "The boat filled with water.", "Ben and Max sailed across the lake."], "Ben fixed the leak with tape.", "Find the last sentence of the story.", "Last, Ben fixed the leak with tape."),
    q("⛵", "boat", THOUGHT, ["I liked this story because Max was brave.", "Ben has a small red boat.", "A leak makes the boat fill with water."], "I liked this story because Max was brave.", "A thought says 'I liked' or 'I think'. The others are in the story.", "'I liked this story' is what the reader thinks."),
    q("🍅", "garden", "Who is the story about?", ["Rosa and her grandmother", "Rosa and her baby brother", "A farmer and his horse"], "Rosa and her grandmother", "Look for the names in the first sentence.", "Rosa lives with her grandmother."),
    q("🍅", "garden", "What does Rosa plant?", ["Tomatoes", "Carrots", "Flowers"], "Tomatoes", "Look at the second sentence.", "Rosa plants tomatoes."),
    q("🍅", "garden", "What happened last?", ["The plants were full of red tomatoes.", "Rosa planted tomatoes.", "The plants were dry and droopy."], "The plants were full of red tomatoes.", "Find the last sentence of the story.", "By summer, the plants were full of red tomatoes."),
    q("🍅", "garden", THOUGHT, ["I think this book is sweet because Rosa never gave up.", "Rosa waters the plants every morning.", "Rosa lives in a small yellow house."], "I think this book is sweet because Rosa never gave up.", "A thought says 'I think' or 'I liked'. The others are in the story.", "'I think this book is sweet' is what the reader thinks."),
    q("🔔", "bell", "Who is the story about?", ["Pablo and his uncle", "Mia and Leo", "Ben and Max"], "Pablo and his uncle", "Look for the names in the story.", "The story is about Pablo, and his uncle helps him."),
    q("🔔", "bell", "Where does Pablo ring the bell?", ["At his village church", "At the park", "At school"], "At his village church", "Look at the first sentence.", "Pablo rings the bell at his village church."),
    q("🔔", "bell", "What goes wrong in the middle?", ["The rope breaks.", "The bell is lost.", "Pablo is late."], "The rope breaks.", "Look at the second sentence.", "The rope breaks and the bell is silent."),
    q("🔔", "bell", THOUGHT, ["I liked the happy ending.", "Pablo asks his uncle for a new rope.", "The bell is silent on Sunday."], "I liked the happy ending.", "A thought says 'I liked' or 'I think'. The others are in the story.", "'I liked the happy ending' is what the reader thinks."),
    q("⛄", "snow", "Who is the story about?", ["Mia and her brother Leo", "Pablo and his uncle", "Rosa and her grandmother"], "Mia and her brother Leo", "Look for the names in the first sentence.", "The story is about Mia and her brother Leo."),
    q("⛄", "snow", "Where do Mia and Leo build the snowman?", ["In the yard", "At school", "In the kitchen"], "In the yard", "Look for the third sentence.", "They build a snowman in the yard."),
    q("⛄", "snow", "What happened last?", ["They drank hot cocoa by the fire.", "They built a snowman.", "They woke up to snow."], "They drank hot cocoa by the fire.", "Find the last sentence of the story.", "Last, they drank hot cocoa by the fire."),
    q("⛄", "snow", THOUGHT, ["I wish I had a snow day like this.", "School is closed.", "They build a snowman in the yard."], "I wish I had a snow day like this.", "A thought says what the reader feels. The others are in the story.", "'I wish I had a snow day' is what the reader thinks."),
  ],
};

// ───────── 5. Proofreading with Grammar!'s marks ─────────
// Items come from Grammar!'s own banks (copy: proof.js), each already checked to hold exactly one mistake of its kind.
const proofItems = (marks, perMark, skip = 0) => marks.flatMap((m) => BANKS[m].slice(skip, skip + perMark).map((b) => {
  const d = spotOf(b);
  const spoken = m === "paragraph" || m === "delete" || m === "insert" ? b.broken : d.fixedText;
  return {
    type: "proof", emoji: "🔍", mark: m, broken: b.broken, fixed: b.fixed, marks,
    prompt: m === "paragraph" ? "Find the mistake. Tap the word where a new paragraph should start." : "Find the mistake in this writing. Tap it!",
    say: `Find the mistake. ${spoken}`,
    hint: d.why, why: `${d.why} ${MARKS[m].name} fixes it.`,
  };
}));
const markRow = (ids) => `<div class="pf-meet-row">${ids.map((id) => `<button type="button" class="pf-meet" data-say-row="${MARKS[id].say.replace(/"/g, "&quot;")}" aria-label="${MARKS[id].name}">${markSvg(id, 44)}<span>${MARKS[id].name}</span></button>`).join("")}</div><div class="pf-meet-cap">Tap each mark to hear it!</div>`;
const proofA = {
  id: "g4-proof-a", grade: 4, level: 2, kind: "proof", title: "Proofread with Marks", emoji: "✏️",
  teach: "Editors fix writing with <b>proofreading marks</b>: little drawings that say what to change. Find the mistake, tap it, then pick its mark.",
  say: "Meet proofreading marks! Editors use little drawings to show what to fix. Three lines under a letter: make it a capital letter. A slash through a big letter: make it a small letter. A circle with a dot: add a period. A loop and a line through a word: take it out. Tap each mark to hear it. Then find the mistake, tap it, and pick the mark that fixes it.",
  example: markRow(["capital", "lower", "period", "delete"]),
  items: proofItems(["capital", "lower", "period", "delete"], 4),
};
const proofB = {
  id: "g4-proof-b", grade: 4, level: 2, kind: "proof", title: "Proofread: More Marks", emoji: "📝",
  teach: "Four more <b>proofreading marks</b>: a <b>comma</b>, a <b>missing word</b>, a <b>new paragraph</b>, and <b>spelling</b>. Find the mistake, tap it, then pick its mark.",
  say: "Meet four more proofreading marks! A comma on a pointy arrow: add a comma. A pointy arrow with a word above it: a word is missing here. A backwards P: start a new paragraph. A circle around a word: fix the spelling. Tap each mark to hear it. Then find the mistake, tap it, and pick the mark.",
  example: markRow(["comma", "insert", "paragraph", "spell"]),
  items: proofItems(["comma", "insert", "paragraph", "spell"], 4),
};

export const UNIT_LEVELS = [storyOrder, storyOpen, opinionReasons, opinionLink, opinionOrder, poemRhyme, poemBeats, poemPattern, reportParts, reportStory, proofA, proofB];
