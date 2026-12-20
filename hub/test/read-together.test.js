import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as P from "../../apps/letters/public/js/phonics.js";
import { makeLexicon, pieces, LEVELS, HEARTS, OVERRIDES } from "../public/js/fluency-words.js";
import { validateFluency, cleanFluency, checkPassage, checkSpec, kindOf } from "../public/js/fluency-content.js";
import * as St from "../public/read-together/state.js";
import { isKidKey } from "../public/js/kids.js";
import { mergeEntry } from "../public/js/sync-merge.js";
import worker from "../worker/index.js";

const DATA = fs.readFileSync(new URL("../public/data/fluency.json", import.meta.url), "utf8");
const doc = JSON.parse(DATA);
const lex = makeLexicon(P, doc);

test("the readings: about 20 for each of the 9 levels, a mix of sentences, paragraphs and stories", () => {
  for (const L of LEVELS) {
    const at = doc.passages.filter((p) => p.level === L.id), kinds = at.map(kindOf);
    assert.ok(at.length >= 17 && at.length <= 24, `level ${L.id} has ${at.length}`);
    for (const k of ["sentence", "paragraph", "story"]) assert.ok(kinds.includes(k), `level ${L.id} has a ${k}`);
    assert.ok(kinds.filter((k) => k === "story").length >= 3, `level ${L.id} stories`);
  }
});

test("every reading passes at its level: each word is easy enough or a heart word", () => {
  const r = validateFluency(doc, P);
  assert.deepEqual(r.errors, []);
  for (const p of doc.passages) {
    for (const t of p.pages) for (const { key } of pieces(t).filter((x) => x.word)) {
      const w = lex.lookup(key, p.level);
      assert.ok(w.kind === "heart" || w.kind === "chunks", `${p.id}: “${key}” is ${w.kind} at level ${p.level}`);
      assert.ok(w.kind === "heart" || w.level <= p.level, `${p.id}: “${key}” needs level ${w.level}`);
    }
  }
});

test("every word has chunks or is a heart word, and the chunk sounds come from Letter Lane's table", () => {
  const seen = new Set();
  for (const p of doc.passages) for (const t of p.pages) for (const { key } of pieces(t).filter((x) => x.word)) {
    if (seen.has(`${key}${p.level}`)) continue; seen.add(`${key}${p.level}`);
    const w = lex.lookup(key, p.level);
    if (w.kind === "heart") continue;
    assert.deepEqual(checkSpec(key, w.spec, w.syl, P), [], key);
    const raw = w.spec.split("|");
    P.chunks(w.spec, w.syl).forEach((c, i) => {
      if (raw[i].includes(":") || c.silent) return; // its own sound, written in the spec
      const want = w.syl ? P.CHUNK_SOUNDS[c.t] ?? c.t : P.CHUNK_SOUNDS[c.t] ?? (c.t.length === 1 ? P.chunks(c.t)[0].s : undefined);
      assert.equal(c.s, want, `${key}: ${c.t}`);
      assert.ok(c.s, `${key}: ${c.t} has a sound`);
    });
  }
  assert.ok(seen.size > 500);
});

test("hand-checked words and heart words are well formed", () => {
  for (const [w, [spec, level]] of Object.entries(OVERRIDES)) {
    assert.deepEqual(checkSpec(w, spec.replace(/^~/, ""), spec.startsWith("~"), P), [], w);
    assert.ok(level >= 1 && level <= 99);
  }
  assert.ok(Object.keys(HEARTS).length === LEVELS.length);
});

test("how words split: a few of each kind", () => {
  const at = (w, l = 7) => lex.lookup(w, l);
  assert.equal(at("ship").spec, "sh|i|p");
  assert.equal(at("cake").spec, "c|a:ay|k|e:"); // the silent e is faded
  assert.equal(at("dogs").spec, "d|o|g|s:zzz");
  assert.equal(at("rabbit").spec, "rab|bit");
  assert.equal(at("rabbit").syl, true);
  assert.equal(at("the", 1).kind, "heart");
  assert.equal(at("he", 1).kind, "heart"); // a heart word at level 1…
  assert.equal(at("he", 3).spec, "h|e:ee"); // …sounded out from level 3
  assert.equal(at("ship", 1).kind, "hard"); // too hard for level 1
  assert.equal(at("snow", 4).spec, "sn|ow:oh");
  assert.equal(at("cow", 5).spec, "c|ow");
});

