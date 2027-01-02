// Which Way, Lord? (his wife's idea, Dec 26, 2026): live a whole life, one choice at a time. The story is story.js, the people people.js;
// the 3D engine and its places are the lessons' own (js/lesson3d/). Tapping the game drops straight in: the first screen is the first choice.
import * as S from "../kit/store.js";
import { speak, stop, preload, isTalking, isVoiceActive } from "../kit/tts.js";
import { sfx } from "../kit/sound.js";
import { wireVoiceToggle } from "../kit/ui.js";
import { initGamepad, onTv, pickSpatialTarget } from "../kit/gamepad.js";
import { lockPageZoom } from "../kit/no-zoom.js";
import { newLife, sceneOf, goOn } from "./story.js";
import { familyOf, SKINS, HAIRS } from "./people.js";
import { lessonOf, addCues, moreMarks, last, seconds } from "./stage.js";

const $ = (id) => document.getElementById(id), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const view = $("view"), sayEl = $("say"), picks = $("choices"), nextBtn = $("next"), fade = $("fade"), signs = $("signs"), age = $("age"), book = $("book");
S.init("whichway:v1");
lockPageZoom(); initGamepad(); wireVoiceToggle($("voice"));

// ───────── loading: the engine, its places, the people ─────────
const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
const json = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); };
const data = {};
async function load() {
  [data.people, data.places] = await Promise.all([json("data/which-way/people.json"), json("data/which-way/places.json")]);
  await Promise.all(["vendor/three-r128.min.js", "js/lesson3d/core.js", ...data.places.kits.map((k) => `js/lesson3d/kits/${k}.js`)].map(script));
  moreMarks(window.LessonCore);
}

// ───────── the picture ─────────
let gl = null, pace = null, stage = null, set = null, ortho = null, clock = 0, before = 0, W = 1, H = 1, run = 0;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
function fit() {
  const box = $("scene"); W = box.clientWidth; H = box.clientHeight; if (!gl || !stage) return;
  gl.setPixelRatio(pace.ratio(H)); gl.setSize(W, H, false);
  const cam = stage.camera, a = W / H, wide = 16 / 9, keep = a >= wide ? 1 : Math.max(0.6, (a / wide) ** 0.68);   // wider than the lessons: never past the edge of a room; narrower: a little off the sides
  cam.aspect = a; cam.fov = 2 * Math.atan(Math.tan(19 * Math.PI / 180) * (wide / a) * keep) * 180 / Math.PI; const up = a > 1 ? Math.round(H * 0.12) : Math.round(H * -0.04); cam.setViewOffset(W, H, 0, up, W, H);   // the words are at the bottom: everything a little higher
  if (set?.iso) {
    const under = innerWidth > innerHeight ? 0.3 : 0, i = set.iso, half = Math.max(i.half, i.wide / a) * (1 + under * 0.35);
    ortho.left = -half * a; ortho.right = half * a; ortho.top = half * (under ? 1 - under * 0.4 : 1.12); ortho.bottom = -half * (under ? 1 + under * 0.4 : 0.88); ortho.updateProjectionMatrix();
    ortho.position.set(...i.pos); ortho.lookAt(...i.look); ortho.updateMatrixWorld();
    signs.querySelectorAll("span").forEach((s) => { const v = new THREE.Vector3(...i.ends[s.dataset.i]).project(ortho); s.style.left = `${Math.max(34, Math.min(W - 34, (v.x + 1) * W / 2))}px`; s.style.top = `${Math.max(72, (1 - v.y) * H / 2)}px`; });
  }
}
new ResizeObserver(fit).observe($("scene"));
function draw() { const a = performance.now(); stage.update(clock, clock); const b = performance.now(); gl.render(stage.scene, set?.iso ? ortho : stage.camera); pace.took(b - a, performance.now() - b); }
function frame(now) {
  requestAnimationFrame(frame);
  if (!gl || !pace.ready(now, stage?.scene)) return;
  const dt = Math.min(0.2, (now - before) / 1000); before = now;
  if (!stage || document.hidden || !book.hidden || window.WhichWay.hold) return;
  clock += dt; draw();
}
function clear() {
  if (!stage) return;
  const gone = new Set(), drop = (x) => { if (x && !gone.has(x)) { gone.add(x); x.dispose?.(); } };
  stage.home.traverse((o) => { drop(o.geometry); for (const m of [].concat(o.material ?? [])) { for (const v of Object.values(m)) if (v?.isTexture) drop(v); drop(m); } drop(o.shadow?.map); if (o.isInstancedMesh) drop(o); });
  gl.renderLists.dispose(); stage = null; set = null;
}
function build(scene) {
  clear();
  stage = window.LessonCore.buildStage(THREE, lessonOf(scene, data), { images: {} }); set = last.set; clock = 0; fit(); draw();
}
function photo() {
  const c = document.createElement("canvas"), w = 640, h = 400, k = Math.max(w / W, h / H); c.width = w; c.height = h;
  draw(); c.getContext("2d").drawImage(view, (w - W * k) / 2, (h - H * k) * 0.35, W * k, H * k); return c.toDataURL("image/jpeg", 0.82);
}

