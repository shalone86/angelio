# Spelling: sentences for 1st to 3rd grade words

**Status:** done Dec 21, 2026. All 248 words (250 entries; *truck* and *turtle* are in two lessons) of 1st to 3rd grade have a sentence. Tests pass.
**Next step:** the owner skims the tables below. To change one, edit the word's entry in `apps/spell/public/js/spelling.js` (the 3rd item of a pattern word, the 6th of a rule word), run `npm test`, bump `apps/spell/public/sw.js` VERSION.

## How it is used in play (same as 4th/5th grade)

Each question hears the word, then its sentence ("Which one spells pig? The pig rolls in the mud."), and the screen shows the sentence with a blank where the word goes (filled in once it is right). 🔊 plays word + sentence again. Word lists and game rules are unchanged.

![sentence with a blank](spell-sentences-g1.png)

More shots: [2nd grade](spell-sentences-g2.png), [3rd grade](spell-sentences-g3.png), [3rd silent letters](spell-sentences-g3b.png), [1st plurals](spell-sentences-g1b.png).

**Where it lives:** in the repo only (`spelling.js`). The Studio holds only Watch & Sing's library and the Letter Lane / Read Aloud lessons, not Spelling words, so nothing overwrites these.

**Rules the test (`apps/spell/test/spelling.test.js`) enforces:** 4 to 9 words, capital, end mark, no contractions, the word exactly once as a whole word, no other word from the same lesson in the sentence, no duplicate sentences.
Homophones (bee, feet, rain, pray, hay, rose, night, light, sun, knee) have sentences that only fit the spelled word.

## Sentences


### 1st Grade

**Short a and i**

| word | sentence |
|---|---|
| cat | Our cat purrs on my lap. |
| hat | Dad wears a hat on his head. |
| bat | A bat sleeps upside down in the cave. |
| map | Dad looked at the map to find the road. |
| pan | Mom fries an egg in the pan. |
| van | We rode in the big van to church. |
| jam | I spread red jam on my toast. |
| bag | She packed her lunch in a bag. |
| pig | The pig rolls in the mud. |
| pin | Mom put a pin in the cloth. |
| fin | The shark has a big fin on its back. |
| lip | She has a small bump on her lip. |
| six | Four plus two is six. |
| kid | The kid waved at her mom. |

**Short o, u and e**

| word | sentence |
|---|---|
| dog | Our dog wags his tail. |
| fox | The red fox runs through the woods. |
| box | Put your toys in the box. |
| pot | Water boils in the pot on the stove. |
| mop | Dad wipes the wet floor with a mop. |
| sun | The sun shines in the sky and warms us. |
| bus | We ride the yellow bus to school. |
| bug | A tiny bug crawled on the leaf. |
| cup | Pour some milk into your cup. |
| nut | The squirrel found a nut to eat. |
| bed | I sleep in my warm bed at night. |
| hen | The hen sits on her eggs. |
| ten | Five plus five makes ten. |
| web | A spider spun a web in the corner. |
| jet | A jet zoomed across the sky. |
| net | Dad scooped the fish out with a net. |

**ck, ll, ss, ff**

| word | sentence |
|---|---|
| duck | The duck quacks by the pond. |
| sock | My foot is warm inside my sock. |
| rock | I picked up a smooth rock from the creek. |
| lock | Dad turned the key in the lock. |
| truck | A big truck hauls sand to the farm. |
| bell | The church bell rings on Sunday. |
| hill | The sled slid down the snowy hill. |
| doll | She rocked her doll to sleep. |
| dress | Mom wore a blue dress to church. |
| kiss | Mom gave me a kiss goodnight. |
| grass | The cows eat green grass. |
| cliff | Waves crashed against the tall cliff by the sea. |

**sh, ch, th**

