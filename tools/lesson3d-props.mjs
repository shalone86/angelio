// The 3D lessons' code-made props as MagicaVoxel files, for his Drawings checklist (group "3D lessons: props"):
// each prop whose kit has a `.vox()` builder (PROPS.tetrapod.vox in workshop/three/kits/east.js) is written to
// hub/public/studio/lesson3d/<checklist slug>.vox. His upload with that slug (voxels/<slug>.vox) is used instead.
// Run: node tools/lesson3d-props.mjs
import { DINNER_CATALOG, buildDinner } from "../hub/public/js/dinner-voxels.js";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { writeVox } from "../hub/public/js/voxwrite.js";

const root = path.join(import.meta.dirname, "..");
export const LESSON3D_PROPS = {
  tetrapod: { slug: "lesson-tetrapod", file: "east.js" },
  "latin-altar": { slug: "lesson-latin-altar", file: "latin.js" },
  "latin-tabernacle": { slug: "lesson-latin-tabernacle", file: "latin.js" },
  "latin-sanctuary-lamp": { slug: "lesson-latin-sanctuary-lamp", file: "latin.js" },
  "latin-bishop-chair": { slug: "lesson-latin-bishop-chair", file: "latin.js" },
  "latin-priest-chair": { slug: "lesson-latin-priest-chair", file: "latin.js" },
  "latin-ambo": { slug: "lesson-latin-ambo", file: "latin.js" },
  "latin-credence": { slug: "lesson-latin-credence", file: "latin.js" },
  "chalice-paten": { slug: "lesson-chalice-paten", file: "latin.js" },
  "latin-window-chalice": { slug: "lesson-latin-window-chalice", file: "latin.js" },
  "latin-window-dove": { slug: "lesson-latin-window-dove", file: "latin.js" },
  "latin-window-cross": { slug: "lesson-latin-window-cross", file: "latin.js" },
  "latin-window-side-dove": { slug: "lesson-latin-window-side-dove", file: "latin.js" },
  "latin-window-side-chalice": { slug: "lesson-latin-window-side-chalice", file: "latin.js" },
  "king-cake": { slug: "lesson-king-cake", file: "three-kings.js" },
  "kings-sweets": { slug: "lesson-kings-sweets", file: "three-kings.js" },
  "loaves-fish": { slug: "lesson-loaves-fish", file: "life-of-jesus.js", needs: ["christmas.js", "places-bible.js"] },
  "lake-boat": { slug: "lesson-lake-boat", file: "life-of-jesus.js" },
  "flower-cross": { slug: "lesson-flower-cross", file: "the-cross.js", needs: ["places-bible.js", "east.js", "latin.js"] },
  "hand-candle": { slug: "lesson-hand-candle", file: "risen.js", needs: ["places-bible.js", "places-world.js", "town.js"] },
  "hand-cross": { slug: "lesson-hand-cross", file: "risen.js", needs: ["places-bible.js", "places-world.js", "town.js"] },
  "broken-doors": { slug: "lesson-broken-doors", file: "risen.js", needs: ["places-bible.js", "places-world.js", "town.js"] },
  "ascension-cloud": { slug: "lesson-ascension-cloud", file: "ascension.js" },
  "charcoal-fire": { slug: "lesson-charcoal-fire", file: "mercy.js" },
  "confession-screen": { slug: "lesson-confession-screen", file: "mercy.js" },
  "fruit-dish": { slug: "lesson-fruit-dish", file: "mercy.js" },
  "christ-icon": { slug: "lesson-christ-icon", file: "mercy.js" },
  "stone-tables": { slug: "lesson-stone-tables", file: "how-we-live.js" },
  "garden-well": { slug: "lesson-garden-well", file: "how-we-live.js" },
  "riding-donkey": { slug: "lesson-riding-donkey", file: "how-we-live.js" },
  "toy-truck": { slug: "lesson-toy-truck", file: "how-we-live.js" },
  "flower-bouquet": { slug: "lesson-flower-bouquet", file: "doing-good.js" },
  "warm-coat": { slug: "lesson-warm-coat", file: "doing-good.js" },
  "flower-vase": { slug: "lesson-flower-vase", file: "doing-good.js" },
  "soup-pot": { slug: "lesson-soup-pot", file: "doing-good.js" },
  "growing-plant": { slug: "lesson-growing-plant", file: "doing-good.js" },
  "communion-chalice": { slug: "lesson-communion-chalice", file: "sacraments.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js"] },
  "holy-host": { slug: "lesson-holy-host", file: "sacraments.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js"] },
  "font-baby": { slug: "lesson-font-baby", file: "sacraments.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js"] },
  "gift-gold-chest": { slug: "lesson-gift-gold", file: "epiphany.js" },
  "gift-frankincense": { slug: "lesson-gift-frankincense", file: "epiphany.js" },
  "gift-myrrh-jar": { slug: "lesson-gift-myrrh", file: "epiphany.js" },
  "chrism-jar": { slug: "lesson-chrism-jar", file: "sacraments.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js"] },
  "baptism-font": { slug: "lesson-baptism-font", file: "sacraments.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js"] },
  "veiled-chalice": { slug: "lesson-veiled-chalice", file: "church-life.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js"] },
  "veiled-diskos": { slug: "lesson-veiled-diskos", file: "church-life.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js"] },
  "palm-branch": { slug: "lesson-palm-branch", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "pussy-willow": { slug: "lesson-pussy-willow", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "alms-box": { slug: "lesson-alms-box", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "ash-dish": { slug: "lesson-ash-dish", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "wash-basin": { slug: "lesson-wash-basin", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "holy-shroud": { slug: "lesson-holy-shroud", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "paschal-candle": { slug: "lesson-paschal-candle", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "easter-basket": { slug: "lesson-easter-basket", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "easter-egg": { slug: "lesson-easter-egg", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "watering-can": { slug: "lesson-watering-can", file: "lent-easter.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js"] },
  "carved-pumpkin": { slug: "lesson-carved-pumpkin", file: "is-it-pagan.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js", "lent-easter.js"] },
  "soul-cakes": { slug: "lesson-soul-cakes", file: "is-it-pagan.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js", "lent-easter.js"] },
  "treat-bowl": { slug: "lesson-treat-bowl", file: "is-it-pagan.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js", "lent-easter.js"] },
  "dye-bowls": { slug: "lesson-dye-bowls", file: "is-it-pagan.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js", "church-life.js", "lent-easter.js"] },
  "icon-christ-teacher": { slug: "lesson-icon-christ-teacher", file: "icon-screen.js" },
  "icon-saint-nicholas": { slug: "lesson-icon-saint-nicholas", file: "icon-screen.js" },
  "icon-john-baptist": { slug: "lesson-icon-john-baptist", file: "icon-screen.js" },
  "icon-saint-michael": { slug: "lesson-icon-saint-michael", file: "icon-screen.js" },
  "icon-saint-peter": { slug: "lesson-icon-saint-peter", file: "icon-screen.js" },
  "icon-saint-paul": { slug: "lesson-icon-saint-paul", file: "icon-screen.js" },
  "icon-saint-basil": { slug: "lesson-icon-saint-basil", file: "icon-screen.js" },
  "icon-saint-george": { slug: "lesson-icon-saint-george", file: "icon-screen.js" },
  "icon-saint-catherine": { slug: "lesson-icon-saint-catherine", file: "icon-screen.js" },
  "icon-saint-olga": { slug: "lesson-icon-saint-olga", file: "icon-screen.js" },
  "icon-saint-moses": { slug: "lesson-icon-saint-moses", file: "icon-screen.js" },
  "icon-annunciation": { slug: "lesson-icon-annunciation", file: "icon-screen.js" },
  "icon-nativity": { slug: "lesson-icon-nativity", file: "icon-screen.js" },
  "icon-meeting": { slug: "lesson-icon-meeting", file: "icon-screen.js" },
  "icon-theophany": { slug: "lesson-icon-theophany", file: "icon-screen.js" },
  "icon-transfiguration": { slug: "lesson-icon-transfiguration", file: "icon-screen.js" },
  "icon-crucifixion": { slug: "lesson-icon-crucifixion", file: "icon-screen.js" },
  "icon-resurrection": { slug: "lesson-icon-resurrection", file: "icon-screen.js" },
  "icon-pentecost": { slug: "lesson-icon-pentecost", file: "icon-screen.js" },
  "icon-mystical-supper": { slug: "lesson-icon-mystical-supper", file: "icon-screen.js" },
  "plain-chalice": { slug: "lesson-plain-chalice", file: "church-life.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js"] },
  "diskos": { slug: "lesson-diskos", file: "church-life.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "risen.js", "how-we-live.js", "sacraments.js", "healing-and-marriage.js"] },
  "stone-water-jar": { slug: "lesson-stone-water-jar", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "gospel-book": { slug: "lesson-gospel-book", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "oil-flask": { slug: "lesson-oil-flask", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "oil-stock": { slug: "lesson-oil-stock", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "sleeping-mat": { slug: "lesson-sleeping-mat", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "anointing-bowl": { slug: "lesson-anointing-bowl", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "wedding-crown": { slug: "lesson-wedding-crown", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "wedding-ring": { slug: "lesson-wedding-ring", file: "healing-and-marriage.js", needs: ["places-bible.js", "how-we-live.js"] },
  "soup-bowl": { slug: "lesson-soup-bowl", file: "how-we-live.js" },
  "water-jar": { slug: "lesson-water-jar", file: "how-we-live.js" },
  "temple-lamp": { slug: "lesson-temple-lamp", file: "how-we-live.js" },
  "olive-tree": { slug: "lesson-olive-tree", file: "how-we-live.js" },
  "fruit-tree": { slug: "lesson-fruit-tree", file: "how-we-live.js" },
  "cypress": { slug: "lesson-cypress", file: "how-we-live.js" },
  "lavender": { slug: "lesson-lavender", file: "how-we-live.js" },
  "latin-parish": { slug: "lesson-latin-parish", file: "the-church.js", needs: ["places-bible.js", "places-world.js", "town.js", "risen.js"] },
  "peters-keys": { slug: "lesson-peters-keys", file: "the-church.js", needs: ["places-bible.js", "places-world.js", "town.js", "risen.js"] },
  "rome-basilica": { slug: "lesson-rome-basilica", file: "the-church.js", needs: ["places-bible.js", "places-world.js", "town.js", "risen.js"] },
  "pentecost-flame": { slug: "lesson-pentecost-flame", file: "pentecost.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js"] },
  "white-dove": { slug: "lesson-white-dove", file: "pentecost.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js"] },
  "swaddled-baby": { slug: "lesson-swaddled-baby", file: "pentecost.js", needs: ["places-bible.js", "east.js", "latin.js", "places.js", "ascension.js"] },
  "theotokos-icon": { slug: "lesson-theotokos-icon", file: "icon-screen.js" },
  "mary-statue": { slug: "lesson-mary-statue", file: "latin.js" },
  "jesus-statue": { slug: "lesson-jesus-statue", file: "latin.js" },
  "baby-cradle": { slug: "lesson-baby-cradle", file: "what-is-prayer.js", needs: ["places-bible.js", "places-world.js", "christmas.js", "east.js", "latin.js", "places.js", "ascension.js", "pentecost.js", "town.js", "how-we-live.js"] },
  "holy-water-font": { slug: "lesson-holy-water-font", file: "sign-of-the-cross.js" },
  "hand-three-fingers": { slug: "lesson-hand-three-fingers", file: "sign-of-the-cross.js" },
  "hand-open": { slug: "lesson-hand-open", file: "sign-of-the-cross.js" },
  "tree-of-life": { slug: "lesson-tree-of-life", file: "heaven-home.js", needs: ["places-bible.js", "places-world.js", "christmas.js", "east.js", "town.js", "advent.js", "how-we-live.js"] },
  "heaven-gate": { slug: "lesson-heaven-gate", file: "heaven-home.js", needs: ["places-bible.js", "places-world.js", "christmas.js", "east.js", "town.js", "advent.js", "how-we-live.js"] },
  "heaven-city": { slug: "lesson-heaven-city", file: "heaven-home.js", needs: ["places-bible.js", "places-world.js", "christmas.js", "east.js", "town.js", "advent.js", "how-we-live.js"] },
  "straw-hat": { slug: "lesson-straw-hat", file: "ways-to-pray.js", needs: ["how-we-live.js"] },
  "adobe-house": { slug: "lesson-adobe-house", file: "our-father.js", needs: ["how-we-live.js"] },
  "thatched-cottage": { slug: "lesson-thatched-cottage", file: "our-father.js", needs: ["how-we-live.js"] },
  "round-hut": { slug: "lesson-round-hut", file: "our-father.js", needs: ["how-we-live.js"] },
  "tiled-hanok": { slug: "lesson-tiled-hanok", file: "our-father.js", needs: ["how-we-live.js"] },
  "braided-loaf": { slug: "lesson-braided-loaf", file: "our-father.js", needs: ["how-we-live.js"] },
  "bread-table": { slug: "lesson-bread-table", file: "our-father.js", needs: ["how-we-live.js"] },
  "flower-knoll": { slug: "lesson-flower-knoll", file: "our-father.js", needs: ["how-we-live.js"] },
  "prayer-candles": { slug: "lesson-prayer-candles", file: "ways-to-pray.js", needs: ["how-we-live.js"] },
  "lily-pot": { slug: "lesson-lily-pot", file: "hail-mary.js", needs: ["how-we-live.js"] },
  "almond-tree": { slug: "lesson-almond-tree", file: "hail-mary.js", needs: ["how-we-live.js"] },
  "baby-linens": { slug: "lesson-baby-linens", file: "hail-mary.js", needs: ["how-we-live.js"] },
  "three-candles": { slug: "lesson-three-candles", file: "glory-be.js", needs: ["how-we-live.js"] },
  "three-rings-window": { slug: "lesson-three-rings-window", file: "glory-be.js", needs: ["how-we-live.js"] },
  "glory-bethlehem": { slug: "lesson-glory-bethlehem", file: "glory-be.js", needs: ["how-we-live.js"] },
  "prayer-rope": { slug: "lesson-prayer-rope", file: "jesus-prayer.js", needs: ["how-we-live.js"] },
  "date-palm": { slug: "lesson-date-palm", file: "jesus-prayer.js", needs: ["how-we-live.js"] },
  "wayside-shrine": { slug: "lesson-wayside-shrine", file: "jesus-prayer.js", needs: ["how-we-live.js"] },
  "bus-shelter": { slug: "lesson-bus-shelter", file: "jesus-prayer.js", needs: ["how-we-live.js"] },
  "big-rosary": { slug: "lesson-big-rosary", file: "the-rosary.js", needs: ["how-we-live.js"] },
  "rosary-crucifix": { slug: "lesson-rosary-crucifix", file: "the-rosary.js", needs: ["how-we-live.js"] },
  "red-roses": { slug: "lesson-red-roses", file: "the-rosary.js", needs: ["how-we-live.js"] },
  "pancake-stack": { slug: "lesson-pancake-stack", file: "morning-and-night.js", needs: ["how-we-live.js"] },
  "milk-jug": { slug: "lesson-milk-jug", file: "morning-and-night.js", needs: ["how-we-live.js"] },
  "song-stand": { slug: "lesson-song-stand", file: "morning-and-night.js", needs: ["how-we-live.js"] },
  "harbor-lighthouse": { slug: "lesson-harbor-lighthouse", file: "morning-and-night.js", needs: ["how-we-live.js"] },
  "cozy-bed": { slug: "lesson-cozy-bed", file: "morning-and-night.js", needs: ["how-we-live.js"] },
  "cozy-bed-tucked": { slug: "lesson-cozy-bed-tucked", file: "morning-and-night.js", needs: ["how-we-live.js"] },
  "day-night-window": { slug: "lesson-day-night-window", file: "morning-and-night.js", needs: ["how-we-live.js"] },
};

const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["core.js", ...new Set(Object.values(LESSON3D_PROPS).flatMap((p) => [...(p.needs || []), p.file].map((f) => `kits/${f}`)))])
  vm.runInContext(fs.readFileSync(path.join(root, "workshop", "three", f), "utf8"), ctx, { filename: f });

const out = path.join(root, "hub", "public", "studio", "lesson3d");
fs.mkdirSync(out, { recursive: true });
for (const [kit, { slug }] of Object.entries(LESSON3D_PROPS)) {
  const v = ctx.LessonCore.PROPS[kit].vox();
  const cells = [...v.m.values()];
  const min = [0, 1, 2].map((k) => Math.min(...cells.map((c) => c[k])));
  // three.js (x right, y up, z toward you) → MagicaVoxel (x right, y away from you, z up)
  const depth = Math.max(...cells.map((c) => c[2])) - min[2];
  const vox = cells.map(([x, y, z, c]) => [x - min[0], depth - (z - min[2]), y - min[1], c]);
  const size = [0, 1, 2].map((k) => Math.max(...vox.map((c) => c[k])) + 1);
  fs.writeFileSync(path.join(out, `${slug}.vox`), writeVox(size, vox));
  console.log(`${slug}.vox  ${size.join(" × ")}, ${vox.length} voxels`);
}
// the dinner dishes (hub/public/js/dinner-voxels.js), already in MagicaVoxel's axes
for (const { id, slug } of DINNER_CATALOG) {
  const m = buildDinner(id); fs.writeFileSync(path.join(out, `${slug}.vox`), writeVox(m.size, m.voxels));
  console.log(`${slug}.vox  ${m.size.join(" × ")}, ${m.voxels.length} voxels`);
}
