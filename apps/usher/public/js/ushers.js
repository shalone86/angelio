// The ushers you can play (the owner's idea, Nov 2026): each role has a man/boy and a woman/girl variant
// (women and girls can wear Sunday hats & chapel veils; men and boys never wear hats in church), and four more with a
// perk and a catch each (Dec 2026). Each opens with three stars on a church or a count, and each has its own perk.
// Pure data: usher.js takes the rules part (noScoot, autoScoot, moveStayers, quickWindow, standPoints, splitCut),
// nave.js the model and walking speed, app.js the words and the glow of the Sacristan. Your pick is saved on this device.
// Every usher has ONE fixed look (`look`: hair, skin, eyes) so the card picture, the close-up and the usher in play are the same person.
// `model`: [his model, the stand-in used until it exists, size, wears a woman's hat or veil]; `coat`: the color his model's jacket is
// painted in (it takes the outfit's coat color; the stand-ins wear it through the marker colors).
export const USHERS = [
  { id: "usher", name: "Usher", short: "Usher", icon: "👨", speed: 1, model: ["usher", "server", 1.06, false], coat: "#233759",
    look: { hair: "#4a2c1a", skin: "#e2b085", eyes: "#3b2414" }, cardBg: "#e6edf7",
    blurb: "Walks families to their pew and asks people to scoot over.", say: "The usher walks families to their pew and asks people to scoot over." },
  { id: "usher-woman", name: "Woman Usher", short: "Woman Usher", icon: "👩", woman: true, speed: 1, model: ["usher-woman", "woman", 1.05, true], coat: "#233759",
    look: { hair: "#2e1d12", skin: "#efc6a0", eyes: "#5a3a1e" }, cardBg: "#f6e8ee",
    blurb: "Walks families to their pew and asks people to scoot over.", say: "The woman usher walks families to their pew and asks people to scoot over." },
  { id: "young", name: "Young Usher", short: "Young Boy", icon: "👦", speed: 1.5, noScoot: true, opensAfter: "sunday", model: ["usher-young", "child", 0.89, false], coat: "#2e5fa8",
    look: { hair: "#8a3b1e", skin: "#f6d7b8", eyes: "#2f6db5" }, cardBg: "#e5f1e6",
    blurb: "Walks super fast, but is too shy to ask anyone to scoot.", say: "The young usher walks super fast, but is too shy to ask anyone to scoot over. Find pews with room!" },
  { id: "young-girl", name: "Young Girl Usher", short: "Young Girl", icon: "👧", woman: true, speed: 1.5, noScoot: true, opensAfter: "sunday", model: ["usher-young-girl", "child-girl", 0.89, true], coat: "#2e5fa8",
    look: { hair: "#d9b25f", skin: "#efc6a0", eyes: "#3f7a4a" }, cardBg: "#fbefd9",
    blurb: "Walks super fast, but is too shy to ask anyone to scoot.", say: "The young girl usher walks super fast, but is too shy to ask anyone to scoot over. Find pews with room!" },
  { id: "experienced", name: "Experienced Usher", short: "Experienced Man", icon: "👴", speed: 0.7, autoScoot: true, opensAfter: "liturgy", model: ["usher-old", "grandfather", 1.02, false], coat: "#50545c",
    look: { hair: "#d8d4cc", skin: "#e2b085", eyes: "#5f7180" }, cardBg: "#ecebe6",
    blurb: "Gets people to scoot as soon as you get there, but walks slowly.", say: "The experienced usher gets people to scoot over as soon as you get to the pew, but walks slowly." },
  { id: "experienced-woman", name: "Experienced Woman Usher", short: "Experienced Woman", icon: "👵", woman: true, speed: 0.7, autoScoot: true, opensAfter: "liturgy", model: ["usher-old-woman", "grandmother", 1.01, true], coat: "#6a5a78",
    look: { hair: "#b3b0aa", skin: "#f6d7b8", eyes: "#2f6db5" }, cardBg: "#f1ebf5",
    blurb: "Gets people to scoot as soon as you get there, but walks slowly.", say: "The experienced woman usher gets people to scoot over as soon as you get to the pew, but walks slowly." },
  { id: "respected", name: "Respected Usher", short: "Respected Man", icon: "🎖️", speed: 1, moveStayers: true, opensAfter: "christmas", model: ["usher-respected", "man", 1.06, false], coat: "#1f293d",
    look: { hair: "#1b1410", skin: "#9a6442", eyes: "#2a1a10" }, cardBg: "#f4e4e4",
    blurb: "Everyone listens to them, even people who like their spot.", say: "Everyone listens to the respected usher. Even people who like their spot will scoot over!" },
  { id: "respected-woman", name: "Respected Woman Usher", short: "Respected Woman", icon: "👒", woman: true, speed: 1, moveStayers: true, opensAfter: "christmas", model: ["usher-respected-woman", "woman", 1.05, false], coat: "#1f293d",
    look: { hair: "#2e1d12", skin: "#b97f55", eyes: "#3b2414" }, cardBg: "#f7e6ef",
    blurb: "Everyone listens to her, even people who like their spot.", say: "Everyone listens to the respected woman usher. Even people who like their spot will scoot over!" },
  // ── four more (Dec 2026): each a perk with a catch, with models he already has ──
  { id: "greeter", name: "Greeter", short: "Greeter", icon: "🤝", speed: 0.85, quickWindow: 14, opensAfter: "pascha", model: ["usher-greeter", "man-beard", 1.02, false], coat: "#2f6b4b",
    look: { hair: "#6b4226", skin: "#cf9a6c", eyes: "#3f7a4a" }, cardBg: "#fdeccf",
    blurb: "Families chat happily at the doors, so the Quick bonus lasts longer, but walks a bit slowly.", say: "The greeter chats with everyone at the doors, so the quick bonus lasts longer! But the greeter walks a bit slowly." },
  { id: "sacristan", name: "Sacristan", short: "Sacristan", icon: "🕯️", speed: 1, noScoot: true, glow: true, opensStat: { stat: "people", target: 200, text: "Seat 200 people" }, model: ["usher-sacristan", "man", 1.06, false], coat: "#4b3a6e",
    look: { hair: "#4a2c1a", skin: "#efc6a0", eyes: "#3b2414" }, cardBg: "#ece7f6",
    blurb: "Knows every pew: the pews with room for the whole family glow. But can't ask anyone to scoot.", say: "The sacristan knows every pew! Pews with room for the whole family glow. But the sacristan can't ask anyone to scoot over." },
  { id: "choir", name: "Choir Member", short: "Choir", icon: "🎶", woman: true, speed: 0.75, splitCut: 0.5, opensStat: { stat: "together", target: 25, text: "Seat 25 families together" }, model: ["usher-choir", "woman-veil", 1.05, false], coat: "#7a2a3a",
    look: { hair: "#6b4226", skin: "#f6d7b8", eyes: "#5a3a1e" }, cardBg: "#e8f0fb",
    blurb: "A hymn brings everyone close: a family seated apart loses half as many points. But she stops to sing, so she walks slowly.", say: "The choir member sings, so a family seated apart loses only half as many points! But she stops to sing, so she walks slowly." },
  { id: "hospitality", name: "Hospitality", short: "Hospitality", icon: "☕", woman: true, speed: 1, standPoints: 7, quickWindow: 4, opensStat: { stat: "standing", target: 15, text: "Seat 15 people at the back" }, model: ["crew-hospitality", "woman-hat", 1.05, false], coat: "#2b7a78", pin: false, // (her apron has no brass pin: Parish Classic adds one)
    look: { hair: "#a8692f", skin: "#e2b085", eyes: "#7a5a2a" }, cardBg: "#fbe9e0",
    blurb: "Everyone is welcome, even standing: standing room pays almost like a seat. But the Quick bonus is much shorter.", say: "Hospitality welcomes everyone, even standing at the back! Standing room pays almost like a seat. But the quick bonus is much shorter." },
];
export const usherById = (id) => USHERS.find((u) => u.id === id) ?? USHERS[0];
/** Open when it's one of the first two, or the church it names has three stars (`starsOf(stageId)`), or (the newer ones) its count is reached (`stats[stat]`). */
export const usherOpen = (u, starsOf, stats = {}) => u.opensAfter ? (starsOf(u.opensAfter) ?? 0) >= 3 : u.opensStat ? (stats[u.opensStat.stat] ?? 0) >= u.opensStat.target : true;

