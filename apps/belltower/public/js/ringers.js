// The bell ringers you can ring with. The Brother or Sister Ringer rings from the start; each saint joins you after
// three stars on a floor, and brings a strength with a catch (like Saints Match's Patron Helpers). Pure data.
// Characters are his to draw: each one shows his voxel model `<slug>-idle` once he uploads it, a stand-in until then.

const robe = (shirt, hair, skin, extra = {}) => ({ hair, skin, eyes: "#2a1a10", shirt, dress: shirt, belt: "#4a2c1a", shoes: "#1b1410", ...extra });

export const RINGERS = [
  {
    id: "brother", name: "Brother Ringer", short: "Brother", icon: "⛪", sex: "m",
    slug: "bell-ringer-brother", fallbacks: ["monk-idle", "man-walk"], cardBg: "#efe7da", symbol: "🔔",
    look: robe("#6b4226", "#4a2c1a", "#e2b085"),
    blurb: "Steady ringing: streaks climb to ×4.",
    say: "Brother Ringer rings steady and strong. Streaks climb to four times!",
  },
  {
    id: "sister", name: "Sister Ringer", short: "Sister", icon: "⛪", sex: "f",
    slug: "bell-ringer-sister", fallbacks: ["nun-idle", "woman-walk"], cardBg: "#ecebf3", symbol: "🔔",
    look: robe("#2b2d42", "#2b2d42", "#f6d7b8", { belt: "#f4efe2" }),
    blurb: "Steady ringing: streaks climb to ×4.",
    say: "Sister Ringer rings steady and strong. Streaks climb to four times!",
  },
  {
    id: "cecilia", name: "St. Cecilia", short: "Cecilia", icon: "🎵", sex: "f", opens: { floor: "ding-dong", stars: 3 },
    slug: "saint-cecilia", fallbacks: ["woman-walk"], cardBg: "#fbeaf6", symbol: "🎵",
    look: robe("#e58fb3", "#a8692f", "#f6d7b8", { belt: "#e3b341", dress: "#6b3fa0" }),
    glowAhead: true, feastAt: 20,
    blurb: "The next bell glows a beat early, but the Feast Peal needs a longer streak.",
    say: "St. Cecilia, patron of music, shows you the next bell a beat early! The Feast Peal needs a longer streak.",
  },
  {
    id: "dunstan", name: "St. Dunstan", short: "Dunstan", icon: "🔔", sex: "m", opens: { floor: "clock", stars: 3 },
    slug: "saint-dunstan", fallbacks: ["bishop-idle", "monk-idle", "priest-idle"], cardBg: "#eceef4", symbol: "🔔",
    look: robe("#3a3a40", "#8a8478", "#e2b085", { belt: "#e3b341" }),
    widen: 1.4, perfectPoints: 85,
    blurb: "Wider timing for every bell, but perfect taps score a little less.",
    say: "St. Dunstan, patron of bell ringers, gives you wider timing! Perfect taps score a little less.",
  },
  {
    id: "chrysostom", name: "St. John Chrysostom", short: "Chrysostom", icon: "🐝", sex: "m", opens: { floor: "eastern", stars: 3 },
    slug: "saint-chrysostom", fallbacks: ["east-priest-phelonion-idle", "east-priest-idle"], cardBg: "#fff5dc", symbol: "🐝",
    look: robe("#e3b341", "#2e1d12", "#efc6a0"), vestment: "#e3b341",
    showHidden: true, amenScale: 2, noFeast: true,
    blurb: "The hidden last note shows faintly and Amen pays double, but there's no Feast Peal.",
    say: "St. John Chrysostom, the golden mouth, shows the hidden last note faintly, and Amen pays double! But no Feast Peal.",
  },
  {
    id: "benedict", name: "St. Benedict", short: "Benedict", icon: "📖", sex: "m", opens: { floor: "guido", stars: 3 },
    slug: "saint-benedict", fallbacks: ["monk-idle", "grandfather-idle", "priest-idle"], cardBg: "#e9ecf2", symbol: "📖",
    look: robe("#3a3a40", "#ece9e2", "#e2b085", { belt: "#1b1410" }),
    forgive: 1, maxMult: 3,
    blurb: "The first miss in each hymn keeps your streak, but streaks stop at ×3.",
    say: "St. Benedict keeps your streak safe after your first miss in each hymn! Streaks stop at three times.",
  },
  {
    id: "clare", name: "St. Clare", short: "Clare", icon: "☀️", sex: "f", opens: { floor: "eight", stars: 3 },
    slug: "saint-clare", fallbacks: ["nun-idle", "woman-walk"], cardBg: "#fff8df", symbol: "☀️",
    look: robe("#6b4226", "#2e1d12", "#f6d7b8", { belt: "#f4efe2" }),
    softInk: true, pointsScale: 0.8,
    blurb: "Black notes keep a soft color in Lights Out, but every note scores a little less.",
    say: "St. Clare brings light: black notes keep a soft color in Lights Out! Every note scores a little less.",
  },
  {
    id: "hildegard", name: "St. Hildegard", short: "Hildegard", icon: "🎼", sex: "f", opens: { floor: "lights-out", stars: 3 },
    slug: "saint-hildegard", fallbacks: ["nun-idle", "woman-walk"], cardBg: "#f2effb", symbol: "🎼",
    look: robe("#f4efe2", "#2b2d42", "#f6d7b8", { belt: "#2b2d42", dress: "#2b2d42" }),
    graceMore: true, graceScale: 2, speedScale: 1.1,
    blurb: "More golden grace notes worth double, but every hymn goes 10% faster.",
    say: "St. Hildegard, who wrote her own songs, brings more golden grace notes worth double! Every hymn goes a little faster.",
  },
  {
    id: "gregory", name: "St. Gregory the Great", short: "Gregory", icon: "🕊️", sex: "m", opens: { floor: "carillon", stars: 3 },
    slug: "saint-gregory", fallbacks: ["bishop-mass-idle", "pope-mass-idle", "priest-idle"], cardBg: "#f6f1e2", symbol: "🕊️",
    look: robe("#f4f1e8", "#8a8478", "#e2b085", { belt: "#e3b341" }),
    noGrace: true, speedScale: 0.88,
    blurb: "Chant is calm: every hymn goes a little slower, but there are no golden grace notes.",
    say: "St. Gregory the Great, who gave us chant, slows every hymn down! But there are no golden grace notes.",
  },
  {
    id: "romanos", name: "St. Romanos the Melodist", short: "Romanos", icon: "📜", sex: "m", opens: { floor: "medley", stars: 3 },
    slug: "saint-romanos", fallbacks: ["east-priest-phelonion-idle", "east-priest-idle"], cardBg: "#e4eef7", symbol: "📜",
    look: robe("#2e5f8a", "#2e1d12", "#d9a679", { belt: "#e3b341" }), vestment: "#2e5f8a",
    homeScale: 4, widen: 0.85,
    blurb: "Going home, ti up to do, pays four times, but every bell is a little stricter.",
    say: "St. Romanos the Melodist makes going home pay four times! But every bell is a little stricter.",
  },
  {
    id: "agatha", name: "St. Agatha", short: "Agatha", icon: "🔔", sex: "f", opens: { floor: "change", stars: 3 },
    slug: "saint-agatha", fallbacks: ["woman-walk", "nun-idle"], cardBg: "#fdebe9", symbol: "🔔",
    look: robe("#b8222a", "#4a2c1a", "#f6d7b8", { belt: "#e3b341", dress: "#b8222a" }),
    feastAt: 10, feastSeconds: 5,
    blurb: "Feast Peals come sooner, after 10 bells, but they only last 5 seconds.",
    say: "St. Agatha, patron of the people who cast bells, brings the Feast Peal sooner! But it only lasts a few seconds.",
  },
  {
    id: "david", name: "King David", short: "David", icon: "🎶", sex: "m", opens: { amens: 8 },
    slug: "king-david", fallbacks: ["old-man-idle", "man-beard-idle", "priest-idle"], cardBg: "#f1e8fa", symbol: "🎶",
    look: robe("#5a2a7a", "#a8481f", "#e2b085", { belt: "#e3b341" }),
    multStep: 3, maxMult: 5, feastAt: 32,
    blurb: "Streaks climb faster, up to ×5, but the Feast Peal needs a longer streak.",
    say: "King David, who sang the psalms, makes streaks climb faster, up to five times! But the Feast Peal needs a longer streak.",
  },
];