| word | sentence |
|---|---|
| ship | A big ship sails across the sea. |
| shell | I found a pretty shell at the beach. |
| fish | A fish swims in the water. |
| dish | Please set a clean dish on the table. |
| chick | The little chick peeps for its mom. |
| chip | Each cookie has a chocolate chip. |
| lunch | We eat lunch at noon. |
| bath | The baby splashes in the bath. |
| moth | A moth flew to the light. |
| math | I add numbers in math class. |

**Blends at the start**

| word | sentence |
|---|---|
| frog | The frog hops into the pond. |
| flag | A flag waves on the tall pole. |
| drum | He hits the drum with sticks. |
| crab | A crab walks sideways on the sand. |
| sled | We slide down the hill on a sled. |
| stop | Cars must stop at a red light. |
| plug | Put the plug into the wall. |
| swim | We swim in the lake on hot days. |
| clock | The clock on the wall says noon. |
| truck | A big truck hauls sand to the farm. |
| brick | The wall is made of hard red brick. |

**Blends at the end**

| word | sentence |
|---|---|
| hand | I wave my hand to say hello. |
| gift | Mom wrapped a gift for my birthday. |
| milk | A cow gives us milk. |
| tent | We slept in a tent under the stars. |
| lamp | Turn on the lamp to read. |
| nest | A bird sits on her nest. |
| mask | He wore a mask at the party. |
| pond | Ducks float on the quiet pond. |
| raft | We floated down the river on a raft. |
| camp | We sing songs by the fire at camp. |

**Adding -s or -es**

| word | sentence |
|---|---|
| cats | Two cats curled up by the fire. |
| dogs | Dogs bark at the mailman. |
| pigs | Pigs oink and roll in the mud. |
| cups | Set three cups on the table. |
| hens | The hens lay eggs in the nest. |
| bugs | Tiny bugs crawl in the dirt. |
| boxes | We packed our books in boxes. |
| foxes | Foxes have bushy tails and sharp ears. |
| dishes | I help dry the dishes after supper. |
| buses | Yellow buses line up at school. |
| lunches | The children opened their lunches at noon. |
| brushes | The painter dipped her brushes in blue paint. |

**Adding -ing and -ed**

| word | sentence |
|---|---|
| fishing | Dad is fishing with a hook and line. |
| singing | The birds are singing in the trees. |
| reading | Grandpa is reading a book to me. |
| jumping | The frog is jumping from rock to rock. |
| sleeping | The baby is sleeping in her crib. |
| rained | Yesterday it rained and we stayed inside. |
| kicked | He kicked the ball into the net. |
| washed | I washed my hands with soap and water. |
| cleaned | She cleaned her room and put toys away. |
| cooked | Dad cooked eggs on the stove. |

### 2nd Grade

**Magic e**

| word | sentence |
|---|---|
| cake | We lit the candles on the cake. |
| kite | The kite flew high in the wind. |
| bone | The dog chewed on a bone. |
| rose | A red rose smells sweet in the garden. |
| five | A hand has five fingers. |
| snake | A snake slid through the grass. |
| home | We drove home after Mass. |
| cube | An ice cube melts in warm water. |
| skate | She tied the lace on her skate. |
| grape | A purple grape is round and sweet. |
| smile | Her happy smile made us all glad. |

**ai and ay**

| word | sentence |
|---|---|
| rain | Wet drops of rain fell from the sky. |
| snail | A snail moves slowly with its shell. |
| train | The train rolls down the track. |
| nail | Dad hit the nail with a hammer. |
| brain | You think with your brain. |
| chain | The chain on my bike came off. |
| play | Let us play ball at recess. |
| pray | Let us pray before we eat. |
| hay | The cows eat hay in the barn. |
| clay | I shaped the wet clay into a bowl. |
| day | Monday is the first day of school. |

**ee and ea**

| word | sentence |
|---|---|
| bee | A bee buzzes from flower to flower. |
| tree | Birds build nests in the tall tree. |
| sheep | A sheep has thick, soft wool. |
| feet | Take off your shoes and wiggle your feet. |
| teeth | Brush your teeth in the morning. |
| wheel | The wagon has a broken wheel. |
| leaf | A red leaf floated on the pond. |
| peach | A ripe peach is juicy and sweet. |
| seal | The seal clapped its flippers and barked. |
| eagle | An eagle soars high above the mountain. |