// ───────── a church bell, and soft music under it all (the lessons' own music, js/lesson3d/music.js) ─────────
let ac = null, gain = null;
const audio = () => (ac ??= new (window.AudioContext ?? window.webkitAudioContext)());
function bell(at = 0) {
  try { const c = audio(), t = c.currentTime + at; for (const [m, v, d] of [[0.5, 0.1, 5], [1, 0.14, 4], [1.19, 0.08, 3.2], [1.5, 0.05, 2.4], [2, 0.09, 2.2], [2.67, 0.04, 1.1]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 330 * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.1); } } catch { /* no sound here */ }
}
let musicOn = false;
async function music() {
  if (musicOn) return; musicOn = true;
  try {
    for (const f of ["boba-synth", "vcsl-pack", "music"]) await script(`js/lesson3d/${f}.js`);
    const m = await window.LessonMusic.render("joyful-bossa", { sampleRate: 24000, engine: window.VcslPack ? "vcsl" : "boba" }), c = audio(), b = c.createBuffer(m.channels.length, m.channels[0].length, m.sampleRate);
    m.channels.forEach((x, i) => b.copyToChannel(x, i)); const s = c.createBufferSource(); gain = c.createGain(); gain.gain.value = 0; s.buffer = b; s.loop = true; s.connect(gain).connect(c.destination); s.start();
    let now = -1; setInterval(() => { const v = !isVoiceActive() || document.hidden ? 0 : isTalking() ? 0.05 : 0.1; if (v !== now) gain.gain.setTargetAtTime(now = v, c.currentTime, 0.4); }, 250);   // only when it changes, or they pile up (scratchy on iPad)
  } catch { /* the game is fine without music */ }
}

// ───────── words ─────────
// Skipping (his note, Dec 26: his son skipped every explanation at once): the first tap on ➜ warns, the second one skips. The first
// warnings are said out loud and the words start over; later ones are only shown, and the voice goes on.
const WARN = ["Wait! If you skip this, you won't know what's happening in your life. Tap again to skip.", "Hold on! This part is about your life. Tap again to skip it.", "Listen first, so you can choose well! Tap again to skip."];
let hurry = null, warned = false, warnings = 0;                          // tap the scene or ➜
const hush = () => stop({ count: false });
/** Say it and wait: for the voice, or about as long as it takes to read when there's no voice. ➜ skips. */
async function tell(text, mine) {
  warned = false;
  const said = async (words) => {
    hush(); const long = seconds(words) * 1000, t0 = Date.now(), skip = new Promise((ok) => (hurry = ok));
    return Promise.race([skip, Promise.race([speak(words), sleep(long * 2.2 + 4000)]).then(() => sleep(Math.max(0, long * (isVoiceActive() ? 0.6 : 1.15) - (Date.now() - t0))))]);
  };
  let how = await said(text);
  if (how === "warn" && mine === run) { how = await said(WARN[(warnings - 1) % WARN.length]); if (how !== "skip" && mine === run) { warnEl.hidden = true; await said(text); } }
  hurry = null; warnEl.hidden = true; if (mine === run) hush();
}
const warnEl = document.createElement("p"); warnEl.id = "warn"; warnEl.hidden = true; warnEl.setAttribute("aria-hidden", "true"); nextBtn.before(warnEl);
const go = () => {
  if (!hurry) return; if (warned) { sfx.go(); return hurry("skip"); }
  warned = true; warnings += 1; warnEl.textContent = WARN[(warnings - 1) % WARN.length]; warnEl.hidden = false; sfx.back?.();
  if (warnings <= 3) hurry("warn");
};
nextBtn.onclick = go; $("scene").addEventListener("click", (e) => { if (e.target.closest("span")) return; const i = homeAt(e); if (i >= 0) pickAt(i)?.click(); else go(); });
$("scene").addEventListener("pointermove", (e) => { $("scene").style.cursor = homeAt(e) >= 0 ? "pointer" : ""; });
/** On the road: which building is under the finger (-1: none). The whole house or church is a button, not only its sign (his note, Dec 26). */
function homeAt(e) {
  const homes = set?.iso?.homes; if (!homes || !signs.childElementCount) return -1;
  const b = view.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), ortho);
  let best = -1, near = Infinity; homes.forEach((h, i) => { const at = h && pickAt(i) && ray.ray.intersectBox(h, new THREE.Vector3()); const d = at ? at.distanceTo(ray.ray.origin) : Infinity; if (d < near) { near = d; best = i; } });
  return best;
}

