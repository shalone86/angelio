// "Who's playing?": several kids, one device, each with their own progress, stickers and bells in every app.
// No logins and nothing leaves the device: it is all localStorage on angelio.org.
//
// How it works (swap, don't rewrite): the ACTIVE kid's data lives in the normal keys ("grammar:v1",
// "angelio:stickers"…), so no app needs to know about kids. Switching kid stashes every kid key into one JSON blob
// ("angelio:kid:<id>"), clears those keys, and loads the other kid's blob into the normal keys. That swap runs only on the
// picker page (angelio.org/kids/), never in the middle of a game. "angelio:kids" holds { active, list: [...] }.
//
// Kid keys (travel with the kid): every app's "<name>:v1" save (progress, stickers, settings, last grade), the shared
// stickers "angelio:stickers", Parish Bells "angelio:bells", the Sticker World layout "angelio:world", the diorama
// "angelio:diorama". Everything else is a device key and never moves: "angelio:voice", "angelio:code" (family speech code),
// "angelio:world-sound", "angelio:world-intro", "angelio:reading-content" (cached lessons), the admin and studio keys.
//
// The master copy is kit/kids.js; the hub (hub/public/js/kids.js) and Articulate (apps/articulate/public/js/kids.js) carry
// identical copies (npm run kit-sync; npm test checks).

import "./emoji-fallback.js"; // every page loads this file, so it carries the old-browser emoji pictures too

export const KIDS_KEY = "angelio:kids";
export const STASH_PREFIX = "angelio:kid:";
const KID_EXACT = new Set(["angelio:stickers", "angelio:bells", "angelio:world", "angelio:diorama"]);
const APP_SAVE = /^[a-z][a-z0-9-]*:v\d+$/; // "<app>:v1": future apps' saves are kid keys with no change here

/** Does this localStorage key belong to the kid (true) or to the device (false)? */
export function isKidKey(key) {
  if (typeof key !== "string" || key.startsWith("angelio:kid")) return false; // our own bookkeeping
  return KID_EXACT.has(key) || APP_SAVE.test(key);
}

