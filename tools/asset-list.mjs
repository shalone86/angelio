// Every character and prop on Angelio, and where each one is used: one list for the Studio's "Characters & props" page
// (angelio.org/studio/assets/, also a tab in the Lesson Studio) and for models, who search it before making anything
// new (docs/characters-and-props.md). Built from the code and the files, never kept by hand:
//   - the Drawings checklists (hub/public/js/art-content.js): what each game wants, and which game
//   - his drawings and voxel models (art/drawings, art/vox: the nightly backup of the Drawings library)
//   - the character variations (hub/public/studio/variations) and the 3D lessons' props as .vox (hub/public/studio/lesson3d)
//   - the 3D lessons' code-built rooms and props (workshop/three/core.js and kits/)
//   - Sticker World's stickers and playsets (hub/public/stickers)
//   - where things are used: lesson.yml files (figure:, kit:, set:, sprite:, voxels:) and the apps' and hub's code
// Run after adding or changing a character or prop: node tools/asset-list.mjs
// `npm test` (hub/test/asset-list.test.js) fails while the list is out of date. Uploads in the Studio don't need a
// rerun: the page also reads the live Drawings library and shows anything new there.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { readVox } from "../hub/public/js/vox.js";
import { FACE_LOOKS } from "../kit/kids.js";

const ROOT = path.join(import.meta.dirname, "..");
export const OUT_JSON = "hub/public/studio/assets/assets.json";
export const OUT_MD = "docs/characters-and-props.md";
const KINDS = ["character", "animal", "prop", "place"];

// Where a checklist group's items belong (anything not listed is a prop).
const GROUP_KIND = {
  "jesse-cast": "character", "candle-rack-people": "character", "mass-usher-people": "character",
  "monastery-porter-people": "character", "monastery-porter-porters": "character", "monastery-porter-special": "character",
  "saints-match-apostles": "character", "saints-match-early": "character", "saints-match-eastern": "character",
  "saints-match-western": "character", "saints-match-modern": "character", "saints-match-patrons": "character",
  "diorama-poses": "character", "watch-course-people": "character", "procession-crew": "character",
  "parish-kitchen-people": "character", "bell-tower-ringers": "character", "character-variations": "character", "grown-up-people": "character",
  "monastery-porter-animals": "animal", "garden-givers-critters": "animal", "procession-geese": "animal",
  "diorama-backdrops": "place", "watch-course-scenes": "place",
};
// Single items the rules above get wrong.
const KIND_FIX = { "saint-halo": "prop" };
// For names no checklist covers: a person or a creature by these words, a place by those; anything else is a prop.
const PERSON = /(^|-)(man|woman|men|women|boy|girl|child|kid|baby|base-male|base-female|priest|bishop|cardinal|deacon|pope|monk|nun|abbot|abbess|server|saint|st|angel|gabriel|seraph|mary|joseph|jesus|christ|magi|king|queen|shepherd|grandfather|grandmother|mother|father|rider|charles|constantine|soldier|knight|pilgrim|helper|tax-collector|apostle|peter|paul|john|prophet|isaiah|elizabeth|zechariah|usher|chef|porter|crew|gardener|ringer|mayor|clown|cantor|reader|family|person|people|player|guy|axeman|spearman|leader|grandma|grandpa|patriarch|missionary|byzas|baptist)(-|$)/;
const ANIMAL = /(^|-)(goat|sheep|lamb|cow|ox|pig|dog|cat|chicken|duck|goose|geese|rabbit|horse|donkey|camel|bug|bird|dove|squirrel|raccoon|fish|flock|critter|whale|lion)(-|$)/;
const PLACE = /(^|-)(church|chapel|cathedral|house|room|cave|corner|bg|backdrop|meadow|courtyard|garden-bed|scene|course|town|street|monastery|bethlehem|holy-eve|classroom)(-|$)/;
// Test drawings in the library that aren't characters or props.
const NOT_ART = new Set(["favicon", "emoji-test"]);
const guessKind = (slug) => (ANIMAL.test(slug) ? "animal" : PERSON.test(slug) ? "character" : PLACE.test(slug) ? "place" : "prop");

