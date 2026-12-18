// Drawings made in the Studio's Drawings page (angelio.org/studio/draw/), the same pixel format as the Lesson
// Studio's sprites/<name>.json (sdcourses), so drawings move between them as they are:
//   {name, width, height, fps, palette: ['#RRGGBB', …], frames: [[row, …], …], layers?, kind?: 'comic', comic?, words?}
// Each row is a string, one character per pixel: '.' is see-through, otherwise the position in the palette
// (0–9, then a–z). 1 to 8 frames (a comic: up to 12 panels). Pure: used by the Worker and the tests.
//
// Voxel models (MagicaVoxel .vox files, made on his Mac) are kept beside them: the file in R2 at content/art/vox/<slug>.vox,
// and a note here (voxels: {slug: {saved, frames, size, fps}}; fps: how fast the frames play, frames a second). A checklist item is "made" when it has either.
// CHECKLISTS: what each game needs. His ticks are kept with the drawings (done: {slug: true}).

import { COURSE_SCENE_ITEMS } from "./course-scenes.js";
import { JESSE_ITEMS } from "./jesse-models.js";
import { CAST_ITEMS } from "./jesse-scenes.js";
import { FOOD_CATALOG } from "./food-voxels.js";
import { BODIES } from "../games/diorama/poses.js";

