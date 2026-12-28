// Catalog for the 3D Voxel Diorama & Prize Box (angelio.org/games/diorama/).
// Pure data module: 100 collectible figurines/props, 14 unlockable 3D worlds, and Studio scene merge helpers.

import { ANIMAL_VARIANTS } from "./animals.js";
const DIORAMA_CATS = new Set(["cat-neat-gray", "cat-neat-calico", "cat-neat-siamese", "cat-fluffy-ginger", "cat-fluffy-gray", "cat-fluffy-white", "cat-kitten-ginger", "cat-kitten-gray"]);
import { FOOD_CATALOG } from "../../js/food-voxels.js";

export const GRID = 8;
// Prize Box prices live in the shared kit (kit/stickers.js, copied to /js/stickers.js) so every game's finish screen
// shows the same price the diorama charges: a Mystery Box costs 25 for the first ten paid boxes, then 30, 35 … 75.
export { mysteryBoxCost, STAGE_BOX_COST } from "../../js/stickers.js";
import { mysteryBoxCost } from "../../js/stickers.js";
/** Price of the next Mystery Box, given how many paid Mystery Boxes were already opened. */
export const boxCostFor = (opened) => mysteryBoxCost(opened);

export const CATEGORIES = [
  { id: "all", label: "All", emoji: "✨" },
  { id: "clergy", label: "Clergy", emoji: "⛪" },
  { id: "people", label: "People", emoji: "👨‍👩‍👧" },
  { id: "props", label: "Church", emoji: "🪑" },
  { id: "nature", label: "Garden", emoji: "🌿" },
  { id: "animals", label: "Animals", emoji: "🐾" },
  { id: "kitchen", label: "Kitchen", emoji: "🥧" },
  { id: "items", label: "Carry", emoji: "🧺" },
];

export const STYLE_OPTIONS = [
  { id: "chapel", label: "Chapel aisle & stained glass" },
  { id: "garden", label: "Garden path & cobble rim" },
  { id: "courtyard", label: "Courtyard pillars" },
  { id: "byzantine", label: "Byzantine iconostasis" },
  { id: "meadow", label: "Brook & wooden fence" },
  { id: "hall", label: "Cozy fireplace & bunting" },
  { id: "snow", label: "Snowy chapel & star" },
  { id: "hilltop", label: "Hilltop grotto & clouds" },
  { id: "moon", label: "Lunar ridge & voxel Earth" },
  { id: "clouds", label: "Fluffy clouds & rainbow" },
  { id: "cabin", label: "Log cabin, pines & stream" },
  { id: "suburb", label: "Neighborhood houses & fence" },
  { id: "fuji", label: "Mount Fuji, Torii gate & sakura" },
  { id: "islands", label: "Ocean surf, palms & volcano" },
  { id: "theater", label: "Puppet theater & spotlights" },
  { id: "plain", label: "Plain tabletop only" },
];

const VALID_STYLES = new Set(STYLE_OPTIONS.map((s) => s.id));
const HEX6 = /^#[0-9a-f]{6}$/i;

const baseDef = ({ id, name, short, emoji, starter = false, rarity = "special", say, blurb, style, backdropSlug, palette }) => ({
  id,
  name,
  short: short ?? name,
  emoji,
  starter,
  rarity,
  say,
  blurb,
  backdropSlug: backdropSlug ?? `diorama-bg-${id}`,
  style: VALID_STYLES.has(style) ? style : "plain",
  palette,
});

export const BASES = [
  baseDef({
    id: "chapel", name: "Little Chapel", short: "Chapel", emoji: "⛪", starter: true, rarity: "common",
    say: "The little parish chapel!",
    blurb: "Sunlight streams through colorful stained-glass windows.",
    style: "chapel",
    palette: { sky: "#dbeeff", slab: "#b59d7e", rim: "#8a6745", tileA: "#efe4cf", tileB: "#e4d5ba", accent: "#b2323b" },
  }),
  baseDef({
    id: "garden", name: "Monastery Garden", short: "Garden", emoji: "🌿", rarity: "special",
    say: "The sunny monastery garden!",
    blurb: "Mossy stone walls and stepping stones through soft grass.",
    style: "garden",
    palette: { sky: "#dff6e8", slab: "#73583a", rim: "#7c887d", tileA: "#76b960", tileB: "#68ab53", accent: "#c7c0b0" },
  }),
  baseDef({
    id: "courtyard", name: "Parish Courtyard", short: "Courtyard", emoji: "🏛️", rarity: "special",
    say: "The stone parish courtyard!",
    blurb: "Warm sandstone flagstones framed by quiet colonnade pillars.",
    style: "courtyard",
    palette: { sky: "#f4ebd9", slab: "#8f857a", rim: "#a59b8e", tileA: "#ddd0b8", tileB: "#cfbfa3", accent: "#d8cebe" },
  }),
  baseDef({
    id: "byzantine", name: "Byzantine Church", short: "Byzantine", emoji: "☦️", rarity: "rare",
    say: "The golden Byzantine church!",
    blurb: "A shining golden iconostasis with Royal Doors and icons.",
    style: "byzantine",
    palette: { sky: "#272348", slab: "#6f4928", rim: "#d4a438", tileA: "#eee0c6", tileB: "#dfc8a2", accent: "#c8262f" },
  }),
  baseDef({
    id: "meadow", name: "Shepherd's Meadow", short: "Meadow", emoji: "🐑", starter: true, rarity: "special",
    say: "Shepherd's sunny meadow!",
    blurb: "A sparkling blue brook and split-rail fence for flocks.",
    style: "meadow",
    palette: { sky: "#cfefff", slab: "#745435", rim: "#6f9a4b", tileA: "#8ed06c", tileB: "#7ec25d", accent: "#429ae0" },
  }),
  baseDef({
    id: "hall", name: "Parish Hall", short: "Hall", emoji: "🥖", rarity: "special",
    say: "Welcome to the parish hall!",
    blurb: "Warm floorboards, a glowing brick hearth, and festive bunting.",
    style: "hall",
    palette: { sky: "#fce8d2", slab: "#694127", rim: "#8a5632", tileA: "#d5a36e", tileB: "#c5925d", accent: "#c94c38" },
  }),
  baseDef({
    id: "snow", name: "Midnight Christmas", short: "Christmas", emoji: "❄️", rarity: "rare",
    say: "Silent night under the Christmas star!",
    blurb: "Soft snow, warm church windows, and a shining golden star.",
    style: "snow",
    palette: { sky: "#121a3a", slab: "#5f708f", rim: "#e2edf8", tileA: "#f5f9ff", tileB: "#e3eefc", accent: "#ffd24c" },
  }),
  baseDef({
    id: "hilltop", name: "Hilltop Shrine", short: "Shrine", emoji: "⛰️", rarity: "rare",
    say: "High on the hillside shrine!",
    blurb: "A peaceful stone grotto perched above drifting morning clouds.",
    style: "hilltop",
    palette: { sky: "#b8deff", slab: "#736b62", rim: "#91897e", tileA: "#9ec46c", tileB: "#8fb55f", accent: "#6aa8d8" },
  }),
  baseDef({
    id: "moon", name: "The Moon", short: "The Moon", emoji: "🌙", rarity: "rare",
    say: "Walking on the quiet Moon!",
    blurb: "Silver dust craters with planet Earth glowing in deep space.",
    style: "moon",
    palette: { sky: "#0b1024", slab: "#52586a", rim: "#7c8498", tileA: "#b9c0cf", tileB: "#a8b0c0", accent: "#3988e0" },
  }),
  baseDef({
    id: "clouds", name: "Cloud Kingdom", short: "Clouds", emoji: "☁️", rarity: "rare",
    say: "Floating high in the clouds!",
    blurb: "Soft sky-pillows floating beneath a bright seven-color rainbow.",
    style: "clouds",
    palette: { sky: "#82c8ff", slab: "#8fb7e8", rim: "#dbeaff", tileA: "#ffffff", tileB: "#eef6ff", accent: "#ff7a8a" },
  }),
  baseDef({
    id: "cabin", name: "Woodland Cabin", short: "Cabin", emoji: "🪵", rarity: "special",
    say: "Cozy cabin in the woods!",
    blurb: "Tall evergreens, a cool forest stream, and a warm log cabin.",
    style: "cabin",
    palette: { sky: "#c6e7da", slab: "#543b24", rim: "#487344", tileA: "#689b55", tileB: "#5a8c49", accent: "#3b95d9" },
  }),
  baseDef({
    id: "suburb", name: "Sunny Suburb", short: "Suburb", emoji: "🏡", rarity: "special",
    say: "Welcome to the sunny neighborhood!",
    blurb: "Green lawns, a clean front sidewalk, white picket fence, and homes.",
    style: "suburb",
    palette: { sky: "#d6efff", slab: "#68707a", rim: "#a9b2bc", tileA: "#81c662", tileB: "#72b755", accent: "#d85748" },
  }),
  baseDef({
    id: "fuji", name: "Mount Fuji", short: "Mt. Fuji", emoji: "🗻", rarity: "rare",
    say: "Greetings from Mount Fuji!",
    blurb: "Cherry blossoms, a red Torii gate, and snow-capped Mount Fuji.",
    style: "fuji",
    palette: { sky: "#ffdff0", slab: "#737a87", rim: "#a5acb8", tileA: "#9ec974", tileB: "#8ebe65", accent: "#d93535" },
  }),
  baseDef({
    id: "islands", name: "Tropical Islands", short: "Islands", emoji: "🏝️", rarity: "rare",
    say: "Aloha from the sunny islands!",
    blurb: "Golden sand beside turquoise surf, palms, and a distant island.",
    style: "islands",
    palette: { sky: "#a9e8ff", slab: "#1d8eb8", rim: "#33b7d9", tileA: "#f6df9b", tileB: "#eed285", accent: "#27b8c9" },
  }),
  baseDef({
    id: "theater", name: "Puppet Theater", short: "Theater", emoji: "🎭", starter: true, rarity: "special",
    say: "Curtains up at the puppet theater!",
    blurb: "Velvet curtains, glowing footlights, and spotlights you can dim or brighten.",
    style: "theater",
    palette: { sky: "#180a10", slab: "#3b1722", rim: "#d8a84e", tileA: "#7b4c2a", tileB: "#6b4122", accent: "#a82238" },
  }),
];

export const DEFAULT_BASES = BASES;
export const STARTER_BASE_IDS = BASES.filter((b) => b.starter).map((b) => b.id);

