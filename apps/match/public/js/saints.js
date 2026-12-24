// The saints in Saints Match (apps/match): 6 per stage across 6 stages (36 saints).
// Every stage keeps 3 male + 3 female parity except The Apostles (6 male).
// Each saint has a bespoke voxel slug (`saint-<id>-idle`) plus recolored stand-ins from currently uploaded
// voxel people (`priest-idle`, `east-priest-idle`, `man-walk`, `woman-walk`, etc.) and a unique symbol
// for Saint <-> Symbol matches. Pure data: no DOM.

const robe = (shirt, hair, skin, { belt = "#4a2c1a", shoes = "#1b1410", dress = shirt, eyes = "#2a1a10" } = {}) => ({
  hair, skin, eyes, shirt, dress, belt, shoes,
});

export const SAINTS = [
  // ── Stage 1: The Apostles (6M) ──
  {
    id: "peter", slug: "saint-peter", name: "St. Peter", short: "Peter", stage: "apostles", sex: "m",
    symbol: "🗝️", symbolLabel: "Keys", clue: "Keys of the Kingdom",
    blurb: "Jesus gave Peter the keys of the Kingdom!",
    cardBg: "#e8eefc", fallbacks: ["grandfather-idle", "priest-idle"],
    look: robe("#e3b341", "#ece9e2", "#e2b085", { belt: "#1f3a5f", dress: "#2e5fa8" }),
    note: "Keys in hand, yellow and blue cloak, white beard and hair.",
  },
  {
    id: "paul", slug: "saint-paul", name: "St. Paul", short: "Paul", stage: "apostles", sex: "m",
    symbol: "⚔️", symbolLabel: "Sword", clue: "Sword of the Spirit",
    blurb: "Paul traveled everywhere teaching about Jesus.",
    cardBg: "#fbe7e5", fallbacks: ["man-beard-walk", "priest-idle", "man-walk"],
    look: robe("#c8262f", "#2e1d12", "#cf9a6c", { belt: "#1b1410", dress: "#2f8a4c" }),
    note: "Holding a small sword and a scroll or book, dark beard.",
  },
  {
    id: "andrew", slug: "saint-andrew", name: "St. Andrew", short: "Andrew", stage: "apostles", sex: "m",
    symbol: "✖️", symbolLabel: "X-Cross", clue: "Saltire Cross",
    blurb: "Andrew was a fisherman and Peter's brother.",
    cardBg: "#e4f2f4", fallbacks: ["east-priest-idle", "grandfather-idle"],
    look: robe("#2e5fa8", "#b3b0aa", "#efc6a0", { belt: "#4a2c1a" }),
    note: "X-shaped cross, fisherman robe.",
  },
  {
    id: "john", slug: "saint-john", name: "St. John", short: "John", stage: "apostles", sex: "m",
    symbol: "🦅", symbolLabel: "Eagle", clue: "Gospel Eagle",
    blurb: "John wrote the fourth Gospel and cared for the Virgin Mary.",
    cardBg: "#eef7e6", fallbacks: ["server-idle", "man-walk"],
    look: robe("#2f8a4c", "#8a3b1e", "#f6d7b8", { dress: "#c8262f" }),
    note: "Youthful face, green tunic and red cloak, holding a scroll.",
  },
  {
    id: "james", slug: "saint-james", name: "St. James", short: "James", stage: "apostles", sex: "m",
    symbol: "🐚", symbolLabel: "Shell", clue: "Pilgrim Shell",
    blurb: "Pilgrims carry St. James's scallop shell on their way!",
    cardBg: "#fcf1df", fallbacks: ["man-walk", "grandfather-idle"],
    look: robe("#7a5a3a", "#4a2c1a", "#cf9a6c", { belt: "#e3b341" }),
    note: "Pilgrim hat and cloak with a white shell.",
  },
  {
    id: "thomas", slug: "saint-thomas", name: "St. Thomas", short: "Thomas", stage: "apostles", sex: "m",
    symbol: "📐", symbolLabel: "Square", clue: "Builder's Square",
    blurb: "Thomas traveled all the way to India sharing the faith.",
    cardBg: "#f2eafb", fallbacks: ["man-walk", "priest-idle"],
    look: robe("#6b3fa0", "#1b1410", "#9a6442", { belt: "#e3b341" }),
    note: "Carpenter's ruler or L-square in hand.",
  },

  // ── Stage 2: Early Church (3M + 3F) ──
  {
    id: "augustine", slug: "saint-augustine", name: "St. Augustine", short: "Augustine", stage: "early", sex: "m",
    symbol: "❤️‍🔥", symbolLabel: "Flame Heart", clue: "Restless Heart",
    blurb: "Augustine wrote, Our hearts are restless until they rest in God.",
    cardBg: "#fde9e3", fallbacks: ["bishop-idle", "priest-mass-idle", "priest-idle"],
    look: robe("#2e1d12", "#4a2c1a", "#b97f55"), vestment: "#c8262f",
    note: "Bishop's hat (mitre), red or dark robe, holding a bright red heart.",
  },
  {
    id: "clement", slug: "saint-clement", name: "St. Clement", short: "Clement", stage: "early", sex: "m",
    symbol: "⚓", symbolLabel: "Anchor", clue: "Hope Anchor",
    blurb: "Clement was an early pope whose sign is a golden anchor of hope.",
    cardBg: "#e3effa", fallbacks: ["bishop-idle", "priest-mass-idle", "grandfather-idle"],
    look: robe("#f4efe2", "#d8d4cc", "#efc6a0"), vestment: "#f4efe2",
    note: "White and gold bishop robes with an anchor.",
  },
  {
    id: "ignatius", slug: "saint-ignatius", name: "St. Ignatius", short: "Ignatius", stage: "early", sex: "m",
    symbol: "🦁", symbolLabel: "Lion", clue: "Brave Lion",
    blurb: "Ignatius loved Jesus bravely as bishop of Antioch.",
    cardBg: "#fdf3dc", fallbacks: ["bishop-idle", "east-priest-phelonion-idle", "east-priest-idle"],
    look: robe("#c8262f", "#8f8f8f", "#cf9a6c"), vestment: "#c8262f",
    note: "Early Eastern bishop in red vestments.",
  },
  {
    id: "perpetua", slug: "saint-perpetua", name: "St. Perpetua", short: "Perpetua", stage: "early", sex: "f",
    symbol: "🪜", symbolLabel: "Ladder", clue: "Heavenly Ladder",
    blurb: "Perpetua dreamed of a shining ladder reaching up to heaven.",
    cardBg: "#f9ebff", fallbacks: ["woman-walk"],
    look: robe("#6b3fa0", "#1b1410", "#9a6442", { belt: "#e3b341" }),
    note: "North African tunic and veil in purple and gold.",
  },
  {
    id: "agnes", slug: "saint-agnes", name: "St. Agnes", short: "Agnes", stage: "early", sex: "f",
    symbol: "🐑", symbolLabel: "Lamb", clue: "Little Lamb",
    blurb: "Agnes stayed gentle and brave; her name sounds like lamb.",
    cardBg: "#eaf7ee", fallbacks: ["child-girl-walk", "woman-walk"],
    look: robe("#f4efe2", "#6b4226", "#f6d7b8", { belt: "#2f8a4c", dress: "#f4efe2" }),
    note: "Young girl in a white tunic holding a tiny white lamb.",
  },
  {
    id: "helena", slug: "saint-helena", name: "St. Helena", short: "Helena", stage: "early", sex: "f",
    symbol: "✝️", symbolLabel: "Cross", clue: "The True Cross",
    blurb: "Empress Helena searched Jerusalem and found the True Cross.",
    cardBg: "#f4eefc", fallbacks: ["grandmother-idle", "woman-walk"],
    look: robe("#6b3fa0", "#ece9e2", "#e2b085", { belt: "#e3b341", dress: "#6b3fa0" }),
    note: "Gold crown, royal purple dress, holding a tall cross.",
  },

  // ── Stage 3: Eastern Church (3M + 3F) ──
  {
    id: "chrysostom", slug: "saint-chrysostom", name: "St. John Chrysostom", short: "Chrysostom", stage: "eastern", sex: "m",
    symbol: "🐝", symbolLabel: "Bee", clue: "Golden Mouth",
    blurb: "Chrysostom means Golden Mouth because he preached with wisdom.",
    cardBg: "#fff5dc", fallbacks: ["east-priest-phelonion-idle", "east-priest-idle"],
    look: robe("#e3b341", "#2e1d12", "#efc6a0"), vestment: "#e3b341",
    note: "Byzantine bishop's gold phelonion and beard.",
  },
  {
    id: "nicholas", slug: "saint-nicholas", name: "St. Nicholas", short: "Nicholas", stage: "eastern", sex: "m",
    symbol: "🎁", symbolLabel: "Gifts", clue: "Secret Gifts",
    blurb: "Nicholas secretly gave gifts to help families in need!",
    cardBg: "#fce6e6", fallbacks: ["bishop-idle", "east-priest-phelonion-idle", "grandfather-idle"],
    look: robe("#c8262f", "#ece9e2", "#efc6a0"), vestment: "#c8262f",
    note: "Red bishop vestments, white beard, holding three gold gift bags.",
  },
  {
    id: "vladimir", slug: "saint-vladimir", name: "St. Vladimir", short: "Vladimir", stage: "eastern", sex: "m",
    symbol: "👑", symbolLabel: "Crown", clue: "Prince of Kyiv",
    blurb: "Prince Vladimir brought Christian baptism to the people of Kyiv.",
    cardBg: "#e6eefb", fallbacks: ["man-beard-walk", "grandfather-idle", "man-walk"],
    look: robe("#2e5fa8", "#a8692f", "#f6d7b8", { belt: "#e3b341", dress: "#c8262f" }),
    note: "Royal fur-trimmed cap, blue cloak, and beard.",
  },
  {
    id: "olga", slug: "saint-olga", name: "St. Olga", short: "Olga", stage: "eastern", sex: "f",
    symbol: "🕊️", symbolLabel: "Dove", clue: "Dawn of Faith",
    blurb: "Grandmother Olga prayed so her family and nation would know Christ.",
    cardBg: "#edf6ff", fallbacks: ["grandmother-idle", "woman-walk"],
    look: robe("#2e5fa8", "#d8d4cc", "#f6d7b8", { belt: "#e3b341" }),
    note: "Royal veil and blue embroidered mantle.",
  },
  {
    id: "macrina", slug: "saint-macrina", name: "St. Macrina", short: "Macrina", stage: "eastern", sex: "f",
    symbol: "📖", symbolLabel: "Scripture", clue: "Great Teacher",
    blurb: "Macrina taught her younger brothers St. Basil and St. Gregory to pray.",
    cardBg: "#f2f0fa", fallbacks: ["nun-idle", "woman-walk"],
    look: robe("#1f3a5f", "#4a2c1a", "#efc6a0", { belt: "#e3b341" }),
    note: "Dark monastic habit and veil, holding a Gospel book.",
  },
  {
    id: "paraskevi", slug: "saint-paraskevi", name: "St. Paraskevi", short: "Paraskevi", stage: "eastern", sex: "f",
    symbol: "🪔", symbolLabel: "Lamp", clue: "Light of Faith",
    blurb: "Paraskevi gave away everything she owned to help the poor and sick.",
    cardBg: "#fff1e4", fallbacks: ["woman-walk"],
    look: robe("#c8262f", "#2e1d12", "#e2b085", { belt: "#e3b341" }),
    note: "Bright red shawl over white tunic, holding a little lamp.",
  },

  // ── Stage 4: Western Church (3M + 3F) ──
  {
    id: "francis", slug: "saint-francis", name: "St. Francis", short: "Francis", stage: "western", sex: "m",
    symbol: "🐦", symbolLabel: "Songbird", clue: "Friend of Birds",
    blurb: "Francis sang praises with Brother Sun, Sister Moon, and the birds.",
    cardBg: "#f3ede2", fallbacks: ["monk-idle", "priest-idle", "man-walk"],
    look: robe("#7a5a3a", "#4a2c1a", "#efc6a0", { belt: "#f4efe2" }),
    note: "Brown Franciscan habit with white rope cord and a little bluebird.",
  },
  {
    id: "benedict", slug: "saint-benedict", name: "St. Benedict", short: "Benedict", stage: "western", sex: "m",
    symbol: "🔔", symbolLabel: "Bell", clue: "Prayer and Work",
    blurb: "Benedict wrote a rule for monks: pray together and welcome guests.",
    cardBg: "#e9ecf2", fallbacks: ["monk-idle", "grandfather-idle", "priest-idle"],
    look: robe("#3a3a40", "#ece9e2", "#e2b085", { belt: "#1b1410" }),
    note: "Black Benedictine habit with white beard and little rule book.",
  },
  {
    id: "patrick", slug: "saint-patrick", name: "St. Patrick", short: "Patrick", stage: "western", sex: "m",
    symbol: "☘️", symbolLabel: "Shamrock", clue: "Three-Leaf Clover",
    blurb: "Patrick used a three-leaf shamrock to explain the Holy Trinity.",
    cardBg: "#e5f6ea", fallbacks: ["bishop-idle", "priest-mass-idle", "priest-idle"],
    look: robe("#2f8a4c", "#d8d4cc", "#f6d7b8"), vestment: "#2f8a4c",
    note: "Green bishop robes and mitre.",
  },
  {
    id: "clare", slug: "saint-clare", name: "St. Clare", short: "Clare", stage: "western", sex: "f",
    symbol: "☀️", symbolLabel: "Monstrance", clue: "Light in the Convent",
    blurb: "Clare loved Jesus in the Eucharist and cared for St. Francis's sisters.",
    cardBg: "#fff8df", fallbacks: ["nun-idle", "woman-walk"],
    look: robe("#6b4226", "#2e1d12", "#f6d7b8", { belt: "#f4efe2" }),
    note: "Brown habit, dark veil, holding a golden monstrance.",
  },
  {
    id: "joan", slug: "saint-joan", name: "St. Joan of Arc", short: "Joan", stage: "western", sex: "f",
    symbol: "🛡️", symbolLabel: "Shield", clue: "Brave Banner",
    blurb: "Joan listened to God and bravely led with a white banner.",
    cardBg: "#e8eefc", fallbacks: ["woman-walk"],
    look: robe("#8f8f8f", "#4a2c1a", "#f6d7b8", { belt: "#2e5fa8", dress: "#2e5fa8" }),
    note: "Silver armor tunic and short brown hair.",
  },
  {
    id: "catherine", slug: "saint-catherine", name: "St. Catherine", short: "Catherine", stage: "western", sex: "f",
    symbol: "🪶", symbolLabel: "Quill", clue: "Brave Letters",
    blurb: "Catherine wrote letters bringing peace and cheering on the pope.",
    cardBg: "#f5f4f0", fallbacks: ["nun-idle", "woman-walk"],
    look: robe("#f4efe2", "#1b1410", "#e2b085", { belt: "#1b1410", dress: "#f4efe2" }),
    note: "White Dominican habit with black veil and cloak.",
  },

  // ── Stage 5: Modern Saints (3M + 3F) ──
  {
    id: "john-paul-ii", slug: "saint-john-paul-ii", name: "St. John Paul II", short: "John Paul", stage: "modern", sex: "m",
    symbol: "🏔️", symbolLabel: "Mountain", clue: "Mountain Hiker",
    blurb: "John Paul loved hiking mountains and told kids, Be not afraid!",
    cardBg: "#e7f1fb", fallbacks: ["grandfather-idle", "priest-idle"],
    look: robe("#f4efe2", "#ece9e2", "#f6d7b8", { belt: "#f4efe2", dress: "#f4efe2" }),
    note: "All-white papal cassock and skullcap, smiling elder.",
  },
  {
    id: "kolbe", slug: "saint-kolbe", name: "St. Maximilian Kolbe", short: "Kolbe", stage: "modern", sex: "m",
    symbol: "📻", symbolLabel: "Radio", clue: "City of Radio",
    blurb: "Kolbe built a radio station to share the Virgin Mary's love, then gave his life for a friend.",
    cardBg: "#eceef2", fallbacks: ["monk-idle", "priest-idle"],
    look: robe("#3a3a40", "#4a2c1a", "#efc6a0", { belt: "#f4efe2" }),
    note: "Black Franciscan habit and round glasses.",
  },
  {
    id: "carlo", slug: "saint-carlo", name: "St. Carlo Acutis", short: "Carlo", stage: "modern", sex: "m",
    symbol: "💻", symbolLabel: "Computer", clue: "Website Maker",
    blurb: "Carlo loved soccer, coding websites for Jesus, and wearing his red polo.",
    cardBg: "#fde6e6", fallbacks: ["child-walk", "man-walk"],
    look: robe("#c8262f", "#2e1d12", "#efc6a0", { belt: "#1f3a5f", dress: "#2e5fa8" }),
    note: "Red shirt and blue jeans, dark curly hair, backpack.",
  },
  {
    id: "therese", slug: "saint-therese", name: "St. Thérèse", short: "Thérèse", stage: "modern", sex: "f",
    symbol: "🌹", symbolLabel: "Roses", clue: "Little Way of Roses",
    blurb: "Thérèse did small things with huge love and sends a shower of roses.",
    cardBg: "#fde9ef", fallbacks: ["nun-idle", "woman-walk"],
    look: robe("#6b4226", "#1b1410", "#f6d7b8", { belt: "#f4efe2" }),
    note: "Brown Carmelite habit with white cloak and pink roses in her arms.",
  },
  {
    id: "teresa-calcutta", slug: "saint-teresa-calcutta", name: "St. Teresa of Calcutta", short: "Mother Teresa", stage: "modern", sex: "f",
    symbol: "🥣", symbolLabel: "Meal", clue: "Caring Hands",
    blurb: "Mother Teresa served the poorest neighbors in Calcutta with a big smile.",
    cardBg: "#e6f2fc", fallbacks: ["grandmother-idle", "nun-idle", "woman-walk"],
    look: robe("#f4efe2", "#ece9e2", "#cf9a6c", { belt: "#2e5fa8" }),
    note: "White sari trimmed with blue stripes.",
  },
  {
    id: "bakhita", slug: "saint-bakhita", name: "St. Josephine Bakhita", short: "Bakhita", stage: "modern", sex: "f",
    symbol: "⛓️", symbolLabel: "Broken Chains", clue: "Free at Last",
    blurb: "Set free after hard times, Bakhita became a kind sister welcoming everyone.",
    cardBg: "#f2effb", fallbacks: ["nun-idle", "woman-walk"],
    look: robe("#2a8a8a", "#1b1410", "#5a3622", { belt: "#f4efe2" }),
    note: "Dark teal/black Canossian habit, warm smile.",
  },

  // ── Stage 6: Patron Saints (3M + 3F) ──
  {
    id: "george", slug: "saint-george", name: "St. George", short: "George", stage: "patrons", sex: "m",
    symbol: "🐉", symbolLabel: "Dragon", clue: "Brave Knight",
    blurb: "Knight George bravely rescued a town from a fierce dragon!",
    cardBg: "#e7f5eb", fallbacks: ["man-walk"],
    look: robe("#f4efe2", "#4a2c1a", "#efc6a0", { belt: "#c8262f", dress: "#c8262f" }),
    note: "White knight tunic with red cross.",
  },
  {
    id: "lawrence", slug: "saint-lawrence", name: "St. Lawrence", short: "Lawrence", stage: "patrons", sex: "m",
    symbol: "🍳", symbolLabel: "Griddle", clue: "Patron of Cooks",
    blurb: "Deacon Lawrence cared for the poor and kept a cheerful joke to the end.",
    cardBg: "#fff1de", fallbacks: ["server-idle", "man-walk"],
    look: robe("#c8262f", "#2e1d12", "#e2b085", { belt: "#e3b341" }),
    note: "Red deacon dalmatic tunic.",
  },
  {
    id: "anthony", slug: "saint-anthony", name: "St. Anthony", short: "Anthony", stage: "patrons", sex: "m",
    symbol: "🔍", symbolLabel: "Lost & Found", clue: "Helps Us Find",
    blurb: "Kids pray to St. Anthony whenever something gets lost!",
    cardBg: "#f4ece2", fallbacks: ["monk-idle", "priest-idle"],
    look: robe("#7a5a3a", "#6b4226", "#f6d7b8", { belt: "#f4efe2" }),
    note: "Brown habit with white lily or little book.",
  },
  {
    id: "cecilia", slug: "saint-cecilia", name: "St. Cecilia", short: "Cecilia", stage: "patrons", sex: "f",
    symbol: "🎵", symbolLabel: "Music", clue: "Patron of Music",
    blurb: "Cecilia sang songs in her heart to God; she is patron of musicians.",
    cardBg: "#fbeaf6", fallbacks: ["woman-walk"],
    look: robe("#e58fb3", "#a8692f", "#f6d7b8", { belt: "#e3b341", dress: "#6b3fa0" }),
    note: "Rose and gold gown with a little harp or lute.",
  },
  {
    id: "lucy", slug: "saint-lucy", name: "St. Lucy", short: "Lucy", stage: "patrons", sex: "f",
    symbol: "🕯️", symbolLabel: "Candle Crown", clue: "Shining Light",
    blurb: "Lucy's name means light; kids celebrate her with bright candles!",
    cardBg: "#fff7dc", fallbacks: ["woman-walk"],
    look: robe("#f4efe2", "#d9b25f", "#f6d7b8", { belt: "#c8262f", dress: "#f4efe2" }),
    note: "White dress, red sash, and a bright candle wreath on her head.",
  },
  {
    id: "kateri", slug: "saint-kateri", name: "St. Kateri", short: "Kateri", stage: "patrons", sex: "f",
    symbol: "🌸", symbolLabel: "Wild Lily", clue: "Lily of the Mohawks",
    blurb: "St. Kateri loved Jesus deeply in the forests and rivers she called home.",
    cardBg: "#e9f6ef", fallbacks: ["woman-walk"],
    look: robe("#e07a2e", "#1b1410", "#a8704a", { belt: "#2f8a4c", dress: "#7a5a3a" }),
    note: "Warm tan deerskin dress with green sash and small wooden cross.",
  },
];