// The apps, by folder, as the games and checklists call them.
const APP_NAMES = {
  articulate: "Articulation", belltower: "Bell Tower", candles: "Candle Rack", doubles: "Doubles", fractions: "Fraction Feast",
  garden: "Garden Givers", grammar: "Grammar", kitchen: "Convent Kitchen", letters: "Letter Lane", maps: "Maps & Grids",
  match: "Saints Match", measure: "Measure, Time & Money", porter: "Monastery Porter", procession: "Procession!",
  read: "Read Aloud", regroup: "Regroup", snap: "PreK Math", spell: "Spelling", usher: "Mass Usher", watch: "Watch & Sing", write: "Writing",
};
const JESSE = "Jesse Tree (home page, Advent)";
/** A code file's place on the site, or null for files that only define or copy art (they aren't uses). */
function placeOf(rel) {
  let m = rel.match(/^apps\/([^/]+)\/public\/(.*)$/);
  if (m) {
    if (/^(js\/kit\/|js\/lesson3d\/|sw\.js$)/.test(m[2])) return null; // copies of the shared kit and the 3D engine
    return APP_NAMES[m[1]] ?? m[1];
  }
  m = rel.match(/^hub\/public\/(.*)$/);
  if (!m) return null;
  const f = m[1];
  if (/^(studio|admin|emoji|vendor|fonts|icons|voice|speech|leadsheet)\//.test(f)) return null;
  if (/^js\/(art-content|published-variations|vox|voxwrite)\.js$/.test(f) || f === "sw.js") return null;
  if (f.startsWith("games/diorama/")) return "Voxel Diorama";
  if (f.startsWith("stickers/")) return "Sticker World";
  if (/^js\/jesse-/.test(f)) return JESSE;
  if (f === "js/course-scenes.js") return "Watch & Sing";
  if (/^js\/song-/.test(f)) return "Watch & Sing animated songs";
  if (f === "js/food-voxels.js") return "Convent Kitchen";
  return `angelio.org (${f})`;
}

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const list = (rel, ext) => (exists(rel) ? fs.readdirSync(path.join(ROOT, rel)).filter((f) => f.endsWith(ext)).sort() : []);
const human = (slug) => slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
const shorten = (s, n = 160) => { s = String(s ?? "").replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const cut = s.slice(0, n); const dot = cut.lastIndexOf(". "); return dot > 60 ? cut.slice(0, dot + 1) : cut.replace(/\s\S*$/, "") + "…"; };

// ── thumbnails: a small pixel picture {w, h, p: [colors], r: [rows]} (a code per pixel, "." see-through) ──
const CODES = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function pixelThumb(d) {
  const frame = d?.frames?.[0];
  if (!frame || !Array.isArray(d.palette) || d.palette.length > 36) return null;
  return { w: d.width, h: d.height, p: d.palette.map((c) => c.toLowerCase()), r: frame };
}
/** A voxel model seen from the front (MagicaVoxel's -y side), top row first, at most 48 pixels a side. */
function voxThumb(buf) {
  let v;
  try { v = readVox(buf); } catch { return null; }
  const { size, voxels } = v.frames[0];
  if (!voxels.length) return null;
  const front = new Map();
  for (const [x, y, z, c] of voxels) { const k = x + "," + z, o = front.get(k); if (!o || y < o[0]) front.set(k, [y, c]); }
  const xs = voxels.map((q) => q[0]), zs = voxels.map((q) => q[2]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const W = x1 - x0 + 1, H = z1 - z0 + 1, step = Math.max(1, Math.ceil(Math.max(W, H) / 48));
  const palette = [], rows = [];
  for (let zz = z1; zz >= z0; zz -= step) {
    let row = "";
    for (let xx = x0; xx <= x1; xx += step) {
      const hit = front.get(xx + "," + zz);
      if (!hit) { row += "."; continue; }
      const color = v.palette[hit[1]] ?? "#ff00ff";
      let i = palette.indexOf(color);
      if (i < 0) { if (palette.length < CODES.length) { palette.push(color); i = palette.length - 1; } else i = nearest(palette, color); }
      row += CODES[i];
    }
    rows.push(row);
  }
  return { w: rows[0].length, h: rows.length, p: palette, r: rows };
}
function nearest(palette, hex) {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r, g, b] = rgb(hex);
  let best = 0, bd = Infinity;
  palette.forEach((c, i) => { const [R, G, B] = rgb(c); const d = (r - R) ** 2 + (g - G) ** 2 + (b - B) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}

// ── the 3D lessons' code-built rooms and props, with the comment above each as its description ──
function lessonKitDefs() {
  const out = [];
  const comment = (lines, i) => {
    const got = [];
    for (let j = i - 1; j >= 0 && /^\s*\/\//.test(lines[j]); j--) got.unshift(lines[j].replace(/^\s*\/\/\s?/, ""));
    return shorten(got.join(" "));
  };
  const core = read("workshop/three/core.js").split("\n");
  let mode = null;
  core.forEach((line, i) => {
    if (/^\s*const SETS = \{/.test(line)) mode = "place";
    else if (/^\s*const PROPS = \{/.test(line)) mode = "prop";
    else if (/^\s*root\.LessonCore =/.test(line)) mode = null;
    const m = mode && line.match(/^ {4}"?([a-z][a-z0-9-]*)"?\(THREE/);
    if (m) out.push({ slug: m[1], kind: mode, file: "workshop/three/core.js", note: comment(core, i) });
  });
  for (const f of list("workshop/three/kits", ".js")) {
    const lines = read(`workshop/three/kits/${f}`).split("\n");
    lines.forEach((line, i) => {
      const m = line.match(/^\s*(SETS|PROPS)(?:\.([a-z][a-z0-9]*)|\["([a-z][a-z0-9-]*)"\])\s*=/);
      if (m) out.push({ slug: m[2] ?? m[3], kind: m[1] === "SETS" ? "place" : "prop", file: `workshop/three/kits/${f}`, note: comment(lines, i) });
    });
  }
  return out;
}

/** Every lesson.yml: its title and the characters, props and rooms it names. */
function lessonUses() {
  const out = [];
  for (const course of fs.readdirSync(path.join(ROOT, "workshop/courses")).sort()) {
    const dir = `workshop/courses/${course}`;
    if (!fs.statSync(path.join(ROOT, dir)).isDirectory()) continue;
    for (const lesson of fs.readdirSync(path.join(ROOT, dir)).sort()) {
      const file = `${dir}/${lesson}/lesson.yml`;
      if (!exists(file)) continue;
      const text = read(file);
      const title = (text.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? lesson).trim();
      const names = new Set();
      for (const m of text.matchAll(/(?:^|[\s{,])(?:figure|kit|set|sprite):\s*["']?([a-z][a-z0-9-]*)/gm)) names.add(m[1]);
      for (const m of text.matchAll(/^\s*-\s*slug:\s*["']?([a-z][a-z0-9-]*)/gm)) names.add(m[1]); // voxels: characters / props
      out.push({ where: `Lesson: ${title} (${course})`, file, names });
    }
  }
  return out;
}

function walk(rel, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const r = `${rel}/${e.name}`;
    if (e.isDirectory()) { if (e.name !== "node_modules") walk(r, out); } else if (/\.(js|mjs|html|json)$/.test(e.name)) out.push(r);
  }
  return out;
}

/** Build the whole list. Returns {count, items: [{slug, name, kind, made, uses, lists, note, thumb, sources}]} sorted by slug. */
export async function collect() {
  const items = new Map();
  const get = (slug) => {
    if (!items.has(slug)) items.set(slug, { slug, name: null, kind: null, made: new Set(), uses: new Set(), lists: new Set(), note: "", thumb: null, sources: new Set() });
    return items.get(slug);
  };
  const add = (slug, { name, kind, made, note, source, thumb } = {}) => {
    const it = get(slug);
    if (name && !it.name) it.name = name;
    if (kind && !it.kind) it.kind = kind;
    if (made) it.made.add(made);
    if (note && !it.note) it.note = shorten(note);
    if (source) it.sources.add(source);
    if (thumb && !it.thumb) it.thumb = thumb;
    return it;
  };

  // 1. The Drawings checklists: what each game wants
  const { CHECKLISTS } = await import(pathToFileURL(path.join(ROOT, "hub/public/js/art-content.js")).href);
  const { PUBLISHED_VARIATIONS } = await import(pathToFileURL(path.join(ROOT, "hub/public/js/published-variations.js")).href);
  for (const l of CHECKLISTS) {
    for (const i of l.items) {
      const dl = String(i.download ?? "");
      const made = dl.startsWith("variation:") ? "variation" : dl ? "code" : null;
      const it = add(i.slug, { name: i.label, kind: KIND_FIX[i.slug] ?? GROUP_KIND[l.id] ?? "prop", made, note: i.note, source: "checklist" });
      it.lists.add(l.title);
      if (l.game && l.game !== "None yet") it.uses.add(l.game);
    }
  }
  // 2. His drawings and voxel models (the Drawings library's nightly backup)
  for (const f of list("art/drawings", ".json")) {
    let d;
    try { d = JSON.parse(read(`art/drawings/${f}`)); } catch { continue; }
    if (d.kind === "comic") continue; // a comic page, not a character or prop
    const slug = f.slice(0, -5);
    if (NOT_ART.has(slug)) continue;
    add(slug, { name: d.name ? human(String(d.name)) : human(slug), kind: guessKind(slug), made: "pixel", source: "library", thumb: pixelThumb(d) });
  }
  for (const f of list("art/vox", ".vox")) {
    const slug = f.slice(0, -4);
    add(slug, { name: human(slug), kind: guessKind(slug), made: "voxel", source: "library", thumb: voxThumb(fs.readFileSync(path.join(ROOT, "art/vox", f))) });
  }
  // 3. Character variations (made from his characters by his rules) and the 3D lessons' props as .vox
  const published = new Map(Object.entries(PUBLISHED_VARIATIONS).map(([slug, file]) => [file, slug]));
  for (const [dir, prefix] of [["hub/public/studio/variations", ""], ["hub/public/studio/variations/hats", "hat-"]]) {
    for (const f of list(dir, ".vox")) {
      const file = (prefix ? "hats/" : "") + f.slice(0, -4);
      const slug = published.get(file) ?? prefix + f.slice(0, -4);
      add(slug, { name: human(slug), kind: prefix ? "prop" : guessKind(slug), made: "variation", source: "variation", thumb: voxThumb(fs.readFileSync(path.join(ROOT, dir, f))) });
    }
  }
  for (const f of list("hub/public/studio/lesson3d", ".vox"))
    add(f.slice(0, -4), { made: "code", source: "lesson3d", thumb: voxThumb(fs.readFileSync(path.join(ROOT, "hub/public/studio/lesson3d", f))) });
  for (const f of list("hub/public/studio/garden", ".vox").filter((f) => f.startsWith("garden-style-"))) // the garden styles' scenery (its hat files go with it)
    add(f.slice(0, -4), { made: "code", source: "garden", thumb: voxThumb(fs.readFileSync(path.join(ROOT, "hub/public/studio/garden", f))) });
  // 4. The 3D lessons' code-built rooms and props (a prop that has a checklist item is the same thing)
  const slugs = new Set(items.keys());
  for (const def of lessonKitDefs()) {
    const slug = slugs.has(`lesson-${def.slug}`) ? `lesson-${def.slug}` : def.slug;
    const it = add(slug, { name: human(def.slug), kind: def.kind === "place" ? "place" : ANIMAL.test(def.slug) ? "animal" : def.kind, made: "code", note: def.note, source: "3d" });
    it.lists.add(def.kind === "place" ? "3D lessons: rooms" : "3D lessons: props");
    if (slug !== def.slug) it.aka = def.slug;
  }
  // 5. Sticker World: art stickers, voxel stickers and playsets
  const world = read("hub/public/stickers/world.js");
  const names = (obj) => Object.fromEntries([...(world.match(new RegExp(`const ${obj} = \\{([\\s\\S]*?)\\};`))?.[1] ?? "").matchAll(/"?([a-z0-9-]+)"?:\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const artNames = names("ART_NAMES"), voxNames = names("VOX_NAMES");
  for (const f of list("hub/public/stickers/art", ".svg")) {
    const slug = f.slice(0, -4);
    const it = add(slug, { name: artNames[slug] ?? human(slug), kind: guessKind(slug), made: "svg", source: "sticker", thumb: { svg: `/stickers/art/${f}` } });
    it.uses.add("Sticker World");
  }
  for (const f of list("hub/public/stickers/vox", ".svg")) {
    const slug = f.slice(0, -4);
    const it = add(slug, { name: voxNames[slug] ?? human(slug), kind: guessKind(slug), source: "sticker" });
    if (!it.thumb || !it.thumb.svg) it.svg = `/stickers/vox/${f}`;
    it.uses.add("Sticker World");
  }
  const scenes = (read("hub/public/stickers/scenes.js") + read("hub/public/stickers/scenes-more.js") + read("hub/public/stickers/scenes-600.js"));
  for (const m of scenes.matchAll(/\{\s*id:\s*"([a-z0-9-]+)",\s*name:\s*"([^"]+)"/g)) {
    const it = add(`playset-${m[1]}`, { name: `${m[2]} (playset)`, kind: "place", made: "code", source: "sticker" });
    it.uses.add("Sticker World");
  }

  // 5b. The kid faces' looks in "Who's playing?" (tools/kid-faces.mjs; Twemoji animals in a new coat, wearing something)
  for (const { animal, looks } of Object.values(FACE_LOOKS)) {
    for (const l of looks) {
      const it = add(`face-${l.id}`, { name: `Kid face: ${l.name}`, kind: "animal", made: "svg", source: "faces", thumb: { svg: `/faces/${l.id}.svg` } });
      it.uses.add("Who's playing? (kid faces)");
      it.lists.add(`Kid faces: ${animal}`);
    }
  }

  // 6. Where things are used: lessons
  for (const l of lessonUses()) {
    for (const n of l.names) {
      const slug = items.has(n) ? n : items.has(`lesson-${n}`) ? `lesson-${n}` : null;
      if (slug) items.get(slug).uses.add(l.where);
      else if (/(-idle|-walk|-kneel|-poses|-cense|-bless|-point|-run)$/.test(n) || PERSON.test(n)) {
        add(n, { name: human(n), kind: guessKind(n), source: "wanted" }).uses.add(l.where); // a character a lesson wants that isn't made yet
      }
    }
  }
  // 7. … and the apps' and the hub's code (a slug in quotes or a file name, e.g. "priest-idle", vox:priest-bless, angel.json)
  const files = [...fs.readdirSync(path.join(ROOT, "apps")).flatMap((a) => (exists(`apps/${a}/public`) ? walk(`apps/${a}/public`) : [])), ...walk("hub/public")];
  const known = new Set(items.keys());
  for (const rel of files) {
    const where = placeOf(rel);
    if (!where) continue;
    const text = read(rel);
    for (const m of text.matchAll(/(?:["'`]|(?:art|vox|variation|figure|sprite):)([a-z][a-z0-9]*(?:-[a-z0-9]+)+)(?=["'`.])|[/"'`]([a-z][a-z0-9-]*)\.(?:vox|json|svg)\b|(?:art|vox|figure|sprite):([a-z][a-z0-9-]*)/g)) {
      const s = m[1] ?? m[2] ?? m[3];
      if (known.has(s)) items.get(s).uses.add(where);
    }
  }

  const out = [...items.values()].map((it) => {
    const kind = KINDS.includes(it.kind) ? it.kind : guessKind(it.slug);
    const thumb = it.thumb ?? (it.svg ? { svg: it.svg } : null);
    return {
      slug: it.slug, name: it.name ?? human(it.slug), kind,
      made: [...it.made].sort(), uses: [...it.uses].sort(), lists: [...it.lists].sort(),
      ...(it.aka ? { aka: it.aka } : {}), ...(it.note ? { note: it.note } : {}), ...(thumb ? { thumb } : {}),
      sources: [...it.sources].sort(),
    };
  }).sort((a, b) => a.slug.localeCompare(b.slug));
  return { count: out.length, items: out };
}

/** The part of the list that comes from code (what `npm test` keeps current): uploads in the Drawings library change
 *  only what's made and the pictures, so those are left out, and so are library items nothing uses yet. */
export function codeView(doc) {
  return doc.items
    .filter((i) => i.sources.some((s) => s !== "library") || i.uses.length)
    .map(({ slug, name, kind, uses, lists, aka, note, made }) => ({ slug, name, kind, uses, lists, aka, note, made: made.filter((m) => m !== "pixel" && m !== "voxel") }));
}

const MADE_WORDS = { pixel: "pixel art", voxel: "his voxel model", variation: "voxel variation", code: "built in code", svg: "SVG" };
export function markdown(doc) {
  const lines = [
    "# Every character and prop on Angelio",
    "",
    "**Search this before you make a new character, animal, prop or place**, so nothing gets made twice: reuse or vary",
    "what exists. Made by `node tools/asset-list.mjs` (don't edit by hand); the Studio shows the same list with pictures",
    "(angelio.org/studio/assets/). Each line: `slug`: name (how it's made; where it's used). \"Not made yet\" means a game or",
    "lesson wants it and uses a stand-in until it's made.",
    "",
  ];
  for (const kind of KINDS) {
    const group = doc.items.filter((i) => i.kind === kind);
    lines.push(`## ${kind[0].toUpperCase() + kind.slice(1)}s (${group.length})`, "");
    for (const i of group) {
      const made = i.made.length ? i.made.map((m) => MADE_WORDS[m] ?? m).join(", ") : "not made yet";
      const uses = i.uses.length ? i.uses.join(", ") : "not used yet";
      lines.push(`- \`${i.slug}\`: ${i.name}${i.aka ? ` (3D kit name \`${i.aka}\`)` : ""} (${made}; ${uses})`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

/** Keep the date each item first appeared on the list (so the Studio can show what's new). Everything on the first
 *  list (Dec 17, 2026) has no date: it was already there. */
export function withDates(doc, old, today = new Date().toISOString().slice(0, 10)) {
  const seen = new Map((old?.items ?? []).map((i) => [i.slug, i.added ?? null]));
  return { ...doc, items: doc.items.map((i) => {
    const added = seen.has(i.slug) ? seen.get(i.slug) : old ? today : null;
    return added ? { ...i, added } : i;
  }) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const outJson = path.join(ROOT, OUT_JSON);
  const old = fs.existsSync(outJson) ? JSON.parse(fs.readFileSync(outJson, "utf8")) : null;
  const doc = withDates(await collect(), old);
  fs.mkdirSync(path.dirname(outJson), { recursive: true });
  fs.writeFileSync(outJson, JSON.stringify(doc) + "\n");
  fs.writeFileSync(path.join(ROOT, OUT_MD), markdown(doc));
  const by = Object.fromEntries(KINDS.map((k) => [k, doc.items.filter((i) => i.kind === k).length]));
  console.log(`${doc.count} items (${KINDS.map((k) => `${by[k]} ${k}s`).join(", ")}): ${OUT_JSON}, ${OUT_MD}`);
}