// ───────── one scene after another ─────────
let L = null, photos = new Map(), keys = onTv();
const picture = (at) => { try { photos.set(at, photo()); } catch { /* no picture for this page */ } };
async function show() {
  const mine = ++run, scene = sceneOf(L); hush();
  picks.replaceChildren(); signs.replaceChildren(); $("looks")?.remove(); nextBtn.hidden = true; sayEl.textContent = "";
  const title = !age.dataset.on || scene.age === "" ? null : scene.age !== age.textContent ? scene.age : null;
  fade.classList.toggle("age", !!title); if (title) fade.firstElementChild.textContent = title;
  else if (age.dataset.on) fade.firstElementChild.textContent = "";
  fade.classList.add("on"); await sleep(calm ? 60 : 380); if (mine !== run) return;
  age.hidden = !scene.age; age.textContent = scene.age ?? ""; age.dataset.on = "1"; $("again").hidden = L.n < 2;
  const t0 = Date.now(); build(scene); await sleep(Math.max(60, (title ? 850 : 0) - (Date.now() - t0))); if (mine !== run) return;
  fade.classList.remove("on"); if (scene.surprise) sfx.fanfare(); if (set?.iso && scene.road) sfx.whoosh();
  sayEl.textContent = scene.say; if (scene.end && !L.done) { L.done = true; finished(); keep(); }      // once, whichever way the end was reached
  preload(scene.choices.filter((c) => c.reply || c.to || c.surprise).map((c) => c.reply ?? sceneOf(after(scene, c)).say).filter(Boolean));
  const first = scene.id === "who" || scene.looks;
  if (first) offer(scene, mine); else nextBtn.hidden = false;           // the first screens: the buttons are there at once
  await tell(scene.say, mine); if (mine !== run) return;
  if (!scene.choices.length) { picture(scene.id); await sleep(350); if (mine !== run) return; goOn(L, scene); keep(); return show(); }
  nextBtn.hidden = true; if (!first) offer(scene, mine);
  let heard = mine; quiet = () => { heard = 0; };
  if (scene.choices.length > 1 && !first) for (const [i, c] of scene.choices.entries()) {      // every button is read aloud, one by one
    if (mine !== run || picks.dataset.done || heard !== mine) return; const b = pickAt(i); b?.classList.add("now"); await speak(c.text); b?.classList.remove("now"); await sleep(120);
  }
}
/** The answers on the screen, each with its own speaker for a child who missed it or can't read yet (his note, Dec 26). */
const pickAt = (i) => picks.querySelectorAll(".pick")[i];
let quiet = null;                                                      // stops the reading of the answers one by one, once a speaker is tapped
const speaker = (what, words, mine, lit) => {
  const h = document.createElement("button"); h.type = "button"; h.className = "hear"; h.dataset.ownSound = ""; h.textContent = "🔊"; h.setAttribute("aria-label", `Hear: ${what}`);
  h.onclick = async (e) => { e.stopPropagation(); if (mine !== run || picks.dataset.done) return; quiet?.(); hush(); for (const x of document.querySelectorAll(".now")) x.classList.remove("now"); if (!isVoiceActive()) $("voice").click(); h.classList.add("now"); lit?.classList.add("now"); await speak(words); h.classList.remove("now"); lit?.classList.remove("now"); };
  return h;
};
/** The life as it would be after this choice (to load what comes next while the child thinks). */
const after = (scene, c) => { const l = structuredClone(L); goOn(l, scene, c); return l; };
function offer(scene, mine) {
  delete picks.dataset.done;
  picks.replaceChildren(...scene.choices.map((c) => {
    const b = document.createElement(c.link ? "a" : "button"); b.className = `pick${c.soon ? " soon" : ""}`; b.dataset.ownSound = ""; if (c.link) b.href = c.link; else b.type = "button";
    b.innerHTML = `<i aria-hidden="true"></i><span></span>`; b.firstChild.textContent = c.icon; b.lastChild.textContent = c.text; if (c.soon) b.lastChild.insertAdjacentHTML("beforeend", "<small>Coming soon</small>");
    if (!c.link) b.onclick = () => choose(scene, c, b, mine);
    const a = document.createElement("div"); a.className = "answer"; a.append(b, speaker(c.text, c.text, mine, b)); return a;
  }));
  if (scene.say) sayEl.append(speaker("the question", scene.say, mine));
  if (scene.road) { signs.replaceChildren(...scene.choices.map((c, i) => { const s = document.createElement("span"); s.textContent = c.icon; s.dataset.i = i; if (c.soon) s.className = "soon"; s.onclick = () => pickAt(i)?.click(); return s; })); fit(); }
  $("looks")?.remove(); if (scene.looks) picks.before(looks(mine));
  if (keys) pickAt(0)?.focus();
}
/** "What do you look like?": two rows of colors; a tap changes the child on the screen right away. */
function looks(mine) {
  const now = familyOf(L.fam);
  const row = (part, list) => { const d = document.createElement("div"); d.className = "row"; d.setAttribute("role", "group"); d.setAttribute("aria-label", part === "skin" ? "Skin" : "Hair");
    d.append(...list.map(([color, name]) => { const b = document.createElement("button"); b.type = "button"; b.className = "dot"; b.dataset.ownSound = ""; b.style.setProperty("--c", color); b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", String(now[part] === color));
      b.onclick = () => { if (mine !== run || picks.dataset.done) return; sfx.select(); const f = familyOf(L.fam); L.fam = { skin: f.skin, hair: f.hair, [part]: color }; keep(); build(sceneOf(L)); for (const x of d.children) x.setAttribute("aria-pressed", String(x === b)); hush(); speak(name); }; return b; })); return d; };
  const box = document.createElement("div"); box.id = "looks"; box.append(row("skin", SKINS), row("hair", HAIRS)); return box;
}
async function choose(scene, c, b, mine) {
  if (mine !== run || picks.dataset.done) return;
  picks.dataset.done = "1"; sfx.select(); hush(); if (navigator.userActivation?.hasBeenActive !== false) music();
  if (c.again) { L = newLife(undefined, L.family); photos = new Map(); keep(); return show(); }
  if (c.book) { await turnPages(mine); if (mine !== run) return; goOn(L, scene, c); keep(); return show(); }
  if (c.reply) {
    picks.replaceChildren(); signs.replaceChildren(); $("looks")?.remove(); sayEl.textContent = c.reply; nextBtn.hidden = false;
    addCues(stage, c, clock, scene.cast); if ((c.cues ?? []).some((q) => q.bells)) [0, 0.9, 1.8, 2.7].forEach(bell);
    const walks = (c.cues ?? []).some((q) => q.you?.walk);
    if (c.soon) sfx.back?.(); else if (c.page) sleep(Math.min(3200, seconds(c.reply) * 620)).then(() => mine === run && picture(scene.id));
    await tell(c.reply, mine); if (mine !== run) return; nextBtn.hidden = true;
    if (scene.road && walks) await sleep(500); else await sleep(300); if (mine !== run) return;
    if (c.stay) { sayEl.textContent = scene.say; return offer({ ...scene, choices: scene.choices.filter((x) => x !== c || x.soon) }, mine); }
  } else if (c.page) picture(scene.id);
  goOn(L, scene, c); keep(); show();
}
const keep = () => S.setSetting("life", L);
// No bells, stars or stickers here: it is only for fun and exploring (his ask, Dec 29).
function finished() {
  const lives = S.settings().lives ?? []; lives.push({ sex: L.sex, rite: L.rite, job: L.job, road: L.married ? "marriage" : L.given ? "priest" : L.hermit ? "hermit" : L.vow ?? (L.single ? "single" : ""), rank: L.rank, ordained: L.ordained }); S.setSetting("lives", lives.slice(-50));
}