export const FACES = ["🦁", "🐯", "🐻", "🐼", "🐨", "🐸", "🐵", "🦊", "🐰", "🐶", "🐱", "🦄"];
// Each face has 4 more looks (Dec 21, 2026, his ask: brothers and sisters wanted the same animal, and "changing the color
// behind the icon isn't enough"): the same animal in another coat, wearing something. A look is saved as its id ("lion-2");
// its picture is /faces/<id>.svg on angelio.org (made by tools/kid-faces.mjs). The plain emoji is still the first look.
const look = (id, name) => ({ id, name });
export const FACE_LOOKS = {
  "🦁": { animal: "lion", looks: [look("lion-1", "White lion with a crown"), look("lion-2", "Golden lion in sunglasses"), look("lion-3", "Purple-mane lion in a party hat"), look("lion-4", "Black-mane lion with a flower")] },
  "🐯": { animal: "tiger", looks: [look("tiger-1", "White tiger with a crown"), look("tiger-2", "Orange tiger in glasses"), look("tiger-3", "Blue tiger in a party hat"), look("tiger-4", "Pink tiger with a bow")] },
  "🐻": { animal: "bear", looks: [look("bear-1", "Polar bear in a bow tie"), look("bear-2", "Honey bear with a crown"), look("bear-3", "Brown bear in glasses"), look("bear-4", "Pink bear with a flower")] },
  "🐼": { animal: "panda", looks: [look("panda-1", "Brown panda in a party hat"), look("panda-2", "Blue panda with a halo"), look("panda-3", "Pink panda with a bow"), look("panda-4", "Purple panda with a crown")] },
  "🐨": { animal: "koala", looks: [look("koala-1", "Brown koala with a crown"), look("koala-2", "White koala with a bow"), look("koala-3", "Purple koala in glasses"), look("koala-4", "Mint koala in a party hat")] },
  "🐸": { animal: "frog", looks: [look("frog-1", "Blue frog with a crown"), look("frog-2", "Red frog in a bow tie"), look("frog-3", "Yellow frog with a flower"), look("frog-4", "Purple frog with a halo")] },
  "🐵": { animal: "monkey", looks: [look("monkey-1", "Golden monkey with a crown"), look("monkey-2", "Gray monkey in sunglasses"), look("monkey-3", "Dark monkey with a bow"), look("monkey-4", "Orange monkey in a party hat")] },
  "🦊": { animal: "fox", looks: [look("fox-1", "White fox with a crown"), look("fox-2", "Gray fox in glasses"), look("fox-3", "Red fox with a flower"), look("fox-4", "Sandy fox in a bow tie")] },
  "🐰": { animal: "rabbit", looks: [look("rabbit-1", "Brown bunny with a crown"), look("rabbit-2", "White bunny with a bow"), look("rabbit-3", "Gray bunny in glasses"), look("rabbit-4", "Golden bunny with a flower")] },
  "🐶": { animal: "dog", looks: [look("dog-1", "White puppy in a bow tie"), look("dog-2", "Golden puppy with a crown"), look("dog-3", "Gray puppy in a party hat"), look("dog-4", "Silver puppy in sunglasses")] },
  "🐱": { animal: "cat", looks: [look("cat-1", "Gray cat with a bow"), look("cat-2", "Black cat with a crown"), look("cat-3", "White cat in glasses"), look("cat-4", "Orange cat in a party hat")] },
  "🦄": { animal: "unicorn", looks: [look("unicorn-1", "Pink unicorn with a flower"), look("unicorn-2", "White unicorn with a halo"), look("unicorn-3", "Purple unicorn with a bow"), look("unicorn-4", "Black unicorn with a crown")] },
};
const LOOK_OF = new Map(Object.entries(FACE_LOOKS).flatMap(([emoji, { looks }]) => looks.map((l) => [l.id, { ...l, emoji }])));
/** Every face a kid can have: the 12 emoji and their looks. */
export const ALL_FACES = [...FACES, ...LOOK_OF.keys()];
export const isFace = (f) => ALL_FACES.includes(f);
/** The emoji a face is a look of ("lion-2" → "🦁"; an emoji is itself). */
export const faceEmoji = (f) => LOOK_OF.get(f)?.emoji ?? (FACES.includes(f) ? f : FACES[0]);
/** A face's name for screen readers ("Golden lion in sunglasses"), or "" for a plain emoji. */
export const faceName = (f) => LOOK_OF.get(f)?.name ?? "";
/** A face as HTML: the emoji as text, or a look's picture (its emoji shows if the picture can't load). */
export function faceHtml(f) {
  const l = LOOK_OF.get(f);
  if (!l) return FACES.includes(f) ? f : FACES[0];
  return `<img class="face-look" src="/faces/${l.id}.svg" alt="${l.emoji}" title="${l.name}" draggable="false" style="width:1.2em;height:1.2em;vertical-align:-.2em">`;
}
/** Show a face inside an element (the emoji as text, or a look's picture; the emoji again if the picture can't load). */
export function setFace(el, f) {
  const l = LOOK_OF.get(f);
  el.textContent = l ? "" : FACES.includes(f) ? f : FACES[0];
  if (!l) return el;
  const img = el.ownerDocument.createElement("img");
  img.className = "face-look"; img.src = `/faces/${l.id}.svg`; img.alt = l.emoji; img.title = l.name; img.draggable = false;
  img.style.cssText = "width:1.2em;height:1.2em;vertical-align:-.2em";
  img.addEventListener("error", () => { el.textContent = l.emoji; }, { once: true });
  el.append(img);
  return el;
}
export const COLORS = ["#ffd166", "#ff9f80", "#8fd3a8", "#9ad0ff", "#c5b3ff", "#ffb3d1", "#f4a261", "#7fd1c8"];
export const GRADES = ["PreK", "K", "1", "2", "3", "4", "5"];
/** How a grade is said aloud. */
export const gradeName = (g) => (g === "PreK" ? "pre-K" : g === "K" ? "kindergarten" : GRADES.includes(g) ? `grade ${g}` : "");

const defaultStore = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
function keysOf(s) {
  if (typeof s.key === "function" && typeof s.length === "number") { const out = []; for (let i = 0; i < s.length; i++) out.push(s.key(i)); return out; }
  return Object.keys(s);
}
const liveKidKeys = (s) => keysOf(s).filter(isKidKey);