export const CODES = "0123456789abcdefghijklmnopqrstuvwxyz";
export const artSlug = (name) => String(name ?? "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Check one drawing; returns {slug, drawing} (cleaned) or throws an Error with a plain message. */
export function checkDrawing(s) {
  const slug = artSlug(s?.name);
  if (!slug) throw new Error("Give it a name");
  const { width: w, height: h } = s;
  if (s.kind === "sketch") throw new Error("Sketches stay in the Lesson Studio");
  if (![w, h].every((n) => Number.isInteger(n) && n >= 8 && n <= 64)) throw new Error("Size must be 8 to 64 pixels");
  const palette = (s.palette ?? []).slice(0, CODES.length);
  if (!palette.every((c) => /^#[0-9a-f]{6}$/i.test(c))) throw new Error("Bad color in the palette");
  const allowed = new RegExp(`^[.${CODES.slice(0, palette.length)}]{${w}}$`);
  const comic = s.kind === "comic";
  if (!Array.isArray(s.frames) || s.frames.length < 1 || s.frames.length > (comic ? 12 : 8)) throw new Error(comic ? "1 to 12 panels" : "1 to 8 frames");
  const okFrame = (fr) => Array.isArray(fr) && fr.length === h && fr.every((row) => typeof row === "string" && allowed.test(row));
  if (!s.frames.every(okFrame)) throw new Error("A frame doesn't match the size");
  const out = { name: String(s.name).trim().slice(0, 60), width: w, height: h, fps: Math.max(1, Math.min(12, Math.round(Number(s.fps) || 4))), palette, frames: s.frames };
  if (Array.isArray(s.layers) && s.layers.length > 1) {
    if (s.layers.length > 8) throw new Error("8 layers at most");
    out.layers = s.layers.map((l, i) => {
      if (!Array.isArray(l?.frames) || l.frames.length !== s.frames.length || !l.frames.every(okFrame)) throw new Error("A layer doesn't match the drawing");
      return { name: String(l.name || `Layer ${i + 1}`).slice(0, 30), ...(l.hidden ? { hidden: true } : {}), frames: l.frames };
    });
  }
  if (comic) {
    const pick = (v, list, d) => (list.includes(v) ? v : d);
    out.kind = "comic";
    out.comic = { paper: pick(s.comic?.paper, ["white", "black", "none"], "white"), gap: Math.max(0, Math.min(16, Math.round(Number(s.comic?.gap) || 0))), border: s.comic?.border !== false };
    out.words = s.frames.map((_, i) => (Array.isArray(s.words?.[i]) ? s.words[i] : []).slice(0, 20).map((t) => ({
      text: String(t?.text ?? "").slice(0, 400), x: Math.round(Number(t?.x) || 0), y: Math.round(Number(t?.y) || 0),
      font: pick(t?.font, ["pixel", "sans", "serif", "bold"], "pixel"), size: pick(t?.size, ["s", "m", "l"], "m"),
      bubble: pick(t?.bubble, ["none", "speech", "thought", "box"], "none"), tail: pick(t?.tail, ["left", "right"], "left"),
      wrap: Math.max(10, Math.min(64, Math.round(Number(t?.wrap) || 40))), dark: !!t?.dark })));
  }
  return { slug, drawing: out };
}

/** The stored document: {drawings: {slug: drawing}, voxels: {slug: {saved, frames, size}}, favorites: [slug], done: {slug: true}}. */
export function emptyArt(doc) {
  return { drawings: { ...(doc?.drawings ?? {}) }, voxels: { ...(doc?.voxels ?? {}) }, favorites: [...new Set(doc?.favorites ?? [])], done: { ...(doc?.done ?? {}) } };
}

const SEASON = "Color the parts that change with the season pink (#FF77A8, a darker pink for shade); the game swaps in the day's color.";

// What each game needs. size: [width, height] for a pixel drawing (voxel models can be any size).
const p = (slug, label, note) => ({ slug, label, size: [8, 8], ...(note ? { note } : {}) });
/** An animal item: the Drawings page offers the game's own sculpts of that kind (each variant) to download as .vox (download: "animal:goat", "critter:bug"). */
const an = (game, slug, label, note) => ({ ...p(slug, label, note), download: `${game}:${slug.split("-")[0]}` });
// Story people his character variations already cover (docs/character-rules.md): offered as downloads, never used until he uploads
const CAST_VARIATIONS = {
  "17-isaiah": "isaiah-idle", "17-seraph": "angel-halo-idle", "21-zechariah": "zechariah-idle", "21-angel": "gabriel-idle",
  "22-gabriel": "gabriel-idle", "22-mary": "mary-idle", "23-mary": "mary-idle", "24-mary": "mary-idle", "24-elizabeth": "elizabeth-idle",
  "25-zechariah": "zechariah-idle", "25-elizabeth": "elizabeth-holding-baby-idle", "26-joseph": "joseph-asleep", "26-angel": "angel-halo-idle",
  "02-adam": "adam-idle", "02-eve": "eve-idle", "03-noah": "noah-idle", "04-abraham": "abraham-idle", "05-abraham": "abraham-idle",
  "05-isaac": "isaac-idle", "06-jacob": "jacob-asleep", "07-joseph": "joseph-coat-idle",
  "27-magi": "magi-bearded-idle", "28-mary": "mary-idle", "28-joseph": "joseph-idle", "28-jesus": "baby-lying-idle", "28-shepherds": "shepherd-idle",
};

export const CHECKLISTS = [
  {
    id: "jesse-tree", title: "Jesse Tree: tree, box and ornaments", game: "Jesse Tree (home page, Advent)",
    note: "The Jesse Tree on the home page in Advent: one prize box a day, Creation to the Nativity, following your 28-day plan (Dec 2026). Jesse (day 13, a stump with one green shoot) and Manna in the Desert (day 9, the golden jar of manna) are new stand-ins of mine for you to replace. Every piece here is a prop, never a person: Mary is a lily, Gabriel a herald's trumpet, the Nativity an empty manger under the star (until you make the people). Each one is built in for now. Download mine, change it in MagicaVoxel and upload it with the same name, and yours is used instead.",
    items: JESSE_ITEMS,
  },
  {
    id: "jesse-cast", title: "Jesse Tree: people for the story scenes", game: "Jesse Tree (home page, Advent)",
    note: "After a box opens, a short scene plays for that day's story while it's read aloud: the props, the place, the sky and the light are built in, and the people are yours. Each one here has a spot waiting in its scene; until you upload it, the scene plays without that person. Facing front, standing on the ground (the scene sizes them).",
    items: CAST_ITEMS.map((i) => CAST_VARIATIONS[i.slug.slice(11)] ? { ...i, download: `variation:${CAST_VARIATIONS[i.slug.slice(11)]}`, note: `${i.note} My variation of your characters is ready to try.` } : i),
  },
  {
    id: "candle-rack-people", title: "Candle Rack: people", game: "Candle Rack",
    note: "Each round is the time before Mass or the Divine Liturgy: the priest and the server get the church ready while people come early to pray. Characters 8 × 8 × 8, facing front, one .vox per pose.",
    items: [
      p("priest-idle", "Priest, standing"), p("priest-walk-fast", "Priest, hurrying", "Getting things ready before Mass."),
      p("priest-walk-slow", "Priest, walking slowly", "Processing in when Mass begins (the end of the round)."),
      p("priest-bless", "Priest, blessing"),
      p("priest-mass-idle", "Priest in the chasuble, standing", "The chasuble pink, so it follows the season."),
      p("priest-mass-walk", "Priest in the chasuble, walking", "The entrance procession."),
      p("server-idle", "Altar server, standing"), p("server-walk", "Altar server, walking"),
      p("server-light", "Altar server, lighting", "Holding the long candle lighter: the upgrade that keeps a row lit."),
      p("server-candle-idle", "Altar server with candle, standing"), p("server-candle-walk", "Altar server with candle, walking"),
      p("server-cross-idle", "Altar server with cross, standing"), p("server-cross-walk", "Altar server with cross, walking"),
      p("man-idle", "Man, standing", "Idle animation for standing men across games (used until monk-idle is drawn)."),
      p("man-walk", "Man, walking"), p("man-kneel", "Man, kneeling to pray"),
      p("man-beard-idle", "Bearded man, standing"),
      p("man-beard-walk", "Bearded man, walking", "Gives men a mix of bearded and clean-shaven. Paint the beard in your hair color (#255359) so it matches his hair."),
      p("man-beard-kneel", "Bearded man, kneeling to pray"),
      p("woman-idle", "Woman, standing", "Idle animation for standing women across games (used until nun-idle is drawn)."),
      p("woman-walk", "Woman, walking"), p("woman-kneel", "Woman, kneeling to pray"),
      p("child-idle", "Child, standing"),
      p("child-walk", "Child, walking"), p("child-kneel", "Child, kneeling to pray"),
      p("child-girl-idle", "Child (girl), standing"),
      p("child-girl-walk", "Child (girl), walking"), p("child-girl-kneel", "Child (girl), kneeling to pray"),
      p("grandfather-walk", "Grandfather, walking"), p("grandfather-idle", "Grandfather, standing to pray"),
      p("grandmother-walk", "Grandmother, walking"), p("grandmother-idle", "Grandmother, standing to pray"),
      p("east-priest-idle", "Eastern priest, standing"),
      p("east-priest-walk", "Eastern priest, walking"), p("east-priest-cense", "Eastern priest, censing"),
      p("east-priest-phelonion-idle", "Eastern priest in the phelonion, standing", "The phelonion pink, so it follows the season."),
      p("east-priest-phelonion-walk", "Eastern priest in the phelonion, walking", "The entrance procession."),
      p("east-server-idle", "Byzantine server, standing"), p("east-server-walk", "Byzantine server, walking"),
      p("east-server-light", "Byzantine server, lighting"),
      p("east-server-cross-idle", "Byzantine server with cross, standing"), p("east-server-cross-walk", "Byzantine server with cross, walking"),
      p("east-server-ripidion-idle", "Byzantine server with ripidion, standing"), p("east-server-ripidion-walk", "Byzantine server with ripidion, walking"),
    ],
  },
  {
    id: "candle-rack-roman", title: "Candle Rack: Roman church", game: "Candle Rack",
    note: "Start with the first six: that's enough to play.",
    items: [
      { slug: "church-roman-floor", label: "Floor tile", size: [16, 16], note: "Repeats across the whole floor, so make the edges meet." },
      { slug: "church-roman-wall", label: "Wall section", size: [32, 32], note: "Repeats side by side for the back wall." },
      { slug: "church-sanctuary-lamp", label: "Sanctuary lamp", size: [16, 16], note: "Red glass, hanging or on a stand. Both churches use it. Frames: the flame flickers." },
      { slug: "church-roman-altar", label: "Altar", size: [32, 16], note: "With its front cloth. " + SEASON },
      { slug: "church-roman-tabernacle", label: "Tabernacle", size: [16, 16], note: "With its veil. " + SEASON },
      { slug: "church-votive-rack", label: "Votive rack", size: [32, 16], note: "The stand only, with empty spots; each candle is its own drawing (next)." },
      { slug: "church-votive-candle", label: "Votive candle", size: [8, 8], download: "item:votive", note: "Frame 1 out, the other frames lit and flickering. Paint the glass pink: the game colors it for each prayer. Also carried in the Voxel Diorama." },
      { slug: "church-window", label: "Window", size: [16, 32], note: "Stained glass. Both churches can use it." },
      { slug: "church-door", label: "Door", size: [16, 32], note: "Frame 1 shut, frame 2 open (the drafts come in)." },
      { slug: "church-pew", label: "Pew", size: [32, 16], note: "Seen from the front or the side, your pick." },
      { slug: "church-roman-crucifix", label: "Crucifix", size: [16, 32] },
      { slug: "church-roman-mary", label: "Mary statue", size: [16, 32], note: "The votive rack stands in front of her." },
      { slug: "church-roman-altar-rail", label: "Altar rail", size: [32, 16] },
      { slug: "church-roman-ambo", label: "Ambo", size: [16, 16], note: "With its cloth. " + SEASON },
    ],
  },
  {
    id: "candle-rack-byzantine", title: "Candle Rack: Byzantine church", game: "Candle Rack",
    note: "The floor, wall, window, door and sanctuary lamp can be the Roman ones; draw new ones only if you want them different.",
    items: [
      { slug: "church-byz-iconostasis-left", label: "Iconostasis, left", size: [32, 32], note: "Icons of Christ's side or the Theotokos' side." },
      { slug: "church-byz-royal-doors", label: "Royal Doors", size: [32, 32], note: "Frame 1 shut, frame 2 open." },
      { slug: "church-byz-iconostasis-right", label: "Iconostasis, right", size: [32, 32] },
      { slug: "church-byz-tetrapod", label: "Tetrapod", size: [16, 16], note: "With its cloth and an icon. " + SEASON },
      { slug: "church-byz-taper-stand", label: "Taper stand", size: [32, 16], note: "The tray of sand, empty; each taper is its own drawing (next)." },
      { slug: "church-byz-taper", label: "Beeswax taper", size: [8, 16], download: "item:taper", note: "Thin and tall. Frame 1 out, the other frames lit. Also carried in the Voxel Diorama." },
      { slug: "church-byz-lampada", label: "Lampada", size: [8, 16], note: "Hanging oil lamp. Paint the glass pink: the game colors it for each prayer and season." },
    ],
  },
  {
    id: "mass-usher-people", title: "Mass Usher: people", game: "Mass Usher",
    note: "You're the usher, seating families before Mass. The walking poses are Candle Rack's (man-walk, man-beard-walk for bearded men, woman-walk, child-walk, child-girl-walk, grandfather-walk, grandmother-walk): make those once for both games. Sitting faces the altar (away from you): the back of the head matters most. Hair, skin, eyes, shirt, dress, belt and shoes in your marker colors (the game picks each person's own, and gives a family the same shirt or dress color). Until a pose is made, the game uses the boy and girl as stand-ins.",
    items: [
      { ...p("usher-idle", "Usher, standing at the doors", "That's you: a jacket, maybe a name badge."), download: "variation:usher-idle" },
      { ...p("usher-walk", "Usher, walking", "Leading a family up the aisle."), download: "variation:usher-walk" },
      p("usher-point", "Usher, pointing to a pew", "\"Right this way!\" when you reach the pew."),
      { ...p("usher-young-idle", "Young usher, standing", "Unlocked with three stars on Sunday Mass: walks fast, too shy to ask anyone to scoot. My variation is ready."), download: "variation:usher-young-idle" },
      { ...p("usher-young-walk", "Young usher, walking"), download: "variation:usher-young-walk" },
      { ...p("usher-old-idle", "Experienced usher, standing", "Unlocked with three stars on the Divine Liturgy: people scoot as soon as he gets there, but he walks slowly. My variation is ready."), download: "variation:usher-old-idle" },
      { ...p("usher-old-walk", "Experienced usher, walking"), download: "variation:usher-old-walk" },
      { ...p("usher-respected-idle", "Respected usher, standing", "Unlocked with three stars on Christmas: even people who like their spot scoot for them. My variation is ready."), download: "variation:usher-respected-idle" },
      { ...p("usher-respected-walk", "Respected usher, walking"), download: "variation:usher-respected-walk" },
      p("man-sit", "Man, sitting in a pew"), p("woman-sit", "Woman, sitting in a pew"),
      p("child-sit", "Child (boy), sitting in a pew"), p("child-girl-sit", "Child (girl), sitting in a pew"),
      p("grandfather-sit", "Grandfather, sitting in a pew"), p("grandmother-sit", "Grandmother, sitting in a pew"),
      p("baby-held", "A parent holding a baby, walking", "Families with a baby (counts as one seat)."),
      p("baby-held-sit", "A parent holding a baby, sitting"),
      p("person-stay-sit", "Someone who won't scoot, sitting", "Arms crossed, a big hat or a purse on the pew: they like their spot."),
    ],
  },
  {
    id: "mass-usher-church", title: "Mass Usher: the church", game: "Mass Usher",
    note: "A nave seen from the back: rows of pews on each side of the aisle, the altar far away, the front doors close to you. The altar can be Candle Rack's.",
    items: [
      { slug: "usher-pew", label: "Pew", size: [40, 16], download: "pew", note: "Five seats long, seen from behind (the backrest toward you). The game lines up five rows on each side. Download the game's own pew to open in MagicaVoxel and try your sitting people in it (each seat is 5 voxels wide; a sitting person sits at height 1)." },
      { slug: "usher-pew-end", label: "Pew end", size: [8, 16], note: "The carved end by the aisle (optional: the plain pew works alone)." },
      { slug: "usher-front-doors", label: "Front doors", size: [32, 32], note: "Double doors to the narthex. Frame 1 shut, frame 2 open (a family comes in)." },
      { slug: "usher-holy-water", label: "Holy water font", size: [8, 16], note: "By the doors." },
      { slug: "usher-aisle-runner", label: "Aisle carpet", size: [8, 16], note: "Repeats up the aisle." },
      { slug: "usher-hymnal", label: "Hymnal", size: [8, 8], note: "In the pew racks; a nice touch." },
      p("priest-kneel", "Priest, kneeling", "Adoration at Night: he kneels before the monstrance at the center of the altar (from behind). Until then he stands."),
      p("monstrance", "Monstrance", "On the altar for Adoration at Night (Candle Rack's chapel can use it too)."),
    ],
  },
  {
    id: "monastery-porter-people", title: "Monastery Porter: people", game: "Monastery Porter",
    note: "You're the porter, keeping the monastery gate. Visitors come up the path and knock. Monk, Nun and Bishop cover almost everyone: paint Monk and Nun in marker colors (shirt/dress = habit, belt = rope, and for Nun hair = veil) and the game recolors them for every brother, sister, Mother Abbess, the visiting abbot, and all eight porters (including base Brother Porter & Sister Porter starters — and the same base monk/nun models will work across other games like Garden Givers too!). Regular visitors are your usual people (man, man-beard for bearded men, woman, grandfather, grandmother, child, child-girl).",
    items: [
      { ...p("monk-idle", "Monk, standing", "Hooded habit in marker colors (shirt/dress = habit, belt = rope): covers Brother Francis, Brother Thomas, outgoing brothers, the visiting abbot, base Brother Porter, and monk characters across games. My variation (your woman's robe, your man's head, the hood folded down) is ready, in marker colors."), download: "variation:monk-marker-idle" },
      { ...p("monk-walk", "Monk, walking", "My variation is ready: your woman-walk robe under your man-walk head, in marker colors like the standing monk."), download: "variation:monk-marker-walk" },
      { ...p("nun-idle", "Nun, standing", "Habit, wimple and veil in marker colors (shirt/dress = habit, hair = veil): covers Mother Abbess, Sister Porter, and nun characters across games. My variation of your woman is ready, in marker colors (only the wimple is fixed white)."), download: "variation:nun-marker-idle" },
      { ...p("nun-walk", "Nun, walking", "My variation of your woman-walk is ready, in marker colors (only the wimple is fixed white)."), download: "variation:nun-marker-walk" },
      { ...p("bishop-idle", "The bishop, standing", "Purple robe/cassock, pectoral cross, and mitre (hat). My variation is ready: black cassock with purple buttons and sash, gold cross, purple skullcap (the mitre goes only with vestments: see Characters: variations)."), download: "variation:bishop-idle" },
      p("bishop-walk", "The bishop, walking"),
      p("porter-idle", "Porter, standing", "Optional once Monk is made: watching the gate from inside."),
      p("porter-walk", "Porter, walking"),
    ],
  },
  {
    id: "monastery-porter-porters", title: "Monastery Porter: the porters", game: "Monastery Porter",
    note: "Optional bespoke poses for the three monks and three nuns you can play as, each opening with stars (Brother André, Old Brother Porter, Brother with the Dog; Sister Portress, Sister with the Bell, Respected Sister). Once Monk and Nun are made, the game recolors those for all six automatically! Only draw these if you want custom props (dog leash, hand bell, cross on a chain). Brother with the Dog also needs dog-idle and dog-walk on the animals list.",
    items: [
      { ...p("porter-andre-idle", "Brother André, standing", "The kind porter saint (St. André Bessette): a brown habit, warm medallion."), download: "variation:porter-andre-idle" },
      { ...p("porter-andre-walk", "Brother André, walking"), download: "variation:porter-andre-walk" },
      { ...p("porter-old-idle", "Old Brother Porter, standing", "White hair and a beard, slate habit."), download: "variation:porter-old-idle" },
      { ...p("porter-old-walk", "Old Brother Porter, walking"), download: "variation:porter-old-walk" },
      { ...p("porter-dog-idle", "Brother with the Dog, standing", "A black habit, holding the dog's leash."), download: "variation:porter-dog-idle" },
      { ...p("porter-dog-walk", "Brother with the Dog, walking"), download: "variation:porter-dog-walk" },
      { ...p("porter-sister-idle", "Sister Portress, standing", "A white habit and veil."), download: "variation:porter-sister-idle" },
      { ...p("porter-sister-walk", "Sister Portress, walking"), download: "variation:porter-sister-walk" },
      { ...p("porter-bell-idle", "Sister with the Bell, standing", "A blue habit, with a brass handbell."), download: "variation:porter-bell-idle" },
      { ...p("porter-bell-walk", "Sister with the Bell, walking"), download: "variation:porter-bell-walk" },
      { ...p("porter-respected-idle", "Respected Sister, standing", "A purple veil, gold cross on chest."), download: "variation:porter-respected-idle" },
      { ...p("porter-respected-walk", "Respected Sister, walking"), download: "variation:porter-respected-walk" },
    ],
  },
  {
    id: "monastery-porter-animals", title: "Monastery Porter: animals", game: "Monastery Porter",
    note: "The animals that wander up to the monastery gate (all of them get sent kindly on their way). Each one stands and walks, facing the front like your people. Make them any size you like: a cow can be bigger than a person, a cat smaller. Until you draw one, the game uses a little animal of colored boxes. Tell me if you want more animals! To start from the game's own: open an animal, download the game's version of each variant (.vox), make it stand (idle) and walk in MagicaVoxel, and upload as <kind>-idle / <kind>-walk.",
    items: [
      an("animal", "goat-idle", "Goat, standing", "horns and a little beard. Faces the front."), an("animal", "goat-walk", "Goat, walking"),
      an("animal", "sheep-idle", "Sheep, standing", "a woolly coat. Faces the front."), an("animal", "sheep-walk", "Sheep, walking"),
      an("animal", "cow-idle", "Cow, standing", "big, with spots; the biggest of them. Faces the front."), an("animal", "cow-walk", "Cow, walking"),
      an("animal", "pig-idle", "Pig, standing", "a curly tail and a snout. Faces the front."), an("animal", "pig-walk", "Pig, walking"),
      an("animal", "dog-idle", "Dog, standing", "a wagging tail. Faces the front."), an("animal", "dog-walk", "Dog, walking"),
      an("animal", "cat-idle", "Cat, standing", "pointy ears; the smallest. Faces the front."), an("animal", "cat-walk", "Cat, walking"),
      an("animal", "chicken-idle", "Chicken, standing", "a comb on its head. Faces the front."), an("animal", "chicken-walk", "Chicken, walking"),
      an("animal", "duck-idle", "Duck, standing", "a flat beak. Faces the front."), an("animal", "duck-walk", "Duck, walking"),
      an("animal", "rabbit-idle", "Rabbit, standing", "long ears. Faces the front."), an("animal", "rabbit-walk", "Rabbit, walking"),
      an("animal", "horse-idle", "Horse, standing", "tall, with a mane; too big for the door. Faces the front."), an("animal", "horse-walk", "Horse, walking"),
    ],
  },
  {
    id: "monastery-porter-special", title: "Monastery Porter: special visitors", game: "Monastery Porter",
    note: "Optional extras: any visitor can have a character of their own (name the files after them, like mayor-idle / mayor-walk). Abbot and Mother Abbess already use Monk and Nun until you make custom ones.",
    items: [
      p("abbot-idle", "The visiting abbot, standing"), p("abbot-walk", "The visiting abbot, walking"),
      { ...p("mayor-idle", "The mayor, standing", "My variation is ready: your man in a black top hat with a red band (his clothes stay marker colors)."), download: "variation:mayor-idle" },
      { ...p("mayor-walk", "The mayor, walking", "Your man-walk in the same top hat."), download: "variation:mayor-walk" },
      p("mother-idle", "Mother Abbess, standing", "A habit and a veil."), p("mother-walk", "Mother Abbess, walking"),
      p("peddler-idle", "The peddler, standing", "Pots hanging all over him."), p("peddler-walk", "The peddler, walking"),
      { ...p("clown-idle", "The clown, standing", "My variation is ready: curly red hair, cone party hat, red nose, ruffled collar, colorful suit, red shoes."), download: "variation:clown-idle" },
      { ...p("clown-walk", "The clown, walking", "Your man-walk dressed as the clown."), download: "variation:clown-walk" },
      { ...p("pizza-idle", "Pizza delivery, standing", "My variation is ready: red delivery cap, white apron, holding a square pizza box."), download: "variation:pizza-idle" },
      { ...p("pizza-walk", "Pizza delivery, walking", "Your man-walk carrying the pizza box."), download: "variation:pizza-walk" },
      { ...p("repair-idle", "Handyman, standing", "My variation is ready: blue work cap and overalls, holding a red toolbox (covers both the roof repairman and night heater repairman)."), download: "variation:repair-idle" },
      { ...p("repair-walk", "Handyman, walking", "Your man-walk carrying the red toolbox."), download: "variation:repair-walk" },
    ],
  },
  {
    id: "monastery-porter-carry", title: "Monastery Porter: things people carry", game: "Monastery Porter",
    note: "Visitors and brothers hold what they bring. The basket, bread and flowers are the Voxel Diorama's (their own items); these two are new. I made them; yours replaces each.",
    items: [
      { slug: "porter-candle-box", label: "Box of candles", size: [8, 8], download: "carry:candle-box", note: "Held by the candle delivery man." },
      { slug: "porter-book", label: "Prayer book", size: [8, 8], download: "carry:book", note: "Held by Brother Thomas, back from the library." },
    ],
  },
  {
    id: "monastery-porter-gate", title: "Monastery Porter: the gate", game: "Monastery Porter",
    note: "The gate in the wall, seen from above and from inside, with the path outside and the courtyard inside. The game builds all of this from stone-colored blocks until you make your own.",
    items: [
      { slug: "porter-gatehouse", label: "Gatehouse", size: [24, 16], note: "Two gateposts and a lintel with a cross on top, 12 voxels wide for the door; people are 8 tall." },
      { slug: "porter-door", label: "Wooden door", size: [12, 10], note: "Two leaves that swing open toward you (frame 1 shut, frame 2 open)." },
      { slug: "porter-lantern", label: "Lantern", size: [8, 8], note: "On each gatepost; it glows." },
      { slug: "porter-wall", label: "Wall piece", size: [16, 8], note: "A piece of the monastery wall that repeats." },
      { slug: "porter-well", label: "Well", size: [10, 8], note: "In the courtyard." },
      { slug: "porter-chapel", label: "Chapel", size: [30, 24], note: "Where welcomed visitors go: a small stone chapel with a door facing the gate." },
    ],
  },
  {
    id: "saints-match-apostles", title: "Saints Match: the Apostles", game: "Saints Match",
    note: "Standing front-facing saint cards (idle only — multi-frame .vox models idle right on their cards!). Make saint-halo once and the game floats it above every saint's head instead of the stand-in ring.",
    items: [
      p("saint-halo", "Saint halo", "Floating golden halo worn above every saint's head — make this once and all 36 saints use it instead of the stand-in ring!"),
      { ...p("saint-peter-idle", "St. Peter", "Yellow and blue cloak, white hair/beard, holding golden keys."), download: "variation:saint-peter-idle" },
      { ...p("saint-paul-idle", "St. Paul", "Red cloak, dark beard, holding a small sword and book."), download: "variation:saint-paul-idle" },
      { ...p("saint-andrew-idle", "St. Andrew", "Blue fisherman robe, X-shaped cross."), download: "variation:saint-andrew-idle" },
      { ...p("saint-john-idle", "St. John", "Youthful face, green tunic, red cloak, holding a scroll."), download: "variation:saint-john-idle" },
      { ...p("saint-james-idle", "St. James", "Brown pilgrim cloak/hat with a white scallop shell."), download: "variation:saint-james-idle" },
      { ...p("saint-thomas-idle", "St. Thomas", "Purple tunic, holding a carpenter's L-square."), download: "variation:saint-thomas-idle" },
    ],
  },
  {
    id: "saints-match-early", title: "Saints Match: Early Church", game: "Saints Match",
    note: "Early Church saints (3 men, 3 women), idle only, facing front.",
    items: [
      { ...p("saint-augustine-idle", "St. Augustine", "Bishop's hat (mitre), holding a bright flaming red heart."), download: "variation:saint-augustine-idle" },
      { ...p("saint-clement-idle", "St. Clement", "White and gold papal bishop robes with an anchor."), download: "variation:saint-clement-idle" },
      { ...p("saint-ignatius-idle", "St. Ignatius of Antioch", "Red Eastern bishop vestments."), download: "variation:saint-ignatius-idle" },
      { ...p("saint-perpetua-idle", "St. Perpetua", "Purple and gold North African tunic and veil."), download: "variation:saint-perpetua-idle" },
      { ...p("saint-agnes-idle", "St. Agnes", "Young girl in a white tunic holding a tiny white lamb."), download: "variation:saint-agnes-idle" },
      { ...p("saint-helena-idle", "St. Helena", "Gold crown, royal purple dress, tall cross."), download: "variation:saint-helena-idle" },
    ],
  },
  {
    id: "saints-match-eastern", title: "Saints Match: Eastern Church", game: "Saints Match",
    note: "Eastern / Byzantine Catholic saints (3 men, 3 women), idle only.",
    items: [
      { ...p("saint-chrysostom-idle", "St. John Chrysostom", "Gold Byzantine bishop phelonion and beard."), download: "variation:saint-chrysostom-idle" },
      { ...p("saint-nicholas-idle", "St. Nicholas", "Red bishop vestments, white beard, three gift bags."), download: "variation:saint-nicholas-idle" },
      { ...p("saint-vladimir-idle", "St. Vladimir", "Royal fur-trimmed cap, blue cloak, beard."), download: "variation:saint-vladimir-idle" },
      { ...p("saint-olga-idle", "St. Olga of Kyiv", "Royal veil and embroidered blue mantle."), download: "variation:saint-olga-idle" },
      { ...p("saint-macrina-idle", "St. Macrina", "Dark monastic habit and veil, holding a Gospel book."), download: "variation:saint-macrina-idle" },
      { ...p("saint-paraskevi-idle", "St. Paraskevi", "Bright red shawl over white tunic, holding a lamp."), download: "variation:saint-paraskevi-idle" },
    ],
  },
  {
    id: "saints-match-western", title: "Saints Match: Western Church", game: "Saints Match",
    note: "Western Church saints (3 men, 3 women), idle only.",
    items: [
      { ...p("saint-francis-idle", "St. Francis of Assisi", "Brown habit with white cord and a little bluebird."), download: "variation:saint-francis-idle" },
      { ...p("saint-benedict-idle", "St. Benedict", "Black habit, white beard, little rule book."), download: "variation:saint-benedict-idle" },
      { ...p("saint-patrick-idle", "St. Patrick", "Green bishop robes and mitre with a shamrock."), download: "variation:saint-patrick-idle" },
      { ...p("saint-clare-idle", "St. Clare", "Brown habit, dark veil, holding a golden monstrance."), download: "variation:saint-clare-idle" },
      { ...p("saint-joan-idle", "St. Joan of Arc", "Silver armor tunic and short brown hair."), download: "variation:saint-joan-idle" },
      { ...p("saint-catherine-idle", "St. Catherine of Siena", "White Dominican habit with black veil and cloak."), download: "variation:saint-catherine-idle" },
    ],
  },
  {
    id: "saints-match-modern", title: "Saints Match: Modern Saints", game: "Saints Match",
    note: "Modern saints (3 men, 3 women), idle only.",
    items: [
      { ...p("saint-john-paul-ii-idle", "St. John Paul II", "White papal cassock and skullcap, smiling elder."), download: "variation:saint-john-paul-ii-idle" },
      { ...p("saint-kolbe-idle", "St. Maximilian Kolbe", "Black Franciscan habit and round glasses."), download: "variation:saint-kolbe-idle" },
      { ...p("saint-carlo-idle", "St. Carlo Acutis", "Red polo shirt, blue jeans, dark curly hair, backpack."), download: "variation:saint-carlo-idle" },
      { ...p("saint-therese-idle", "St. Thérèse of Lisieux", "Brown Carmelite habit, white cloak, pink roses."), download: "variation:saint-therese-idle" },
      { ...p("saint-teresa-calcutta-idle", "St. Teresa of Calcutta", "White sari trimmed with blue stripes."), download: "variation:saint-teresa-calcutta-idle" },
      { ...p("saint-bakhita-idle", "St. Josephine Bakhita", "Dark Canossian habit, warm smile."), download: "variation:saint-bakhita-idle" },
    ],
  },
  {
    id: "saints-match-patrons", title: "Saints Match: Patron Saints", game: "Saints Match",
    note: "Patron saints (3 men, 3 women), idle only.",
    items: [
      { ...p("saint-george-idle", "St. George", "White knight tunic with red cross."), download: "variation:saint-george-idle" },
      { ...p("saint-lawrence-idle", "St. Lawrence", "Red deacon dalmatic tunic."), download: "variation:saint-lawrence-idle" },
      { ...p("saint-anthony-idle", "St. Anthony of Padua", "Brown habit with white lily."), download: "variation:saint-anthony-idle" },
      { ...p("saint-cecilia-idle", "St. Cecilia", "Rose and gold gown with a little harp."), download: "variation:saint-cecilia-idle" },
      { ...p("saint-lucy-idle", "St. Lucy", "White dress, red sash, bright candle wreath crown."), download: "variation:saint-lucy-idle" },
      { ...p("saint-kateri-idle", "St. Kateri Tekakwitha", "Warm tan deerskin dress with green sash and small cross."), download: "variation:saint-kateri-idle" },
    ],
  },
  {
    id: "garden-givers-critters", title: "Garden Givers: critters", game: "Garden Givers",
    note: "Garden pests to shoo away before they eat the crops. Until made, the game builds little voxel critters. Download the game's version of each, make it stand (idle) and walk in MagicaVoxel, and upload as <kind>-idle / <kind>-walk.",
    items: [
      an("critter", "bug-idle", "Garden beetle, resting"), an("critter", "bug-walk", "Garden beetle, crawling"),
      an("critter", "bird-idle", "Crow, perched"), an("critter", "bird-walk", "Crow, flapping"),
      an("critter", "squirrel-idle", "Squirrel, sitting"), an("critter", "squirrel-walk", "Squirrel, scampering"),
      an("critter", "raccoon-idle", "Night critter, standing"), an("critter", "raccoon-walk", "Night critter, prowling", "Visits during Night Vigil."),
    ],
  },
  {
    id: "garden-givers-crops", title: "Garden Givers: plants & food bank", game: "Garden Givers",
    note: "Garden beds, trees, herbs, and the food bank wagon. Gardeners reuse Monk and Nun (monk-idle/walk, nun-idle/walk).",
    items: [
      { slug: "garden-carrot", label: "Carrot plant", size: [8, 8] },
      { slug: "garden-tomato", label: "Tomato bush", size: [8, 8] },
      { slug: "garden-celery", label: "Celery bunch", size: [8, 8] },
      { slug: "garden-apple-tree", label: "Apple tree", size: [16, 24] },
      { slug: "garden-pear-tree", label: "Pear tree", size: [16, 24] },
      { slug: "garden-herb-basil", label: "Basil planter", size: [8, 8] },
      { slug: "garden-herb-mint", label: "Mint planter", size: [8, 8] },
      { slug: "garden-basket", label: "Harvest basket", size: [8, 8], download: "item:basket", note: "Carried by the courier monk, by brothers going to and from the garden in Monastery Porter, and by anyone in the Voxel Diorama." },
      { slug: "garden-foodbank", label: "Food bank cart", size: [24, 16], note: "Striped awning wagon on the right side of the path." },
      { ...p("gardener-bugs-idle", "Brother Bug-Shooer, standing", "My variation: forest green habit with straw sun hat."), download: "variation:gardener-bugs-idle" },
      { ...p("gardener-bugs-walk", "Brother Bug-Shooer, walking"), download: "variation:gardener-bugs-walk" },
      { ...p("gardener-double-idle", "Sister Double Harvest, standing", "My variation: blue habit, white coif, black veil, carrying a harvest basket."), download: "variation:gardener-double-idle" },
      { ...p("gardener-double-walk", "Sister Double Harvest, walking"), download: "variation:gardener-double-walk" },
      { ...p("gardener-patient-idle", "Brother Patient, standing", "My variation: gray balding head on brown monk habit."), download: "variation:gardener-patient-idle" },
      { ...p("gardener-patient-walk", "Brother Patient, walking"), download: "variation:gardener-patient-walk" },
      { ...p("gardener-green-idle", "Sister Green Thumb, standing", "My variation: purple habit, green apron, and a sprout tucked on her coif."), download: "variation:gardener-green-idle" },
      { ...p("gardener-green-walk", "Sister Green Thumb, walking"), download: "variation:gardener-green-walk" },
    ],
  },
  {
    id: "diorama-backdrops", title: "Voxel Diorama: backdrops", game: "Voxel Diorama",
    note: "Design custom 3D backdrops for the 8 × 8 Voxel Diorama tabletop. Recommended 1:1 size: 80 wide (X) × 12–20 deep (Y) × 24–36 tall (Z), facing forward (-Y) just like your people — or draw half-scale (40 × 8–10 × 16–20) and the diorama auto-fits it along the back edge. Download the starter 80 × 12 × 28 guide on any item below.",
    items: [
      { slug: "diorama-bg-chapel", label: "Backdrop: Little Chapel", size: [64, 32], download: "backdrop", note: "Sandstone sanctuary wall & glowing stained-glass windows." },
      { slug: "diorama-bg-garden", label: "Backdrop: Monastery Garden", size: [64, 32], download: "backdrop", note: "Mossy stone garden wall & blooms." },
      { slug: "diorama-bg-courtyard", label: "Backdrop: Parish Courtyard", size: [64, 32], download: "backdrop", note: "Carved sandstone arches or colonnade pillars." },
      { slug: "diorama-bg-byzantine", label: "Backdrop: Byzantine Church", size: [64, 32], download: "backdrop", note: "Golden iconostasis with Royal Doors & icons." },
      { slug: "diorama-bg-meadow", label: "Backdrop: Shepherd's Meadow", size: [64, 32], download: "backdrop", note: "Rolling pasture fence beside a clear blue brook." },
      { slug: "diorama-bg-hall", label: "Backdrop: Parish Hall", size: [64, 32], download: "backdrop", note: "Cozy brick hearth & parish bunting banners." },
      { slug: "diorama-bg-snow", label: "Backdrop: Midnight Christmas", size: [64, 32], download: "backdrop", note: "Snowy night chapel under the golden star." },
      { slug: "diorama-bg-hilltop", label: "Backdrop: Hilltop Shrine", size: [64, 32], download: "backdrop", note: "Stone hilltop grotto nestled among soft clouds." },
      { slug: "diorama-bg-moon", label: "Backdrop: The Moon", size: [64, 32], download: "backdrop", note: "Lunar crater ridge with planet Earth in the stars." },
      { slug: "diorama-bg-clouds", label: "Backdrop: Cloud Kingdom", size: [64, 32], download: "backdrop", note: "Fluffy cloud banks beneath a bright voxel rainbow." },
      { slug: "diorama-bg-cabin", label: "Backdrop: Woodland Cabin", size: [64, 32], download: "backdrop", note: "Timber cabin beside tall pines and a forest stream." },
      { slug: "diorama-bg-suburb", label: "Backdrop: Sunny Suburb", size: [64, 32], download: "backdrop", note: "Neighborhood homes behind a white picket fence." },
      { slug: "diorama-bg-fuji", label: "Backdrop: Mount Fuji", size: [64, 32], download: "backdrop", note: "Snow-capped Mount Fuji, crimson Torii gate & sakura trees." },
      { slug: "diorama-bg-islands", label: "Backdrop: Tropical Islands", size: [64, 32], download: "backdrop", note: "Turquoise surf, swaying palm trees & distant volcano island." },
      { slug: "diorama-bg-theater", label: "Backdrop: Puppet Theater", size: [64, 32], download: "backdrop", note: "Gilded proscenium, velvet curtains & overhead stage spotlights." },
    ],
  },
  {
    id: "diorama-props", title: "Voxel Diorama: props", game: "Voxel Diorama",
    note: "Extra voxel props made especially for the 3D Voxel Diorama (8 × 8 × 8 or up to 16 × 16 × 24; sits inside one 10 × 10 diorama tile).",
    items: [
      { slug: "diorama-pine", label: "Evergreen pine tree", size: [16, 24], note: "Starter nature tree in the Voxel Diorama." },
      { slug: "diorama-flowers", label: "Flower bed planter", size: [16, 8], note: "Colorful voxel planter for gardens & courtyards." },
      { slug: "diorama-campfire", label: "Cozy campfire", size: [16, 16], note: "Warm stone campfire that casts flickering light at night." },
      { slug: "diorama-lantern-post", label: "Tall lantern post", size: [16, 24], note: "Wrought-iron path lamp that lights up the diorama." },
      { slug: "diorama-bouquet", label: "Flowers to carry", size: [8, 8], download: "item:bouquet", note: "A bunch of flowers anyone can hold (the flower lady holds it in Monastery Porter). I made one; yours replaces it." },
      { slug: "diorama-bread", label: "Loaf of bread", size: [8, 8], download: "item:bread", note: "Anyone can hold it (the bread lady holds it in Monastery Porter). I made one; yours replaces it." },
      { slug: "diorama-cross", label: "Processional cross", size: [8, 24], download: "item:cross", note: "Only servers and priests carry it. Tall, on a pole. I made one; yours replaces it." },
      { slug: "diorama-censer", label: "Censer", size: [8, 16], download: "item:censer", note: "Only servers and priests carry it. One #CCFFFF voxel is where the smoke comes out. I made one; yours replaces it." },
      { slug: "diorama-ripidion", label: "Ripidion (liturgical fan)", size: [8, 24], download: "item:ripidion", note: "Only servers and priests carry it. A round golden fan on a pole. I made one; yours replaces it." },
      { slug: "diorama-wreath", label: "Wreath", size: [16, 16], download: "item:wreath", note: "Hangs on doors and walls of every backdrop. I made one; yours replaces it." },
      { slug: "diorama-flower-box", label: "Flower box", size: [16, 8], download: "item:flower-box", note: "Hangs on walls, or stands on a roof or the floor. I made one; yours replaces it." },
      { slug: "diorama-banner", label: "Feast banner", size: [8, 16], download: "item:banner", note: "Hangs on walls and in the bell spot. I made one; yours replaces it." },
      { slug: "diorama-hanging-lantern", label: "Hanging lantern", size: [8, 16], download: "item:hanging-lantern", note: "Hangs from its hook (the top middle) and glows at night. I made one; yours replaces it." },
      { slug: "diorama-weathervane", label: "Weathervane", size: [16, 16], download: "item:weathervane", note: "Stands on the roofs. A golden rooster on a pole. I made one; yours replaces it." },
    ],
  },
  {
    id: "diorama-seasons", title: "Voxel Diorama: seasons", game: "Voxel Diorama",
    note: "Free on the shelf during their season (Advent, Christmas, All Hallows' Eve and All Saints from Oct 15 to Nov 2, Lent, Easter to Pentecost), then packed away until next year.",
    items: [
      { slug: "diorama-advent-wreath", label: "Advent wreath", size: [16, 16], download: "item:advent-wreath", note: "Advent. Three purple candles and one rose; the flames glow. I made one; yours replaces it." },
      { slug: "diorama-advent-door-wreath", label: "Advent door wreath", size: [16, 16], download: "item:advent-door-wreath", note: "Advent. Hangs on doors and walls; a purple bow. I made one; yours replaces it." },
      { slug: "diorama-jesse-tree", label: "Jesse tree", size: [16, 24], download: "item:jesse-tree", note: "Advent. Bare branches with little Bible-story signs. I made one; yours replaces it." },
      { slug: "diorama-manger", label: "Manger", size: [16, 8], download: "item:manger", note: "Christmas. Wooden, full of straw; Baby Jesus lies in it. I made one; yours replaces it." },
      { slug: "diorama-bethlehem-star", label: "Star of Bethlehem", size: [16, 16], download: "item:bethlehem-star", note: "Christmas. Hangs in the bell spot or stands on a roof. I made one; yours replaces it." },
      { slug: "diorama-christmas-tree", label: "Christmas tree", size: [16, 24], download: "item:christmas-tree", note: "Christmas. I made one; yours replaces it." },
      { slug: "diorama-jack-o-lantern", label: "Jack-o'-lantern", size: [8, 8], download: "item:jack-o-lantern", note: "All Hallows' Eve. The face glows. I made one; yours replaces it." },
      { slug: "diorama-pumpkins", label: "Pumpkins", size: [16, 8], download: "item:pumpkins", note: "All Hallows' Eve and All Saints. I made one; yours replaces it." },
      { slug: "diorama-saints-banner", label: "All Saints banner", size: [8, 16], download: "item:saints-banner", note: "All Saints. Hangs on walls and in the bell spot. I made one; yours replaces it." },
      { slug: "diorama-veiled-cross", label: "Veiled cross", size: [8, 16], download: "item:veiled-cross", note: "Lent. A cross covered in purple cloth. I made one; yours replaces it." },
      { slug: "diorama-crown-thorns", label: "Crown of thorns", size: [16, 8], download: "item:crown-thorns", note: "Lent. I made one; yours replaces it." },
      { slug: "diorama-palms", label: "Palm branches", size: [8, 16], download: "item:palms", note: "Lent (Palm Sunday). I made one; yours replaces it." },
      { slug: "diorama-lilies", label: "Easter lilies", size: [8, 16], download: "item:lilies", note: "Easter. I made one; yours replaces it." },
      { slug: "diorama-empty-tomb", label: "Empty tomb", size: [16, 16], download: "item:empty-tomb", note: "Easter. The stone rolled away; fills one floor square. I made one; yours replaces it." },
      { slug: "diorama-paschal-candle", label: "Paschal candle", size: [8, 24], download: "item:paschal-candle", note: "Easter. The flame glows. I made one; yours replaces it." },
      { slug: "diorama-pascha-basket", label: "Pascha basket", size: [16, 8], download: "item:pascha-basket", note: "Easter. Paska bread and pysanky for the blessing. I made one; yours replaces it." },
      { slug: "diorama-easter-banner", label: "Alleluia banner", size: [8, 16], download: "item:easter-banner", note: "Easter. Hangs on walls and in the bell spot. I made one; yours replaces it." },
      { slug: "diorama-nativity-mary", label: "Mary", size: [16, 24], download: "variation:mary-idle", note: "Christmas. Only you draw people: she appears on the Christmas shelf once uploaded. My variation of your woman is ready to try." },
      { slug: "diorama-nativity-joseph", label: "Saint Joseph", size: [16, 24], download: "variation:joseph-idle", note: "Christmas. Appears on the Christmas shelf once uploaded." },
      { slug: "diorama-nativity-baby-jesus", label: "Baby Jesus", size: [16, 24], download: "variation:baby-lying-idle", note: "Christmas. Small enough to lie in the manger (8 × 8 or so). Appears once uploaded." },
      { slug: "diorama-nativity-shepherd", label: "Shepherd", size: [16, 24], download: "variation:shepherd-idle", note: "Christmas. Appears once uploaded." },
      { slug: "diorama-nativity-angel", label: "Angel", size: [16, 24], download: "variation:angel-halo-idle", note: "Christmas. Appears once uploaded." },
      { slug: "diorama-nativity-wise-man", label: "Wise Man", size: [16, 24], download: "variation:magi-bearded-idle", note: "Christmas. One king with a gift; kids can set out three. Appears once uploaded." },
    ],
  },
  {
    id: "diorama-poses", title: "Voxel Diorama: poses", game: "Voxel Diorama",
    note: `One .vox file for each body, with every pose as a frame, always in this order (frames counted from 0, as MagicaVoxel shows them): 0 stand, 1 idle, 2 and 3 walk, 4 kneel, 5 sit, 6 wave, 7 reach, 8 peek, 9 hold wide, 10 hold close, 11 hold one hand. Draw them over time: a frame that is empty or looks just like the frame before it counts as not drawn yet, and the game keeps today's look for it. In the hold frames, paint one voxel #00FF00 where the hand holds things (the game doesn't draw it). A pose works for every outfit on that body. Start with wave, reach and peek. Guide: docs/diorama-poses.md.`,
    items: Object.entries(BODIES).map(([body, b]) => {
      const POSE_VARS = { "man-beard": "man-beard-poses", grandfather: "old-man-poses", grandmother: "grandmother-poses", priest: "priest-poses", server: "server-poses", "east-server": "east-server-poses" };
      const v = POSE_VARS[body];
      return {
        slug: `${body}-poses`, label: `Poses: the ${b.name}`, size: [8, 8],
        note: `All of the ${b.name}'s poses as frames, in the order above.`,
        ...(v ? { download: `variation:${v}`, note: `A variation built from your pose sheets for ${b.name}. Upload your own here anytime.` } : {}),
      };
    }),
  },
  {
    id: "watch-course-scenes", title: "Watch & Sing course scenes", game: "Watch & Sing",
    note: "The little 3D picture at the top of each course page. I build each from props only (a wreath, a tree, a church…) and your own characters stand in it where they fit. Download mine to start from, or make your own: upload a model with the same name and yours replaces mine on the course page. Characters in a scene are always yours: the page uses the ones you have made (listed under each scene).",
    items: COURSE_SCENE_ITEMS,
  },
  {
    id: "watch-course-people", title: "Watch & Sing course scenes: characters", game: "Watch & Sing",
    note: "Characters the course scenes would like. Until you make one, the scene uses a character you already have; make it and it takes over by itself. Characters 8 × 8 × 8, facing front.",
    items: [
      { ...p("pope-idle", "A pope, standing", "White cassock and zucchetto. Stands in front of the keys in the Popes course (until then: the priest). My variation is ready."), download: "variation:pope-idle" },
      p("mary-magdalene-idle", "Mary Magdalene, standing", "Stands by the empty tomb in the Easter course (until then: the woman)."),
      p("penitent-kneel", "Someone kneeling in penance", "Kneels at the foot of the cross in the Lent course (until then: the kneeling man)."),
    ],
  },
  {
    id: "procession-geese", title: "Procession!: the flock of geese", game: "Procession!",
    note: "A flock of geese slowly waddles across the road, and each goose has its own meter to shoo it off. Four geese, each one a single model facing the front (the game waddles, bobs the neck and flaps by itself; the same four are Voxel Diorama figurines). Until you upload one, the game uses its own sculpted goose. To start from the game's own: open a goose and download its .vox, change it in MagicaVoxel (any colors, any size you like) and upload it here under the same name. Your upload wins.",
    items: [
      an("animal", "goose-a", "Grey goose", "grey-brown, orange bill and feet. The everyday goose. Faces the front."),
      an("animal", "goose-b", "White farm goose", "snow white, a knob above its orange bill. Faces the front."),
      an("animal", "goose-c", "Canada goose", "black neck and head, a white chin strap, a brown body. Faces the front."),
      an("animal", "goose-d", "Gosling", "small and fluffy yellow; it follows a grown-up goose. Faces the front."),
    ],
  },
  {
    id: "procession-crew", title: "Procession!: advance crew", game: "Procession!",
    note: "Bespoke models for the five advance crew you can play as (Sacristan, Hospitality, Groundskeeper, Choir Director, Monsignor). Until uploaded, each crew member uses your server, woman, bearded man, girl or priest.",
    items: [
      { ...p("crew-sacristan-idle", "Sacristan, standing", "Crimson cassock, white surplice, holding a lit candle."), download: "variation:crew-sacristan-idle" },
      { ...p("crew-sacristan-walk", "Sacristan, walking"), download: "variation:crew-sacristan-walk" },
      { ...p("crew-hospitality-idle", "Hospitality, standing", "Teal cardigan, white apron, holding a warm coffee mug."), download: "variation:crew-hospitality-idle" },
      { ...p("crew-hospitality-walk", "Hospitality, walking"), download: "variation:crew-hospitality-walk" },
      { ...p("crew-groundskeeper-idle", "Groundskeeper, standing", "Green work cap, brown overalls, carrying a repair tool."), download: "variation:crew-groundskeeper-idle" },
      { ...p("crew-groundskeeper-walk", "Groundskeeper, walking"), download: "variation:crew-groundskeeper-walk" },
      { ...p("crew-choir-idle", "Choir Director, standing", "Royal blue choir robe with white collar and open hymnal."), download: "variation:crew-choir-idle" },
      { ...p("crew-choir-walk", "Choir Director, walking"), download: "variation:crew-choir-walk" },
      { ...p("crew-monsignor-idle", "Monsignor, standing", "Black cassock with purple sash and biretta, holding a bell."), download: "variation:crew-monsignor-idle" },
      { ...p("crew-monsignor-walk", "Monsignor, walking"), download: "variation:crew-monsignor-walk" },
    ],
  },
  {
    id: "procession-props", title: "Procession!: road props", game: "Procession!",
    note: "Clergy, crew, parishioners, and the parish pup reuse your existing .vox models. These road hazards render as clean voxel stand-ins until you draw custom ones.",
    items: [
      { slug: "procession-pothole", label: "Road pothole", size: [16, 8], note: "Dark dip on the street." },
      { slug: "procession-lamp", label: "Street lamp", size: [8, 16], note: "Lights up at dusk and night." },
      { slug: "procession-car", label: "Parked car", size: [16, 16], note: "Side-view sedan." },
      { slug: "procession-truck", label: "Delivery truck", size: [24, 16], note: "Big boxy van across one lane." },
      { slug: "procession-bridge", label: "Bridge plank", size: [16, 16], note: "Wooden plank spanning broken & washed-out bridges." },
      { slug: "procession-band", label: "Marching band player", size: [8, 8], note: "Brass horn or drum marcher." },
      { slug: "procession-angel", label: "Guardian angel", size: [8, 8], note: "Swoops in for the Guardian Angel upgrade." },
    ],
  },
  {
    id: "parish-kitchen-people", title: "Convent Kitchen: people", game: "Convent Kitchen",
    note: "Your existing characters (man-idle, woman-idle, priest-idle, grandmother-idle, grandfather-idle, child-girl-idle, server-idle, server-walk) stand in until you draw custom kitchen outfits. The two starting cooks wear your Nun and Monk (nun-idle, monk-idle) first: Sister Teresa, who cooks on first play, and Brother Lawrence.",
    items: [
      p("chef-idle", "Parish Chef, standing", "Stands behind the kitchen counter with chef colors."),
      p("chef-walk", "Parish Chef, walking"),
      p("kitchen-server-idle", "Kitchen Server, standing", "Carries the serving tray from the right counter."),
      p("kitchen-server-walk", "Kitchen Server, walking"),
      { ...p("saint-euphrosynos-idle", "St. Euphrosynos", "Monastic cook in green habit and white apron holding an apple."), download: "variation:saint-euphrosynos-idle" },
      { ...p("saint-paschal-idle", "St. Paschal", "Bearded Franciscan cook in white apron with a wooden spoon."), download: "variation:saint-paschal-idle" },
      { ...p("saint-zita-idle", "St. Zita", "Patron of bakers and kitchens: warm ochre dress, apron, headscarf and keys."), download: "variation:saint-zita-idle" },
      { ...p("saint-martha-idle", "St. Martha", "Patron of cooks and hosts: rose tunic, white apron, holding a serving plate."), download: "variation:saint-martha-idle" },
    ],
  },
  {
    id: "parish-kitchen-foods", title: "Convent Kitchen: ingredients & dishes", game: "Convent Kitchen",
    note: "All 27 high-res food voxels built for the kitchen (8 ingredients, 18 saint dishes, and the burnt dish). Download any .vox to tweak in MagicaVoxel; your upload wins.",
    items: FOOD_CATALOG.map((f) => ({
      slug: f.slug,
      label: f.name,
      size: [16, 16],
      download: `food:${f.id}`,
      note: f.note,
    })),
  },
  {
    id: "bell-tower-ringers", title: "Bell Tower: the ringers", game: "Bell Tower",
    note: "Who rings the bells with you, shown in the corner while you ring and on the home page. Idle only, facing front. St. Cecilia, St. Clare, St. Benedict and St. John Chrysostom ring here too: draw them on the Saints Match lists and they show in both games. Until you upload one, the game shows a stand-in made from your monk, nun or priest model.",
    items: [
      { ...p("bell-ringer-brother-idle", "Brother Ringer", "A monk in a brown habit with a bell rope in his hands. Rings from the start."), download: "variation:bell-ringer-brother-idle" },
      { ...p("bell-ringer-sister-idle", "Sister Ringer", "A sister in a dark habit with a white cord, holding a handbell. Rings from the start."), download: "variation:bell-ringer-sister-idle" },
      { ...p("saint-dunstan-idle", "St. Dunstan", "Bishop of Canterbury and patron of bell ringers: a bishop's cope and mitre, holding a small bell."), download: "variation:saint-dunstan-idle" },
      { ...p("saint-hildegard-idle", "St. Hildegard", "Abbess and composer: a black habit, white coif, holding a sheet of music."), download: "variation:saint-hildegard-idle" },
    ],
  },
  {
    id: "bell-tower-props", title: "Bell Tower: towers and props", game: "Bell Tower",
    note: "Everything around the ringers, made in code: four towers (one for each kind of floor), the bells, the doves, the wooden board and the houses of the town. Download mine, change it in MagicaVoxel and upload it with the same name: your bell, dove, board and house go into the game right away. The towers stretch to fit each phone and tablet, so an uploaded tower isn't used in the game yet; download them to try your ringers beside them. All eight are also Voxel Diorama prizes and Sticker World stickers: an upload shows in the diorama, while the stickers keep these code-made pictures.",
    items: [
      { slug: "bell-tower-spire", label: "Stone spire", size: [16, 32], download: "belltower:spire", note: "The main tower for the early floors: stone, a pointed spire with four little pinnacles, a gold cross." },
      { slug: "bell-tower-clock", label: "Clock tower", size: [16, 32], download: "belltower:clock", note: "The Carillon floor: brick, a green pyramid roof, the clock above the window and the bells hanging in the window." },
      { slug: "bell-tower-eastern", label: "Eastern belfry", size: [16, 32], download: "belltower:eastern", note: "The Eastern floor: white plaster, round arches, a blue onion dome and a three-bar cross." },
      { slug: "bell-tower-night", label: "Night tower", size: [16, 32], download: "belltower:night", note: "Christmas and evenings (7 pm to 6 am): sandstone, a stepped gable with a round window that lights up." },
      { slug: "bell-tower-bell", label: "Bell", size: [8, 8], download: "belltower:bell", note: "Every bell in the game. Paint the band pink (#FF00FF): the game colors it for each note. Hung from the top middle and sized to each bell." },
      { slug: "bell-tower-dove", label: "Dove", size: [8, 8], download: "belltower:dove", note: "Facing right. Flies over the town, and up from the belfry when a family comes to church." },
      { slug: "bell-tower-board", label: "Wooden board (semantron)", size: [16, 8], download: "belltower:board", note: "The Eastern floor's board, struck with a mallet. Hangs from its middle, long side left to right." },
      { slug: "bell-tower-house", label: "Town house", size: [8, 8], download: "belltower:house", note: "One house, used all over the town at the tower's foot (sized to each spot). Its windows don't light up the way mine do." },
    ],
  },
  {
    id: "lesson3d-props", title: "3D lessons: props", game: "Watch & Sing 3D lessons",
    note: "Props the 3D lessons build from code. Download one, change anything in MagicaVoxel, then upload it here with the same name: the lessons use yours.",
    items: [
      { slug: "lesson-tetrapod", label: "Tetrapod (the little table before the icon screen)", size: [16, 32], download: "lesson3d:lesson-tetrapod", note: "A red cloth with a gold hem and cross, a stand for the feast's icon (the lesson puts the real icon on it), and two candles. Leave the icon off: the lesson adds it." },
      { slug: "lesson-latin-altar", label: "Latin church: altar", size: [34, 13], download: "lesson3d:lesson-latin-altar", note: "Marble, with a gold cross on the front and a white cloth." },
      { slug: "lesson-latin-tabernacle", label: "Latin church: tabernacle", size: [10, 30], download: "lesson3d:lesson-latin-tabernacle", note: "Gold, on a marble pillar; the lesson colors the veil for the season." },
      { slug: "lesson-latin-sanctuary-lamp", label: "Latin church: sanctuary lamp", size: [9, 26], download: "lesson3d:lesson-latin-sanctuary-lamp", note: "The red candle by the tabernacle; the lesson makes the glass glow." },
      { slug: "lesson-latin-bishop-chair", label: "Latin church: bishop's chair", size: [12, 30], download: "lesson3d:lesson-latin-bishop-chair", note: "Left of the altar." },
      { slug: "lesson-latin-priest-chair", label: "Latin church: priest's chair", size: [10, 19], download: "lesson3d:lesson-latin-priest-chair", note: "Beside the bishop's chair." },
      { slug: "lesson-latin-ambo", label: "Latin church: ambo", size: [12, 25], download: "lesson3d:lesson-latin-ambo", note: "The cloth takes the season's color in the lesson." },
      { slug: "lesson-latin-credence", label: "Latin church: credence table", size: [20, 28], download: "lesson3d:lesson-latin-credence", note: "With the cruets, the chalice and the paten (finer voxels)." },
      { slug: "lesson-latin-window-chalice", label: "Latin church: window (chalice)", size: [24, 36], download: "lesson3d:lesson-latin-window-chalice", note: "Stained glass; the lesson makes it glow and sinks it one voxel into the wall." },
      { slug: "lesson-latin-window-dove", label: "Latin church: window (dove)", size: [24, 36], download: "lesson3d:lesson-latin-window-dove", note: "Stained glass; the lesson makes it glow and sinks it one voxel into the wall." },
      { slug: "lesson-latin-statue-mary", label: "Latin church: Mary statue", size: [16, 24], download: "lesson3d:lesson-latin-statue-mary", note: "By the doors. Pose her any way you like; the church turns her to marble and uses the first frame." },
      { slug: "lesson-latin-statue-jesus", label: "Latin church: Jesus statue", size: [16, 24], download: "lesson3d:lesson-latin-statue-jesus", note: "By the doors. Pose Him any way you like; the church turns Him to marble and uses the first frame." },
      { slug: "lesson-latin-window-cross", label: "Latin church: side window (cross)", size: [12, 30], download: "lesson3d:lesson-latin-window-cross", note: "On the side walls; glows in the lesson." },
      { slug: "lesson-latin-window-side-dove", label: "Latin church: side window (dove)", size: [12, 30], download: "lesson3d:lesson-latin-window-side-dove", note: "On the side wall and above the doors; glows in the lesson." },
      { slug: "lesson-latin-window-side-chalice", label: "Latin church: side window (chalice)", size: [12, 30], download: "lesson3d:lesson-latin-window-side-chalice", note: "On the side wall; glows in the lesson." },
    ],
  },
  {
    id: "garden-styles", title: "Garden Givers: garden styles", game: "Garden Givers",
    note: "The 19 garden styles you unlock. Each has scenery the game builds from plain blocks, and a hat or outfit it adds onto your Monk: both download here, to redraw in MagicaVoxel. The game does not use uploads for these yet; they are for you to review.",
    items: [
      { slug: "garden-style-sunflower", label: "Sunhat & Sunflowers: scenery and hat", size: [64, 32], download: "garden:sunflower", note: "Scenery: a row of tall sunflowers along the wall top (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-cottage", label: "Whitewash & Roses: scenery and hat", size: [64, 32], download: "garden:cottage", note: "Scenery: rose arches, rose bushes and butterflies (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-bees", label: "Honeybee Apiary: scenery and hat", size: [64, 32], download: "garden:bees", note: "Scenery: straw hives on the wall and by the cart, bees and flowers (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-swift", label: "Bluebell & Dew: scenery and hat", size: [64, 32], download: "garden:swift", note: "Scenery: bluebells on the wall, a fountain, slate path (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-francis", label: "St. Francis Orchard: scenery and hat", size: [64, 32], download: "garden:francis", note: "Scenery: birdhouses and a stone cross on the wall, songbirds (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-autumn", label: "Autumn Cider Harvest: scenery and hat", size: [64, 32], download: "garden:autumn", note: "Scenery: fall-colored trees, pumpkins, a hay bale, falling leaves (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-cloister", label: "Cloister Marble & Lavender: scenery and hat", size: [64, 32], download: "garden:cloister", note: "Scenery: marble arches, lavender rows, two doves (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-starlight", label: "Lantern & Firefly Vigil: scenery and hat", size: [64, 32], download: "garden:starlight", note: "Scenery: lamp posts, a bench and fireflies (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-feast", label: "Golden Harvest Festival: scenery and hat", size: [64, 32], download: "garden:feast", note: "Scenery: bunting, the feast table, confetti bits (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-hens", label: "Hen House: scenery and hat", size: [64, 32], download: "garden:hens", note: "Scenery: a red hen house, hens, chicks and eggs (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-pond", label: "Duck Pond: scenery and hat", size: [64, 32], download: "garden:pond", note: "Scenery: a pond with ducks, ducklings and a frog on a lily pad (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-rainbow", label: "Rainbow After Rain: scenery and hat", size: [64, 32], download: "garden:rainbow", note: "Scenery: a big rainbow, puddles and rain boots (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-cat", label: "The Abbey Cats: scenery and hat", size: [64, 32], download: "garden:cat", note: "Scenery: an orange cat on the wall, a kitten napping in a basket (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-windmill", label: "Windmill & Scarecrow: scenery and hat", size: [64, 32], download: "garden:windmill", note: "Scenery: a windmill, wheat sheaves and a scarecrow (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-mushroom", label: "Mushroom Patch: scenery and hat", size: [64, 32], download: "garden:mushroom", note: "Scenery: spotted mushrooms and snails (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-castle", label: "Castle Keep: scenery and hat", size: [64, 32], download: "garden:castle", note: "Scenery: battlements, two towers with flags, the sword in the stone (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-easter", label: "Easter Morning: scenery and hat", size: [64, 32], download: "garden:easter", note: "Scenery: tulips, painted eggs, a lamb, the cross with its white cloth (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-mary", label: "Mary's Garden: scenery and hat", size: [64, 32], download: "garden:mary", note: "Scenery: a shrine of Mary with two candles, flowers and a dove (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
      { slug: "garden-style-christmas", label: "Christmas Snow: scenery and hat", size: [64, 32], download: "garden:christmas", note: "Scenery: lit Christmas trees, a snowman, presents, snow (day, solo garden; the wall, cart and beds are not in it, and glows are left out). The hat is on your monk." },
    ],
  },
  {
    id: "garden-props", title: "Garden Givers: props and animals", game: "Garden Givers",
    note: "The single props and animals from the garden styles, each by itself: the diorama and Sticker World already use these, made from the game's blocks. Download one, change it in MagicaVoxel and upload it with the same name: the Voxel Diorama uses yours (the stickers keep the code-made pictures for now). The game itself does not use uploads for these yet. Not here because the diorama already has them: pumpkins, hens, ducks, lambs, cats, the Christmas tree, lanterns and candles.",
    items: [
      { slug: "garden-beehive", label: "Straw beehive", size: [12, 15], download: "gardenprop:beehive", note: "The straw hive from the Honeybee Apiary." },
      { slug: "garden-bee", label: "Honey bee", size: [16, 8], download: "gardenprop:bee", note: "Wings out flat at its sides (they flap in the game). Small: 10 voxels to a block." },
      { slug: "garden-butterfly", label: "Butterfly", size: [16, 16], download: "gardenprop:butterfly", note: "Wings open, facing you (they flap in the game)." },
      { slug: "garden-songbird", label: "Red songbird", size: [10, 14], download: "gardenprop:songbird", note: "Perched with wings folded (they spread in the game)." },
      { slug: "garden-sunflower", label: "Sunflower", size: [14, 44], download: "gardenprop:sunflower", note: "One tall flower of the row on the wall." },
      { slug: "garden-rose-arch", label: "Rose arch", size: [18, 19], download: "gardenprop:rose-arch", note: "The white arch with roses from Whitewash & Roses." },
      { slug: "garden-fountain", label: "Garden fountain", size: [18, 17], download: "gardenprop:fountain", note: "The fountain from Bluebell & Dew; the drops are frozen mid-air." },
      { slug: "garden-birdhouse", label: "Bird house", size: [12, 20], download: "gardenprop:birdhouse", note: "The bird house on its post from St. Francis Orchard." },
      { slug: "garden-bird-table", label: "Bird table", size: [14, 12], download: "gardenprop:bird-table", note: "The bird table with seed from St. Francis Orchard." },
      { slug: "garden-hay-bale", label: "Hay bale", size: [14, 8], download: "gardenprop:hay-bale", note: "The hay bale from Autumn Cider Harvest." },
      { slug: "garden-hen-house", label: "Hen house", size: [16, 23], download: "gardenprop:hen-house", note: "The red hen house on legs from Hen House; its ramp is steps here." },
      { slug: "garden-chick", label: "Yellow chick", size: [8, 17], download: "gardenprop:chick", note: "The game's little yellow hen, drawn full size." },
      { slug: "garden-frog", label: "Pond frog", size: [20, 12], download: "gardenprop:frog", note: "The frog from Duck Pond, twice the size, on its lily pad." },
      { slug: "garden-easter-egg", label: "Easter egg", size: [10, 16], download: "gardenprop:easter-egg", note: "A painted egg from Easter Morning, with a rounded outline." },
      { slug: "garden-mary-shrine", label: "Mary's shrine", size: [22, 32], download: "gardenprop:mary-shrine", note: "The niche with the statue and two candles from Mary's Garden." },
      { slug: "garden-sword-stone", label: "Sword in the stone", size: [12, 23], download: "gardenprop:sword-stone", note: "From Castle Keep; the gem is plain yellow." },
      { slug: "garden-practice-knight", label: "Practice knight", size: [17, 23], download: "gardenprop:practice-knight", note: "The wooden knight from Castle Keep (it spins in the game)." },
      { slug: "garden-windmill", label: "Windmill", size: [42, 51], download: "gardenprop:windmill", note: "From Windmill & Scarecrow, with its sails stopped as a +. Three voxels to a block (it is big)." },
      { slug: "garden-scarecrow", label: "Scarecrow", size: [22, 26], download: "gardenprop:scarecrow", note: "From Windmill & Scarecrow." },
      { slug: "garden-wheat-sheaf", label: "Wheat sheaf", size: [8, 18], download: "gardenprop:wheat-sheaf", note: "From Windmill & Scarecrow; a few ears added on top." },
      { slug: "garden-mushroom", label: "Red mushroom", size: [12, 14], download: "gardenprop:mushroom", note: "The spotted mushroom from Mushroom Patch." },
      { slug: "garden-snail", label: "Garden snail", size: [16, 14], download: "gardenprop:snail", note: "From Mushroom Patch, seen from the side (it crawls in the game)." },
      { slug: "garden-snowman", label: "Snowman", size: [22, 24], download: "gardenprop:snowman", note: "From Christmas Snow; its arms are straight out." },
      { slug: "garden-present", label: "Present", size: [14, 16], download: "gardenprop:present", note: "From Christmas Snow, with a bow." },
      { slug: "garden-hourglass", label: "Hourglass", size: [8, 16], download: "gardenprop:hourglass", note: "His hourglass from the Patient garden; the glass is solid pale blue, the sand shows low in each bulb." },
    ],
  },
  {
    id: "character-variations", title: "Characters: variations (to approve)", game: "None yet",
    note: "Made from your own characters by your rules (docs/character-rules.md). None is in a game until you say so (the nun, monk, bishop and Pope are also offered on the game lists that want them). Download one, change anything, and upload it: once uploaded, it's yours.",
    items: [
      { slug: "old-man-idle", label: "Old man (standing)", size: [16, 24], download: "variation:old-man-idle" },
      { slug: "old-woman-idle", label: "Old woman (standing)", size: [16, 24], download: "variation:old-woman-idle" },
      { slug: "nun-orthodox-idle", label: "Nun: Orthodox", size: [16, 24], download: "variation:nun-orthodox-idle" },
      { slug: "nun-brown-idle", label: "Nun: brown", size: [16, 24], download: "variation:nun-brown-idle" },
      { slug: "nun-white-idle", label: "Nun: white", size: [16, 24], download: "variation:nun-white-idle" },
      { slug: "monk-brown-idle", label: "Monk: brown", size: [16, 24], download: "variation:monk-brown-idle" },
      { slug: "monk-black-idle", label: "Monk: black", size: [16, 24], download: "variation:monk-black-idle" },
      { slug: "monk-white-idle", label: "Monk: white", size: [16, 24], download: "variation:monk-white-idle" },
      { slug: "monk-orthodox-idle", label: "Monk: Orthodox", size: [16, 24], download: "variation:monk-orthodox-idle" },
      { slug: "monk-orthodox-skufia-idle", label: "Monk: Orthodox, skufia", size: [16, 24], download: "variation:monk-orthodox-skufia-idle" },
      { slug: "monk-orthodox-klobuk-idle", label: "Monk: Orthodox, klobuk", size: [16, 24], download: "variation:monk-orthodox-klobuk-idle" },
      { slug: "priest-cassock-idle", label: "Priest: cassock", size: [16, 24], download: "variation:priest-cassock-idle" },
      { slug: "priest-choir-idle", label: "Priest: choir", size: [16, 24], download: "variation:priest-choir-idle" },
      { slug: "bishop-choir-idle", label: "Bishop: choir", size: [16, 24], download: "variation:bishop-choir-idle" },
      { slug: "bishop-mass-idle", label: "Bishop: Mass", size: [16, 24], download: "variation:bishop-mass-idle" },
      { slug: "cardinal-idle", label: "Cardinal: everyday", size: [16, 24], download: "variation:cardinal-idle" },
      { slug: "cardinal-choir-idle", label: "Cardinal: choir", size: [16, 24], download: "variation:cardinal-choir-idle" },
      { slug: "pope-mass-idle", label: "Pope: Mass", size: [16, 24], download: "variation:pope-mass-idle" },
      { slug: "pope-triregnum-idle", label: "Pope: triregnum (past)", size: [16, 24], download: "variation:pope-triregnum-idle" },
      { slug: "east-bishop-idle", label: "Eastern bishop: everyday", size: [16, 24], download: "variation:east-bishop-idle" },
      { slug: "east-bishop-liturgy-idle", label: "Eastern bishop: Liturgy", size: [16, 24], download: "variation:east-bishop-liturgy-idle" },
      { slug: "adam-idle", label: "Adam", size: [16, 24], download: "variation:adam-idle" },
      { slug: "eve-idle", label: "Eve", size: [16, 24], download: "variation:eve-idle" },
      { slug: "noah-idle", label: "Noah", size: [16, 24], download: "variation:noah-idle" },
      { slug: "abraham-idle", label: "Abraham", size: [16, 24], download: "variation:abraham-idle" },
      { slug: "isaac-idle", label: "Isaac, carrying the wood", size: [16, 24], download: "variation:isaac-idle" },
      { slug: "jacob-asleep", label: "Jacob asleep (lying down)", size: [16, 24], download: "variation:jacob-asleep" },
      { slug: "joseph-coat-idle", label: "Joseph in his coat of many colors", size: [16, 24], download: "variation:joseph-coat-idle" },
      { slug: "gabriel-idle", label: "Gabriel", size: [16, 24], download: "variation:gabriel-idle" },
      { slug: "isaiah-idle", label: "Isaiah", size: [16, 24], download: "variation:isaiah-idle" },
      { slug: "zechariah-idle", label: "Zechariah", size: [16, 24], download: "variation:zechariah-idle" },
      { slug: "elizabeth-idle", label: "Elizabeth", size: [16, 24], download: "variation:elizabeth-idle" },
      { slug: "john-baptist-idle", label: "John the Baptist", size: [16, 24], download: "variation:john-baptist-idle" },
      { slug: "mary-idle", label: "Mary", size: [16, 24], download: "variation:mary-idle" },
      { slug: "joseph-idle", label: "Joseph", size: [16, 24], download: "variation:joseph-idle" },
      { slug: "baby-idle", label: "Baby (held)", size: [16, 24], download: "variation:baby-idle" },
      { slug: "baby-lying-idle", label: "Baby (lying)", size: [16, 24], download: "variation:baby-lying-idle" },
      { slug: "shepherd-idle", label: "Shepherd", size: [16, 24], download: "variation:shepherd-idle" },
      { slug: "angel-idle", label: "Angel", size: [16, 24], download: "variation:angel-idle" },
      { slug: "angel-halo-idle", label: "Angel with halo", size: [16, 24], download: "variation:angel-halo-idle" },
      { slug: "magi-old-idle", label: "Magi: old", size: [16, 24], download: "variation:magi-old-idle" },
      { slug: "magi-bearded-idle", label: "Magi: bearded", size: [16, 24], download: "variation:magi-bearded-idle" },
      { slug: "magi-young-idle", label: "Magi: young", size: [16, 24], download: "variation:magi-young-idle" },
      { slug: "mary-holding-baby-idle", label: "Mary holding the baby (double size)", size: [16, 24], download: "variation:mary-holding-baby-idle" },
      { slug: "joseph-holding-baby-idle", label: "Joseph holding the baby (double size)", size: [16, 24], download: "variation:joseph-holding-baby-idle" },
      { slug: "elizabeth-holding-baby-idle", label: "Elizabeth holding baby John (double size)", size: [16, 24], download: "variation:elizabeth-holding-baby-idle" },
      { slug: "joseph-asleep", label: "Joseph asleep (lying down)", size: [16, 24], download: "variation:joseph-asleep" },
      { slug: "mary-walk", label: "Mary walking", size: [16, 24], download: "variation:mary-walk" },
      { slug: "mary-kneel", label: "Mary praying", size: [16, 24], download: "variation:mary-kneel" },
      { slug: "joseph-walk", label: "Joseph walking", size: [16, 24], download: "variation:joseph-walk" },
      { slug: "joseph-kneel", label: "Joseph praying", size: [16, 24], download: "variation:joseph-kneel" },
      { slug: "shepherd-walk", label: "Shepherd walking", size: [16, 24], download: "variation:shepherd-walk" },
      { slug: "shepherd-kneel", label: "Shepherd praying", size: [16, 24], download: "variation:shepherd-kneel" },
      { slug: "magi-old-walk", label: "Magi: old, walking", size: [16, 24], download: "variation:magi-old-walk" },
      { slug: "magi-old-kneel", label: "Magi: old, praying", size: [16, 24], download: "variation:magi-old-kneel" },
      { slug: "magi-bearded-walk", label: "Magi: bearded, walking", size: [16, 24], download: "variation:magi-bearded-walk" },
      { slug: "magi-bearded-kneel", label: "Magi: bearded, praying", size: [16, 24], download: "variation:magi-bearded-kneel" },
      { slug: "magi-young-walk", label: "Magi: young, walking", size: [16, 24], download: "variation:magi-young-walk" },
      { slug: "magi-young-kneel", label: "Magi: young, praying", size: [16, 24], download: "variation:magi-young-kneel" },
      { slug: "augustine-idle", label: "Early bishop (Saint Augustine): no mitre yet, halo", size: [16, 24], download: "variation:augustine-idle" },
      { slug: "east-priest-sprinkle", label: "Eastern priest sprinkling holy water", size: [16, 24], download: "variation:east-priest-sprinkle" },
      { slug: "old-man-poses", label: "Old man: all 12 poses (your man poses + the old-man-idle head)", size: [8, 8], download: "variation:old-man-poses" },
    ],
  },
  {
    id: "character-hats", title: "Characters: hats", game: "None yet",
    note: "Each hat snaps onto any of your characters (it follows the head). Drawn on your man's head, idle frames.",
    items: [
      { slug: "hat-biretta-black", label: "biretta black", size: [16, 16], download: "variation:hats/biretta-black" },
      { slug: "hat-biretta-purple", label: "biretta purple", size: [16, 16], download: "variation:hats/biretta-purple" },
      { slug: "hat-biretta-red", label: "biretta red", size: [16, 16], download: "variation:hats/biretta-red" },
      { slug: "hat-crown-blue", label: "crown blue", size: [16, 16], download: "variation:hats/crown-blue" },
      { slug: "hat-crown-green", label: "crown green", size: [16, 16], download: "variation:hats/crown-green" },
      { slug: "hat-crown-red", label: "crown red", size: [16, 16], download: "variation:hats/crown-red" },
      { slug: "hat-halo", label: "halo", size: [16, 16], download: "variation:hats/halo" },
      { slug: "hat-halo-ring", label: "halo ring", size: [16, 16], download: "variation:hats/halo-ring" },
      { slug: "hat-klobuk", label: "klobuk", size: [16, 16], download: "variation:hats/klobuk" },
      { slug: "hat-mitre-east", label: "mitre east", size: [16, 16], download: "variation:hats/mitre-east" },
      { slug: "hat-mitre-west", label: "mitre west", size: [16, 16], download: "variation:hats/mitre-west" },
      { slug: "hat-skufia", label: "skufia", size: [16, 16], download: "variation:hats/skufia" },
      { slug: "hat-triregnum", label: "triregnum", size: [16, 16], download: "variation:hats/triregnum" },
      { slug: "hat-turban", label: "turban", size: [16, 16], download: "variation:hats/turban" },
      { slug: "hat-cap-blue", label: "cap blue", size: [16, 16], download: "variation:hats/cap-blue" },
      { slug: "hat-cap-green", label: "cap green", size: [16, 16], download: "variation:hats/cap-green" },
      { slug: "hat-cap-red", label: "cap red", size: [16, 16], download: "variation:hats/cap-red" },
      { slug: "hat-church-hat", label: "church hat", size: [16, 16], download: "variation:hats/church-hat" },
      { slug: "hat-candle-wreath", label: "candle wreath", size: [16, 16], download: "variation:hats/candle-wreath" },
      { slug: "hat-clown-hat", label: "clown hat", size: [16, 16], download: "variation:hats/clown-hat" },
      { slug: "hat-pilgrim-hat", label: "pilgrim hat", size: [16, 16], download: "variation:hats/pilgrim-hat" },
      { slug: "hat-princely-cap", label: "princely cap", size: [16, 16], download: "variation:hats/princely-cap" },
      { slug: "hat-straw-hat", label: "straw hat", size: [16, 16], download: "variation:hats/straw-hat" },
      { slug: "hat-zucchetto-purple", label: "zucchetto purple", size: [16, 16], download: "variation:hats/zucchetto-purple" },
      { slug: "hat-zucchetto-red", label: "zucchetto red", size: [16, 16], download: "variation:hats/zucchetto-red" },
      { slug: "hat-zucchetto-white", label: "zucchetto white", size: [16, 16], download: "variation:hats/zucchetto-white" },
    ],
  },
];

/** Every slug a checklist names (for the page). */
export const checklistSlugs = () => CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug));