// ───────── the picture book ─────────
/** A page with no picture (she tapped on quickly, or came back another day): play that moment again, unseen, and take it. */
function again({ at, c }) {
  try { const s = sceneOf({ ...structuredClone(L), at }); build(s); if (s.choices[c]) addCues(stage, s.choices[c], 30, s.cast); clock = 30 + (s.choices[c] ? Math.min(5, seconds(s.choices[c].reply ?? "") * 0.62) : 0); return photo(); } catch { return null; }
}
const TWELVE = 12, SMALL = ["bedtime", "quiet", "grandparents", "met", "wait", "tired", "help", "choir", "soup"];
async function turnPages(mine) {
  let pages = L.book.map((p) => ({ ...p, img: photos.get(p.at) }));
  for (const id of SMALL) if (pages.length > TWELVE) pages = pages.filter((p) => p.at !== id);
  book.hidden = false; preload(pages.map((p) => p.page));
  for (const [i, p] of pages.entries()) {
    if (mine !== run) break;
    p.img ??= again(p);
    const el = document.createElement("div"); el.className = "page"; el.innerHTML = `${p.img ? `<img alt="" src="${p.img}">` : ""}<p></p><button type="button" class="turn" aria-label="Turn the page">➜</button><small>${i + 1} / ${pages.length}</small>`; el.querySelector("p").textContent = p.page; book.replaceChildren(el);
    const turned = new Promise((ok) => (el.querySelector(".turn").onclick = () => { sfx.whoosh(); ok(); })); if (keys) el.querySelector(".turn").focus();
    speak(p.page); await turned; hush();
  }
  book.hidden = true; book.replaceChildren();
}