/** { active, list: [{ id, name, face, color, grade, mathGrade }] } (grade: language; mathGrade: "" = same as grade), or null when this device has no kids set up. */
export function kidsState(store = defaultStore()) {
  if (!store) return null;
  const st = parse(get(store, KIDS_KEY));
  if (!st || !Array.isArray(st.list) || !st.list.length) return null;
  const list = st.list.filter((k) => k && typeof k.id === "string").map((k) => ({
    id: k.id, name: String(k.name ?? "").slice(0, 20), face: k.face || FACES[0], color: k.color || COLORS[0], grade: GRADES.includes(k.grade) ? k.grade : "",
    mathGrade: GRADES.includes(k.mathGrade) ? k.mathGrade : "",
    ...(typeof k.sync?.code === "string" && k.sync.code ? { sync: { code: k.sync.code.slice(0, 40) } } : {}), // linked for sync (kit/sync.js)
  }));
  if (!list.length) return null;
  return { active: list.some((k) => k.id === st.active) ? st.active : list[0].id, list };
}
/** The kid playing now ({ id, name, face, color, grade }), or null on a device with no kids set up. */
export function activeKid(store = defaultStore()) {
  const st = kidsState(store);
  return st ? st.list.find((k) => k.id === st.active) : null;
}
export const kidCount = (store = defaultStore()) => kidsState(store)?.list.length ?? 0;