**oa and ow**

| word | sentence |
|---|---|
| boat | We sailed in a small boat. |
| goat | The goat gave us fresh milk. |
| soap | Wash your hands with soap. |
| float | A cork can float on water. |
| loaf | Mom baked a loaf of bread. |
| snow | Soft white snow covers the hill. |
| crow | A black crow cawed from the fence. |
| blow | Take a deep breath and blow out the candle. |
| glow | Fireflies glow in the dark. |
| grow | Seeds grow into plants. |

**igh and y**

| word | sentence |
|---|---|
| night | The moon comes out at night. |
| light | Turn on the light so we can see. |
| flight | Our plane flight took two hours. |
| bright | The sun is very bright today. |
| fly | Birds can fly because they have wings. |
| sky | Stars twinkle in the dark sky. |
| cry | A baby may cry when she is hungry. |
| spy | A spy looks and listens in secret. |
| fry | Mom will fry an egg in a pan. |

**y at the end says ee**

| word | sentence |
|---|---|
| baby | The tiny baby sleeps in a crib. |
| puppy | The puppy licked my face. |
| bunny | A bunny nibbles a carrot. |
| candy | He gave me a piece of candy. |
| pony | She rode the pony around the ring. |
| kitty | The kitty purrs in my lap. |
| penny | A penny is worth one cent. |
| happy | I feel happy when Dad is home. |
| daisy | A daisy has white petals and a yellow middle. |

**ar, or, er, ir, ur**

| word | sentence |
|---|---|
| car | Dad drives the car to church. |
| star | A bright star shone over the stable. |
| shark | A shark has sharp teeth. |
| corn | We ate sweet corn at supper. |
| fork | Use your fork to eat peas. |
| storm | Thunder rolled during the storm. |
| fern | A fern has green, feathery leaves. |
| spider | The spider spun a web. |
| tiger | A tiger has orange and black stripes. |
| bird | A bird sang in the tree. |
| girl | The girl skipped down the path. |
| shirt | I put a clean shirt on. |
| turtle | A turtle hides in its shell. |
| nurse | The nurse helped the sick child. |
| purse | Mom keeps her keys in her purse. |

**oi, oy, ou, ow**

| word | sentence |
|---|---|
| coin | I put a coin in the bank. |
| oil | Mom poured oil in the pan. |
| soil | Plant the seed in the soil. |
| boy | The boy kicked the ball. |
| toy | My baby brother loves his toy. |
| cloud | A white cloud floated by. |
| house | Our house has a red door. |
| mouse | A mouse nibbled the cheese. |
| cow | A cow says moo. |
| owl | An owl hoots in the night. |
| crown | The king wore a gold crown. |
| clown | The clown made us laugh. |

**tch and dge**

| word | sentence |
|---|---|
| catch | Try to catch the ball. |
| patch | Mom sewed a patch on my jeans. |
| sketch | She made a sketch of the barn. |
| watch | Please watch the baby bird hop. |
| stitch | Grandma sewed each stitch by hand. |
| bridge | The truck drove across the bridge. |
| badge | The helper wore a badge on his shirt. |
| judge | The judge listens to both sides. |
| fudge | Grandpa made chocolate fudge for us. |

### 3rd Grade

**Drop the e**

| word | sentence |
|---|---|
| riding | She is riding her bike down the road. |
| baking | Mom is baking bread. |
| smiling | The baby is smiling at me. |
| dancing | They are dancing at the wedding. |
| skating | We are skating on the frozen pond. |
| hiking | Dad is hiking up the mountain. |
| waving | The children are waving goodbye. |
| sliding | She is sliding down the playground slide. |
| smiled | She smiled when she saw the puppy. |
| baked | Yesterday Mom baked a pie. |