// ───────── a remote, a keyboard ─────────
addEventListener("pointerdown", () => { keys = false; });
/** Where the highlight lands when nothing has it: the page to turn, the first answer, or ➜; never ←. An early OK or two while the voice talked used to leave the game (Dec 29). */
const landing = () => (book.hidden ? pickAt(0) ?? (nextBtn.hidden ? null : nextBtn) : book.querySelector(".turn"));
addEventListener("keydown", (e) => {
  const list = [...document.querySelectorAll(book.hidden ? ".pick, .hear, .dot, #next:not([hidden]), .top .round:not([hidden])" : ".turn")], at = list.indexOf(document.activeElement), d = { ArrowLeft: "left", ArrowUp: "up", ArrowRight: "right", ArrowDown: "down" }[e.key];
  if (d) { keys = true; e.preventDefault(); const box = (el) => el.getBoundingClientRect(); if (at < 0) return void (landing() ?? (d === "up" ? list[0] : null))?.focus();   // the one next to it on the screen, that way
    const mine = list[at].closest(".answer"), answers = list.filter((x) => x.matches(".pick")), i = answers.indexOf(mine?.querySelector(".pick"));
    if (i >= 0 && /left|right/.test(d)) return void answers[i + (d === "right" ? 1 : -1)]?.focus();   // left and right only step from answer to answer (his note from his TV, Dec 26)
    const to = (l) => pickSpatialTarget(box(list[at]), l.filter((x) => x !== list[at]).map((el) => ({ el, rect: box(el) })), d)?.el;
    if (i >= 0 && d === "up" && list[at].matches(".hear")) return void answers[i].focus();
    (to(list.filter((x) => !x.closest(".answer") || x.matches(".pick"))) ?? (d === "down" && i >= 0 ? mine.querySelector(".hear") : null))?.focus(); }   // up and down land on an answer; under the last one is its speaker
  else if (/^[1-4]$/.test(e.key)) pickAt(e.key - 1)?.click();
  else if ((e.key === "Enter" || e.key === " ") && at < 0) { keys = true; e.preventDefault(); landing()?.focus(); }
});
$("again").onclick = async () => {
  const mine = ++run; hush(); picks.replaceChildren(); signs.replaceChildren(); nextBtn.hidden = true; const q = "Start a new life?"; sayEl.textContent = q; speak(q); delete picks.dataset.done;
  offer({ choices: [{ icon: "🔁", text: "Yes, start again", again: true }, { icon: "➜", text: "No, keep going", back: true }].map((c) => c) }, mine);
  pickAt(1).onclick = () => { sfx.select(); show(); };
};

(async () => {
  fade.classList.add("on");
  try { await load(); } catch { fade.firstElementChild.textContent = navigator.onLine ? "This game couldn't load. Try again in a minute." : "Connect to the internet to play the first time."; fade.classList.add("age"); return; }
  gl = new THREE.WebGLRenderer({ canvas: view, antialias: true }); gl.shadowMap.enabled = true; pace = window.LessonCore.pace(THREE, gl, { ease: true, changed: () => fit() }); ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  const saved = S.settings().life; try { L = saved?.v === 1 && !sceneOf(saved).end ? saved : newLife(); } catch { L = newLife(); }   // back in the middle of a life: right where it was
  window.WhichWay = { get life() { return L; }, jump(at, more = {}) { Object.assign(L, more, { at }); show(); }, at(t) { clock = t; draw(); }, get stage() { return stage; }, get clock() { return clock; } };
  requestAnimationFrame(frame); show();
})();
