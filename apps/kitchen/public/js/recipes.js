// Pure recipe, ingredient, and station data for Parish Kitchen (apps/kitchen).
// Zero DOM dependencies so Node tests, the 3D scene, and UI share one source of truth.

export const INGREDIENTS = [
  { id: "butter", name: "Butter", slug: "food-butter", emoji: "🧈", color: 0xfef08a, hex: "#facc15", col: 0, row: 0 },
  { id: "lime", name: "Lime", slug: "food-lime", emoji: "🍋", color: 0x76d63b, hex: "#84cc16", col: 1, row: 0 },
  { id: "honey", name: "Honey", slug: "food-honey", emoji: "🍯", color: 0xf5a623, hex: "#f59e0b", col: 2, row: 0 },
  { id: "herb", name: "Herb", slug: "food-herb", emoji: "🌿", color: 0x2ea86b, hex: "#10b981", col: 3, row: 0 },
  { id: "cheese", name: "Cheese", slug: "food-cheese", emoji: "🧀", color: 0xfbe05c, hex: "#fde047", col: 0, row: 1 },
  { id: "dough", name: "Dough", slug: "food-dough", emoji: "🥐", color: 0xf2cfa0, hex: "#fdba74", col: 1, row: 1 },
  { id: "fish", name: "Fish", slug: "food-fish", emoji: "🐟", color: 0x5ca4e6, hex: "#38bdf8", col: 2, row: 1 },
  { id: "pepper", name: "Pepper", slug: "food-pepper", emoji: "🌶️", color: 0xe64539, hex: "#ef4444", col: 3, row: 1 },
];

export const ING_MAP = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

export const STATIONS = {
  trash: { id: "trash", label: "Trash", emoji: "🗑️" },
  board: { id: "board", label: "Board", emoji: "🔪" },
  processor: { id: "processor", label: "Processor", emoji: "🌪️" },
  skillet: { id: "skillet", label: "Skillet", emoji: "🍳" },
  oven: { id: "oven", label: "Oven", emoji: "🔥" },
  kettle: { id: "kettle", label: "Kettle", emoji: "🫖" },
  plate: { id: "plate", label: "Plate", emoji: "🍽️" },
  bell: { id: "bell", label: "Bell", emoji: "🔔" },
};

export const SIDE_DRINKS = [
  {
    id: "drogo_side",
    foodId: "drogo_coffee",
    name: "St. Drogo's Side Coffee",
    pts: 50,
    liner: "Quick coffee poured while the stove worked—St. Drogo approves!",
  },
  {
    id: "hildegard_side",
    foodId: "hildegard_steep",
    name: "St. Hildegard's Side Tea",
    pts: 50,
    liner: "A quick mug of herbal tea on the side while cooking!",
  },
];