// Eye colors (everyone else keeps the dark brown of robe()). A saint's own model is recolored with his `look`
// (portraits.js): hair, skin and eyes where he painted the marker colors (looks.js); veils, mitres and robes stay as drawn.
const EYE_COLORS = {
  andrew: "#5f7180", john: "#2f6db5", clement: "#5f7180", agnes: "#2f6db5", helena: "#3f7a4a", nicholas: "#5f7180",
  vladimir: "#2f6db5", olga: "#2f6db5", benedict: "#5f7180", patrick: "#3f7a4a", joan: "#2f6db5", "john-paul-ii": "#2f6db5",
  cecilia: "#3f7a4a", lucy: "#2f6db5", peter: "#7a5a2a", james: "#7a5a2a", ignatius: "#7a5a2a", chrysostom: "#7a5a2a",
  macrina: "#7a5a2a", clare: "#7a5a2a", kolbe: "#7a5a2a", george: "#7a5a2a", francis: "#3b2414", anthony: "#3b2414",
};
for (const s of SAINTS) if (EYE_COLORS[s.id]) s.look.eyes = EYE_COLORS[s.id];

export const saintById = (id) => SAINTS.find((s) => s.id === id);
export const saintsForStage = (stageId) => (stageId === "rush" ? SAINTS : SAINTS.filter((s) => s.stage === stageId));

/** What "Meet the six" says for a saint, from its own name and sign: "St. Peter: the keys". */
export const meetLine = (s) => `${s.name}: the ${s.symbolLabel.toLowerCase().replace(/ & /g, " and ")}`;
