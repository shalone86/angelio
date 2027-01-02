// Which Way, Lord? (angelio.org/watch/which-way/): every road goes somewhere, everyone can live a whole life, and the packed files are up to date.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { newLife, sceneOf, goOn, SCENES, kidsOf, MOST } from "../../apps/watch/public/js/which-way/story.js";
import { whenSaid, lessonOf, addCues } from "../../apps/watch/public/js/which-way/stage.js";
import { dress, who } from "../../apps/watch/public/js/which-way/people.js";
import { build, everyScene } from "../../tools/which-way-build.mjs";
import { playerLesson } from "../../workshop/scripts/three.mjs";

const PUB = new URL("../../apps/watch/public/", import.meta.url), read = (f) => fs.readFileSync(new URL(f, PUB), "utf8");
const scenes = everyScene(2000);
const people = JSON.parse(read("data/which-way/people.json")), places = JSON.parse(read("data/which-way/places.json"));

test("every life ends in Heaven, by every choice, and every scene is reached", () => {
  const seen = new Set();
  for (const sex of ["boy", "girl"]) for (const rite of ["east", "west"]) for (let seed = 0; seed < 500; seed++) {
    const L = newLife(seed); L.sex = sex; L.rite = rite; L.at = "bedtime"; let k = seed, n = 0;
    while (!sceneOf(L).end) { const s = sceneOf(L), c = s.choices.filter((x) => !x.stay); seen.add(L.at); k = (k * 48271 + 11) % 2147483647; goOn(L, s, c.length ? c[k % c.length] : null); assert.ok(SCENES[L.at], `${s.id} goes to "${L.at}"`); assert.ok(++n < 150, "goes round in circles"); }
    assert.ok(L.book.length >= 8, "a picture book worth reading"); assert.deepEqual([L.sex, L.rite], [sex, rite]);
  }
  for (const id of Object.keys(SCENES)) if (!["who", "look", "baptism", "baptized", "yours"].includes(id)) assert.ok(seen.has(id), `nobody ever reaches ${id}`);
});

test("one life is saved and comes back the same", () => {
  const L = newLife(7); L.sex = "girl"; L.rite = "east"; L.at = "bedtime"; const back = JSON.parse(JSON.stringify(L));
  assert.deepEqual(sceneOf(back).say, sceneOf(L).say); assert.deepEqual(back, L);
});

test("only men are ordained; a married man only after his wife's yes, and before that he's married; only the East's husband becomes a priest", () => {
  for (const { scene: s, life: L } of scenes) {
    const you = s.cast?.you, texts = s.choices.map((c) => c.text).join("|");
    if (L.sex === "girl") { assert.ok(!/priest|deacon|bishop/.test(you?.figure ?? ""), `${s.id}: ${you?.figure}`); assert.doesNotMatch(texts, /Become a/); }
    if (/Become a priest/.test(texts)) assert.equal(L.rite, "east");
    if (s.id === "ordained") assert.ok(L.married && L.want && s.id !== "consent" && !(L.want === "priest" && L.rite === "west"));
  }
  assert.equal(SCENES.consent({ ...newLife(1), sex: "boy", rite: "west", want: "deacon" }).choices.every((c) => c.to === "ordained"), true);
});