export const ringerById = (id) => RINGERS.find((r) => r.id === id) ?? RINGERS[0];
/** Open when the ringer starts open, or its floor has the stars it needs (`starsOfId(floorId)`), or (King David) enough Amens have been rung. */
export const ringerOpen = (r, starsOfId, amens = 0) => !r.opens || (r.opens.floor ? (starsOfId(r.opens.floor) ?? 0) >= r.opens.stars : amens >= r.opens.amens);

/** Each ringer's picture (img/chars/<id>.svg, baked by tools/char-tiles.mjs from his model and the `look` above). */
for (const r of RINGERS) r.img = `img/chars/${r.id}.svg`;

/** The ringers as unlock-kit items (kit/unlocks.js cards and grid): a picture, the rule, and for the locked ones what opens them.
 * `floorName(id)` names a floor (app.js passes floors.js's). King David's goal is a count of Amens (the kit's `amens` stat). */
export const ringerItems = (floorName = (id) => id) => RINGERS.map((r) => ({
  id: r.id, category: "ringer", name: r.name, short: r.short, icon: r.icon, img: r.img, swatch: r.cardBg, starter: !r.opens,
  blurb: r.blurb, say: r.say,
  goal: !r.opens ? undefined : r.opens.floor
    ? { title: `Meet ${r.name}`, text: `Get ${r.opens.stars}★ in ${floorName(r.opens.floor)}`, stage: r.opens.floor, stars: r.opens.stars }
    : { title: `Meet ${r.name}`, text: `Ring ${r.opens.amens} Amens`, stat: "amens", target: r.opens.amens },
}));