const newId = () => `k${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
const cleanName = (n) => String(n ?? "").replace(/\s+/g, " ").trim().slice(0, 20);
const writeState = (s, st) => s.setItem(KIDS_KEY, JSON.stringify(st));
const stashKey = (id) => STASH_PREFIX + id;
/** A kid's sync bookkeeping (kit/sync.js): this device's last-merged copy and a merge waiting for the next open. Device keys, never kid keys. */
export const syncKeysOf = (id) => [`angelio:sync:${id}`, `angelio:syncpending:${id}`];
const forgetSync = (store, id) => { for (const k of syncKeysOf(id)) { try { store.removeItem(k); } catch { /* nothing more to do */ } } };

/** Add a kid. The first kid adopts whatever is already saved on this device, so nobody loses progress. */
export function addKid(store, { name = "", face, grade = "", mathGrade = "" } = {}) {
  const st = kidsState(store);
  const list = st?.list ?? [];
  const kid = { id: newId(), name: cleanName(name), face: isFace(face) ? face : FACES[list.length % FACES.length], color: COLORS[list.length % COLORS.length], grade: GRADES.includes(grade) ? grade : "", mathGrade: GRADES.includes(mathGrade) ? mathGrade : "" };
  if (!st) { writeState(store, { active: kid.id, list: [kid] }); return kid; } // first kid: the saves already in the normal keys are theirs
  store.setItem(stashKey(kid.id), JSON.stringify({ v: 1, data: {} })); // a fresh kid starts with nothing
  writeState(store, { active: st.active, list: [...list, kid] });
  return kid;
}

/** Rename or change the face or grades (grade: language; mathGrade: math, "" = same as grade). */
export function updateKid(store, id, patch = {}) {
  const st = kidsState(store);
  if (!st?.list.some((k) => k.id === id)) return null;
  const list = st.list.map((k) => (k.id !== id ? k : {
    ...k,
    ...("name" in patch ? { name: cleanName(patch.name) } : {}),
    ...(isFace(patch.face) ? { face: patch.face } : {}),
    ...(COLORS.includes(patch.color) ? { color: patch.color } : {}),
    ...("grade" in patch ? { grade: GRADES.includes(patch.grade) ? patch.grade : "" } : {}),
    ...("mathGrade" in patch ? { mathGrade: GRADES.includes(patch.mathGrade) ? patch.mathGrade : "" } : {}),
  }));
  writeState(store, { active: st.active, list });
  return list.find((k) => k.id === id);
}

/** Link a kid to a sync code (kit/sync.js), or unlink with `sync = null`. The first name, face and grades sync with it (kit/sync-merge.js). */
export function setKidSync(store, id, sync) {
  const st = kidsState(store);
  if (!st?.list.some((k) => k.id === id)) return null;
  const list = st.list.map((k) => {
    if (k.id !== id) return k;
    const { sync: _old, ...rest } = k;
    return sync?.code ? { ...rest, sync: { code: String(sync.code) } } : rest;
  });
  writeState(store, { active: st.active, list });
  return list.find((k) => k.id === id);
}

/**
 * Make `id` the playing kid. Safe: the current kid's stash is written (and read back) before anything is cleared, and if
 * anything throws, every key is put back as it was. Returns true when done (or already active), false when it was undone.
 */
export function switchKid(store, id) {
  const st = kidsState(store);
  if (!st || !st.list.some((k) => k.id === id)) return false;
  if (st.active === id) return true;
  const live = liveKidKeys(store);
  const before = Object.fromEntries(live.map((k) => [k, get(store, k)]));
  const mineKey = stashKey(st.active), theirKey = stashKey(id);
  const wasMine = get(store, mineKey), wasState = get(store, KIDS_KEY);
  try {
    const mine = JSON.stringify({ v: 1, data: before });
    store.setItem(mineKey, mine); // 1. save the current kid first…
    if (get(store, mineKey) !== mine) throw new Error("stash did not stick");
    const theirs = parse(get(store, theirKey))?.data ?? {};
    for (const k of live) store.removeItem(k); // 2. …then clear…
    for (const [k, v] of Object.entries(theirs)) if (isKidKey(k) && typeof v === "string") store.setItem(k, v); // 3. …and load the other kid's
    writeState(store, { active: id, list: st.list });
    return true;
  } catch {
    try {
      for (const k of liveKidKeys(store)) store.removeItem(k);
      for (const [k, v] of Object.entries(before)) if (v != null) store.setItem(k, v);
      if (wasMine == null) store.removeItem(mineKey); else store.setItem(mineKey, wasMine);
      if (wasState == null) store.removeItem(KIDS_KEY); else store.setItem(KIDS_KEY, wasState);
    } catch { /* storage is really broken: nothing more to do */ }
    return false;
  }
}

/** Remove a kid and their saves. The last kid removed returns the device to the plain one-kid way. */
export function removeKid(store, id) {
  const st = kidsState(store);
  if (!st?.list.some((k) => k.id === id)) return false;
  if (st.list.length === 1) {
    for (const k of liveKidKeys(store)) store.removeItem(k);
    store.removeItem(stashKey(id)); store.removeItem(KIDS_KEY); forgetSync(store, id);
    return true;
  }
  if (st.active === id) {
    const next = st.list.find((k) => k.id !== id);
    if (!switchKid(store, next.id)) return false;
  }
  const now = kidsState(store);
  store.removeItem(stashKey(id)); forgetSync(store, id);
  writeState(store, { active: now.active, list: now.list.filter((k) => k.id !== id) });
  return true;
}

// ───────── moving a kid to another device (hub/worker/move.js holds the data for up to 10 minutes) ─────────

/** What to send for one kid: { kid: {name, face, color, grade, mathGrade}, data: { <kid key>: <string> } }. The playing kid's saves are
 *  read live; any other kid's from their stash. Nothing is changed here. Returns null when this kid isn't on the device. */
export function exportKid(store, id) {
  const st = kidsState(store);
  const k = st?.list.find((x) => x.id === id);
  if (!k) return null;
  const data = {};
  if (st.active === id) for (const key of liveKidKeys(store)) { const v = get(store, key); if (typeof v === "string") data[key] = v; }
  else for (const [key, v] of Object.entries(parse(get(store, stashKey(id)))?.data ?? {})) if (isKidKey(key) && typeof v === "string") data[key] = v;
  return { kid: { name: k.name, face: k.face, color: k.color, grade: k.grade, mathGrade: k.mathGrade }, data };
}

/** Add a moved kid as a NEW kid (new id). Anything that isn't a kid key is ignored. On a device with no kids yet, the saves
 *  already here become kid 1 first, so nothing is lost; the new kid is stashed, not switched to (the picker offers "Play as").
 *  A device with no saves at all simply starts with the new kid. Returns the new kid, or null when the payload is no good. */
export function importKid(store, payload) {
  if (!payload || typeof payload !== "object" || !payload.data || typeof payload.data !== "object") return null;
  const data = {};
  for (const [key, v] of Object.entries(payload.data)) if (isKidKey(key) && typeof v === "string") data[key] = v;
  const p = payload.kid && typeof payload.kid === "object" ? payload.kid : {};
  let st = kidsState(store);
  const wasEmptyDevice = !st && !liveKidKeys(store).length;
  const hadState = get(store, KIDS_KEY);
  try {
    if (!st && !wasEmptyDevice) { addKid(store, {}); st = kidsState(store); } // 1. the saves here become kid 1
    const list = st?.list ?? [];
    const kid = {
      id: newId(), name: cleanName(p.name), face: isFace(p.face) ? p.face : FACES[list.length % FACES.length],
      color: COLORS.includes(p.color) ? p.color : COLORS[list.length % COLORS.length], grade: GRADES.includes(p.grade) ? p.grade : "",
      mathGrade: GRADES.includes(p.mathGrade) ? p.mathGrade : "",
    };
    if (wasEmptyDevice) { // 2a. nothing here to protect: the new kid plays right away
      for (const [key, v] of Object.entries(data)) store.setItem(key, v);
      writeState(store, { active: kid.id, list: [kid] });
    } else { // 2b. stash them; the playing kid and the device's keys stay as they were
      store.setItem(stashKey(kid.id), JSON.stringify({ v: 1, data }));
      writeState(store, { active: st.active, list: [...list, kid] });
    }
    return kid;
  } catch {
    try { if (hadState == null) store.removeItem(KIDS_KEY); else store.setItem(KIDS_KEY, hadState); } catch { /* nothing more to do */ }
    return null;
  }
}

const HELLOS = [
  (n) => `Hi, ${n}! Let's play.`,
  (n) => `Hello, ${n}! Ready to learn?`,
  (n) => `Yay, it's ${n}! Let's go.`,
  (n) => `Welcome back, ${n}!`,
  (n) => `Hi ${n}! What shall we play today?`,
];
const HELLOS_NO_NAME = ["Hi there! Let's play.", "Hello! Ready to learn?", "Yay, you're here! Let's go.", "Welcome back! Let's play."];
/** A varied greeting, never the same one twice in a row (pass the last index as `avoid`). Returns { text, i }. */
export function greeting(kid, avoid = -1, rnd = Math.random) {
  const pool = kid?.name ? HELLOS : HELLOS_NO_NAME;
  let i = Math.floor(rnd() * pool.length) % pool.length;
  if (i === avoid && pool.length > 1) i = (i + 1) % pool.length;
  return { text: kid?.name ? pool[i](kid.name) : pool[i], i };
}