test("4th and 5th grade: stories end with two questions to talk over, and the new word parts split well", () => {
  for (const L of [8, 9]) for (const p of doc.passages.filter((x) => x.level === L && kindOf(x) === "story")) assert.equal(p.talk?.length, 2, p.id);
  const withTalk = doc.passages.find((p) => p.talk);
  assert.deepEqual(cleanFluency(doc, P).passages.find((p) => p.id === withTalk.id).talk, withTalk.talk);
  assert.ok(!("talk" in cleanFluency(doc, P).passages[0]));
  const errs = (talk) => checkPassage({ id: "t", level: 1, pages: ["The cat sat."], talk }, lex, P).errors;
  assert.deepEqual(errs(["Why do you think the cat sat there?", "What would you do?"]), []); // any words: the grown-up reads them
  for (const bad of [["a", "b", "c", "d"], [""], ["<b>no</b>"], "Why?", ["x".repeat(200)], [5]]) assert.ok(errs(bad).length, JSON.stringify(bad));
  const at = (w, l) => lex.lookup(w, l);
  assert.equal(at("telescope").spec, "tele:telluh|scope");
  assert.equal(at("telescope", 8).kind, "hard");
  assert.equal(at("subway").spec, "sub|way");
  assert.equal(at("underground").spec, "under|ground");
  assert.equal(at("unicorn").spec, "uni:yoona|corn"); // a Letter Lane 4th grade lesson word
  assert.equal(at("tiger", 6).kind, "chunks"); // a lesson word the rules could already read keeps its earlier level
  assert.equal(at("making").spec, "mak:make|ing"); // the quiet e dropped: the voice says "make", then "ing"
  assert.equal(at("hopping").spec, "hop|ping");
  assert.equal(at("heavy").spec, "h|ea:eh|v|y:ee"); // irregular, but a lesson teaches it
  assert.equal(at("neighbor's", 7).kind, "heart");
  assert.equal(St.cleanState({ level: 9 }).level, 9);
});

test("a bad passage is dropped; the page never breaks", () => {
  const bad = structuredClone(doc);
  bad.passages.push({ id: "bad-hard", level: 1, pages: ["The elephant stampeded through the jungle."] }, { id: "bad-empty", level: 2, pages: [] }, null, { id: "bad-level", level: 10, pages: ["Hi."] },
    { id: "bad-char", level: 1, pages: ["The cat <b>sat</b>."] }, { id: "hid", level: 1, hidden: true, pages: ["The cat sat."] });
  const clean = cleanFluency(bad, P);
  assert.equal(clean.passages.length, doc.passages.length);
  assert.ok(!clean.passages.some((p) => /^bad|^hid/.test(p.id)));
  assert.deepEqual(cleanFluency(null, P).passages, []);
  assert.deepEqual(cleanFluency({ passages: "no" }, P).passages, []);
  assert.deepEqual(cleanFluency({ passages: [{ id: "x", level: 1, pages: [5] }] }, P).passages, []);
  const r = validateFluency(bad, P);
  assert.match(r.errors.join(" "), /elephant/);
  assert.match(r.errors.join(" "), /pick a level/);
});