test("the priest's road: nobody marries after ordination, a girl hears why and finds her roads, a Pope is rare, and only cardinals vote", () => {
  for (const { scene: s, life: L } of scenes) {
    if (L.sex === "girl") assert.ok(!L.given && !L.rank, s.id);
    if (L.given) { assert.ok(!L.married, s.id); assert.ok(!["met", "court", "propose", "wedding"].includes(s.id), s.id); assert.ok(!Object.keys(s.cast).includes("love") || s.id.includes("urprise"), s.id); }
    if (["vote", "pope"].includes(s.id)) assert.equal(L.rank, "cardinal"); if (s.id === "popeName") assert.equal(L.rank, "pope");
    if (s.id === "cardinal") assert.equal(L.rank, "bishop");
  }
  let popes = 0; for (let roll = 0; roll < 2000; roll++) popes += SCENES.vote({ ...newLife(1), sex: "boy", rite: "west", rank: "cardinal", given: true, roll }).to === "pope"; assert.ok(popes === 100, `${popes} of 2000`);
  const g = { ...newLife(3), sex: "girl", rite: "east", at: "give" }; const ask = SCENES.give(g).choices.find((c) => /priest/.test(c.text)); ask.set(g); assert.equal(ask.to, "whyMen");
  assert.match(SCENES.whyMen(g).say, /the Church can't change it/); assert.ok(SCENES.greatest(g).choices.every((c) => c.to === "give")); assert.ok(!SCENES.give(g).choices.some((c) => /priest/.test(c.text)));
});

test("monk, nun, sister, hermit, consecrated virgin: time to be sure, no husband or wife after the promises, each in the right clothes", () => {
  const seen = new Set();
  for (const { scene: s, life: L } of scenes) {
    if (!L.vow) { if (["promises", "manyYears", "leadSisters", "build", "tuesday"].includes(s.id)) assert.fail(`${s.id} without a promise`); continue; }
    seen.add(L.vow + (L.hermit ? "-hermit" : "")); assert.ok(!L.married && !L.given && !s.cast.love?.figure.includes("child"), s.id); assert.ok(!["met", "court", "propose", "wedding", "children", "study"].includes(s.id), s.id);
    if (L.vow === "hermit") assert.equal(L.rite, "west", "in the East a hermit was a monk or nun first"); else assert.equal(L.vow === "monk", L.sex === "boy", s.id); if (L.hermit) assert.ok(["monk", "nun", "hermit"].includes(L.vow));
    if (L.vow !== "virgin" && s.cast?.you && s.id !== "yours") assert.match(s.cast.you.figure, /monk|nun/, `${s.id}: ${s.cast.you.figure}`);
  }
  assert.deepEqual([...seen].sort(), ["hermit-hermit", "missionary", "monk", "monk-hermit", "nun", "nun-hermit", "sister", "virgin"]);
  // before any promise there is always a way to take more time, and a way to marriage
  for (const at of ["bell", "newSister"]) { const c = sceneOf({ ...newLife(2), sex: "girl", rite: "west", calling: at === "bell" ? "nun" : "sister", at }).choices.map((x) => x.to); assert.ok(c.includes("moreTime") && c.includes("met") && c.includes("promises"), at); }
  // a hermit of the East was a monk or nun first, for many years, and the abbot says yes; in the West the bishop hears the promises
  const h = (rite) => sceneOf({ ...newLife(2), sex: "boy", rite, calling: "monk", vow: "monk", at: "hermit" }).say; assert.match(h("east"), /monk for many years, so your abbot says yes/); assert.match(h("west"), /promises to the bishop/);
});

test("single life: nobody is married in it, and it can still turn into any other road; every road is open now", () => {
  for (const { scene: s, life: L } of scenes) { if (L.single) assert.ok(!L.married && !L.vow && !L.given, s.id); assert.ok(!s.choices.some((c) => c.soon), `${s.id} is still closed`); }
  const to = (rite) => sceneOf({ ...newLife(4), sex: "girl", rite, job: "nurse", single: true, at: "ask" }).choices.map((c) => c.to);
  assert.deepEqual(to("west"), ["surprise1", "met", "give", "hermit"]); assert.deepEqual(to("east"), ["surprise1", "met", "give"]);
});

test("the words: two to four buttons, cues on words that are said, short enough to listen to, no plain names left open", () => {
  for (const { scene: s } of scenes) {
    if (s.choices.length) assert.ok(s.choices.length <= 4, s.id); else assert.ok(s.to, `${s.id} stops`);
    assert.ok(s.say.split(/\s+/).length <= 48, `${s.id}: too long`); assert.doesNotMatch(s.say + JSON.stringify(s.choices), /undefined|\[object/, s.id);
    if (/church|ordination|wedding|crowning|baptism|confession/.test(s.place) && s.place !== "church-green") assert.doesNotMatch(JSON.stringify([s.cues, s.choices]), /"head":"up"/, `${s.id}: nobody looks up in church (his rule)`);
    for (const q of s.cues ?? []) whenSaid(q.at, s.say);
    for (const c of s.choices) { assert.ok(c.icon && c.text.length <= 32, `${s.id}: ${c.text}`); for (const q of c.cues ?? []) whenSaid(q.at, c.reply ?? ""); if (c.stay) assert.ok(c.reply); }
  }
});

test("the packed people and places are up to date (node tools/which-way-build.mjs)", () => {
  const b = build(); for (const f of ["people.json", "places.json"]) assert.ok(b[f] === read(`data/which-way/${f}`), `${f} is old`);
  for (const k of places.kits) assert.ok(fs.existsSync(new URL(`js/lesson3d/kits/${k}.js`, PUB)), k);
});

test("everybody is dressed just as the lessons dress them", () => {
  const seen = new Set(), none = { recording: () => null, ttsUrl: () => null, fileUrl: () => null };
  for (const { scene: s } of scenes) for (const [who, c] of Object.entries(s.cast ?? {})) {
    const k = c.figure + (c.halo ?? ""); if (seen.has(k)) continue; seen.add(k);
    const mine = dress({ ...c, belly: false, uniform: null }, people), theirs = playerLesson({ title: "x", stage: { set: s.place, cast: { [who]: structuredClone(c) } }, sections: [{ id: "a", say: "Hi." }] }, null, none, { preview: false }).lesson.stage.cast[who];
    const big = c.halo && /nun|monk/.test(c.figure);   // round a wide veil or hat the halo is bigger here
    if (big) assert.ok(mine.cells[0].filter((v) => v[3] === "#ffd75e").length > 40);
    const flat = (f) => (Array.isArray(f[0]?.[0]) ? f : [f]).map((x) => x.filter((v) => !big || v[3] !== "#ffd75e").map((v) => [...v.slice(0, 3), c.figure === "man-kneel-forward" && v[3] === "#00ff00" ? v[4] : v[3]].join()).sort());
    assert.deepEqual(flat(mine.cells)[0], flat(theirs.cells)[0], c.figure);
  }
  for (const { scene: s } of scenes) lessonOf(s, { people, places });
});

test("his notes while his son played (Dec 26)", () => {
  const of = (at, more = {}) => sceneOf({ ...newLife(5), sex: "boy", rite: "west", job: "nurse", married: true, at, ...more });
  // skin and hair first; any color can be worn
  assert.equal(of("who", { sex: null, rite: null }).choices.every((c) => c.to === "look"), true); assert.ok(of("look").looks);
  assert.equal(dress(of("look", { fam: { skin: "#123456", hair: "#654321" } }).cast.you, people).cells[0].some((x) => x[3] === "#123456"), true);
  // a baby is expected, then born; the next life brings children another way
  assert.equal(of("children", { family: "baby" }).to, "expecting"); assert.ok(Object.values(of("expecting", { family: "twins" }).cast).some((c) => c.belly)); assert.ok(of("birth", { family: "twins" }).props.baby2);
  for (const f of ["twins", "adopted"]) for (let s = 0; s < 60; s++) assert.notEqual(newLife(s, f).family, f);
  const ways = Array.from({ length: 4000 }, (_, i) => newLife(i, "baby").family), share = (f) => ways.filter((w) => w === f).length / ways.length; assert.ok(share("adopted") < 0.15 && share("adopted") > 0.05 && share("baby") > 0.5, "adoption is rarer than a baby (his note, Dec 26)");
  // things are really in their hands, on the table, on the ambo
  assert.equal(of("school").choices[0].cues[0].holds.half2, "pal"); assert.equal(of("bigger").opts.food.length, 6); assert.equal(of("deaconWork").place, "gospel-ambo");
  const kneels = dress(of("asked", { where: "church" }).cast.you, people); assert.ok(kneels.cells.every((f) => f.some((x) => x[3] === "#00ff00")), "the ring sits in his hand");
  // it ends by saying it is only a game
  assert.match(of("yours").say, /just for fun.*ask God.*family and your priest/);
  const js = read("js/which-way/main.js"); for (const w of ["speaker(c.text", 'speaker("the question"', "Tap again to skip", "if (scene.end && !L.done)"]) assert.ok(js.includes(w), w);
});

test("his second round of notes (Dec 26): sitting people sit, the right church, moving hands, things that really stop a river", () => {
  const SEATED = ["wave", "reach", "point", "stand", "think"], data = { people, places };
  for (const { scene: s, life: L } of scenes) {
    // whoever sits on the couch raises a hand sitting down; nobody stands on the cushions
    const sits = Object.entries(s.cast ?? {}).filter(([, c]) => c.pose === "sit").map(([n]) => n);
    if (sits.length) { const st = { timeline: { cues: lessonOf(s, data).sections[0].cues.slice() } }; for (const c of s.choices) addCues(st, c, 30, s.cast); for (const q of st.timeline.cues) for (const n of sits) assert.ok(!SEATED.includes(q[n]), `${s.id}: ${n} stands on a seat`); }
    if (s.place === "easter-village") { assert.equal(s.props.church.kit, L.rite === "west" ? "latin-parish" : "open-church", "the church of his own rite"); assert.ok(Object.values(s.cast).some((c) => /sprinkle/.test(c.figure)), "an arm that sprinkles"); }
    if (["sick-visit", "anointing-room", "anointing-east"].includes(s.place)) assert.ok(Object.values(s.cast).some((c) => c.sick), `${s.id}: nobody looks sick`);
    if (s.place === "stole-confession") assert.ok(s.cues.some((c) => c.light === "stole.on"), `${s.id}: no stole`);
  }
  const of = (at, more) => sceneOf({ ...newLife(5), sex: "girl", at, ...more });
  for (const c of Object.values(of("greatest", { rite: "west" }).cast)) assert.equal(c.pose, "pray-standing");
  for (const rite of ["west", "east"]) assert.ok(new Set(of("baptized", { rite }).cues.filter((c) => c.pr).map((c) => c.pr)).size > 1, "the priest's hands move");
  const river = SCENES.surprise1 && of("surprise1", { rite: "west", surprises: ["river", "call"], married: false, single: true, job: "nurse" }); assert.deepEqual(river.choices.map((c) => c.icon), ["🧱", "⛪", "🔔"]);
  // a thing is held in a pose that has hands: long hair and the Eastern priest's robe have none at "hold-out", a bishop none at "hold-one" (it lay at his feet)
  for (const { scene: s } of scenes) { const f = (n) => s.cast?.[n]?.figure ?? ""; for (const q of [s.start, ...(s.cues ?? []), ...s.choices.flatMap((c) => c.cues ?? [])]) for (const n of new Set(Object.entries(q?.holds ?? {}).filter(([thing]) => !thing.startsWith("baby")).map(([, w]) => w))) {
    if (!s.cast?.[n]) continue; const pose = q[n]?.pose ?? (typeof q[n] === "string" ? q[n] : s.cast[n].pose);
    if (pose === "hold-out") assert.doesNotMatch(f(n), /^(east-priest|woman|nun|east-nun|girl|child-girl)/, `${s.id}: ${n} (${f(n)}) holds it at the feet`); if (pose === "hold-one") assert.doesNotMatch(f(n), /bishop|cardinal|pope|deacon/, `${s.id}: ${n}`); } }
  assert.match(read("js/which-way/main.js"), /homeAt\(e\)/, "the whole building is a button");
});

test("it works offline, and Games and Watch & Sing both open it", () => {
  const sw = read("sw.js"), html = read("which-way/index.html");
  for (const f of ["which-way/", "css/which-way.css", ...["main", "story", "people", "stage"].map((f) => `js/which-way/${f}.js`), "data/which-way/people.json", "data/which-way/places.json", "js/lesson3d/core.js", "vendor/three-r128.min.js", ...places.kits.map((k) => `js/lesson3d/kits/${k}.js`)]) assert.ok(sw.includes(`"${f}"`), f);
  for (const m of read("js/which-way/main.js").matchAll(/from "\.\.\/(kit\/[\w-]+\.js)"/g)) assert.ok(sw.includes(`"js/${m[1]}"`), m[1]);
  assert.match(html, /<base href="\.\.\/">/); assert.match(read("js/app.js"), /href="which-way\/"/);
  assert.match(fs.readFileSync(new URL("../public/js/apps.js", import.meta.url), "utf8"), /name: "Which Way, Lord\?", href: "\/faith\/which-way\/"/);
});

test("large families (his ask, Dec 27: \"my kids have 6 siblings\"): babies, twins and adopted children, up to twelve, and everybody is there", () => {
  const life = (seed, sex = "boy") => { const L = { ...newLife(seed), sex, rite: "west", job: "nurse", married: true, at: "children" }; let n = 0; while (L.at !== "more") { const s = sceneOf(L); goOn(L, s, s.choices[0] ?? null); assert.ok(++n < 6); } return L; };
  let twins = 0, wonders = 0; const pick = (s, text) => s.choices.find((c) => text.test(c.text));
  for (let seed = 0; seed < 120; seed++) {
    const L = life(seed, seed % 2 ? "girl" : "boy"), first = kidsOf(L).length; assert.equal(first, L.family === "baby" ? 1 : 2);
    let age = 0, n = first; for (let k = 0; k < 40 && kidsOf(L).length < MOST; k++) {
      let s = sceneOf(L); goOn(L, s, pick(s, k % 3 === 2 ? /Adopt/ : /Another baby/)); if (L.at === "coming") { s = sceneOf(L); assert.ok(Object.values(s.cast).some((c) => c.belly)); goOn(L, s); }
      s = sceneOf(L); const now = kidsOf(L).length, arms = Object.keys(s.props).filter((p) => /^baby/.test(p)).length; assert.ok(now > n && now <= MOST); twins += now - n === 2; assert.equal(arms, L.came === "adopted" ? 0 : now - n); n = now;
      assert.equal(Object.keys(s.cast).filter((c) => /^k\d/.test(c)).length + arms, now, "every child is in the picture"); assert.ok(parseInt(s.age) > age); age = parseInt(s.age);
      assert.equal(new Set(Object.values(s.cast).map((c) => c.mark)).size, Object.keys(s.cast).length);
    }
    const end = sceneOf(L); assert.match(end.say, /twelve children/); assert.equal(end.choices.length, 1); goOn(L, end, end.choices[0]); assert.equal(L.at, "surprise1"); assert.match(L.book.at(-1).page, /twelve children/); assert.ok(parseInt(sceneOf(L).age) >= age);
    const few = life(seed), s = sceneOf(few), thanks = pick(s, /Thank God/); goOn(few, s, thanks); if (few.at === "coming") { wonders++; goOn(few, sceneOf(few)); assert.equal(few.at, "more"); goOn(few, sceneOf(few), pick(sceneOf(few), /Thank God/)); } assert.equal(few.at, "surprise1", "one surprise at the most");
  }
  assert.ok(twins > 20 && wonders > 5, `${twins} twins, ${wonders} surprises`);
  const saved = { ...newLife(3), sex: "boy", rite: "east", married: true, at: "bigger" }; delete saved.kids; assert.equal(kidsOf(saved).length, 2, "a life saved before this has its two children"); sceneOf(saved);
});

test("the voice can't tell \"live\" (a life) from \"live\" (a wire) at the end of a sentence or alone on a button: said another way (his note, Dec 27)", () => {
  for (const { scene: s } of scenes) for (const t of [s.say, ...s.choices.flatMap((c) => [c.text, c.reply ?? "", c.page ?? ""]), s.page ?? ""]) assert.doesNotMatch(t, /\blive[.!?,]|^live\b|[.!?] live\b/i, `${s.id}: ${t}`);
});

test("an Eastern monk's hat stands on top of his hair in every pose, with no lock of hair up beside it (his note from his TV, Dec 27)", () => {
  for (const kind of ["emonk", "eabbot"]) {
    const c = dress(who(kind, { skin: "#f0c69a", hair: "#b5532a" }, null), people), all = [["idle", c.cells], ...Object.entries(c.poseCells)];
    assert.ok(c.poseCells.sheet.length >= 12);
    for (const [name, frames] of all) for (const [i, f] of frames.entries()) {
      const eyes = f.filter((v) => v[3].toLowerCase() === c.look.eyes), top = Math.max(...eyes.map((v) => v[1])) + 2;
      if (!eyes.length) continue; const hat = f.filter((v) => v[1] === top);
      assert.ok(hat.length >= 9, `${kind} ${name} ${i}: a hat`); assert.ok(hat.every((v) => v[3].toLowerCase() !== "#b5532a"), `${kind} ${name} ${i}: hair beside the hat`);
    }
  }
});

test("no bells, stars or stickers: it is only for fun and exploring (his ask, Dec 29)", () => {
  assert.doesNotMatch(read("js/which-way/main.js"), /awardBells|kit\/(stickers|unlocks|today)\.js|★|⭐/);
});

test("every sentence is on the recording list (node tools/host-voices/collect-which-way.mjs)", async () => {
  const { whichWayLines } = await import("../../tools/host-voices/collect-which-way.mjs"), list = JSON.parse(fs.readFileSync(new URL("../../tools/host-voices/lines-which-way.json", import.meta.url), "utf8")).sentences;
  assert.deepEqual([...whichWayLines(3000)].filter(([id]) => !list[id]).map(([, t]) => t), []);
});