**Double the last letter**

| word | sentence |
|---|---|
| running | The boys are running a fast race. |
| hopping | She is hopping on one foot. |
| swimming | We are swimming laps in the pool. |
| sitting | Grandpa is sitting in his chair. |
| digging | The puppy is digging a hole with its paws. |
| clapping | The crowd is clapping their hands. |
| shopping | Mom is shopping at the market for bread. |
| hugging | The sisters are hugging each other tight. |
| stopped | The bus stopped at the red light. |
| hugged | Yesterday I hugged my grandma goodbye. |

**Change y to i**

| word | sentence |
|---|---|
| babies | The babies are all taking a nap. |
| puppies | The puppies drink milk from their mother. |
| berries | We picked ripe berries in the field. |
| bunnies | Little bunnies hide in the tall grass. |
| flies | Two flies buzzed around the fruit. |
| cried | The baby cried when she was hungry. |
| fried | Dad fried the eggs in a pan. |
| toys | My little sister shares her toys with me. |
| keys | Dad lost his car keys. |
| played | We played tag at the park. |

**f to ves**

| word | sentence |
|---|---|
| leaves | Red and gold leaves fall in autumn. |
| wolves | Wolves howl at the moon. |
| knives | Be careful with the sharp knives. |
| shelves | The books sit on the shelves. |
| loaves | Mom baked two loaves of bread. |
| elves | In the story, elves make tiny shoes. |
| scarves | We wear warm scarves in winter. |
| halves | Cut the apple into two halves. |

**Silent letters: kn, wr, mb**

| word | sentence |
|---|---|
| knife | Use a knife to cut the bread. |
| knee | I scraped my knee when I fell. |
| kneel | We kneel to pray at Mass. |
| wrench | Dad fixed the pipe with a wrench. |
| wrist | A watch fits on your wrist. |
| wreath | A wreath hangs on our door at Christmas. |
| thumb | The baby sucks her thumb. |
| climb | Monkeys climb up the tall tree. |
| comb | Use a comb to fix your hair. |
| lamb | The lamb follows the shepherd. |
| crumb | A crumb of bread fell on the floor. |

**-tion, -ture, -le**

| word | sentence |
|---|---|
| station | The train stopped at the station. |
| lotion | Rub the lotion on your dry hands. |
| picture | Draw a picture of the farm. |
| nature | We enjoy nature on our hike. |
| candle | A candle burns on the altar. |
| apple | Eat an apple every day. |
| turtle | A turtle hides in its shell. |
| puzzle | We put the puzzle together. |
| bottle | Baby drinks milk from a bottle. |
| table | We set the table for supper. |

## 4th/5th grade sentences that break the rules (listed, not changed)

**Fewer than 4 words** (the same rule as above): Turn the page. · Wash your face. · Sharpen your pencil. · Firefighters rescue people. · Please read quietly. · Keep the receipt. · Lights, camera, action! · Grandpa loves gardening. · What happened next? · Always be honest.

**Contractions** (let's, don't, I've, I'm, it's): "I've had enough, thank you." (enough) · "I yawn when I'm sleepy." (yawn) · "Let's draw a horse." (draw) · "Let's dance to the music." (dance) · "Let's unpack the car." (unpack) · "Let's weigh the apples." (weigh) · "It's okay to disagree kindly." (disagree) · "Don't break the eggs." (break) · "Don't mention the surprise!" (mention) · "Please don't waste food." (waste)

**Another word from the same lesson also fits the blank:**
- helpful: "Thank you for being helpful." (careful, thankful fit)
- happiness: "Her smile was full of happiness." (kindness fits)
- slowly: "The turtle walks slowly." / quietly: "Please read quietly." (each fits the other)
- addition: "We practice addition in math." and division: "We are learning division." (each fits the other)

**Meaning not plain:** "Lights, camera, action!" (action) · "Keep the receipt." (receipt)

**Not quite wholesome-calm:** "The ghost story was not scary." (ghost)