export const DISH_POOL = {
  // Stage 1: Pure Cold Prep
  john_tonic: {
    id: "john_tonic",
    foodId: "john_tonic",
    name: "St. John's Honey-Lime Bowl",
    shortName: "Honey-Lime",
    mech: "Cold Prep",
    points: 110,
    liner: "John lived in the wilderness eating wild honey—simple, bright, and ready to share!",
    steps: [
      { type: "gather", station: "board", needs: ["honey", "lime"], label: "Tap Honey & Lime onto the Board" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the bowl" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  francis_bowl: {
    id: "francis_bowl",
    foodId: "francis_bowl",
    name: "St. Francis's Simple Garden Bowl",
    shortName: "Garden Bowl",
    mech: "Cold Prep",
    points: 120,
    liner: "Francis praised God for Brother Sun and every garden herb—fresh and simple!",
    steps: [
      { type: "gather", station: "board", needs: ["herb", "lime", "honey"], label: "Tap Herb, Lime & Honey onto the Board" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the bowl" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  hildegard_tea: {
    id: "hildegard_tea",
    foodId: "hildegard_tea",
    name: "St. Hildegard's Herb-Honey Tonic",
    shortName: "Herb Tonic",
    mech: "Cold Prep",
    points: 110,
    liner: "Hildegard wrote books on garden herbs and joyful health—sweet honey and fresh green leaves!",
    steps: [
      { type: "gather", station: "board", needs: ["herb", "honey"], label: "Tap Herb & Honey onto the Board" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the tonic" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  kateri_citrus: {
    id: "kateri_citrus",
    foodId: "kateri_citrus",
    name: "St. Kateri's Fresh Citrus Greens",
    shortName: "Citrus Greens",
    mech: "Cold Prep",
    points: 110,
    liner: "Kateri walked the forest paths in peace—crisp green herbs with a bright squeeze of lime!",
    steps: [
      { type: "gather", station: "board", needs: ["herb", "lime"], label: "Tap Herb & Lime onto the Board" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the greens" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Kettle Drinks (Stage 3+)
  drogo_coffee: {
    id: "drogo_coffee",
    foodId: "drogo_coffee",
    name: "St. Drogo's Honey Coffee",
    shortName: "Honey Coffee",
    mech: "Drink",
    points: 130,
    liner: "Drogo is the patron saint of coffeehouses—a quick, warm mug to keep the parish going!",
    steps: [
      { type: "gather", station: "kettle", needs: ["honey"], label: "Tap Honey into the Kettle" },
      { type: "brew", station: "kettle", duration: 1.6, verb: "Brewing", label: "Tap the Kettle to brew!" },
      { type: "plate", station: "plate", label: "Tap the Plate to set the mug" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  hildegard_steep: {
    id: "hildegard_steep",
    foodId: "hildegard_steep",
    name: "St. Hildegard's Steeped Tea",
    shortName: "Herbal Tea",
    mech: "Drink",
    points: 145,
    liner: "Hildegard steeped garden herbs with wild honey for joyful strength!",
    steps: [
      { type: "gather", station: "kettle", needs: ["herb", "honey"], label: "Tap Herb & Honey into the Kettle" },
      { type: "brew", station: "kettle", duration: 1.8, verb: "Steeping", label: "Tap the Kettle to steep tea!" },
      { type: "plate", station: "plate", label: "Tap the Plate to set the mug" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  citrus_spritzer: {
    id: "citrus_spritzer",
    foodId: "citrus_spritzer",
    name: "St. Francis's Citrus Spritzer",
    shortName: "Citrus Drink",
    mech: "Drink",
    points: 140,
    liner: "Francis sang praises for Sister Water—bright lime and honey poured crisp and fresh!",
    steps: [
      { type: "gather", station: "kettle", needs: ["lime", "honey"], label: "Tap Lime & Honey into the Kettle" },
      { type: "brew", station: "kettle", duration: 1.5, verb: "Pouring", label: "Tap the Kettle to pour!" },
      { type: "plate", station: "plate", label: "Tap the Plate to set the drink" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Stage 2: Chopping
  francis_salad: {
    id: "francis_salad",
    foodId: "francis_salad",
    name: "St. Francis's Chopped Salad",
    shortName: "Garden Salad",
    mech: "Chop",
    points: 140,
    liner: "Francis praised God for every plant in creation—freshly chopped from the garden!",
    steps: [
      { type: "gather", station: "board", needs: ["herb", "lime"], label: "Tap Herb & Lime onto the Board" },
      { type: "chop", station: "board", taps: 3, label: "Tap the Board 3× to chop!" },
      { type: "gather", station: "board", needs: ["honey"], label: "Add Honey onto the Board" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the salad" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  john_citrus: {
    id: "john_citrus",
    foodId: "john_citrus",
    name: "St. John's Chopped Citrus Bowl",
    shortName: "Citrus Bowl",
    mech: "Chop",
    points: 135,
    liner: "John prepared the way in the desert—chop crisp lime and drizzle wild honey!",
    steps: [
      { type: "gather", station: "board", needs: ["lime"], label: "Tap Lime onto the Board" },
      { type: "chop", station: "board", taps: 3, label: "Tap the Board 3× to chop!" },
      { type: "gather", station: "board", needs: ["honey", "herb"], label: "Add Honey & Herb onto the Board" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Stage 3: Butter & Melting in Skillet
  martha_butter: {
    id: "martha_butter",
    foodId: "martha_butter",
    name: "St. Martha's Herb-Butter Sauce",
    shortName: "Herb Butter",
    mech: "Melt Butter",
    points: 165,
    liner: "Martha loved welcoming guests with a warm table—chopped herbs in melted butter!",
    steps: [
      { type: "gather", station: "board", needs: ["herb"], label: "Tap Herb onto the Board" },
      { type: "chop", station: "board", taps: 3, label: "Tap the Board 3× to chop Herb!" },
      { type: "gather", station: "skillet", needs: ["butter"], label: "Tap Butter into the Skillet" },
      { type: "cook", station: "skillet", duration: 2.2, verb: "Melting", label: "Tap the Skillet to melt the butter" },
      { type: "move", from: "board", station: "skillet", label: "Tap the Skillet to stir in chopped Herb" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate it" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  brigid_glaze: {
    id: "brigid_glaze",
    foodId: "brigid_glaze",
    name: "St. Brigid's Warm Honey Butter",
    shortName: "Honey Butter",
    mech: "Melt Butter",
    points: 160,
    liner: "Brigid was famous for sharing fresh churned butter with everyone in need!",
    steps: [
      { type: "gather", station: "skillet", needs: ["butter"], label: "Tap Butter into the Skillet" },
      { type: "cook", station: "skillet", duration: 2.2, verb: "Melting", label: "Tap the Skillet to melt the butter" },
      { type: "gather", station: "skillet", needs: ["honey", "lime"], label: "Add Honey & Lime to the Skillet" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate it" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Stage 4: Measuring & Sauté
  patrick_melt: {
    id: "patrick_melt",
    foodId: "patrick_melt",
    name: "St. Patrick's Shamrock Melt",
    shortName: "Shamrock Melt",
    mech: "Measure & Sauté",
    points: 200,
    liner: "Patrick used a three-leaf clover to teach the Trinity—three melty layers in every bite!",
    steps: [
      { type: "measure", station: "skillet", ing: "butter", unit: "cup", target: 1, label: "Tap Butter to measure 1/4 cup" },
      { type: "cook", station: "skillet", duration: 2.0, verb: "Melting", label: "Tap the Skillet to melt the butter" },
      { type: "measure", station: "skillet", ing: "cheese", unit: "cup", target: 2, label: "Tap Cheese to measure 1/2 cup" },
      { type: "measure", station: "skillet", ing: "herb", unit: "dash", target: 1, label: "Tap Herb for a dash" },
      { type: "cook", station: "skillet", duration: 2.6, verb: "Sautéing", label: "Tap the Skillet to sauté" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate it" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  martha_dip: {
    id: "martha_dip",
    foodId: "martha_dip",
    name: "St. Martha's Warm Honey Dip",
    shortName: "Honey Dip",
    mech: "Measure & Sauté",
    points: 195,
    liner: "Martha measured out honey and melted butter to make every guest feel at home!",
    steps: [
      { type: "measure", station: "skillet", ing: "butter", unit: "cup", target: 1, label: "Tap Butter to measure 1/4 cup" },
      { type: "cook", station: "skillet", duration: 2.0, verb: "Melting", label: "Tap the Skillet to melt" },
      { type: "measure", station: "skillet", ing: "honey", unit: "ml", target: 100, label: "Tap Honey to measure 100 ml" },
      { type: "gather", station: "skillet", needs: ["cheese"], label: "Add Cheese into the Skillet" },
      { type: "cook", station: "skillet", duration: 2.6, verb: "Sautéing", label: "Tap the Skillet to sauté" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate it" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Stage 5: Dough & Baking
  peter_pie: {
    id: "peter_pie",
    foodId: "peter_pie",
    name: "St. Peter's Key Lime Pie",
    shortName: "Key Lime Pie",
    mech: "Bake",
    points: 250,
    liner: "Peter was given the keys to the kingdom—that's why we call this Peter's Key Lime Pie!",
    steps: [
      { type: "gather", station: "board", needs: ["dough"], label: "Tap Dough onto the Board for the crust" },
      { type: "measure", station: "board", ing: "lime", unit: "ml", target: 100, label: "Tap Lime to measure 100 ml juice" },
      { type: "measure", station: "board", ing: "honey", unit: "cup", target: 2, label: "Tap Honey to measure 1/2 cup" },
      { type: "cook", station: "oven", duration: 3.4, verb: "Baking", fromBoard: true, label: "Tap the Oven to bake the pie" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the pie" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  brigid_scones: {
    id: "brigid_scones",
    foodId: "brigid_scones",
    name: "St. Brigid's Butter Scones",
    shortName: "Butter Scones",
    mech: "Bake",
    points: 240,
    liner: "Brigid baked warm butter scones and gave them freely to anyone who knocked!",
    steps: [
      { type: "gather", station: "board", needs: ["dough"], label: "Tap Dough onto the Board" },
      { type: "measure", station: "board", ing: "butter", unit: "cup", target: 1, label: "Tap Butter to measure 1/4 cup" },
      { type: "measure", station: "board", ing: "honey", unit: "cup", target: 1, label: "Tap Honey to measure 1/4 cup" },
      { type: "cook", station: "oven", duration: 3.2, verb: "Baking", fromBoard: true, label: "Tap the Oven to bake" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Stage 6: Food Processor
  clare_pesto: {
    id: "clare_pesto",
    foodId: "clare_pesto",
    name: "St. Clare's Blended Herb Pesto",
    shortName: "Herb Pesto",
    mech: "Food Processor",
    points: 255,
    liner: "Clare brought bright light to Assisi—pureed fresh herbs and citrus in the Food Processor!",
    steps: [
      { type: "gather", station: "processor", needs: ["herb", "lime"], label: "Tap Herb & Lime into the Processor" },
      { type: "measure", station: "processor", ing: "honey", unit: "ml", target: 100, label: "Tap Honey to measure 100 ml" },
      { type: "process", station: "processor", duration: 2.2, verb: "Blending", label: "Tap the Processor to blend!" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate the pesto" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },

  // Stage 7: Fish & Pepper + Roast & Braise
  andrew_fish: {
    id: "andrew_fish",
    foodId: "andrew_fish",
    name: "St. Andrew's Roasted Fish",
    shortName: "Roasted Fish",
    mech: "Roast",
    points: 270,
    liner: "Andrew was a fisherman who brought the boy with loaves and fish—plenty to share!",
    steps: [
      { type: "gather", station: "board", needs: ["fish"], label: "Tap Fish onto the Board" },
      { type: "measure", station: "board", ing: "butter", unit: "cup", target: 1, label: "Tap Butter to measure 1/4 cup" },
      { type: "measure", station: "board", ing: "herb", unit: "dash", target: 1, label: "Tap Herb for a dash of seasoning" },
      { type: "cook", station: "oven", duration: 3.4, verb: "Roasting", fromBoard: true, label: "Tap the Oven to roast" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
  george_braise: {
    id: "george_braise",
    foodId: "george_braise",
    name: "St. George's Braised Dragon Fish",
    shortName: "Dragon Fish",
    mech: "Chop & Braise",
    points: 310,
    liner: "George faced down a fiery dragon—chopped, seared in the skillet, and braised in the oven!",
    steps: [
      { type: "gather", station: "board", needs: ["fish", "pepper"], label: "Tap Fish & Pepper onto the Board" },
      { type: "chop", station: "board", taps: 3, label: "Tap the Board 3× to chop!" },
      { type: "move", from: "board", station: "skillet", label: "Tap the Skillet to sear first" },
      { type: "cook", station: "skillet", duration: 2.0, verb: "Searing", label: "Tap the Skillet to sear" },
      { type: "cook", station: "oven", duration: 3.0, verb: "Braising", fromSkillet: true, label: "Now tap the Oven to braise!" },
      { type: "plate", station: "plate", label: "Tap the Plate to plate" },
      { type: "serve", station: "bell", label: "Ring the Bell to serve!" },
    ],
  },
};

export function formatMeasure(unit, val) {
  if (unit === "cup") {
    const map = { 0: "0 cup", 1: "1/4 cup", 2: "1/2 cup", 3: "3/4 cup", 4: "1 cup" };
    return map[val] || `${val}/4 cup`;
  }
  if (unit === "ml") return `${val} ml`;
  if (unit === "dash") return val === 1 ? "1 dash" : `${val} dashes`;
  return String(val);
}

export function shortMeasure(unit, val) {
  if (unit === "cup") return { 1: "¼c", 2: "½c", 3: "¾c", 4: "1c" }[val] || `${val}/4c`;
  if (unit === "ml") return `${val}ml`;
  if (unit === "dash") return `${val}dash`;
  return String(val);
}

export function stepToEmoji(step, isCurrent, chopCount = 0) {
  if (step.type === "gather") {
    const icons = step.needs.map((id) => ING_MAP[id].emoji).join("");
    return `${icons}→${STATIONS[step.station]?.emoji || ""}`;
  }
  if (step.type === "measure") {
    return `${ING_MAP[step.ing].emoji}${shortMeasure(step.unit, step.target)}`;
  }
  if (step.type === "chop") {
    return isCurrent ? `🔪${chopCount}/${step.taps}` : `🔪×${step.taps}`;
  }
  if (step.type === "move") return `🔪→🍳`;
  if (step.type === "cook") return step.station === "oven" ? "🔥" : "🍳";
  if (step.type === "process") return "🌪️";
  if (step.type === "brew") return "🫖";
  if (step.type === "plate") return "🍽️";
  if (step.type === "serve") return "🔔";
  return "•";
}