export const PIECES = [
  // ── Clergy & Servers (8) ──
  {
    id: "server-candle", name: "Candle Server", category: "clergy", rarity: "common", starter: true,
    vox: ["server-candle-idle", "server-idle"],
    look: { hair: "#4a2c1a", skin: "#f6d7b8", eyes: "#3b2414", shirt: "#b02a2a", belt: "#f4efe2", shoes: "#1b1410" },
    blurb: "Carries a bright glowing altar candle.", sound: "chime",
  },
  {
    id: "priest-sunday", name: "Sunday Priest", category: "clergy", holdsHoly: true, rarity: "common",
    vox: ["priest-mass-idle", "priest-idle"], vestment: "#2f8a4c",
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#3b2414", shirt: "#1d1b22", shoes: "#1b1410" },
    blurb: "Ready for Sunday Mass in green vestments.", sound: "chime",
  },
  {
    id: "priest-feast", name: "Blessing Priest", category: "clergy", holdsHoly: true, rarity: "rare",
    vox: ["priest-bless", "priest-mass-idle"], vestment: "#e3b341",
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#2f6db5", shirt: "#1d1b22", shoes: "#1b1410" },
    blurb: "Raises his hand in a joyful feast-day blessing!", sound: "bell",
  },
  {
    id: "priest-eastern", name: "Eastern Priest", category: "clergy", holdsHoly: true, rarity: "rare",
    vox: ["east-priest-cense", "east-priest-phelonion-idle"], vestment: "#c8262f",
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#5a3a1e", shirt: "#2b2135", shoes: "#1b1410" },
    blurb: "Swings a fragrant golden censer for Divine Liturgy.", sound: "bell",
  },
  {
    id: "priest-advent", name: "Advent Priest", category: "clergy", holdsHoly: true, rarity: "special",
    vox: ["east-priest-phelonion-idle", "priest-mass-idle"], vestment: "#6b3fa0",
    look: { hair: "#8f8f8f", skin: "#efc6a0", eyes: "#3f7a4a", shirt: "#1d1b22", shoes: "#1b1410" },
    blurb: "Wears royal purple for Advent and Lent.", sound: "chime",
  },
  {
    id: "server-cross", name: "Cross Server", category: "clergy", rarity: "common",
    vox: ["server-cross-idle", "server-idle"],
    look: { hair: "#1b1410", skin: "#cf9a6c", eyes: "#3b2414", shirt: "#b02a2a", belt: "#f4efe2", shoes: "#1b1410" },
    blurb: "Leads the procession holding the altar cross.", sound: "chime",
  },
  {
    id: "server-ripidion", name: "Ripidion Server", category: "clergy", rarity: "special",
    vox: ["east-server-ripidion-idle", "east-server-cross-idle"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#2f6db5", shirt: "#c89b2c", belt: "#f4efe2", shoes: "#4a2c1a" },
    blurb: "Holds a shining Byzantine liturgical fan.", sound: "chime",
  },
  {
    id: "server-taper", name: "Taper Server", category: "clergy", rarity: "special",
    vox: ["server-light", "east-server-light"],
    look: { hair: "#2e1d12", skin: "#e2b085", eyes: "#5a3a1e", shirt: "#b02a2a", belt: "#f4efe2", shoes: "#1b1410" },
    blurb: "Lights the tall altar candles before Mass.", sound: "chime",
  },

  // ── Parish Family & Friends (8) ──
  {
    id: "parish-boy", name: "Parish Boy", category: "people", rarity: "common", starter: true,
    vox: ["child-idle", "child-walk"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#2f6db5", shirt: "#2e5fa8", belt: "#4a2c1a", shoes: "#1b1410" },
    blurb: "Ready to explore the parish!", sound: "pop",
  },
  {
    id: "parish-girl", name: "Parish Girl", category: "people", rarity: "common",
    vox: ["child-girl-idle", "child-girl-walk"],
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#3f7a4a", dress: "#d95b8c", belt: "#f4efe2", shoes: "#4a2c1a" },
    blurb: "Loves ringing the parish bells.", sound: "pop",
  },
  {
    id: "praying-boy", name: "Praying Boy", category: "people", rarity: "common",
    vox: ["child-kneel", "child-idle"],
    look: { hair: "#1b1410", skin: "#cf9a6c", eyes: "#3b2414", shirt: "#2f8a4c", belt: "#4a2c1a", shoes: "#1b1410" },
    blurb: "Kneels quietly to say a prayer.", sound: "pop",
  },
  {
    id: "praying-girl", name: "Praying Girl", category: "people", rarity: "common",
    vox: ["child-girl-kneel", "child-girl-idle"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#2f6db5", dress: "#e3b341", belt: "#f4efe2", shoes: "#6b4226" },
    blurb: "Says a gentle prayer by the candles.", sound: "pop",
  },
  {
    id: "parish-dad", name: "Parish Dad", category: "people", rarity: "common",
    vox: ["man-beard-idle", "man-idle"],
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#5a3a1e", shirt: "#1f5a4a", belt: "#1b1410", shoes: "#1b1410" },
    blurb: "Brings the whole family early to church.", sound: "pop",
  },
  {
    id: "parish-mom", name: "Parish Mom", category: "people", rarity: "special",
    vox: ["woman-kneel", "woman-idle"],
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#3b2414", dress: "#3a78b8", belt: "#e3b341", shoes: "#4a2c1a" },
    blurb: "Leads the family rosary at dusk.", sound: "pop",
  },
  {
    id: "parish-grandpa", name: "Grandfather", category: "people", rarity: "special",
    vox: ["grandfather-idle", "grandfather-walk"],
    look: { hair: "#d8d4cc", skin: "#e2b085", eyes: "#5f7180", shirt: "#7a5a3a", belt: "#1b1410", shoes: "#1b1410" },
    blurb: "Knows every parish story by heart.", sound: "pop",
  },
  {
    id: "parish-grandma", name: "Grandmother", category: "people", rarity: "special",
    vox: ["grandmother-idle", "grandmother-walk"],
    look: { hair: "#ece9e2", skin: "#f6d7b8", eyes: "#3f7a4a", dress: "#7b5ca8", belt: "#f4efe2", shoes: "#4a2c1a" },
    blurb: "Bakes warm bread for the parish hall.", sound: "pop",
  },

  // ── Church & Monastery Props (8) ──
  {
    id: "prop-pew", name: "Oak Pew", category: "props", rarity: "common", starter: true,
    vox: ["church-pew", "usher-pew"], procedural: "pew",
    blurb: "A warm oak pew with a little kneeler.", sound: "pop",
  },
  {
    id: "prop-altar", name: "Golden Altar", category: "props", rarity: "rare",
    vox: ["church-roman-altar"], procedural: "altar",
    blurb: "Marble altar with a golden cross and glowing candles.", sound: "bell",
  },
  {
    id: "prop-candle-rack", name: "Candle Rack", category: "props", rarity: "special",
    vox: ["church-votive-rack"], procedural: "candle-rack",
    blurb: "Six shimmering prayer candles on an iron stand.", sound: "chime",
  },
  {
    id: "prop-bell-tower", name: "Bell Arch", category: "props", rarity: "rare",
    vox: ["porter-gatehouse"], procedural: "bell-tower",
    blurb: "Stone bell arch — tap it to swing and ring the golden bell!", sound: "bell",
  },
  {
    id: "prop-monstrance", name: "Monstrance", category: "props", rarity: "rare",
    vox: ["monstrance"], procedural: "monstrance",
    blurb: "A radiant golden monstrance for night adoration.", sound: "bell",
  },
  {
    id: "prop-well", name: "Stone Well", category: "props", rarity: "common",
    vox: ["porter-well"], procedural: "well",
    blurb: "A cool stone well for the monastery courtyard.", sound: "pop",
  },
  {
    id: "prop-lamp", name: "Sanctuary Lamp", category: "props", rarity: "special",
    vox: ["church-sanctuary-lamp"], procedural: "lamp",
    blurb: "The glowing ruby sanctuary lamp that stays lit.", sound: "chime",
  },
  {
    id: "prop-lantern", name: "Path Lantern", category: "props", rarity: "common",
    vox: ["porter-lantern"], procedural: "lantern",
    blurb: "A warm glowing lantern along the stone path.", sound: "chime",
  },
  {
    id: "prop-lantern-post", name: "Lantern Post", category: "props", rarity: "common", starter: true,
    vox: ["diorama-lantern-post"], procedural: "lantern-post",
    blurb: "A tall wrought-iron lantern post that lights up your path.", sound: "chime",
  },

  // ── From Bell Tower (8): the game's towers and props. Made in belfry-props.js; his upload with the same slug wins. ──
  {
    id: "prop-stone-spire", name: "Stone Spire", category: "props", rarity: "special", belfry: "spire", fit: [9.6, 28],
    vox: ["bell-tower-spire"], blurb: "A stone bell tower with a tall pointed spire and a gold cross.", sound: "bell",
  },
  {
    id: "prop-clock-tower", name: "Clock Tower", category: "props", rarity: "rare", belfry: "clock", fit: [9.6, 28],
    vox: ["bell-tower-clock"], blurb: "A brick tower with a big clock and a green roof.", sound: "bell",
  },
  {
    id: "prop-eastern-belfry", name: "Eastern Belfry", category: "props", rarity: "rare", belfry: "eastern", fit: [9.6, 28],
    vox: ["bell-tower-eastern"], blurb: "A white belfry with a blue onion dome and a three-bar cross.", sound: "bell",
  },
  {
    id: "prop-night-tower", name: "Night Tower", category: "props", rarity: "rare", belfry: "night", fit: [9.6, 28],
    vox: ["bell-tower-night"], blurb: "A sandstone tower with a round window that glows.", sound: "bell",
  },
  {
    id: "prop-church-bell", name: "Church Bell", category: "props", rarity: "special", belfry: "bell", fit: [7, 8],
    vox: ["bell-tower-bell"], swap: { "#ff00ff": "#e3b341" }, blurb: "A big bronze bell with a gold band. Ding dong!", sound: "bell",
  },
  {
    id: "prop-semantron", name: "Wooden Board", category: "props", rarity: "special", belfry: "board",
    vox: ["bell-tower-board"], blurb: "The semantron: monks strike this board with a mallet to call everyone to prayer.", sound: "pop",
  },
  {
    id: "prop-town-house", name: "Town House", category: "props", rarity: "common", belfry: "house", fit: [7, 9],
    vox: ["bell-tower-house"], blurb: "A little house from the town at the foot of the bell tower.", sound: "pop",
  },
  {
    id: "prop-dove", name: "White Dove", category: "animals", rarity: "special", belfry: "dove", fit: [5, 4],
    vox: ["bell-tower-dove"], blurb: "A white dove, like the ones that fly up from the belfry.", sound: "chime",
  },

  // ── From Garden Givers (25): scenery props and animals. Made in garden-props.js from the game's blocks; his upload with the same slug (garden-<kind>) wins. Already in the diorama, so left out: pumpkins, hens, ducks, lambs, cats, the Christmas tree, lanterns and candles. ──
  {
    id: "prop-garden-beehive", name: "Straw Beehive", category: "nature", rarity: "common", garden: "beehive", fit: [6, 6],
    vox: ["garden-beehive"], blurb: "A round straw hive. Bzzz, the bees are home!", sound: "pop",
  },
  {
    id: "prop-garden-bee", name: "Honey Bee", category: "animals", rarity: "common", garden: "bee", fit: [3, 2],
    vox: ["garden-bee"], blurb: "A busy little bee, off to visit the flowers.", sound: "pop",
  },
  {
    id: "prop-garden-butterfly", name: "Butterfly", category: "animals", rarity: "special", garden: "butterfly", fit: [4, 4],
    vox: ["garden-butterfly"], blurb: "A pink butterfly with its wings spread wide.", sound: "chime",
  },
  {
    id: "prop-garden-songbird", name: "Red Songbird", category: "animals", rarity: "special", garden: "songbird", fit: [3.4, 4],
    vox: ["garden-songbird"], blurb: "A little red bird, singing on its perch.", sound: "bird",
  },
  {
    id: "prop-garden-sunflower", name: "Sunflower", category: "nature", rarity: "common", garden: "sunflower", fit: [6, 14],
    vox: ["garden-sunflower"], blurb: "A tall sunflower that always turns to the sun.", sound: "pop",
  },
  {
    id: "prop-garden-rose-arch", name: "Rose Arch", category: "nature", rarity: "special", garden: "rose-arch", fit: [8, 9],
    vox: ["garden-rose-arch"], blurb: "A white arch with climbing red and pink roses.", sound: "pop",
  },
  {
    id: "prop-garden-fountain", name: "Garden Fountain", category: "props", rarity: "rare", garden: "fountain", fit: [9, 9],
    vox: ["garden-fountain"], blurb: "A stone fountain with water splashing down.", sound: "chime",
  },
  {
    id: "prop-garden-birdhouse", name: "Bird House", category: "nature", rarity: "common", garden: "birdhouse", fit: [6, 10],
    vox: ["garden-birdhouse"], blurb: "A little wooden house on a post, just right for a bird.", sound: "bird",
  },
  {
    id: "prop-garden-bird-table", name: "Bird Table", category: "nature", rarity: "common", garden: "bird-table", fit: [7, 7],
    vox: ["garden-bird-table"], blurb: "A table with seeds for the hungry birds.", sound: "bird",
  },
  {
    id: "prop-garden-hay-bale", name: "Hay Bale", category: "nature", rarity: "common", garden: "hay-bale", fit: [8, 6],
    vox: ["garden-hay-bale"], blurb: "A golden hay bale, tied up tight.", sound: "pop",
  },
  {
    id: "prop-garden-hen-house", name: "Hen House", category: "props", rarity: "rare", garden: "hen-house", fit: [9, 11],
    vox: ["garden-hen-house"], blurb: "A red hen house on little legs, with a ramp.", sound: "bird",
  },
  {
    id: "prop-garden-chick", name: "Yellow Chick", category: "animals", rarity: "common", garden: "chick", fit: [4, 5],
    vox: ["garden-chick"], blurb: "A fluffy yellow chick. Peep peep!", sound: "bird",
  },
  {
    id: "prop-garden-frog", name: "Pond Frog", category: "animals", rarity: "special", garden: "frog", fit: [6, 5],
    vox: ["garden-frog"], blurb: "A green frog sitting on a lily pad.", sound: "pop",
  },
  {
    id: "prop-garden-easter-egg", name: "Easter Egg", category: "nature", rarity: "common", garden: "easter-egg", fit: [3, 5],
    vox: ["garden-easter-egg"], blurb: "A painted egg for Easter morning.", sound: "pop",
  },
  {
    id: "prop-garden-mary-shrine", name: "The Virgin Mary's Shrine", category: "props", rarity: "rare", garden: "mary-shrine", fit: [8, 11],
    vox: ["garden-mary-shrine"], blurb: "A little shrine with a blue niche and two candles for Our Lady.", sound: "chime",
  },
  {
    id: "prop-garden-sword-stone", name: "Sword in the Stone", category: "props", rarity: "rare", garden: "sword-stone", fit: [7, 9],
    vox: ["garden-sword-stone"], blurb: "Only the right knight can pull it out!", sound: "chime",
  },
  {
    id: "prop-garden-practice-knight", name: "Practice Knight", category: "props", rarity: "special", garden: "practice-knight", fit: [8, 9],
    vox: ["garden-practice-knight"], blurb: "A wooden knight for sword practice. Whack!", sound: "pop",
  },
  {
    id: "prop-garden-windmill", name: "Windmill", category: "props", rarity: "rare", garden: "windmill", fit: [12, 13],
    vox: ["garden-windmill"], blurb: "A white windmill with four big sails.", sound: "pop",
  },
  {
    id: "prop-garden-scarecrow", name: "Scarecrow", category: "props", rarity: "special", garden: "scarecrow", fit: [8, 10],
    vox: ["garden-scarecrow"], blurb: "A friendly scarecrow in a straw hat.", sound: "pop",
  },
  {
    id: "prop-garden-wheat-sheaf", name: "Wheat Sheaf", category: "nature", rarity: "common", garden: "wheat-sheaf", fit: [4, 7],
    vox: ["garden-wheat-sheaf"], blurb: "A bundle of golden wheat for the harvest.", sound: "pop",
  },
  {
    id: "prop-garden-mushroom", name: "Red Mushroom", category: "nature", rarity: "common", garden: "mushroom", fit: [6, 6],
    vox: ["garden-mushroom"], blurb: "A red mushroom with white spots.", sound: "pop",
  },
  {
    id: "prop-garden-snail", name: "Garden Snail", category: "animals", rarity: "special", garden: "snail", fit: [5, 5],
    vox: ["garden-snail"], blurb: "A slow little snail carrying its house.", sound: "pop",
  },
  {
    id: "prop-garden-snowman", name: "Snowman", category: "props", rarity: "special", garden: "snowman", fit: [7, 9],
    vox: ["garden-snowman"], blurb: "A snowman with a carrot nose and a top hat.", sound: "pop",
  },
  {
    id: "prop-garden-present", name: "Present", category: "props", rarity: "common", garden: "present", fit: [4, 4],
    vox: ["garden-present"], blurb: "A red present with a golden ribbon.", sound: "chime",
  },
  {
    id: "prop-garden-hourglass", name: "Hourglass", category: "props", rarity: "special", garden: "hourglass", fit: [5, 10],
    vox: ["garden-hourglass"], blurb: "The sand runs down, and we wait with patience.", sound: "chime",
  },

  // ── From Candle Rack's church decor (3): the crib, Mary's statue and the Lourdes grotto. Made in church-props.js from the game's blocks; his upload with the same slug wins. The Christmas tree, Advent wreath and manger are already here (Seasons). ──
  {
    id: "prop-church-crib", name: "Christmas Crib", category: "props", rarity: "rare", church: "crib", fit: [10, 12],
    vox: ["church-crib"], blurb: "A little stable with the manger, an ox and a lamb, and a star over the roof.", sound: "chime",
  },
  {
    id: "prop-church-mary", name: "Statue of the Virgin Mary", category: "props", rarity: "special", church: "mary", fit: [5, 12],
    vox: ["church-roman-mary"], blurb: "A white statue of Our Lady in a blue mantle, on a stone pedestal.", sound: "chime",
  },
  {
    id: "prop-church-grotto", name: "Lourdes Grotto", category: "props", rarity: "rare", church: "grotto", fit: [8, 13],
    vox: ["church-grotto"], blurb: "A rock grotto with Our Lady in her niche, and flowers at her feet.", sound: "chime",
  },

  // ── From Convent Kitchen's kitchen things (5): the hearth, dome oven, pot rack, gingerbread house and St. Joseph's table. Made in kitchen-props.js from the game's blocks; his upload with the same slug wins. The kitchen cat is the Ginger Tabby, the Advent wreath is in Seasons and the bee skep is the Straw Beehive: not made twice. ──
  {
    id: "prop-kitchen-hearth", name: "Brick Hearth", category: "props", rarity: "rare", kitchen: "hearth", fit: [9, 13],
    vox: ["kitchen-hearth"], blurb: "A brick fireplace with a crackling fire, and two candles on the mantel.", sound: "chime",
  },
  {
    id: "prop-kitchen-dome-oven", name: "Dome Oven", category: "props", rarity: "rare", kitchen: "dome-oven", fit: [9, 9],
    vox: ["kitchen-dome-oven"], blurb: "A wood-fired brick oven for baking the bread.", sound: "chime",
  },
  {
    id: "prop-kitchen-hanging-pots", name: "Pot Rack", category: "props", rarity: "common", kitchen: "hanging-pots", fit: [13, 9],
    vox: ["kitchen-hanging-pots"], blurb: "A copper pot, a ladle, a pan and a kettle, hanging and ready.", sound: "chime",
  },
  {
    id: "prop-kitchen-gingerbread-house", name: "Gingerbread House", category: "props", rarity: "special", kitchen: "gingerbread-house", fit: [9, 8],
    vox: ["kitchen-gingerbread-house"], blurb: "Ginger walls, snowy icing roof and gumdrops. It smells so good!", sound: "chime",
  },
  {
    id: "prop-kitchen-joseph-table", name: "St. Joseph's Table", category: "props", rarity: "rare", kitchen: "joseph-table", fit: [10, 11],
    vox: ["kitchen-joseph-table"], blurb: "Three tiers of bread and lemons, candles, and St. Joseph with his lily.", sound: "chime",
  },

  // ── From Saints Match's table things (11): lighthouse, sailboat, icon lamp, quill and inkwell, pilgrim's staff, signpost, turtle, corn, pumpkins, egg basket and the Lent bowl of ashes. Made in match-props.js; his upload with the same slug wins. The crib is Christmas Crib, the Advent wreath is in Seasons, the bells are Church Bell and Bell Arch, the lamb is the Woolly Lamb, and the tree, egg, lantern, candles and book are already here: not made twice. ──
  {
    id: "prop-match-lighthouse", name: "Lighthouse", category: "props", rarity: "rare", match: "lighthouse", fit: [13, 14],
    vox: ["match-lighthouse"], blurb: "A red and white lighthouse with a bright light that shows the way home.", sound: "chime",
  },
  {
    id: "prop-match-sailboat", name: "Sailboat", category: "props", rarity: "common", match: "sailboat", fit: [9, 11],
    vox: ["match-sailboat"], blurb: "A little wooden sailboat bobbing on the waves.", sound: "pop",
  },
  {
    id: "prop-match-icon-lamp", name: "Icon Lamp", category: "props", rarity: "special", match: "icon-lamp", fit: [5, 11],
    vox: ["match-icon-lamp"], blurb: "A gold stand with a red glass lamp hanging from it, like the one by the icons.", sound: "chime",
  },
  {
    id: "prop-match-quill-inkwell", name: "Quill and Inkwell", category: "props", rarity: "common", match: "quill-inkwell", fit: [8, 8],
    vox: ["match-quill-inkwell"], blurb: "A feather quill in a blue inkwell, ready to write on the parchment.", sound: "pop",
  },
  {
    id: "prop-match-pilgrim-staff", name: "Pilgrim's Staff", category: "props", rarity: "special", match: "pilgrim-staff", fit: [6, 12],
    vox: ["match-pilgrim-staff"], blurb: "A walking staff with a water gourd and a scallop shell, for the long road.", sound: "chime",
  },
  {
    id: "prop-match-signpost", name: "Signpost", category: "props", rarity: "common", match: "signpost", fit: [8, 12],
    vox: ["match-signpost"], blurb: "A post with two arrows pointing different ways down the road.", sound: "pop",
  },
  {
    id: "prop-match-turtle", name: "Turtle", category: "nature", rarity: "common", match: "turtle", fit: [6, 4],
    vox: ["match-turtle"], blurb: "A slow green turtle with a shell like a little hill.", sound: "pop",
  },
  {
    id: "prop-match-corn", name: "Corn Stalks", category: "nature", rarity: "common", match: "corn", fit: [9, 10],
    vox: ["match-corn"], blurb: "Three tall corn stalks with golden ears.", sound: "pop",
  },
  {
    id: "prop-match-pumpkins", name: "Pumpkins", category: "nature", rarity: "common", match: "pumpkins", fit: [9, 5],
    vox: ["match-pumpkins"], blurb: "Three pumpkins on a patch of straw. One is pale!", sound: "pop",
  },
  {
    id: "prop-match-egg-basket", name: "Egg Basket", category: "props", rarity: "common", match: "egg-basket", fit: [7, 7],
    vox: ["match-egg-basket"], blurb: "A woven basket full of painted eggs and a pink bow.", sound: "pop",
  },
  {
    id: "prop-match-ashes-bowl", name: "Bowl of Ashes", category: "props", rarity: "special", match: "ashes-bowl", fit: [7, 4],
    vox: ["match-ashes-bowl"], blurb: "A clay bowl of ashes on a purple Lenten cloth.", sound: "chime",
  },

  // ── From Procession!'s road things (13): market stall, crates and barrel, garland gate, bridge arch, lantern string, feast flag, canopy, Mary's float, luminarias, flower carpet, tilma, lily staff and icon standard. Made in procession-props.js; his upload with the same slug wins. The harvest wagon, sheaves, hay, pumpkins, palms, Advent wreath, star, lanterns, lambs and boat are already here: not made twice. ──
  {
    id: "prop-procession-market-stall", name: "Market Stall", category: "props", rarity: "common", procession: "market-stall", fit: [8, 7],
    vox: ["procession-market-stall"], blurb: "A market stall with a striped awning and a counter full of fruit.", sound: "pop",
  },
  {
    id: "prop-procession-market-crates", name: "Market Crates", category: "props", rarity: "common", procession: "market-crates", fit: [11, 6],
    vox: ["procession-market-crates"], blurb: "Crates of red, orange and green fruit, a barrel and a basket of apples.", sound: "pop",
  },
  {
    id: "prop-procession-garland-gate", name: "Garland Gate", category: "props", rarity: "special", procession: "garland-gate", fit: [16, 16],
    vox: ["procession-garland-gate"], blurb: "A stone gate with a green garland, bright flowers and a golden cross.", sound: "chime",
  },
  {
    id: "prop-procession-iron-arch", name: "Bridge Arch", category: "props", rarity: "special", procession: "iron-arch", fit: [14, 10],
    vox: ["procession-iron-arch"], blurb: "A bridge with an iron arch and three warm lanterns hanging from it.", sound: "chime",
  },
  {
    id: "prop-procession-footbridge", name: "Stone Footbridge", category: "props", rarity: "special", procession: "footbridge", fit: [16, 7],
    vox: ["procession-footbridge"], blurb: "A stone footbridge on two arches over the river, with a little lamp.", sound: "chime",
  },
  {
    id: "prop-procession-water-mill", name: "Water Mill Wheel", category: "props", rarity: "special", procession: "water-mill", fit: [12, 10],
    vox: ["procession-water-mill"], blurb: "A wooden mill wheel by a stone wall, water pouring onto its paddles.", sound: "pop",
  },
  {
    id: "prop-procession-lantern-string", name: "Lantern String", category: "props", rarity: "special", procession: "lantern-string", fit: [16, 13],
    vox: ["procession-lantern-string"], blurb: "Seven glowing lanterns on a cord between two tall posts.", sound: "chime",
  },
  {
    id: "prop-procession-feast-flag", name: "Feast Flag", category: "props", rarity: "common", procession: "feast-flag", fit: [7, 14],
    vox: ["procession-feast-flag"], blurb: "A tall flagpole with a big red flag and a little blue one.", sound: "pop",
  },
  {
    id: "prop-procession-canopy", name: "Procession Canopy", category: "props", rarity: "rare", procession: "canopy", fit: [8, 12],
    vox: ["procession-canopy"], blurb: "A cream and gold canopy on four poles, to carry over something precious.", sound: "chime",
  },
  {
    id: "prop-procession-mary-float", name: "The Virgin Mary's Float", category: "props", rarity: "rare", procession: "mary-float", fit: [9, 10],
    vox: ["procession-mary-float"], blurb: "A flowery float carrying a statue of the Virgin Mary in blue, with a crown of flowers and stars.", sound: "chime",
  },
  {
    id: "prop-procession-luminarias", name: "Luminarias", category: "props", rarity: "common", procession: "luminarias", fit: [12, 4],
    vox: ["procession-luminarias"], blurb: "Paper-bag lanterns with little flames, glowing in rows.", sound: "pop",
  },
  {
    id: "prop-procession-flower-carpet", name: "Flower Carpet", category: "props", rarity: "special", procession: "flower-carpet", fit: [14, 1],
    vox: ["procession-flower-carpet"], blurb: "A carpet made of flower petals, with a golden cross in the middle.", sound: "pop",
  },
  {
    id: "prop-procession-car", name: "Parked Car", category: "props", rarity: "common", procession: "car", fit: [10, 5],
    vox: ["procession-car"], blurb: "A little red car with a long hood, big windows and shiny bumpers.", sound: "pop",
  },
  {
    id: "prop-procession-town-car", name: "Town Car", category: "props", rarity: "common", procession: "town-car", fit: [10, 6],
    vox: ["procession-town-car"], blurb: "A tall boxy car with a roof rack, for driving round town.", sound: "pop",
  },
  {
    id: "prop-procession-truck", name: "Bakery Truck", category: "props", rarity: "rare", procession: "truck", fit: [11, 6],
    vox: ["procession-truck"], blurb: "A delivery truck with a loaf of bread painted on its side.", sound: "chime",
  },
  {
    id: "prop-procession-band-instruments", name: "Marching Band Instruments", category: "props", rarity: "rare", procession: "band-instruments", fit: [14, 4],
    vox: ["procession-band-instruments"], blurb: "Trumpet, trombone, drums, tuba, cymbals, the drum major's mace and two tall band hats.", sound: "chime",
  },
  {
    id: "prop-procession-church-lot", name: "Church Parking Lot", category: "props", rarity: "common", procession: "church-lot", fit: [11, 6],
    vox: ["procession-church-lot"], blurb: "A corner of the church's parking lot: a parked car, a street lamp and a bench on the lawn.", sound: "pop",
  },
  {
    id: "prop-procession-tilma", name: "Tilma Standard", category: "props", rarity: "rare", procession: "tilma", fit: [10, 17],
    vox: ["procession-tilma"], blurb: "A picture with a teal cloak on a gold pole, with golden rays all around.", sound: "chime",
  },
  {
    id: "prop-procession-lily-staff", name: "Lily Staff", category: "props", rarity: "special", procession: "lily-staff", fit: [6, 14],
    vox: ["procession-lily-staff"], blurb: "A tall staff with white lilies and a blue ribbon, like St. Joseph's.", sound: "chime",
  },
  {
    id: "prop-procession-icon-standard", name: "Icon Standard", category: "props", rarity: "special", procession: "icon-standard", fit: [4, 15],
    vox: ["procession-icon-standard"], blurb: "A gold-framed icon on a pole, with two red tassels.", sound: "chime",
  },

  // ── From Bell Tower's tower things (9): feast bunting, seaside anchor, mission cactus, ivy wall, Marian banners and four sets of bells on a beam. Made in belltower-props.js; his upload with the same slug wins. The crib, Advent wreath, pumpkins, sheaves, snowman, lilies, veiled cross and church bell are already in the diorama. ──
  {
    id: "prop-belltower-feast-bunting", name: "Feast Bunting", category: "props", rarity: "special", belltower: "feast-bunting", fit: [14, 12],
    vox: ["belltower-feast-bunting"], blurb: "Two striped poles with strings of little red, yellow, green and blue flags.", sound: "pop",
  },
  {
    id: "prop-belltower-seaside-anchor", name: "Seaside Anchor", category: "props", rarity: "special", belltower: "seaside-anchor", fit: [11, 9],
    vox: ["belltower-seaside-anchor"], blurb: "A dock with a big iron anchor, a coil of rope and a red and white buoy.", sound: "chime",
  },
  {
    id: "prop-belltower-mission-cactus", name: "Mission Cactus", category: "props", rarity: "common", belltower: "mission-cactus", fit: [9, 8],
    vox: ["belltower-mission-cactus"], blurb: "A tall cactus with pink flowers, a little pot and red chilies hung to dry.", sound: "pop",
  },
  {
    id: "prop-belltower-ivy-wall", name: "Ivy and Roses Wall", category: "props", rarity: "common", belltower: "ivy-wall", fit: [14, 9],
    vox: ["belltower-ivy-wall"], blurb: "A stone wall with ivy climbing it and pink and red roses.", sound: "pop",
  },
  {
    id: "prop-belltower-marian-banners", name: "Marian Banners", category: "props", rarity: "special", belltower: "marian-banners", fit: [9, 17],
    vox: ["belltower-marian-banners"], blurb: "Two tall blue banners with white stars on a gold-topped pole.", sound: "chime",
  },
  {
    id: "prop-belltower-painted-bells", name: "Painted Flower Bells", category: "props", rarity: "special", belltower: "painted-bells", fit: [14, 7],
    vox: ["belltower-painted-bells"], blurb: "Three cream bells painted with little red, blue and yellow flowers.", sound: "bell",
  },
  {
    id: "prop-belltower-christmas-bells", name: "Christmas Bells", category: "props", rarity: "rare", belltower: "christmas-bells", fit: [12, 7],
    vox: ["belltower-christmas-bells"], blurb: "Two gold bells with red ribbons, bows and holly, under a green garland.", sound: "bell",
  },
  {
    id: "prop-belltower-eastern-bells", name: "Eastern Bells", category: "props", rarity: "special", belltower: "eastern-bells", fit: [14, 7],
    vox: ["belltower-eastern-bells"], blurb: "Three old-gold bells, each with a dark Eastern cross on its shoulder.", sound: "bell",
  },
  {
    id: "prop-belltower-copper-bells", name: "Old Copper Bells", category: "props", rarity: "special", belltower: "copper-bells", fit: [14, 7],
    vox: ["belltower-copper-bells"], blurb: "Three old copper bells that have gone green with age.", sound: "bell",
  },

  // ── From Mass Usher's church things (10): Adoration candles, a pew with bows, feast banner poles, flower pots, poinsettias, the rough Lent cross, Lent branches, the risen cross, the tetrapod and rose bushes. Made in usher-props.js; his upload with the same slug wins. The crib, tree, paschal candle, Advent wreath, veiled cross, lilies and Mary already exist. ──
  {
    id: "prop-usher-adoration-candles", name: "Adoration Candles", category: "props", rarity: "special", usher: "adoration-candles", fit: [15, 13],
    vox: ["usher-adoration-candles"], blurb: "A tall iron candelabrum with two shorter ones and a row of little candles on a red mat.", sound: "chime",
  },
  {
    id: "prop-usher-pew-bows", name: "Pew with Bows", category: "props", rarity: "common", usher: "pew-bows", fit: [14, 10],
    vox: ["usher-pew-bows"], blurb: "An oak pew with a red bow and green leaves on each end.", sound: "pop",
  },
  {
    id: "prop-usher-feast-banner-poles", name: "Feast Banner Poles", category: "props", rarity: "special", usher: "feast-banner-poles", fit: [13, 17],
    vox: ["usher-feast-banner-poles"], blurb: "Three tall poles with red, blue and green banners: a cross, a star and a crown.", sound: "chime",
  },
  {
    id: "prop-usher-flower-pots", name: "Flower Sunday Pots", category: "props", rarity: "common", usher: "flower-pots", fit: [13, 9],
    vox: ["usher-flower-pots"], blurb: "Three pots heaped with pink, yellow, blue and orange flowers.", sound: "pop",
  },
  {
    id: "prop-usher-poinsettias", name: "Poinsettias", category: "props", rarity: "common", usher: "poinsettias", fit: [10, 6],
    vox: ["usher-poinsettias"], blurb: "Red and white poinsettias in shiny pots for Christmas.", sound: "pop",
  },
  {
    id: "prop-usher-rough-cross", name: "Rough Lent Cross", category: "props", rarity: "special", usher: "rough-cross", fit: [9, 14],
    vox: ["usher-rough-cross"], blurb: "A big rough wooden cross with a purple cloth and stones at its foot.", sound: "chime",
  },
  {
    id: "prop-usher-lent-branches", name: "Lent Branches", category: "props", rarity: "common", usher: "lent-branches", fit: [13, 12],
    vox: ["usher-lent-branches"], blurb: "A jar of bare branches and a bowl of sand and stones on a purple cloth.", sound: "pop",
  },
  {
    id: "prop-usher-risen-cross", name: "Risen Cross", category: "props", rarity: "rare", usher: "risen-cross", fit: [10, 15],
    vox: ["usher-risen-cross"], blurb: "A tall gold cross with a white cloth, and white lilies at its foot. Alleluia!", sound: "chime",
  },
  {
    id: "prop-usher-tetrapod", name: "Tetrapod", category: "props", rarity: "rare", usher: "tetrapod", fit: [8, 9],
    vox: ["usher-tetrapod"], blurb: "A little table with the icon of the Resurrection, two candles and flowers for Pascha.", sound: "chime",
  },
  {
    id: "prop-usher-rose-bushes", name: "Rose Bushes", category: "props", rarity: "common", usher: "rose-bushes", fit: [12, 8],
    vox: ["usher-rose-bushes"], blurb: "Pink and red roses in tubs with blue ribbons, for the Virgin Mary's month.", sound: "pop",
  },

  // ── Garden, Nature & Animals (6) ──
  {
    id: "prop-pine", name: "Evergreen Pine", category: "nature", rarity: "common", starter: true,
    vox: ["diorama-pine"], procedural: "pine",
    blurb: "A tall evergreen pine tree for your diorama.", sound: "pop",
  },
  {
    id: "prop-apple-tree", name: "Apple Tree", category: "nature", rarity: "special",
    vox: ["garden-apple-tree"], procedural: "apple-tree",
    blurb: "An orchard tree dotted with bright red apples.", sound: "pop",
  },
  {
    id: "prop-flowers", name: "Flower Bed", category: "nature", rarity: "common",
    vox: ["diorama-flowers"], procedural: "flowers",
    blurb: "A wooden planter bursting with colorful blossoms.", sound: "pop",
  },
  {
    id: "prop-campfire", name: "Cozy Campfire", category: "nature", rarity: "common", starter: true,
    vox: ["diorama-campfire"], procedural: "campfire",
    blurb: "A warm stone campfire that glows in the dark!", sound: "pop",
  },
  {
    id: "prop-wagon", name: "Harvest Wagon", category: "nature", rarity: "special",
    vox: ["garden-foodbank"], procedural: "wagon",
    blurb: "A harvest cart piled high for the food bank.", sound: "pop",
  },

  // ── Parish & Monastery Animals (30 sculpted variants) ──
  {
    id: "prop-sheep", name: "Woolly Lamb", category: "animals", rarity: "common",
    vox: ["sheep-idle"], animal: "sheep-a", procedural: "sheep",
    blurb: "A woolly little lamb wandering the meadow.", sound: "sheep",
  },
  {
    id: "prop-dog", name: "Parish Pup", category: "animals", rarity: "rare",
    vox: ["dog-idle"], animal: "dog-a", procedural: "dog",
    blurb: "The friendly monastery pup with floppy ears and a wagging tail!", sound: "dog",
  },
  // (all 24 cats walk in Procession and Monastery Porter; the Diorama has these ten)
  ...ANIMAL_VARIANTS.filter((a) => a.id !== "sheep-a" && a.id !== "dog-a" && (!/^cat-(neat|fluffy|kitten)/.test(a.id) || DIORAMA_CATS.has(a.id))).map((a) => ({
    id: `animal-${a.id}`,
    name: a.name,
    category: "animals",
    rarity: a.rarity,
    // geese use their own checklist slugs (goose-a..d, Procession! group), so one upload applies everywhere
    vox: [a.kind === "goose" ? a.id : `${a.kind}-idle`],
    animal: a.id,
    blurb: a.blurb,
    sound: a.sound,
  })),

  // ── From Convent Kitchen (13): the chefs, each told apart by what they wear; their sign hangs in the kitchen, not in their hands (tools/char-variation.py: kitchen_chef; apps/kitchen chef-signs.js). Hair, skin and eyes are looks. His upload with the same slug wins. ──
  {
    id: "kitchen-chef-sister", name: "Sister Teresa", category: "people", rarity: "common",
    vox: ["kitchen-chef-sister-idle"],
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#3b2414" },
    blurb: "Cooks the parish dinner with a big wooden spoon.", sound: "pop",
  },
  {
    id: "kitchen-chef-novice", name: "Brother Lawrence", category: "people", rarity: "common",
    vox: ["kitchen-chef-novice-idle"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#2a1a10" },
    blurb: "Finds God among the pots and pans.", sound: "pop",
  },
  {
    id: "kitchen-chef-autochop", name: "St. Euphrosynos", category: "people", rarity: "special",
    vox: ["kitchen-chef-autochop-idle"],
    look: { hair: "#2e1d12", skin: "#e2b085", eyes: "#2a1a10" },
    blurb: "Brought three apples back from paradise.", sound: "pop",
  },
  {
    id: "kitchen-chef-fastcook", name: "St. Paschal", category: "people", rarity: "special",
    vox: ["kitchen-chef-fastcook-idle"],
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#2f6db5" },
    blurb: "A shepherd boy who became the cooks' patron.", sound: "pop",
  },
  {
    id: "kitchen-chef-autoskillet", name: "St. Lawrence", category: "people", rarity: "special",
    vox: ["kitchen-chef-autoskillet-idle"],
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#3f7a4a" },
    blurb: "The deacon who joked on the gridiron.", sound: "pop",
  },
  {
    id: "kitchen-chef-automeasure", name: "St. Hildegard", category: "people", rarity: "special",
    vox: ["kitchen-chef-automeasure-idle"],
    look: { hair: "#4a2c1a", skin: "#cf9a6c", eyes: "#3b2414" },
    blurb: "Wrote about healing plants and herbs.", sound: "pop",
  },
  {
    id: "kitchen-chef-autobake", name: "St. Zita", category: "people", rarity: "rare",
    vox: ["kitchen-chef-autobake-idle"],
    look: { hair: "#d8d4cc", skin: "#efc6a0", eyes: "#2f6db5" },
    blurb: "Patron of kitchens: angels helped bake her bread.", sound: "pop",
  },
  {
    id: "kitchen-chef-autoplate", name: "St. Martha", category: "people", rarity: "rare",
    vox: ["kitchen-chef-autoplate-idle"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#2f6db5" },
    blurb: "Patron of cooks and hosts.", sound: "pop",
  },
  {
    id: "kitchen-chef-patient", name: "St. Benedict", category: "people", rarity: "rare",
    vox: ["kitchen-chef-patient-idle"],
    look: { hair: "#b3b0aa", skin: "#e2b085", eyes: "#5a3a1e" },
    blurb: "Welcomes every guest as Christ.", sound: "pop",
  },
  {
    id: "kitchen-chef-brigid", name: "St. Brigid of Kildare", category: "people", rarity: "special",
    vox: ["kitchen-chef-brigid-idle"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#3f7a4a" },
    blurb: "Her cross of rushes hangs over many a kitchen door.", sound: "pop",
  },
  {
    id: "kitchen-chef-elizabeth", name: "St. Elizabeth of Hungary", category: "people", rarity: "rare",
    vox: ["kitchen-chef-elizabeth-idle"],
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#2f6db5" },
    blurb: "Her bread for the poor turned to roses.", sound: "pop",
  },
  {
    id: "kitchen-chef-honoratus", name: "St. Honoratus", category: "people", rarity: "rare",
    vox: ["kitchen-chef-honoratus-idle"],
    look: { hair: "#8f8f8f", skin: "#efc6a0", eyes: "#5a3a1e" },
    blurb: "Slides loaves from the oven with a long peel.", sound: "pop",
  },
  {
    id: "kitchen-chef-anthony", name: "St. Anthony of Padua", category: "people", rarity: "special",
    vox: ["kitchen-chef-anthony-idle"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#2a1a10" },
    blurb: "St. Anthony's bread is for the poor.", sound: "pop",
  },

  // ── From Bell Tower (4): the newest ringers (tools/char-variation.py: bell_saint, king_david_idle). Hair, skin and eyes are looks. His upload with the same slug wins. ──
  {
    id: "saint-gregory", name: "St. Gregory the Great", category: "people", rarity: "special",
    vox: ["saint-gregory-idle"],
    look: { hair: "#8a8478", skin: "#e2b085", eyes: "#2a1a10" },
    blurb: "The pope who gathered the chants of the Church.", sound: "pop",
  },
  {
    id: "saint-romanos", name: "St. Romanos the Melodist", category: "people", rarity: "special",
    vox: ["saint-romanos-idle"],
    look: { hair: "#2e1d12", skin: "#d9a679", eyes: "#2a1a10" },
    blurb: "A deacon who sang long hymns he wrote himself.", sound: "pop",
  },
  {
    id: "saint-agatha", name: "St. Agatha", category: "people", rarity: "rare",
    vox: ["saint-agatha-idle"],
    look: { hair: "#4a2c1a", skin: "#f6d7b8", eyes: "#2a1a10" },
    blurb: "Bell founders ask her to watch over their bells.", sound: "pop",
  },
  {
    id: "king-david", name: "King David", category: "people", rarity: "special",
    vox: ["king-david-idle"],
    look: { hair: "#a8481f", skin: "#e2b085", eyes: "#2a1a10" },
    blurb: "Sang the psalms and played the harp for the Lord.", sound: "pop",
  },

  // ── Jesus (3; his wish, Dec 21, 2026: "we can add those Jesus' to the diorama"): the lessons' everyday Jesus, the risen
  // Jesus in white with his arms open, and Jesus on the cross (tools/char-variation.py: jesus_idle, jesus_risen_orans, crucified). ──
  {
    id: "jesus", name: "Jesus", category: "people", rarity: "special",
    vox: ["jesus-idle"],
    look: { hair: "#3a2414", skin: "#c89060", eyes: "#2a1a10" },
    blurb: "Jesus, the Son of God. He loves you!", sound: "chime",
  },
  {
    id: "jesus-risen", name: "Risen Jesus", category: "people", rarity: "special",
    vox: ["jesus-risen-orans"],
    look: { hair: "#3a2414", skin: "#c89060", eyes: "#2a1a10" },
    blurb: "Jesus is risen! Alleluia!", sound: "chime",
  },
  {
    id: "saint-john-old", name: "Old Saint John", category: "people", rarity: "special",
    vox: ["saint-john-old-idle"],
    look: { hair: "#b8b4ac", skin: "#d8a878", eyes: "#2a1a10" },
    blurb: "Saint John the Apostle, very old. Love one another!", sound: "chime",
  },
  {
    id: "jesus-crucified", name: "Jesus on the Cross", category: "people", rarity: "special",
    vox: ["jesus-crucified"],
    look: { hair: "#3a2414", skin: "#c89060", eyes: "#2a1a10" },
    blurb: "Jesus gave his life for us on the cross.", sound: "chime",
  },

  // ── From Mass Usher (7): the ushers who had only stand-ins (tools/char-variation.py: usher_woman, usher_man). Hair, skin and eyes are looks. His upload with the same slug wins. ──
  {
    id: "usher-woman", name: "Woman Usher", category: "people", rarity: "common",
    vox: ["usher-woman-idle"],
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#5a3a1e", belt: "#d8a248" },
    blurb: "Welcomes families in a navy blazer and her brass pin.", sound: "pop",
  },
  {
    id: "usher-young-girl", name: "Young Girl Usher", category: "people", rarity: "common",
    vox: ["usher-young-girl-idle"],
    look: { hair: "#d9b25f", skin: "#efc6a0", eyes: "#3f7a4a", belt: "#d8a248" },
    blurb: "The fastest usher, with a red ribbon at her collar.", sound: "pop",
  },
  {
    id: "usher-old-woman", name: "Experienced Woman Usher", category: "people", rarity: "rare",
    vox: ["usher-old-woman-idle"],
    look: { hair: "#b3b0aa", skin: "#f6d7b8", eyes: "#2f6db5", belt: "#d8a248" },
    blurb: "She has seated families for fifty years.", sound: "pop",
  },
  {
    id: "usher-respected-woman", name: "Respected Woman Usher", category: "people", rarity: "rare",
    vox: ["usher-respected-woman-idle"],
    look: { hair: "#2e1d12", skin: "#b97f55", eyes: "#3b2414", belt: "#d8a248" },
    blurb: "In her Sunday hat, everyone listens when she asks.", sound: "pop",
  },
  {
    id: "usher-greeter", name: "Greeter", category: "people", rarity: "common",
    vox: ["usher-greeter-idle"],
    look: { hair: "#6b4226", skin: "#cf9a6c", eyes: "#3f7a4a", belt: "#d8a248" },
    blurb: "Chats with everyone at the church doors.", sound: "pop",
  },
  {
    id: "usher-sacristan", name: "Sacristan", category: "people", rarity: "rare",
    vox: ["usher-sacristan-idle"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#3b2414", belt: "#d8a248" },
    blurb: "Knows every pew, and keeps the church ready.", sound: "pop",
  },
  {
    id: "usher-choir", name: "Choir Member", category: "people", rarity: "rare",
    vox: ["usher-choir-idle"],
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#5a3a1e", belt: "#d8a248" },
    blurb: "Sings the hymns with her hymnal in hand.", sound: "pop",
  },

  // ── Convent Kitchen (26 food voxels) ──
  ...FOOD_CATALOG.filter((f) => f.id !== "burnt_lump").map((f) => ({
    id: `kitchen-${f.id}`,
    name: f.name,
    category: "kitchen",
    rarity: f.category === "ingredient" ? "common" : f.category === "warm" ? "rare" : "special",
    vox: [f.slug],
    food: f.id,
    blurb: f.note,
    sound: "pop",
  })),

  // ── Things to carry (8): give one to a figure, or set it down anywhere. Made from voxels in items.js; his upload wins. ──
  {
    id: "item-taper", name: "Beeswax Taper", category: "items", rarity: "common", item: "taper", plural: "tapers",
    vox: ["church-byz-taper"], blurb: "A thin beeswax candle, like at the Easter Vigil.", sound: "chime",
  },
  {
    id: "item-votive", name: "Votive Candle", category: "items", rarity: "common", item: "votive",
    vox: ["church-votive-candle"], blurb: "A little red prayer candle.", sound: "chime",
  },
  {
    id: "item-basket", name: "Harvest Basket", category: "items", rarity: "common", item: "basket",
    vox: ["garden-basket"], blurb: "A basket of apples from the garden.", sound: "pop",
  },
  {
    id: "item-bouquet", name: "Flowers", category: "items", rarity: "common", item: "bouquet", plural: "bunches of flowers",
    vox: ["diorama-bouquet"], blurb: "A bunch of flowers for Our Lady.", sound: "pop",
  },
  {
    id: "item-bread", name: "Loaf of Bread", category: "items", rarity: "common", item: "bread", plural: "loaves of bread",
    vox: ["diorama-bread"], blurb: "Warm bread to share.", sound: "pop",
  },
  {
    id: "item-cross", name: "Processional Cross", category: "items", rarity: "special", item: "cross", plural: "processional crosses",
    vox: ["diorama-cross"], blurb: "The tall cross that leads the procession.", sound: "chime",
  },
  {
    id: "item-censer", name: "Censer", category: "items", rarity: "special", item: "censer",
    vox: ["diorama-censer"], blurb: "Sweet incense rising up like a prayer.", sound: "bell",
  },
  {
    id: "item-ripidion", name: "Ripidion", category: "items", rarity: "rare", item: "ripidion",
    vox: ["diorama-ripidion"], blurb: "A shining golden fan with a seraph.", sound: "chime",
  },

  // ── Mass Porter's carried props (3): held like the things above. Made in js/carry-props.js; his upload with the same slug (porter-<kind>) wins. ──
  {
    id: "prop-porter-candle-box", name: "Box of Candles", category: "items", rarity: "common", carry: "candle-box", plural: "boxes of candles", fit: [6, 6],
    vox: ["porter-candle-box"], blurb: "A crate of beeswax candles for the church.", sound: "chime",
  },
  {
    id: "prop-porter-book", name: "Book", category: "items", rarity: "common", carry: "book", plural: "books", fit: [4, 6],
    vox: ["porter-book"], blurb: "A red prayer book with a golden cross.", sound: "pop",
  },
  {
    id: "prop-porter-flour-sack", name: "Sack of Flour", category: "items", rarity: "common", carry: "flour-sack", plural: "sacks of flour", fit: [6, 8],
    vox: ["porter-flour-sack"], blurb: "A sack of flour for the bakery.", sound: "pop",
  },

  // ── Decorations (5) for the glowing spots on every backdrop (spots.js); they go on the floor too. Made in items.js. ──
  {
    id: "decor-wreath", name: "Wreath", category: "props", rarity: "common", item: "wreath", plural: "wreaths", fit: [7, 8],
    vox: ["diorama-wreath"], blurb: "A green wreath with a red bow. Hang it on a door!", sound: "pop",
  },
  {
    id: "decor-flower-box", name: "Flower Box", category: "props", rarity: "common", item: "flower-box", plural: "flower boxes", fit: [7, 6],
    vox: ["diorama-flower-box"], blurb: "A window box full of flowers. Hang it on a wall!", sound: "pop",
  },
  {
    id: "decor-banner", name: "Feast Banner", category: "props", rarity: "special", item: "banner", fit: [7, 10],
    vox: ["diorama-banner"], blurb: "A white and gold banner for a feast day. Hang it up high!", sound: "pop",
  },
  {
    id: "decor-lantern", name: "Hanging Lantern", category: "props", rarity: "special", item: "hanging-lantern", fit: [5, 8],
    vox: ["diorama-hanging-lantern"], blurb: "A glowing lantern on a hook. Hang it by a door!", sound: "chime",
  },
  {
    id: "decor-weathervane", name: "Weathervane", category: "props", rarity: "rare", item: "weathervane", fit: [7, 11],
    vox: ["diorama-weathervane"], blurb: "A golden rooster for the very top of a roof!", sound: "bird",
  },

  // ── From Mass Porter (16): the gate's visitors. Their clothes are baked into the variations (tools/char-variation.py, porter_*); only hair, skin and eyes are looks. His upload with the same slug wins. ──
  {
    id: "porter-pizza", name: "Pizza Delivery", category: "people", rarity: "common",
    vox: ["pizza-idle", "pizza-walk"],
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#5a3a1e" },
    blurb: "Hot pizza for the whole parish hall!", sound: "pop",
  },
  {
    id: "porter-repair", name: "Handyman", category: "people", rarity: "common",
    vox: ["repair-idle", "repair-walk"],
    look: { hair: "#6b4226", skin: "#cf9a6c", eyes: "#2f6db5" },
    blurb: "Fixes the roof and the heater with his wrench.", sound: "pop",
  },
  {
    id: "porter-clown", name: "Clown", category: "people", rarity: "special",
    vox: ["clown-idle", "clown-walk"],
    look: { hair: "#1b1410", skin: "#f6d7b8", eyes: "#3f7a4a" },
    blurb: "Honk! A red balloon for every child.", sound: "chime",
  },
  {
    id: "porter-peddler", name: "Peddler", category: "people", rarity: "common",
    vox: ["visitor-peddler-idle", "visitor-peddler-walk"],
    look: { hair: "#8f8f8f", skin: "#b97f55", eyes: "#3b2414" },
    blurb: "Pots and pans jingle on his back.", sound: "pop",
  },
  {
    id: "porter-tourist", name: "Tourist", category: "people", rarity: "common",
    vox: ["visitor-tourist-idle", "visitor-tourist-walk"],
    look: { hair: "#d9b25f", skin: "#efc6a0", eyes: "#2f6db5" },
    blurb: "Studies his map outside the gate.", sound: "pop",
  },
  {
    id: "porter-juggler", name: "Juggler", category: "people", rarity: "special",
    vox: ["visitor-juggler-idle", "visitor-juggler-walk"],
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#3f7a4a" },
    blurb: "Three balls in the air, and not one drops.", sound: "chime",
  },
  {
    id: "porter-jogger", name: "Jogger", category: "people", rarity: "common",
    vox: ["visitor-jogger-idle", "visitor-jogger-walk"],
    look: { hair: "#2e1d12", skin: "#9a6442", eyes: "#2a1a10" },
    blurb: "Runs past the monastery every morning.", sound: "pop",
  },
  {
    id: "porter-vacuum", name: "Vacuum Salesman", category: "people", rarity: "common",
    vox: ["visitor-vacuum-idle", "visitor-vacuum-walk"],
    look: { hair: "#6b4226", skin: "#e2b085", eyes: "#5f7180" },
    blurb: "Wants to show you the very best vacuum.", sound: "pop",
  },
  {
    id: "porter-ball", name: "Boy with a Ball", category: "people", rarity: "common",
    vox: ["visitor-ball-idle", "visitor-ball-walk"],
    look: { hair: "#1b1410", skin: "#cf9a6c", eyes: "#3b2414" },
    blurb: "Holds his ball up high. Who wants to play?", sound: "pop",
  },
  {
    id: "porter-bell", name: "Bell-Ringer Boy", category: "people", rarity: "special",
    vox: ["visitor-bell-idle", "visitor-bell-walk"],
    look: { hair: "#d9b25f", skin: "#f6d7b8", eyes: "#2f6db5" },
    blurb: "Rings the bell and runs away giggling!", sound: "bird",
  },
  {
    id: "porter-photo", name: "Photographer", category: "people", rarity: "special",
    vox: ["visitor-photo-idle", "visitor-photo-walk"],
    look: { hair: "#2e1d12", skin: "#b97f55", eyes: "#3b2414" },
    blurb: "Say cheese! A picture of the whole church.", sound: "chime",
  },
  {
    id: "porter-hurt", name: "Hurt Traveler", category: "people", rarity: "common",
    vox: ["visitor-hurt-idle", "visitor-hurt-walk"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#5a3a1e" },
    blurb: "A bandaged head and a sling: he needs help.", sound: "pop",
  },
  {
    id: "porter-cold", name: "Cold Child", category: "people", rarity: "common",
    vox: ["visitor-cold-idle", "visitor-cold-walk"],
    look: { hair: "#a8692f", skin: "#f6d7b8", eyes: "#2f6db5" },
    blurb: "Bundled up in a red scarf, shivering.", sound: "pop",
  },
  {
    id: "porter-choir", name: "Choir Girl", category: "people", rarity: "special",
    vox: ["visitor-choir-idle", "visitor-choir-walk"],
    look: { hair: "#2e1d12", skin: "#9a6442", eyes: "#3b2414" },
    blurb: "Sings with a songbook and a big bow.", sound: "chime",
  },
  {
    id: "porter-room", name: "Weary Traveler", category: "people", rarity: "common",
    vox: ["visitor-room-idle", "visitor-room-walk"],
    look: { hair: "#8a3b1e", skin: "#e2b085", eyes: "#3f7a4a" },
    blurb: "Needs a bed for the night.", sound: "pop",
  },
  {
    id: "porter-slip", name: "Man with a Slip", category: "people", rarity: "rare",
    vox: ["visitor-slip-idle", "visitor-slip-walk"],
    look: { hair: "#8f8f8f", skin: "#cf9a6c", eyes: "#2f6db5" },
    blurb: "Holds up his permission slip: all in order!", sound: "chime",
  },
  {
    id: "porter-family", name: "Mother and Baby", category: "people", rarity: "special",
    vox: ["visitor-family-idle", "visitor-family-walk"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#3b2414" },
    blurb: "Came to pray with the brothers, the baby fast asleep.", sound: "pop",
  },
  {
    id: "porter-bread", name: "Bread Lady", category: "people", rarity: "special",
    vox: ["visitor-bread-idle", "visitor-bread-walk"],
    look: { hair: "#bdbdbd", skin: "#e2b085", eyes: "#3b2414" },
    blurb: "A tray of warm loaves for the monastery.", sound: "pop",
  },
  {
    id: "porter-delivery", name: "Candle Man", category: "people", rarity: "special",
    vox: ["visitor-delivery-idle", "visitor-delivery-walk"],
    look: { hair: "#2e1d12", skin: "#cf9a6c", eyes: "#3b2414" },
    blurb: "A crate of candles for the chapel.", sound: "chime",
  },
  {
    id: "porter-novice", name: "Brother Novice", category: "people", rarity: "rare",
    vox: ["porter-novice-idle", "porter-novice-walk"],
    look: { hair: "#6a4a2a", skin: "#efc6a0", eyes: "#2f6db5" },
    blurb: "New at the monastery: sweeps the gate with his broom.", sound: "pop",
  },
  {
    id: "porter-cat", name: "Sister with the Cat", category: "people", rarity: "rare",
    vox: ["porter-cat-idle", "porter-cat-walk"],
    look: { hair: "#2e1d12", skin: "#e2b085", eyes: "#3b2414" },
    blurb: "The convent's orange cat rides along on her veil.", sound: "pop",
  },
  // ── From Candle Rack (13): your helpers and the people who come to pray (tools/char-variation.py: candle_helper, pray_variant). Hair, skin and eyes are looks. His upload with the same slug wins. ──
  {
    id: "candle-helper-girl", name: "Altar Server Girl", category: "people", rarity: "special",
    vox: ["candle-helper-girl-idle", "candle-helper-girl-walk"],
    look: { hair: "#6b4226", skin: "#efc6a0", eyes: "#2f6db5" },
    blurb: "Quick on her feet, she lights the candles before Mass.", sound: "pop",
  },
  {
    id: "candle-helper-bell", name: "Bell Boy", category: "people", rarity: "common",
    vox: ["candle-helper-bell-idle", "candle-helper-bell-walk"],
    look: { hair: "#1b1410", skin: "#cf9a6c", eyes: "#3b2414" },
    blurb: "He rings his brass bell when the door creaks.", sound: "pop",
  },
  {
    id: "candle-helper-sacristan", name: "Sacristan", category: "people", rarity: "special",
    vox: ["candle-helper-sacristan-idle", "candle-helper-sacristan-walk"],
    look: { hair: "#2e1d12", skin: "#e2b085", eyes: "#5a3a1e" },
    blurb: "He knows every candle in the church, and carries the keys.", sound: "pop",
  },
  {
    id: "candle-helper-sister", name: "Sister Sacristan", category: "people", rarity: "rare",
    vox: ["candle-helper-sister-idle", "candle-helper-sister-walk"],
    look: { hair: "#2e1d12", skin: "#f6d7b8", eyes: "#3f7a4a" },
    blurb: "She keeps the sanctuary lamp burning, red glass held up high.", sound: "pop",
  },
  {
    id: "candle-helper-grandmother", name: "Grandmother with Matches", category: "people", rarity: "rare",
    vox: ["candle-helper-grandmother-idle", "candle-helper-grandmother-walk"],
    look: { hair: "#b3b0aa", skin: "#efc6a0", eyes: "#5f7180" },
    blurb: "She always has a box of matches, and one is lit.", sound: "pop",
  },
  {
    id: "candle-helper-deacon", name: "Deacon", category: "people", rarity: "rare",
    vox: ["candle-helper-deacon-idle", "candle-helper-deacon-walk"],
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#2a1a10" },
    blurb: "A gold stole and a long brass candle lighter.", sound: "pop",
  },
  {
    id: "candle-helper-old", name: "Old Brother", category: "people", rarity: "rare",
    vox: ["candle-helper-old-idle", "candle-helper-old-walk"],
    look: { hair: "#8f8f8f", skin: "#efc6a0", eyes: "#5a3a1e" },
    blurb: "Slow and steady, with a thick beeswax candle that burns long.", sound: "pop",
  },
  {
    id: "candle-pray-mother", name: "Mother in a Blue Kerchief", category: "people", rarity: "common",
    vox: ["pray-mother-idle", "pray-mother-walk"],
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#3b2414" },
    blurb: "She comes to the candles to pray for her family.", sound: "pop",
  },
  {
    id: "candle-pray-granny", name: "Granny at Prayer", category: "people", rarity: "common",
    vox: ["pray-granny-idle", "pray-granny-walk"],
    look: { hair: "#d8d4cc", skin: "#f6d7b8", eyes: "#2f6db5" },
    blurb: "Gray hair under a cream veil: she prays every morning.", sound: "pop",
  },
  {
    id: "candle-pray-nun", name: "Sister at Prayer", category: "people", rarity: "special",
    vox: ["pray-nun-idle", "pray-nun-walk"],
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#5a3a1e" },
    blurb: "A white habit and a black veil, kneeling at the rack.", sound: "pop",
  },
  {
    id: "candle-pray-monk", name: "Monk at Prayer", category: "people", rarity: "special",
    vox: ["pray-monk-idle", "pray-monk-walk"],
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#3b2414" },
    blurb: "A brown habit and a black cap, lighting a candle for the monastery.", sound: "pop",
  },
  {
    id: "candle-pray-worker", name: "Man in a Safety Vest", category: "people", rarity: "common",
    vox: ["pray-worker-idle", "pray-worker-walk"],
    look: { hair: "#6b4226", skin: "#cf9a6c", eyes: "#2f6db5" },
    blurb: "He stops in on his way to work, cap in a bright orange.", sound: "pop",
  },
  {
    id: "candle-pray-traveler", name: "Traveler with a Pack", category: "people", rarity: "special",
    vox: ["pray-traveler-idle", "pray-traveler-walk"],
    look: { hair: "#8a3b1e", skin: "#e2b085", eyes: "#3f7a4a" },
    blurb: "A pilgrim with a bedroll on his back, thanking God for the road.", sound: "pop",
  },
];

// ── Seasonal pieces: free while their season of the Church's year is on (seasons.js), never in a Prize Box. When the
// season ends, the ones set out are packed away and come back next year (store.js). Props are made in items.js; the
// people are his drawings only (never made in code): they show up on the shelf once he uploads them. ──
const S = (season, id, name, item, fit, blurb, extra = {}) => ({
  id: `season-${id}`, name, category: "props", rarity: "special", season, item, fit, vox: [`diorama-${item}`], blurb, sound: "chime", ...extra,
});
const who = (season, id, name, blurb) => ({
  id: `season-${id}`, name, category: "people", rarity: "special", season, vox: [`diorama-${id}`], needsDrawing: true, blurb, sound: "pop",
});
export const SEASON_PIECES = [
  S("advent", "advent-wreath", "Advent Wreath", "advent-wreath", [8, 7], "Three purple candles and one rose. Light one more each week of Advent!"),
  S("advent", "advent-door-wreath", "Advent Door Wreath", "advent-door-wreath", [7, 8], "A green wreath with a purple bow. We're waiting for Jesus!"),
  S("advent", "jesse-tree", "Jesse Tree", "jesse-tree", [8, 14], "Each little sign tells a story from the Bible, all the way to Jesus."),
  S("christmas", "manger", "Manger", "manger", [8, 6], "A wooden manger full of straw, a bed for baby Jesus."),
  S("christmas", "bethlehem-star", "Star of Bethlehem", "bethlehem-star", [7, 10], "The bright star that led the Wise Men to Jesus."),
  S("christmas", "christmas-tree", "Christmas Tree", "christmas-tree", [8, 13], "A little tree with a gold star on top. Merry Christmas!"),
  who("christmas", "nativity-mary", "The Virgin Mary", "The Virgin Mary, the Mother of Jesus."),
  who("christmas", "nativity-joseph", "Saint Joseph", "Joseph, who took care of the Virgin Mary and Jesus."),
  who("christmas", "nativity-baby-jesus", "Baby Jesus", "Jesus is born! Put Him in the manger."),
  who("christmas", "nativity-shepherd", "Shepherd", "A shepherd who came to see the baby."),
  who("christmas", "nativity-angel", "Angel", "Glory to God in the highest!"),
  who("christmas", "nativity-wise-man", "Wise Man", "A king from the East, bringing a gift."),
  S("hallowtide", "jack-o-lantern", "Jack-o'-Lantern", "jack-o-lantern", [6, 6], "A glowing pumpkin for All Hallows' Eve, the night before All Saints' Day."),
  S("hallowtide", "pumpkins", "Pumpkins", "pumpkins", [8, 5], "Three pumpkins from the autumn harvest."),
  S("hallowtide", "saints-banner", "All Saints Banner", "saints-banner", [7, 10], "A banner for all the saints in heaven. They pray for us!"),
  S("lent", "veiled-cross", "Veiled Cross", "veiled-cross", [6, 13], "Near the end of Lent, the cross is covered in purple until Easter."),
  S("lent", "crown-thorns", "Crown of Thorns", "crown-thorns", [7, 3], "Jesus wore a crown of thorns because He loves us so much."),
  S("lent", "palms", "Palm Branches", "palms", [6, 10], "Hosanna! Wave palms like the people did on Palm Sunday."),
  S("easter", "lilies", "Easter Lilies", "lilies", [6, 10], "White lilies for Easter. Jesus is risen!"),
  S("easter", "empty-tomb", "Empty Tomb", "empty-tomb", [9.6, 7], "The stone is rolled away. The tomb is empty! Alleluia!"),
  S("easter", "paschal-candle", "Paschal Candle", "paschal-candle", [4, 14], "The big Easter candle. Christ is our light!"),
  S("easter", "pascha-basket", "Pascha Basket", "pascha-basket", [7, 6], "Paska bread and pysanky eggs, ready to be blessed."),
  S("easter", "easter-banner", "Alleluia Banner", "easter-banner", [7, 10], "A white and gold banner. Alleluia! Christ is risen!"),
];
export const isSeasonPiece = (id) => SEASON_PIECES.some((p) => p.id === id);

export const STARTER_IDS = PIECES.filter((p) => p.starter).map((p) => p.id);
export const pieceById = (id) => PIECES.find((p) => p.id === id) ?? SEASON_PIECES.find((p) => p.id === id) ?? null;
export const baseById = (id, bases = BASES) => bases.find((b) => b.id === id) ?? null;

const slugify = (v) => String(v ?? "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const cleanHex = (v, fb) => (HEX6.test(String(v ?? "").trim()) ? String(v).trim().toLowerCase() : fb);

/** Sanitize a custom Studio scene definition; returns null if invalid. Shared by Worker & client. */
export function cleanScene(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = slugify(raw.id || raw.name);
  if (!id) return null;
  const fallback = BASES.find((b) => b.id === id) ?? BASES[0];
  const name = String(raw.name ?? fallback.name ?? id).trim().slice(0, 40) || id;
  const short = String(raw.short ?? name).trim().slice(0, 16) || name.slice(0, 16);
  const emoji = String(raw.emoji ?? fallback.emoji ?? "🧱").trim().slice(0, 8) || "🧱";
  const rarity = ["common", "special", "rare"].includes(raw.rarity) ? raw.rarity : "special";
  const style = VALID_STYLES.has(raw.style) ? raw.style : (BASES.some((b) => b.id === id) ? id : "plain");
  const backdropSlug = slugify(raw.backdropSlug) || `diorama-bg-${id}`;
  const say = String(raw.say ?? `${name}!`).trim().slice(0, 120) || `${name}!`;
  const blurb = String(raw.blurb ?? `Custom ${name} scene from the Studio.`).trim().slice(0, 160);
  const p = raw.palette ?? {};
  const fbPal = fallback.palette;
  const palette = {
    sky: cleanHex(p.sky, fbPal.sky),
    slab: cleanHex(p.slab, fbPal.slab),
    rim: cleanHex(p.rim, fbPal.rim),
    tileA: cleanHex(p.tileA, fbPal.tileA),
    tileB: cleanHex(p.tileB, fbPal.tileB),
    accent: cleanHex(p.accent, fbPal.accent),
  };
  return { id, name, short, emoji, starter: !!raw.starter, rarity, say, blurb, backdropSlug, style, palette };
}

/** Text from the Studio (world names, blurbs) made safe to put inside HTML. */
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Merge Studio-saved scenes over built-in worlds (matching IDs replace in place; new IDs append). */
export function mergeBases(builtIn = BASES, custom = []) {
  const out = builtIn.map((b) => ({ ...b, palette: { ...b.palette } }));
  const index = new Map(out.map((b, i) => [b.id, i]));
  for (const raw of Array.isArray(custom) ? custom : []) {
    const clean = cleanScene(raw);
    if (!clean) continue;
    if (index.has(clean.id)) out[index.get(clean.id)] = clean;
    else {
      index.set(clean.id, out.length);
      out.push(clean);
    }
  }
  return out;
}

// ── Weight: who may stand on whom (tweak the tables below; rules.js reads them) ──
/** Weight classes, lightest first. A figure may stand on another figure only if it is strictly lighter,
 *  and on a prop only if its class is no more than the prop's max load. */
export const WEIGHT_CLASSES = ["tiny", "small", "medium", "large"];
/** Weight of every animal (by its drawing id, like "goose-d"); one not listed counts as medium. */
export const ANIMAL_WEIGHT = {
  "goose-d": "tiny", "duck-b": "tiny",
  "sheep-a": "small", "goat-a": "small", "pig-a": "small",
  "dog-a": "small", "dog-b": "small", "dog-c": "small", "cat-a": "small", "cat-b": "small", ...Object.fromEntries([...DIORAMA_CATS].map((id) => [id, /kitten/.test(id) ? "tiny" : "small"])),
  "chicken-a": "small", "chicken-b": "small", "chicken-c": "small", "duck-a": "small", "duck-c": "small",
  "goose-a": "small", "goose-b": "small", "goose-c": "small", "rabbit-a": "small", "rabbit-b": "small", "rabbit-c": "small",
  "sheep-b": "medium", "goat-b": "medium", "goat-c": "medium", "pig-b": "medium", "pig-c": "medium",
  "cow-a": "large", "cow-b": "large", "horse-b": "large", "horse-c": "large",
};
/** Weight of the rest of what can go on top: people, and the things to carry and cook. */
export const OTHER_WEIGHT = { people: "medium", clergy: "medium", items: "tiny", kitchen: "tiny" };
/** Props, buildings and trees: their weight (they never go on top) and their max load (what they can carry;
 *  "none" carries nothing). Trees carry up to medium (a dog in the branches); big props carry large. */
export const PROP_WEIGHT_LOAD = {
  "prop-pew": { weight: "large", load: "large" }, "prop-altar": { weight: "large", load: "large" }, // the altar is holy: rules.js keeps everything off it
  "prop-candle-rack": { weight: "large", load: "large" }, "prop-bell-tower": { weight: "large", load: "large" },
  "prop-well": { weight: "large", load: "large" }, "prop-wagon": { weight: "large", load: "large" },
  "prop-stone-spire": { weight: "large", load: "large" }, "prop-clock-tower": { weight: "large", load: "large" },
  "prop-eastern-belfry": { weight: "large", load: "large" }, "prop-night-tower": { weight: "large", load: "large" },
  "prop-town-house": { weight: "large", load: "large" }, "prop-church-bell": { weight: "large", load: "large" },
  "prop-semantron": { weight: "medium", load: "medium" },
  "prop-pine": { weight: "large", load: "medium" }, "prop-apple-tree": { weight: "large", load: "medium" },
  "prop-flowers": { weight: "medium", load: "small" },
  "prop-monstrance": { weight: "small", load: "none" }, "prop-lamp": { weight: "small", load: "none" },
  "prop-lantern": { weight: "tiny", load: "none" }, "prop-dove": { weight: "tiny", load: "none" },
  "prop-campfire": { weight: "medium", load: "none" }, "prop-lantern-post": { weight: "medium", load: "none" },
  "prop-garden-windmill": { weight: "large", load: "large" },
  "prop-garden-hen-house": { weight: "large", load: "large" },
  "prop-garden-fountain": { weight: "large", load: "large" },
  "prop-garden-mary-shrine": { weight: "large", load: "large" },
  "prop-church-crib": { weight: "large", load: "small" }, "prop-church-mary": { weight: "medium", load: "none" }, "prop-church-grotto": { weight: "large", load: "large" },
  "prop-kitchen-hearth": { weight: "large", load: "small" }, "prop-kitchen-dome-oven": { weight: "large", load: "small" }, "prop-kitchen-hanging-pots": { weight: "large", load: "none" },
  "prop-kitchen-gingerbread-house": { weight: "medium", load: "none" }, "prop-kitchen-joseph-table": { weight: "large", load: "medium" },
  "prop-garden-sword-stone": { weight: "medium", load: "medium" },
  "prop-garden-practice-knight": { weight: "medium", load: "none" },
  "prop-garden-scarecrow": { weight: "medium", load: "none" },
  "prop-garden-hay-bale": { weight: "medium", load: "medium" },
  "prop-garden-snowman": { weight: "medium", load: "none" },
  "prop-garden-beehive": { weight: "medium", load: "none" },
  "prop-garden-rose-arch": { weight: "large", load: "none" },
  "prop-garden-birdhouse": { weight: "small", load: "none" },
  "prop-garden-bird-table": { weight: "medium", load: "small" },
  "prop-garden-sunflower": { weight: "small", load: "none" },
  "prop-garden-wheat-sheaf": { weight: "small", load: "none" },
  "prop-garden-mushroom": { weight: "small", load: "none" },
  "prop-garden-hourglass": { weight: "small", load: "none" },
  "prop-garden-present": { weight: "small", load: "none" },
  "prop-garden-easter-egg": { weight: "tiny", load: "none" },
  "season-christmas-tree": { weight: "large", load: "medium" }, "season-jesse-tree": { weight: "large", load: "small" },
  "season-empty-tomb": { weight: "large", load: "large" }, "season-manger": { weight: "medium", load: "medium" },
  "season-advent-wreath": { weight: "small", load: "none" }, "season-paschal-candle": { weight: "small", load: "none" },
  "season-jack-o-lantern": { weight: "small", load: "none" }, "season-veiled-cross": { weight: "small", load: "none" },
};
/** How heavy a piece is. */
export function weightOf(pieceIn) {
  const p = typeof pieceIn === "string" ? pieceById(pieceIn) : pieceIn;
  if (!p) return "tiny";
  if (PROP_WEIGHT_LOAD[p.id]) return PROP_WEIGHT_LOAD[p.id].weight;
  if (p.animal) return ANIMAL_WEIGHT[p.animal] ?? "medium";
  return OTHER_WEIGHT[p.category] ?? "tiny";
}
/** The heaviest class a piece can carry ("none": nothing). A figure carries only what is lighter than itself. */
export function maxLoadOf(pieceIn) {
  const p = typeof pieceIn === "string" ? pieceById(pieceIn) : pieceIn;
  if (!p) return "none";
  if (PROP_WEIGHT_LOAD[p.id]) return PROP_WEIGHT_LOAD[p.id].load;
  if (p.animal || p.category === "people" || p.category === "clergy") {
    const i = WEIGHT_CLASSES.indexOf(weightOf(p));
    return i > 0 ? WEIGHT_CLASSES[i - 1] : "none";
  }
  return "none";
}
/** 0 = none, 1 = tiny … 4 = large. */
export const weightRank = (cls) => WEIGHT_CLASSES.indexOf(cls) + 1;

// ── Light emitters (glow brightness can be adjusted per piece from 0 to 2) ──
export const LIGHT_SPECS = {
  "prop-campfire": { color: "#ff7e29", intensity: 2.0, distance: 34, y: 2.8, flicker: true },
  "prop-lantern-post": { color: "#ffbe55", intensity: 1.75, distance: 34, y: 8.6, flicker: false },
  "prop-lantern": { color: "#ffcc66", intensity: 1.45, distance: 26, y: 5.4, flicker: false },
  "decor-lantern": { color: "#ffcc66", intensity: 1.3, distance: 24, y: 3.4, flicker: false },
  "prop-lamp": { color: "#ff4252", intensity: 1.35, distance: 24, y: 5.4, flicker: true },
  "prop-candle-rack": { color: "#ffd074", intensity: 1.5, distance: 26, y: 5.2, flicker: true },
  "prop-altar": { color: "#ffd480", intensity: 1.35, distance: 26, y: 6.4, flicker: true },
  "prop-monstrance": { color: "#ffe178", intensity: 1.6, distance: 28, y: 5.8, flicker: false },
  "prop-night-tower": { color: "#ffc86b", intensity: 1.3, distance: 28, y: 12.0, flicker: false },
  "server-candle": { color: "#ffd074", intensity: 1.15, distance: 22, y: 4.5, flicker: true },
  "server-taper": { color: "#ffd074", intensity: 1.15, distance: 22, y: 4.5, flicker: true },
  "item-taper": { color: "#ffd074", intensity: 1.0, distance: 18, y: 3.2, flicker: true },
  "item-votive": { color: "#ff9a52", intensity: 0.95, distance: 18, y: 2.4, flicker: true },
  "season-advent-wreath": { color: "#ffd074", intensity: 1.1, distance: 20, y: 3.4, flicker: true },
  "season-jack-o-lantern": { color: "#ffa040", intensity: 1.2, distance: 20, y: 2.6, flicker: true },
  "season-paschal-candle": { color: "#ffd074", intensity: 1.3, distance: 24, y: 8.4, flicker: true },
  "season-bethlehem-star": { color: "#fff0a0", intensity: 1.1, distance: 26, y: 4.0, flicker: false },
};

/** Light emitter spec for a piece ID (or piece object), or null. */
export function lightSpecOf(pieceIn) {
  const id = typeof pieceIn === "string" ? pieceIn : pieceIn?.id;
  return LIGHT_SPECS[id] ?? null;
}

/** True when a piece or placed item (directly or via what it holds) emits adjustable light. */
export function isLightPiece(itemOrPiece) {
  if (!itemOrPiece) return false;
  if (typeof itemOrPiece === "string") return !!LIGHT_SPECS[itemOrPiece];
  return !!(LIGHT_SPECS[itemOrPiece.id] || (itemOrPiece.hold && LIGHT_SPECS[itemOrPiece.hold]));
}
