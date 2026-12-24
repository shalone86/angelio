// What questions.mjs draws. On its own, so the hub's test can read it without the drawing tool's packages.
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
};