/** The ushers' pictures: img/chars/<id>.svg (baked by tools/char-tiles.mjs from his model and the fixed `look`). */
for (const u of USHERS) { u.img = `img/chars/${u.id}.svg`; u.pin ??= !!u.coat; } // `pin`: his model has its own brass pin (so Parish Classic adds no second one)

/** The ushers as unlock-kit items (kit/unlocks.js cards and grid): a picture, the rule, and for the locked ones what opens them.
 * `stageName(id)` names a church (app.js passes stages.js's). */
export const usherItems = (stageName = (id) => id) => USHERS.map((u) => ({
  id: u.id, category: "usher", name: u.name, short: u.short, icon: u.icon, img: u.img, swatch: u.cardBg, starter: !u.opensAfter && !u.opensStat,
  blurb: u.blurb, say: u.say,
  goal: u.opensAfter ? { title: `Meet the ${u.name}`, text: `Get 3★ in ${stageName(u.opensAfter)}`, stage: u.opensAfter, stars: 3 }
    : u.opensStat ? { title: `Meet the ${u.name}`, text: u.opensStat.text, stat: u.opensStat.stat, target: u.opensStat.target } : undefined,
}));

/** How an usher looks in an outfit: his fixed hair, skin and eyes, and the outfit's coat on whatever the model paints with the marker colors. */
export const usherLook = (u, outfit) => ({ ...u.look, shirt: outfit.coat, dress: outfit.coat, belt: outfit.trim, shoes: outfit.shoes });
/** The colors repainted in a non-classic outfit (the stand-in server's black and white, the woman stand-in's dress, his usher's jacket and collar). */
export function outfitMap(u, outfit) {
  if (outfit.id === "classic") return undefined;
  const map = {
    "#111111": outfit.coat, "#dddddd": outfit.vest, "#3399cc": outfit.pants,
    "#ffcc99": outfit.coat, "#ff9966": outfit.coat, "#777777": outfit.vest,
    "#ff9999": outfit.trim, "#ffcccc": outfit.shoes,
  };
  if (u.coat) Object.assign(map, { [u.coat.toLowerCase()]: outfit.coat, "#f4f1e8": outfit.vest, "#f2c94c": outfit.trim }); // his model: jacket, collar and brass pin
  return map;
}
