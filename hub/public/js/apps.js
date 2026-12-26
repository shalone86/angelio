// The apps on the hub. `path` = where it lives (angelio.org/<path>/); no path = coming soon.
// Keep in step with APPS in worker/index.js and the service bindings in wrangler.jsonc (npm test checks).

export const SUBJECTS = [
  { id: "math", title: "Math", emoji: "🔢", color: "#ff8a00" },
  { id: "language", title: "Reading & Writing", emoji: "📖", color: "#14a37f" },
  { id: "faith", title: "Watch & Sing", emoji: "🎵", color: "#ff7a59" },
  { id: "history", title: "History", emoji: "🗺️", color: "#7c5cff" },
  // the games have their own page (angelio.org/games/); the home page has a box with the Games app, today's game and more
  { id: "games", title: "Games", emoji: "🎮", color: "#e0453f", page: "/games/" },
];

export const APP_LIST = [
  {
    name: "PreK Math", path: "snap", subject: "math", grades: "PreK", emoji: "🧲",
    blurb: "PreK math: counting and snapping blocks, shapes, colors and sorting, patterns, and more or fewer.",
  },
  {
    name: "Regroup!", path: "regroup", subject: "math", grades: "Grades 1–5", emoji: "🔁",
    blurb: "Adding and taking away with trading: 10 ones make 1 ten. Watch the blocks move!",
  },
  {
    name: "Doubles", path: "doubles", subject: "math", grades: "Grades 1–5", emoji: "🪞",
    blurb: "Doubles and halves, multiplication and division, then area models, remainders, factors, order of operations and decimals.",
  },
  {
    name: "Grammar!", path: "grammar", subject: "language", grades: "Grades 1–5", emoji: "✏️",
    blurb: "Capitals, spaces, end marks, commas, and the parts of speech with Montessori symbols.",
  },
  {
    name: "Articulate", path: "articulate", subject: "language", grades: "All ages", emoji: "🗣️",
    blurb: "Speech practice: say the word, hear it back, and see which sounds came through.",
  },
  {
    name: "Fraction Feast", path: "fractions", subject: "math", grades: "Grades 1–5", emoji: "🥧",
    blurb: "Fair shares, halves to eighths, the number line, equal fractions and comparing.",
  },
  {
    name: "Maps & Grids", path: "maps", subject: "math", grades: "Grades K–5", emoji: "🗺️",
    blurb: "Directions, grid addresses, compass maps, polygons, symmetry, lines, angles, coordinates, and 3D volume.",
  },
  {
    name: "Measure, Time & Money", path: "measure", subject: "math", grades: "Grades K–5", emoji: "📏",
    blurb: "Rulers, clocks, coins and bills, pouring and weighing, graphs, and unit conversions, with a how-to video for every kind of question.",
  },
  {
    name: "Letter Lane", path: "letters", subject: "language", grades: "PreK–K", emoji: "🔤",
    blurb: "All 26 letters and their sounds, rhymes and beats, then short vowels, blending and building words, and little sentences.",
  },
  {
    name: "Read Aloud", path: "read", subject: "language", grades: "Grades 1–5", emoji: "📖",
    blurb: "Blends, endings, long vowels, bossy r, prefixes, Greek and Latin roots and more: sound out, spell, and read sentences that grow with each grade.",
  },
  {
    name: "Spelling", path: "spell", subject: "language", grades: "Grades 1–5", emoji: "🐝",
    blurb: "Hear a word and spell it: short vowels to magic e, vowel teams, the rules for endings, prefixes, homophones, guide words, and this week's words from school.",
  },
  {
    name: "Writing Skills", path: "write", subject: "language", grades: "Grades 1–5", emoji: "📝",
    blurb: "Build, fix, and type sentences on the keyboard, write friendly letters, organize paragraphs, summarize, and plan essays.",
  },
  {
    name: "Watch & Sing", path: "watch", subject: "faith", grades: "All ages", emoji: "🎵",
    blurb: "Catholic video lessons with little quizzes, and songs to sing along with.",
  },
  {
    name: "Candle Rack", path: "candles", subject: "games", grades: "All ages", emoji: "🕯️",
    blurb: "Keep church candles burning before Mass",
    say: "Candle Rack. Light the candles before Mass, keep the sanctuary lamp burning, and watch over the adoration chapel at night.",
  },
  {
    name: "Mass Usher", path: "usher", subject: "games", grades: "All ages", emoji: "🪑",
    blurb: "Seat families together before Mass",
    say: "Mass Usher. Welcome families at the doors, help people scoot down the pews, and seat every family together.",
  },
  {
    name: "Monastery Porter", path: "porter", subject: "games", grades: "All ages", emoji: "🚪",
    blurb: "Welcome guests at the monastery gate",
    say: "Monastery Porter. Listen to who knocks at the monastery door, welcome guests in, or kindly send others on their way.",
  },
  {
    name: "Saints Match", path: "match", subject: "games", grades: "All ages", emoji: "😇",
    blurb: "Pair Catholic saints with their signs",
    say: "Saints Match. Flip cards fast to pair Catholic saints and their symbols, build combos, and beat All Saints Rush.",
  },
  {
    name: "Garden Givers", path: "garden", subject: "games", grades: "All ages", emoji: "🥕",
    blurb: "Guard crops & pack Food Bank baskets",
    say: "Garden Givers. Shoo critters off the monastery garden and orchard, pick ripe produce, and deliver baskets to the food bank.",
  },
  {
    name: "Procession!", path: "procession", subject: "games", grades: "All ages", emoji: "🚩",
    blurb: "Clear the road & guide the procession",
    say: "Procession. Run ahead of the parish procession to fix potholes, light street lamps, and steer the parish safely down the road.",
  },
  {
    name: "Bell Tower", path: "belltower", subject: "games", grades: "All ages", emoji: "🔔",
    blurb: "Ring real hymns on the church bells",
    say: "Bell Tower. Copy the bells, ring real hymns on the ropes, then read them off the staff, floor by floor up the tower.",
  },
  {
    name: "Convent Kitchen", path: "kitchen", subject: "games", grades: "All ages", emoji: "🍳",
    blurb: "Prep & cook saint-inspired feast meals",
    say: "Convent Kitchen. Help the sisters cook the parish dinner: chop, measure, cook, and serve warm meals inspired by the saints.",
  },
  {
    // lives inside Watch & Sing (it uses the 3D lessons' places), so it has a page (`href`) and no `path`
    name: "Which Way, Lord?", href: "/watch/which-way/", icon: "/watch/which-way/icon.svg", subject: "games", grades: "All ages", emoji: "🛤️",
    blurb: "Live a whole life & find your calling",
    say: "Which Way, Lord? Grow up, choose a job, and follow the road God made for you, all the way home to Heaven.",
  },
  { name: "Catholic History", subject: "history", grades: "All ages", emoji: "⛪", blurb: "Saints, the early Church and the great moments, on drag-and-drop timelines." },
];