test("words added in the Studio make a hard word fine, and a heart word skips chunks", () => {
  const p = { id: "x", level: 2, pages: ["The elephant sat."] };
  assert.ok(checkPassage(p, makeLexicon(P), P).errors.length);
  const extra = { words: { elephant: { spec: "el|e|phant", level: 2, syl: true } }, hearts: {} };
  assert.deepEqual(checkPassage(p, makeLexicon(P, extra), P).errors, []);
  assert.deepEqual(checkPassage(p, makeLexicon(P, { words: {}, hearts: { elephant: 1 } }), P).errors, []);
  const wrong = validateFluency({ passages: [p], words: { elephant: { spec: "el|e|fant", level: 2 } }, hearts: {} }, P);
  assert.match(wrong.errors.join(" "), /don't spell/);
});

test("the kid key: readtogether:v1 is a kid's save; it merges and survives garbage", () => {
  assert.equal(isKidKey(St.KEY), true);
  assert.equal(isKidKey("angelio:fluency-content"), false);
  const a = { v: JSON.stringify({ level: 3, words: { ship: { n: 1, ok: 0, last: "2026-12-01" } } }), t: 1 }, b = { v: JSON.stringify({ level: 4, words: { cake: { n: 2, ok: 1, last: "2026-12-02" } } }), t: 2 };
  assert.ok(JSON.parse(mergeEntry(St.KEY, a, b).v).level === 4);
  assert.deepEqual(St.cleanState("junk"), St.defaultState());
  const dirty = St.cleanState({ level: 99, size: -3, words: { "BAD word": 1, ok: { n: 2, ok: 1, last: "2026-01-01" } }, done: { "a b": "x", fine: "2026-01-01" }, evil: 1 });
  assert.equal(dirty.level, 0); assert.equal(dirty.size, 3); assert.deepEqual(Object.keys(dirty.words), ["ok"]); assert.deepEqual(dirty.done, { fine: "2026-01-01" }); assert.ok(!("evil" in dirty));
  const store = { m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; } };
  assert.ok(St.saveState(store, { ...St.defaultState(), level: 5 }));
  assert.equal(St.loadState(store).level, 5);
  assert.equal(St.loadState({ getItem() { throw new Error("blocked"); } }).level, 0);
});

test("the practiced-words loop: tapped words come back, then are learned after 3 clean readings", () => {
  const passages = doc.passages.filter((p) => p.level === 2);
  const withShip = passages.find((p) => /\bfish\b/i.test(p.pages.join(" ")));
  let st = { ...St.defaultState(), level: 2 };
  st = St.recordReading(st, withShip, new Set(["fish"]));
  assert.deepEqual(St.dueWords(st), ["fish"]);
  const pick = St.pickSession(passages, st, 2, () => 0.5);
  assert.equal(pick.length, 5);
  assert.ok(pick.some((p) => /\bfish\b/i.test(p.pages.join(" "))), "a reading with the stuck word comes back");
  assert.deepEqual(pick.map((p) => kindOf(p)), ["sentence", "paragraph", "story", "paragraph", "sentence"]);
  for (let i = 0; i < 2; i++) st = St.recordReading(st, withShip, new Set());
  assert.deepEqual(St.dueWords(st), ["fish"]);
  st = St.recordReading(st, withShip, new Set());
  assert.deepEqual(St.dueWords(st), [], "learned after 3 clean readings");
  const early = St.recordReading(st, withShip, new Set(["fish"]), { complete: false });
  assert.ok(early.words.fish && !early.done[withShip.id] === !st.done[withShip.id]);
  assert.equal(St.advice(2, 100, 40).to, 1);
  assert.equal(St.advice(2, 100, 0).to, 3);
  assert.equal(St.advice(2, 100, 8), null);
  assert.equal(St.advice(2, 10, 8), null);
});

test("the home page card, the skill search, trip mode and the page's files", async () => {
  const root = new URL("../public/", import.meta.url);
  const home = fs.readFileSync(new URL("index.html", root), "utf8");
  const tools = home.slice(home.indexOf('id="parent-tools"'), home.indexOf('id="about"'));
  assert.match(tools, /href="\/read-together\/"[^>]*><strong>📖 Read Together/);
  const { WHOLE_APPS } = await import("../public/js/skill-search.js");
  const e = WHOLE_APPS.find((w) => w.path === "/read-together/");
  for (const w of ["reading practice", "fluency", "read together"]) assert.ok(e.words.includes(w) || `${e.title} ${e.name}`.toLowerCase().includes(w), w);
  const sw = fs.readFileSync(new URL("sw.js", root), "utf8");
  for (const f of ["/read-together/", "/read-together/page.js", "/read-together/state.js", "/read-together/sound.js", "/js/fluency-words.js", "/js/fluency-content.js", "/data/fluency.json"]) assert.ok(sw.includes(`"${f}"`), f);
  assert.match(fs.readFileSync(new URL("read-together/index.html", root), "utf8"), /skill-search-ui/);
  assert.ok(fs.existsSync(new URL("studio/fluency.html", root)));
});

