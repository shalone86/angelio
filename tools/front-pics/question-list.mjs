// What questions.mjs draws. On its own, so the hub's test can read it without the drawing tool's packages.
import { WORD_QUESTIONS } from "./word-pics.mjs";
/** name: the picture in draw.mjs's one-line words. */
export const QUESTIONS = {
  snap: {
    elephant: "elephant~-30", jar: "jar", door: "door~-10", window: "window~-8", tv: "tv~-8", kite: "kite~-6", ball: "soccer-ball", scissors: "scissors~-8", magnet: "magnet~-14",
    scale: "scale~-10", palette: "palette~-8", puzzle: "puzzle-piece~-14", target: "target~-16", rainbow: "rainbow~-8", think: "boy-think bubble(?)", apple: "apple", flower: "flower~-10", cookie: "cookie~-12",
    pizza: "pizza-slice~-8", egg: "plain-egg", tent: "pointed-tent~-5", clock: "clock(3,0)", gift: "present~-4", star: "shape(star,gold)", heart: "shape(heart,red)", duck: "duck", fish: "fish", car: "car",
    bee: "bumblebee~-35", tree: "fruit-tree", chick: "chick", basket: "basket", bridge: "footbridge", shapes: "shape(rhombus,blue)", ten: '"10"/blue', numbers: '"123"/blue', equals: '"="/green',
    mix: "block(green,3) block(purple,2)", pattern: "block(red,1) block(blue,1) block(red,1)", "pattern-long": "block(red,1) block(blue,1) block(blue,1) block(red,1)",
    // the answers' shapes, in every color a question can ask for
    ...Object.fromEntries(["circle", "square", "triangle", "rectangle", "star", "heart", "oval", "diamond"].flatMap((s) => ["red", "blue", "yellow", "green", "orange", "purple"]
      .map((c) => [`${s}-${c}`, `shape(${s},${c === "yellow" ? "gold" : c})~0`]))),
    // longer and shorter: the picture's width goes with the length, so they're equally thick
    ...Object.fromEntries([["pencil", "long-pencil"], ["snake", "long-snake"]].flatMap(([n, f]) => [[100, 80], [60, 48], [35, 28]].map(([p, L]) => [`${n}-${p}`, [`${f}(${L})@0.15~0`, Math.round(5.6 * p), 72]]))),
    // sorting by color: each basket is the color that goes in it
    ...Object.fromEntries(["red", "blue", "yellow", "green", "orange", "purple"].map((c) => [`basket-${c}`, `color-basket(${c === "yellow" ? "gold" : c})~-24`])),
    // the hosts: one for each topic
    "host-numbers": "bear~-24", "host-shapes": "cat~-28", "host-colors": "rabbit~-28", "host-patterns": "songbird~-28", "host-compare": "elephant~-28", "host-twenty": "sheep~-28", "host-estimate": "squirrel~-28",
    "block-blue": "block(blue,1)", "block-yellow": "block(gold,1)",
  },
  fractions: {
    pizza: "pizza-slice~-8", pie: "berry-pie", balloon: "party-balloon", bread: "braided-loaf~-60", palette: "palette~-8", "cake-slice": "cake-slice~-14", numbers: '"123"/blue', ruler: "ruler(4)", equals: '"="/green', donut: "donut~-18", scale: "scale~-10",
    times: '"×"/purple', plus: '"+"/green', minus: '"-"/red', divide: '"÷"/blue', puzzle: "puzzle-piece~-14", again: "pie(4,1) pie(4,1)", hundred: '"100"/blue', milk: "milk-jug", loaf: "lent-loaf", squares: "grid(4,4,green,3,white)", cookie: "cookie~-12",
    chocolate: "chocolate-bar~-14", smoothie: "smoothie~-10", book: "open-book~-14", pancakes: "pancake-stack", cake: "strawberry-cake", sunflower: "sunflower", sandwich: "sandwich", brownies: "brownies", ribbon: "ribbon~-10", granola: "granola-bar~-18", scissors: "scissors~-8",
    // the hosts: one for each grade
    "host-chick": "chick~-28", "host-fox": "fox~-32", "host-owl": "owl~-18", "host-eagle": "eagle~-14", "host-lion": "lion~-28",
  },
  maps: {
    church: "latin-parish", school: "town-house-long ^hand-bell@.35", tree: "fruit-tree", books: "book-stack~-20", home: "cottage", bakery: "bread-basket", dog: "dog~-28", cat: "cat-b~-28", rabbit: "rabbit", frog: "frog", turtle: "turtle", bee: "bumblebee~-35", apple: "apple",
    star: "shape(star,gold)", balloon: "party-balloon", carrot: "carrot", bone: "bone~-14", strawberry: "strawberry", owl: "owl~-18", fish: "fish", flower: "blossom~-18", compass: "compass~-14", footprints: "footprints~-8", rhombus: "shape(rhombus,blue)", butterfly: "butterfly~-8",
    map: "old-sea-map", pin: "map-pin", ruler: "ruler(4)", palette: "palette~-8", pentagon: "shape(pentagon,purple)", mirror: "mirror(heart)", dice: "dice~-24", "magnifying-glass": "magnifying-glass~-14", angle: "angle(60)", ray: "lines(ray)", trapezoid: "shape(trapezoid,green)", protractor: "angle(120,green)", sparkles: "sparkles~-18", spinner: "spinner(3,1)",
    target: "target~-16", cubes: "cubes(2,2,2)", marble: "shape(circle,red)", octagon: "shape(octagon,red)",
    // the hosts: one for each grade
    "host-duck": "duck~-28", "host-horse": "horse-c~-30", "host-giraffe": "giraffe~-35", "host-beaver": "beaver~-25",
  },
  measure: {
    "ruler": 'ruler(4)', "pencil": 'pencil(gold)~-14', "ball": 'soccer-ball', "star": 'shape(star,gold)', "apple": 'apple', "feather": 'feather', "sandwich": 'sandwich', "book": 'open-book~-14', "palette": 'palette~-8', "scale": 'scale~-10', "chick": 'chick', "stopwatch": 'stopwatch~-14', "pineapple": 'pineapple', "door": 'door~-10', "ladybug": 'ladybug~-34', "books": 'book-stack~-20', "shopping-cart": 'shopping-cart~-28', "bar-graph": 'bars(3,5,2,4)', "tools": 'ruler(2) stopwatch~-10', "rocket": 'rocket', "paperclip": 'paperclip~-14', "candy": 'candy~-14', "bread": 'braided-loaf~-60', "child": 'boy', "couch": 'couch~-20', "watermelon": 'watermelon', "strawberry": 'strawberry', "elephant": 'elephant~-30', "mouse": 'mouse~-28', "balloon": 'party-balloon', "cake": 'strawberry-cake', "circus-tent": 'circus-tent', "car": 'car', "kite": 'kite~-6', "school": 'town-house-long ^hand-bell@.35', "bus": 'bus', "coin": 'coin(10)', "purse": 'coin-purse', "clock-one": 'clock(1,0)', "tall-clock": 'tall-clock~-14', "calendar": 'calendar(12)', "magnifying-glass": 'magnifying-glass~-14', "dollar": 'bill(1)', "alarm-clock": 'alarm-clock~-14', "footprints": 'footprints~-8', "numbers": '"123"/blue', "receipt": 'receipt~-14', "line-plot": 'plot(1,3,2)', "measuring-cup": 'measuring-cup~-10', "squares": 'grid(4,4,green)', "units": 'ruler(2) measuring-cup~-10', "jug-and-cup": 'milk-jug measuring-cup~-10', "schedule": 'calendar(20)', "bars-down": 'bars(5,4,2)', "plus": '"+"/green', "bars-up": 'bars(2,3,5)', "target": 'target~-16', "pin": 'map-pin', "cookie": 'cookie~-12', "think": 'boy-think bubble(?)', "sun": 'sun', "moon": 'shape(moon,gold)', "compass": 'compass~-14',
    // the hosts: one for each grade
    "host-mouse": "mouse~-28", "host-donkey": "riding-donkey~-28", "host-goose": "goose-b~-28", "host-pig": "pig~-28",
  },
  grammar: {
    "chick": 'chick', "fox": 'fox~-32', "owl": 'owl~-18', "eagle": 'eagle~-14', "lion": 'lion~-28', "noun-verb": 'shape(triangle,black) shape(circle,red)', "noun": 'shape(triangle,black)', "bubble": 'bubble(Hi!)', "verb": 'shape(circle,red)', "adjective": 'shape(triangle,blue)', "pronoun": 'shape(triangle,purple)', "adverb": 'shape(circle,orange)', "preposition": 'shape(crescent,green)', "conjunction": 'shape(bar,pink)', "puzzle": 'puzzle-piece~-14', "capital": '"A"/red "a"/blue', "pointing-hand": 'pointing-hand~-14', "traffic-light": 'traffic-light~-14', "boy": 'boy', "footprints": 'footprints~-8', "apple": 'apple', "girl2": 'girl2', "shining-star": 'shooting-star', "train": 'train', "temple": 'greek-temple', "scissors": 'scissors~-8', "butterfly": 'butterfly', "hourglass": 'hourglass', "mouse": 'mouse~-28', "scale": 'scale~-10', "trumpet": 'trumpet~-14', "theater-masks": 'theater-masks', "bell": 'hand-bell', "school-bag": 'school-bag', "girl-run": 'girl-walk', "boy-walk": 'boy-walk', "name-tag": 'name-tag', "pencil": 'pencil(gold)~-14', "magnifying-glass": 'magnifying-glass~-14', "trophy": 'trophy', "crane": 'builders-crane', "dog": 'dog~-28', "friends": 'boy girl2', "chain-links": 'chain-links', "ruler": 'ruler(4)', "calendar": 'calendar(12)', "envelope": 'envelope', "page": 'page(5)', "medal": 'medal~-14', "mailbox": 'mailbox~-28', "sentence-blocks": 'block-tower', "crown": 'wedding-crown', "road-barrier": 'road-barrier', "bridge": 'footbridge', "ear": 'ear', "turtle": 'turtle', "target": 'target~-16', "tall-clock": 'tall-clock~-14', "think": 'boy-think bubble(?)', "socks": 'socks', "hand": 'hand-open', "books": 'book-stack~-20', "girl": 'girl', "ball": 'soccer-ball', "question": '"?"/purple', "sunrise": 'sunrise', "moon": 'shape(moon,gold)', "sun": 'sun', "back": '←', "songbird": 'songbird~-28', "cottage": 'cottage', "chair": 'study-armchair', "cake": 'strawberry-cake', "present": 'present~-4', "strawberry": 'strawberry', "mountain": 'snowy-mountain', "star": 'shape(star,gold)', "bricks": 'cubes(4,3,1,red)', "dice": 'dice~-24',
    // the hosts: one for each grade
    "host-penguin": "penguin~-28", "host-parrot": "parrot~-28", "host-deer": "deer~-28", "host-wolf": "wolf~-28", "host-swan": "swan~-28",
  },
  regroup: {
    "frog": 'frog', "fox": 'fox~-32', "whale": 'whale', "rocket": 'rocket', "coin": 'coin(10)', "plus-minus": '"+-"/blue', "hand": 'hand-open', "sun-cloud": 'sun-cloud', "think": 'boy-think bubble(?)', "pin": 'map-pin', "puzzle": 'puzzle-piece~-14', "magnifying-glass": 'magnifying-glass~-14', "book": 'open-book~-14', "trophy": 'trophy', "plus": '"+"/green', "minus": '"-"/red', "turtle": 'turtle', "owl": 'owl~-18', "boots": 'boots', "greater-less": '"<>"/green', "ten": '"10"/blue', "scale": 'scale~-10', "rabbit": 'rabbit~-28', "elephant": 'elephant~-30', "target": 'target~-16', "balloon": 'party-balloon', "numbers": '"123"/blue', "dice": 'dice~-24', "calendar": 'calendar(12)', "shining-star": 'shooting-star',
    // the hosts: one for each grade
    "host-monkey": "monkey~-28", "host-otter": "otter~-28", "host-panda": "panda~-28", "host-zebra": "zebra~-28", "host-dolphin": "dolphin~-28",
  },
  doubles: {
    "mirror": 'mirror(heart)', "cookie": 'cookie~-12', "basket": 'basket', "box": 'cardboard-box', "place-setting": 'place-setting~-10', "chocolate": 'chocolate-bar~-14', "shining-star": 'shooting-star', "frog": 'frog', "butterfly": 'butterfly', "scissors": 'scissors~-8', "rocket": 'rocket', "triangle": 'shape(triangle,orange)', "ladybug": 'ladybug~-34', "magnifying-glass": 'magnifying-glass~-14', "nest": 'nest', "puzzle": 'puzzle-piece~-14', "trophy": 'trophy', "think": 'boy-think bubble(?)', "bus": 'bus', "present": 'present~-4', "key": 'key', "truck": 'toy-truck', "candy": 'candy~-14', "rosary": 'big-rosary~-10', "squares-blue": 'grid(3,4,blue)', "lightning": 'lightning~-14', "ten": '"10"/blue', "abacus": 'abacus~-16', "bear": 'bear~-24', "eagle": 'eagle~-14', "bricks": 'cubes(4,3,1,red)', "squares-orange": 'grid(3,4,orange)', "castle": 'castle', "target": 'target~-16', "page": 'page(5)', "slide": 'slide', "pancakes": 'pancake-stack', "crown": 'wedding-crown', "candle": 'beeswax-candle~-12', "holy-card": 'holy-card~-14', "apple": 'apple', "music": 'music', "grapes": 'grapes', "books": 'book-stack~-20', "ribbon": 'ribbon~-10', "ball": 'soccer-ball', "pumpkin": 'pumpkins', "pencil": 'pencil(gold)~-14', "fox": 'fox~-32', "owl": 'owl~-18', "strawberry": 'strawberry', "zero": '"0"/blue', "shamrock": 'shamrock', "dice": 'dice~-24', "rainbow": 'rainbow~-8', "octopus": 'octopus', "bowling": 'bowling~-16', "clock-twelve": 'clock(12,0)', "plus": '"+"/green', "minus": '"-"/red', "book": 'open-book~-14',
    // the hosts: one for each grade
    "host-frog": "frog~-28", "host-dog": "dog~-28", "host-cow": "cow~-28", "host-goat": "goat~-28", "host-octopus": "octopus",
  },
  ...WORD_QUESTIONS, // Letters, Read, Spell and Write: word-pics.txt
};