/** Where the picker should send you after picking: only a path on this site (never another address). */
export function safeBack(raw) {
  const s = String(raw ?? "");
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") && !/[\u0000-\u001f]/.test(s) ? s : "/";
}

// ───────── the little face in each app's top bar (whenever a kid is set up) ─────────

/** Put the active kid's round face on the right of the page's top bar; it goes to the picker and back. Does nothing with no kids. */
export function mountFaceButton(doc = typeof document !== "undefined" ? document : null, store = defaultStore()) {
  if (!doc || !store || doc.querySelector(".kid-face")) return null;
  const st = kidsState(store);
  if (!st || !st.list.length) return null; // (one kid too, like the hub's pages: his pick, Dec 19)
  const kid = st.list.find((k) => k.id === st.active);
  if (!doc.getElementById("kid-face-css")) {
    const css = doc.createElement("style");
    css.id = "kid-face-css";
    css.textContent = ".kid-face{display:inline-grid;place-items:center;flex:none;width:46px;height:46px;border-radius:50%;background:var(--kc,#ffd166);border:3px solid #fff;box-shadow:0 2px 0 rgb(0 0 0/.2);font-size:26px;line-height:1;text-decoration:none;margin:0 2px}.kid-face .face-look{width:30px!important;height:30px!important;vertical-align:middle!important}.kid-face.right{margin:0 8px 0 auto}.kid-face.right+.nav{margin-left:0}.kid-face:active{transform:translateY(2px);box-shadow:none}.kid-face.float{position:fixed;top:max(8px,env(safe-area-inset-top));right:8px;z-index:50}";
    doc.head.appendChild(css);
  }
  const a = doc.createElement("a");
  a.className = "kid-face";
  a.style.setProperty("--kc", kid.color);
  setFace(a, kid.face);
  const label = kid.name ? `Who's playing? Now playing: ${kid.name}` : "Who's playing?";
  a.setAttribute("aria-label", label); a.title = label;
  const win = doc.defaultView ?? globalThis;
  const setHref = () => { a.href = `/kids/?back=${encodeURIComponent(win.location.pathname + win.location.search + win.location.hash)}`; };
  setHref();
  win.addEventListener("hashchange", setHref);
  const bar = doc.querySelector(".topbar, .section-header, .home-header, header.top"); // the apps, then the hub's pages
  // on the right of the bar, just before the menu (his note, Dec 19: not in the middle of the feathers), like the hub's pages
  const menu = bar?.querySelector?.(".nav");
  if (bar) a.classList.add("right");
  if (menu && menu.parentNode === bar) menu.before(a);
  else if (bar) bar.append(a);
  else { a.classList.add("float"); doc.body.appendChild(a); }
  // Coming back with the Back button can show an old page held in memory: if the kid changed meanwhile, start fresh.
  win.addEventListener("pageshow", (e) => { if (e.persisted && activeKid(store)?.id !== kid.id) win.location.reload(); });
  return a;
}