// ───────── the Studio round trip ─────────
function fakeR2() {
  const files = new Map(); let n = 0;
  const obj = (key) => { const f = files.get(key); return f && { key, etag: f.etag, httpEtag: `"${f.etag}"`, size: f.body.length, body: f.body, json: async () => JSON.parse(f.body), text: async () => f.body }; };
  return { files, async get(k) { return obj(k) ?? null; }, async put(k, body) { const etag = `e${++n}`; files.set(k, { body: String(body), etag }); return { etag }; },
    async list({ prefix }) { return { objects: [...files.keys()].filter((k) => k.startsWith(prefix)).map((k) => ({ key: k, size: 1 })), truncated: false }; } };
}
const env = () => ({ ADMIN_KEY: "secret", CODES: { get: async () => null, put: async () => {}, list: async () => ({ keys: [], list_complete: true }) }, WATCH_MEDIA: fakeR2(),
  ASSETS: { fetch: async (req) => (String(req.url ?? req).endsWith("/data/fluency.json") ? new Response(DATA) : new Response("hub")) } });
const call = (e, method, path, body) => worker.fetch(new Request(`https://angelio.org/api/admin/studio${path}`, { method, headers: { "x-admin-key": "secret" }, body }), e);

test("Studio: the repo copy at first; a bad reading is refused; a save is what the page loads; history keeps the old one", async () => {
  const e = env();
  const first = await (await call(e, "GET", "/fluency")).json();
  assert.equal(first.version, "app");
  assert.equal(first.library.passages.length, doc.passages.length);
  assert.equal((await worker.fetch(new Request("https://angelio.org/api/content/fluency"), e)).status, 404);
  const bad = structuredClone(first.library); bad.passages[0].pages[0] = "The elephant stampeded.";
  const r = await call(e, "POST", "/fluency", JSON.stringify(bad));
  assert.equal(r.status, 400);
  assert.match((await r.json()).errors.join(" "), /elephant/);
  const good = structuredClone(first.library);
  good.passages[0].pages[0] = "The elephant sat on a mat.";
  good.words = { elephant: { spec: "el|e|phant", level: 1, syl: true } };
  good.passages.push({ id: "new-one", level: 1, title: "New", pages: ["Sam sat."] });
  const ok = await (await call(e, "POST", "/fluency?base=app&note=New reading", JSON.stringify(good))).json();
  assert.ok(ok.ok, JSON.stringify(ok));
  const pub = await (await worker.fetch(new Request("https://angelio.org/api/content/fluency"), e)).json();
  assert.equal(pub.passages[0].pages[0], "The elephant sat on a mat.");
  assert.ok(pub.passages.some((p) => p.id === "new-one"));
  assert.equal((await (await call(e, "GET", "/fluency/history")).json()).versions[0].note, "New reading");
  assert.equal(cleanFluency(pub, P).passages.length, good.passages.length);
  // the other documents are untouched
  assert.equal((await worker.fetch(new Request("https://angelio.org/api/content/reading"), e)).status, 404);
});

test("a recorded sound that fails to play is spoken by the voice instead of staying silent", async () => {
  const spoken = [], g = globalThis, realFetch = g.fetch;
  g.Audio = class { play() { setTimeout(() => this.onerror?.(), 0); return Promise.resolve(); } pause() {} };
  g.fetch = async (u) => (String(u).startsWith("/api/clips") ? { ok: true, json: async () => ({ clips: { f: { shh: 1 }, m: {} } }) } : { ok: false });
  g.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  g.speechSynthesis = { cancel() {}, speak(u) { spoken.push(u.text); setTimeout(() => u.onend?.(), 0); } };
  try {
    const { loadClips, say } = await import("../public/read-together/sound.js");
    await loadClips();
    await say({ clip: "shh", text: "sh" });
    assert.deepEqual(spoken, ["sh"]);
  } finally { for (const k of ["Audio", "SpeechSynthesisUtterance", "speechSynthesis"]) delete g[k]; g.fetch = realFetch; }
});

test("days are stamped in the family's own day, not UTC", async () => {
  const { recordReading, defaultState } = await import("../public/read-together/state.js");
  const p = { id: "p", level: 1, pages: ["The cat sat."] };
  const evening = new Date(2026, 11, 19, 21, 30); // 9:30 pm local: in UTC this is already Dec 20 in the US
  const st = recordReading(defaultState(), p, new Set(["cat"]), { now: evening });
  assert.equal(st.words.cat.last, "2026-12-19");
  const done = recordReading(defaultState(), p, new Set(), { now: evening });
  assert.ok(Object.values(done.done ?? {}).every((d) => d === "2026-12-19"));
});
