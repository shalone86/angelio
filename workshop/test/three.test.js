// 3D lessons in the Lesson Studio (three/README.md). The first checks need no packages; the ones that read lesson.yml
// need the workshop's own packages (yaml), so the repo-wide npm test skips them and they run on the Mac.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { threeLines, threeSegments, threeQuotes, watchThree } from "../scripts/three-lines.mjs";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const THREE = path.join(ROOT, "three");
const KITS = fs.readdirSync(path.join(THREE, "kits")).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
const hasYaml = await import("yaml").then(() => true, () => false);
const needsYaml = { skip: !hasYaml && "needs the workshop's packages (runs on the Mac)" };

/** core.js and the named kits in a fresh page-like context; its LessonCore. */
function loadCore(kits = [], more = {}) {
  const ctx = { console, Math, JSON, Object, Array, Map, Set, Number, String, Error, Symbol, ...more };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ["core.js", ...kits.map((k) => `kits/${k}.js`)]) vm.runInContext(fs.readFileSync(path.join(THREE, f), "utf8"), ctx, { filename: f });
  return ctx.LessonCore;
}

/** A stand-in for three.js that accepts anything (no drawing): enough to build a set and its props and read their names. */
function fakeThree() {
  const own = new Map();
  return new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.iterator ? function* () {} : k === Symbol.toPrimitive ? () => 0 : own.has(k) ? own.get(k) : (own.set(k, fakeThree()), own.get(k))),
    set: (t, k, v) => (own.set(k, v), true),
    apply: () => fakeThree(),
    construct: () => fakeThree(),
  });
}

const sample = {
  title: "What Is Advent?", slug: "what-is-advent", watch_id: "what-is-advent-3d", stage: { set: "prayer-corner", cast: {} },
  sources: [{ id: "ccc", label: "Catechism", url: "https://www.vatican.va/archive/ENG0015/__P1L.HTM" }],
  sections: [
    { id: "title", hold: 3 },
    { id: "intro", say: "Hi friends. I'm your host." },
    { id: "quote", say: "by sharing in the long preparation", quote: { cite: "Catechism 524" } },
    { id: "comings", say: "How many comings? One, two, or three?", ask: { choose: ["One", { text: "Two", icon: "two" }, "Three"], answer: 2, recap: { say: "How many comings again?" } } },
    { id: "pick", say: "Which one?", ask: { choose: ["A", "B"], answer: 1, recap: { say: "Pick again.", choose: ["X", "Y", "Z"], answer: 3 } } },
    { id: "remember", say: "Let's remember.", recap: "all" },
    { id: "outro", say: "Stay holy, my friends." },
  ],
  claims: [{ says: "Advent gets us ready for two comings.", in: ["comings"], quotes: [{ from: "ccc", cite: "CCC 524", text: "the faithful renew their ardent desire" }] }],
};

test("3D lines: each say and recap line, with its choices and its right answer (counted from 1)", () => {
  const lines = threeLines(sample);
  assert.deepEqual(lines.map((l) => l.name), ["intro", "quote", "comings", "comings-recap", "pick", "pick-recap", "remember", "outro"]);
  const by = Object.fromEntries(lines.map((l) => [l.name, l]));
  assert.equal(by.quote.quote, true);
  assert.equal(by.quote.cite, "Catechism 524");
  assert.deepEqual(by.comings.choices, ["One", "Two", "Three"]);
  assert.equal(by.comings.answer, 2);
  assert.equal(by["comings-recap"].choices, null); // its recap asks the same cards
  assert.equal(by["pick-recap"].answer, 3); // its own cards and answer
  assert.deepEqual(by["pick-recap"].choicePath, ["sections", 4, "ask", "recap", "choose"]);
  const segs = threeSegments(sample);
  assert.deepEqual(segs.map((s) => s.kind), ["intro", "line", "line", "line", "line", "line", "line", "outro"]);
  assert.equal(segs[1].index, 1);
  assert.throws(() => threeLines({ ...sample, sections: [...sample.sections, { id: "intro", say: "Again" }] }), /Two sections/);
});

test("3D lessons: quotes for the quote check, and the Watch & Sing quiz from the questions", () => {
  assert.deepEqual(threeQuotes(sample).map((q) => q.source), [null, "ccc"]);
  const w = watchThree({ lesson: sample, course: { slug: "celebrate-3d", watch: "celebrate" } });
  assert.equal(w.id, "what-is-advent-3d");
  assert.deepEqual(w.sources, [{ label: "Catechism", url: "https://www.vatican.va/archive/ENG0015/__P1L.HTM" }]);
  assert.equal(w.refs.length, w.transcript.length); // for each line of the words, which sources it comes from
  assert.ok(w.refs.every((r) => !r.length)); // a question has no source of its own; the claim's `in:` here is only a question
  const told = watchThree({ lesson: { ...sample, claims: [{ ...sample.claims[0], in: ["intro", "comings"] }] }, course: {} });
  assert.deepEqual(told.refs[0], [0]);       // "intro" is taught by that claim, so its line shows source 1
  assert.ok(told.refs.slice(1).every((r) => !r.length));
  const quiz = w.quiz;
  assert.equal(quiz[0].answer, 1); // Watch & Sing counts from 0
  assert.equal(quiz[0].why, "Advent gets us ready for two comings.");
  assert.deepEqual(quiz[1].choices, ["X", "Y", "Z"]);
  assert.equal(quiz[1].answer, 2);
});

test("source numbers for live lessons: only where the live words are the lesson's own", { skip: needsYaml.skip }, async () => {
  const { addRefs } = await import("../scripts/source-numbers.mjs");
  const lib = { lessons: [{ id: "a", lesson3d: "x", transcript: ["One."], date: "d" }, { id: "b", lesson3d: "x", transcript: ["Old words."] }, { id: "c", transcript: ["One."] }] };
  const made = ["a", "b", "c"].map((id) => ({ id, transcript: ["One."], sources: [{ label: "S", url: "https://s.org/" }], refs: [[0]] }));
  assert.deepEqual(addRefs(lib, made), { changed: ["a"], differ: ["b"] });
  assert.deepEqual(lib.lessons[0], { id: "a", lesson3d: "x", transcript: ["One."], date: "d", sources: made[0].sources, refs: [[0]] });
  assert.equal(lib.lessons[1].refs ?? lib.lessons[2].refs, undefined);
  assert.deepEqual(addRefs(lib, made).changed, []); // a second run changes nothing
});

test("the 3D kits don't take each other's rooms or props", () => {
  const core = loadCore();
  const base = new Set([...Object.keys(core.SETS), ...Object.keys(core.PROPS)]);
  const owner = {};
  for (const k of KITS) {
    const C = loadCore([k]);
    for (const name of new Set([...Object.keys(C.SETS), ...Object.keys(C.PROPS)].filter((n) => !base.has(n)))) {   // (one kit may use a name for a room and for a prop: `found-cross`)
      assert.ok(!owner[name], `"${name}" is in both kits/${owner[name]}.js and kits/${k}.js`);
      owner[name] = k;
    }
  }
  // all of them on one page still works (a lesson may name more than one kit)
  assert.ok(loadCore(KITS).compile);
});

test("metal shines only in its own colors, and every weapon can be carried", () => {
  const { METALS, PROPS } = loadCore(["soldiers"]), metal = new Set(Object.keys(METALS));
  const carried = Object.entries(PROPS).filter(([, p]) => p.gear);
  assert.ok(carried.length >= 25);
  for (const [name, p] of carried) {
    const cells = [...p.vox().m.values()], top = Math.max(...cells.map((c) => c[1]));
    assert.ok(cells.every((c) => /^#[0-9a-f]{6}$/i.test(c[3])), name);
    assert.ok(["weapon", "shield"].includes(p.gear.hand) && p.gear.grip >= 0 && p.gear.grip < top * 0.03, `${name}: held where it is`);
  }
  // no older character may use a metal color by accident: the shine is only for the soldiers made with it (the gold laurel wreath of Rome's rulers, and every crown: CROWNED in tools/char-variation.py)
  const dir = path.join(ROOT, "../hub/public/studio/variations"), soldiers = /^martin-asleep|^(roman-(legionary|centurion|officer|ruler|emperor)|constantine-soldier|martin-(soldier|cloak(-half)?)|gothic-warrior|byzantine-soldier|rus-warrior|crusader-knight|aquino-knight(-blue)?|sultan-guard|plate-knight|joan-armor|spanish-soldier|samurai|winged-hussar|swiss-guard|constantine-voxel|esther|king-david(-staff)?|king-riding|kitchen-chef-elizabeth|magi-(bearded|old|young)|persian-king|saint-helena(-free)?|saint-olga|saint-vladimir|solomon|justinian|king-ethelbert|queen-bertha|rastislav|princess-anna|gregory-prefect|emperor-leo|empress-irene|empress-theodora|boy-emperor)-/;
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith(".vox") && !soldiers.test(n))) {
    const b = fs.readFileSync(path.join(dir, f)), i = b.indexOf("RGBA");
    if (i > 0) for (let k = 0; k < 255; k++) assert.ok(!metal.has("#" + b.subarray(i + 12 + k * 4, i + 15 + k * 4).toString("hex")), f);
  }
});

test("the gold hem of the Virgin Mary's veil turns with her head", needsYaml, async () => {
  const { figureCells } = await import("../scripts/three.mjs"), { splitHead } = loadCore(), eyes = "#2a1a10", gold = (c) => String(c[3]).toLowerCase() === "#ffd75e";
  for (const s of ["mary-idle", "mary-pray", "mary-kneel", "mary-walk"]) for (const f of figureCells(s, { eyes }) ?? []) {
    const { head, neck } = splitHead(f, eyes, 1), locks = head.filter((c) => gold(c) && c[1] <= neck);
    assert.equal(locks.length, 2, s);
  }
});

test("clothes hold still when somebody bobs: his second idle frame is only a dip of the head, or a real movement", needsYaml, async () => {
  const { figureCells } = await import("../scripts/three.mjs"), { onlyBobs, bobInfo } = loadCore(), eyes = "#2a1a10";
  const slugs = [path.join(ROOT, "voxels"), path.join(ROOT, "../hub/public/studio/variations"), path.join(ROOT, "../art/vox")].filter((d) => fs.existsSync(d)).flatMap((d) => fs.readdirSync(d)).filter((f) => /-idle\.vox$/.test(f)).map((f) => f.slice(0, -4));
  let n = 0; const moves = [];
  for (const s of new Set(slugs)) {
    const f = figureCells(s, { eyes, hair: "#5a3a1e", skin: "#e0b48c" }); if (f?.length !== 2) continue;
    const [a, b] = f.map((x) => bobInfo(x, eyes)); if (!a || !b || b.eye >= a.eye) continue;
    n++; if (!onlyBobs(a, b, Math.max(...f[0].map((c) => c[1])) + 0.5 > 12 ? 2 : 1)) moves.push(s);   // these are played as he drew them (a ball in the air), so look at their clothes
  }
  assert.ok(n > 250, `${n} figures`);
  assert.deepEqual(moves.sort(), ["visitor-juggler-idle", "visitor-peddler-idle"]);
});

test("every 3D lesson opens and plays: its words, cues, rooms, marks and props", needsYaml, async () => {
  const { loadLesson } = await import("../scripts/lib.mjs");
  const { playerLesson, readTts, kitNames } = await import("../scripts/three.mjs");
  const dirs = fs.readdirSync(path.join(ROOT, "courses")).flatMap((c) => {
    const d = path.join(ROOT, "courses", c);
    return fs.statSync(d).isDirectory() ? fs.readdirSync(d).map((l) => path.join(d, l)).filter((l) => fs.existsSync(path.join(l, "lesson.yml"))) : [];
  });
  let n = 0;
  const [part, of] = (process.env.LESSON_PART ?? "1/1").split("/").map(Number);   // LESSON_PART=2/8: only every 8th lesson, so eight runs side by side play them all
  for (const dir of dirs.filter((_, i) => i % of === part - 1)) {
    const info = loadLesson(dir);
    if (!info.three) continue;
    n++;
    const where = path.relative(ROOT, dir);
    for (const k of kitNames(info.lesson)) assert.ok(KITS.includes(k), `${where}: no kit "${k}"`);
    const deps = { recording: () => null, ttsUrl: (name) => (fs.existsSync(path.join(dir, "tts", `${name}.m4a`)) ? `tts/${name}.m4a` : null), fileUrl: () => null };
    const { lesson, notes } = playerLesson(info.lesson, readTts(dir), deps, { preview: false });
    assert.deepEqual(notes, [], `${where}: a cue's words aren't in its line`);
    const C = loadCore(kitNames(info.lesson));
    const tl = C.compile(lesson); // throws on a cue word that isn't in the line, a wrong pose, a question with no right answer
    const set = C.SETS[lesson.stage.set]?.(fakeThree(), fakeThree(), lesson.stage);   // the room is built from its spec (table, cast seats)
    assert.ok(set, `${where}: no room "${lesson.stage.set}"`);
    const props = {};
    for (const [name, p] of Object.entries(lesson.stage.props ?? {})) {
      assert.ok(C.PROPS[p.kit], `${where}: prop ${name} has no kit "${p.kit}"`);
      assert.ok(set.marks[p.mark], `${where}: prop ${name} stands on no mark "${p.mark}"`);
      props[name] = C.PROPS[p.kit](fakeThree(), { glow: fakeThree(), Vox: C.Vox, tint: fakeThree(), makeCanvas: fakeThree(), spec: p });
    }
    const cast = [...Object.keys(lesson.stage.cast ?? {}), ...Object.values(lesson.stage.away ?? {}).flatMap((a) => Object.keys(a.cast ?? {}))];
    // in church people never look up (his rule, Dec 19): no head-up cue while the lesson is in a church scene
    {
      let now = 'home';
      const church = (n) => /church/.test(n === 'home' ? (lesson.stage?.set ?? '') : (lesson.stage?.away?.[n]?.set ?? ''));
      for (const sec of lesson.sections ?? []) for (const c of [...(sec.cues ?? []), ...(sec.ask?.recap?.cues ?? [])]) {
        if (c.go) now = c.go;
        for (const v of Object.values(c)) {
          const h = v && typeof v === 'object' ? v.head : null;
          assert.ok(!(church(now) && (/^up/.test(String(h)) || (Array.isArray(h) && h[0] < 0))), `${where}: someone looks up in church (${sec.id})`);
        }
      }
    }
    const marksOf = {};                                   // each person walks on the marks of the scene they're in
    for (const [name, c] of Object.entries(lesson.stage.cast ?? {})) assert.ok(set.marks[c.mark], `${where}: ${name} stands on no mark "${c.mark}"`);
    // away scenes (`stage.away`, cut to with `go:`): their own rooms, shots and parts
    const away = {};
    for (const [name, a] of Object.entries(lesson.stage.away ?? {})) {
      away[name] = C.SETS[a.set]?.(fakeThree(), fakeThree(), a); assert.ok(away[name], `${where}: no room "${a.set}" for away scene ${name}`);
      for (const [pn, p] of Object.entries(a.props ?? {})) {                     // props there, on that scene's marks
        assert.ok(C.PROPS[p.kit], `${where}: prop ${pn} has no kit "${p.kit}"`);
        assert.ok(away[name].marks[p.mark], `${where}: prop ${pn} stands on no mark "${p.mark}" in ${a.set}`);
        props[pn] = C.PROPS[p.kit](fakeThree(), { glow: fakeThree(), Vox: C.Vox, tint: fakeThree(), makeCanvas: fakeThree(), spec: p });
      }
      for (const [cn, c] of Object.entries(a.cast ?? {})) assert.ok(away[name].marks[c.mark], `${where}: ${cn} stands on no mark "${c.mark}" in ${a.set}`);
      for (const cn of Object.keys(a.cast ?? {})) marksOf[cn] = away[name].marks;
    }
    const allProps = { ...(lesson.stage.props ?? {}), ...Object.fromEntries(Object.values(lesson.stage.away ?? {}).flatMap((a) => Object.entries(a.props ?? {}))) };
    const parts = new Set([...Object.keys(set.parts ?? {}), ...Object.values(away).flatMap((a) => Object.keys(a.parts ?? {})),
      ...Object.entries(props).flatMap(([n, p]) => Object.keys(p?.parts ?? {}).map((k) => `${n}.${k}`))]);
    for (const cn of Object.keys(lesson.stage.cast ?? {})) marksOf[cn] = set.marks;
    let here = set;
    for (const c of tl.cues) {
      if (c.go) { here = c.go === "home" ? set : away[c.go]; assert.ok(here, `${where} ${c.from}: no away scene "${c.go}"`); }
      if (c.camera) assert.ok(here.shots[c.camera], `${where} ${c.from}: no camera shot "${c.camera}"`);
      for (const a of cast) if (c[a]?.walk) assert.ok(marksOf[a][c[a].walk], `${where} ${c.from}: ${a} walks to no mark "${c[a].walk}"`);
      for (const v of [].concat(c.show ?? [], c.hide ?? [])) assert.ok(v in allProps || cast.includes(v), `${where} ${c.from}: "${v}" isn't on the stage`);
      for (const v of [].concat(c.light ?? [], c.on ?? [], c.off ?? [])) if (typeof v === "string") assert.ok(parts.has(v), `${where} ${c.from}: no part "${v}"`);
    }
    // his intro and outro end the way he always ends them
    const say = Object.fromEntries(info.lesson.sections.map((s) => [s.id, String(s.say ?? "").trim()]));
    if (say.intro) assert.match(say.intro, /I'm your host Shalone Cason, and let's begin in the name of the Father and of the Son and of the Holy Spirit\.$/, `${where}: intro`);
    if (say.outro) assert.match(say.outro, /Thanks for learning with us\. I've been your host Shalone, and until next time, stay holy, my friends\.$/, `${where}: outro`);
    // the computer voice it has is for the words it has now
    const tts = readTts(dir);
    for (const [name, t] of Object.entries(tts.lines ?? {})) {
      const line = threeLines(info.lesson).find((l) => l.name === name);
      assert.ok(line, `${where}: tts/${name}.m4a is for a line that's gone`);
      assert.ok(fs.existsSync(path.join(dir, "tts", `${name}.m4a`)), `${where}: tts/${name}.m4a is missing`);
    }
  }
  assert.ok(n >= 6, `only ${n} 3D lessons`);
});

test("his recording's words line up with the script; a cue whose words are gone moves to the line's start", needsYaml, async () => {
  const { alignWords, fixCues } = await import("../scripts/three.mjs");
  const w = alignWords("So, Advent gets us ready!", [{ w: "so", start: 0.2, end: 0.4 }, { w: "Advent", start: 0.5, end: 1.0 }, { w: "ready", start: 1.6, end: 2.0 }]);
  assert.deepEqual(w.map((x) => x[2]), ["So,", "Advent", "gets", "us", "ready!"]);
  assert.deepEqual(w[1].slice(0, 2), [0.5, 1]);
  assert.ok(w[2][0] >= 1 && w[3][1] <= 1.6, "the words he skipped share the time between");
  const cues = [{ at: "Advent" }, { at: "second coming" }, { at: "end" }, { at: 2 }];
  const notes = fixCues(cues, w, "Explain");
  assert.equal(notes.length, 1);
  assert.deepEqual(cues.map((c) => c.at), ["Advent", 0, "end", 2]);
});

test("the Script tab's edits change a 3D lesson's line and choices, and never a quotation", needsYaml, async () => {
  const { applyEdits } = await import("../scripts/studio.mjs");
  const YAML = (await import("yaml")).default;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "three-edit-"));
  const src = path.join(ROOT, "courses", "celebrate-3d", "04-christmas", "lesson.yml");
  fs.copyFileSync(src, path.join(dir, "lesson.yml"));
  const before = fs.readFileSync(src, "utf8");
  const line = "Merry Christmas, friends! The Catechism tells us where the King of the world was born.";
  const L0 = YAML.parse(before);
  const asked = L0.sections.find((s) => Array.isArray(s.ask?.choose));
  const choices = asked.ask.choose.map((c, i) => (i === 0 ? "A brand new choice" : typeof c === "string" ? c : c.text));
  assert.deepEqual(applyEdits(dir, [{ section: "lead", text: line }, { section: asked.id, choices }]).length, 2);
  const after = fs.readFileSync(path.join(dir, "lesson.yml"), "utf8");
  const L = YAML.parse(after);
  assert.equal(L.sections.find((s) => s.id === "lead").say, line);
  const first = L.sections.find((s) => s.id === asked.id).ask.choose[0];
  assert.equal(typeof first === "string" ? first : first.text, "A brand new choice");
  if (typeof asked.ask.choose[0] === "object") assert.equal(first.icon, asked.ask.choose[0].icon, "a choice keeps its picture");
  // everything else stays as it was, comments too
  const comments = (t) => t.match(/^\s*#.*$/gm);
  assert.deepEqual(comments(after), comments(before));
  const quote = threeLines(L).find((l) => l.quote);
  assert.throws(() => applyEdits(dir, [{ section: quote.name, text: "Something else" }]), /quotation/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("the lesson animals in core.js match the games' (run node tools/lesson-animals.mjs)", async () => {
  const { withBlock } = await import("../../tools/lesson-animals.mjs");
  const src = fs.readFileSync(path.join(THREE, "core.js"), "utf8");
  assert.equal(withBlock(src), src);
});

test("halo: add gives a saint a halo also when his figure has a little gold trim (Mary's veil), and only one", { skip: !hasYaml }, async () => {
  const { playerLesson, figureCells } = await import("../scripts/three.mjs");
  const gold = (f) => f.filter((v) => String(v[3]).toLowerCase() === "#ffd75e").length;
  if (!figureCells("mary-idle", { eyes: "#2a1a10" })) return;   // his library isn't on this computer
  const cells = (figure) => playerLesson({ title: "t", slug: "t", stage: { set: "void", cast: { m: { body: "woman", figure, halo: "add", look: { eyes: "#2a1a10" } } } }, sections: [] }, {}, { recording: () => null }).lesson.stage.cast.m.cells;
  for (const f of cells("mary-idle")) assert.ok(gold(f) >= 30, "Mary has a halo");
  const risen = figureCells("jesus-risen-idle", { eyes: "#2a1a10" });
  cells("jesus-risen-idle").forEach((f, i) => assert.equal(gold(f), gold(risen[i]), "his own halo stays as it is"));
});

test("every thumbnail of a 3D series has the same background (his rule, Dec 22)", () => {
  for (const c of fs.readdirSync(path.join(ROOT, "courses")).filter((d) => d.endsWith("-3d"))) {
    const dir = path.join(ROOT, "courses", c), seen = new Map();
    for (const l of fs.readdirSync(dir)) {
      const f = path.join(dir, l, "lesson.yml"); if (!fs.existsSync(f)) continue;
      const bg = /^  bg: (\[[^\]]*\])/m.exec(fs.readFileSync(f, "utf8"))?.[1]; if (bg) seen.set(bg, l);
    }
    assert.ok(seen.size <= 1, `${c}: ${[...seen].map(([bg, l]) => `${l} ${bg}`).join("; ")}`);
  }
});

test("every course party: its loop is a whole number of the song's rounds, everybody ends where they began, and it is never sent as a lesson", needsYaml, async () => {
  const { parse } = await import("yaml"), { kitNames } = await import("../scripts/three.mjs"), all = fs.readdirSync(path.join(ROOT, "courses")).map((c) => path.join(ROOT, "courses", c, "party/lesson.yml")).filter((f) => fs.existsSync(f));
  assert.ok(all.length);
  for (const file of all) {
  const party = parse(fs.readFileSync(file, "utf8"));
  assert.equal(party.kind, "party");
  assert.ok(!party.watch_id && !party.number && party.status !== "reviewed");
  assert.match(fs.readFileSync(path.join(ROOT, "scripts/send-to-angelio.mjs"), "utf8"), /kind === 'party'\) throw/);
  const L = loadCore(kitNames(party)), set = L.SETS[party.stage.set](fakeThree(), fakeThree(), party.stage), lp = party.sections.at(-1).loop, tl = L.compile(party);
  const casts = [1, 2, 3].map((n) => Object.fromEntries(Object.entries(party.stage.cast).filter(([, c]) => (c.stars || 1) <= n)));   // it grows with the child's stars
  assert.ok(Object.keys(casts[0]).length < Object.keys(casts[1]).length && Object.keys(casts[1]).length < Object.keys(casts[2]).length, "more people with more stars");
  for (const n of [1, 2]) { const st = { ...party.stage, stars: n, cast: casts[n - 1] }; assert.doesNotThrow(() => L.SETS[st.set](fakeThree(), fakeThree(), st), `${file} with ${n} stars`); }
  assert.ok(Math.abs(tl.loop.t1 - tl.loop.t0 - (lp.beats * 60) / lp.bpm) < 1e-6);
  const song = fs.readFileSync(path.join(THREE, "music.js"), "utf8").match(new RegExp(`"${lp.song}"[\\s\\S]{0,400}?bpm: (\\d+)`));
  assert.equal(lp.bpm, Number(song[1]));
  for (const [name, c] of Object.entries(party.stage.cast)) {
    const P = L.party.plan(c, set.marks, set.solids, lp.beats), at = (b) => { const s = {}; L.party.dance(s, P, b, 50 + (b * 60) / lp.bpm, lp.bpm, c, { group: { id: 3 } }, false); return s; };
    assert.deepEqual([...P.end], [...set.marks[c.mark].pos], `${name} ends where the round begins`);
    for (const g of P) if (g.what === "go") assert.ok(((1.1 * 60) / lp.bpm + g.len / g.speed) * (lp.bpm / 60) < g.b1 - g.b0 - 1.4, `${name} has time to walk to ${g.arg} (${g.b0})`);
    let was = at(lp.beats - 0.02);
    for (let b = 0; b < lp.beats; b += 0.02) { const s = at(b), d = Math.hypot(s.pos[0] - was.pos[0], s.pos[1] - was.pos[1], s.pos[2] - was.pos[2]); assert.ok(d < 0.03, `${name} jumps ${d.toFixed(3)} m at beat ${b.toFixed(2)}`); assert.ok(Math.abs(Math.sin((s.face - was.face) / 2)) < 0.06, `${name} turns too fast at beat ${b.toFixed(2)}`); was = s; }
  }
  }
});

test("every lesson of a course with shelves stands on one shelf, and each shelf has its party", () => {
  const root = path.join(ROOT, "courses");
  for (const c of fs.readdirSync(root)) {
    const f = path.join(root, c, "course.yml"); if (!fs.existsSync(f)) continue; const shelves = [...fs.readFileSync(f, "utf8").matchAll(/^ {2}- \{ watch: .*?(?:party: ([\w-]+), )?lessons: \[([\d, ]+)\] \}$/gm)].map((m) => ({ party: m[1], lessons: m[2].split(",").map(Number) })); if (!shelves.length) continue;
    const all = shelves.flatMap((s) => s.lessons); assert.equal(new Set(all).size, all.length);
    for (const d of fs.readdirSync(path.join(root, c))) { const y = path.join(root, c, d, "lesson.yml"), n = fs.existsSync(y) && fs.readFileSync(y, "utf8").match(/^number: *(\d+)/m)?.[1]; if (n) assert.ok(all.includes(Number(n)), `${c}/${d}: add ${n} to shelves in course.yml`); }
    for (const s of shelves) if (s.party) assert.match(fs.readFileSync(path.join(root, c, s.party, "lesson.yml"), "utf8"), /^kind: party$/m);
  }
});

test("people build only the poses they take (his TV, Dec 26, 2026: \"pressing play takes so long\")", () => {
  const src = fs.readFileSync(path.join(THREE, "core.js"), "utf8");
  assert.equal(src.split("uses: usesOf(name, c)").length - 1, 2, "the main scene's people and the away scenes'");
  const keys = src.match(/const placeKey = (\(x, y, z\) => .*?);\n/)[1], K = new Function(`return ${keys}`)(), seen = new Set();
  for (let x = -12; x <= 12; x += 0.5) for (let y = -3; y <= 40; y += 0.5) for (let z = -12; z <= 12; z += 0.5) seen.add(K(x, y, z));
  assert.equal(seen.size, 49 * 87 * 49, "no two places share a number");
});

test("the voice comes a section at a time, and nothing waits for the whole lesson", () => {
  const src = fs.readFileSync(path.join(THREE, "player.js"), "utf8");
  assert.match(src, /makeVoice\(i, i\)/); assert.doesNotMatch(src, /await voiceReady/);
});

test("every teaching lesson has a host whose mouth moves as the lesson is told (his note, Dec 26, 2026)", needsYaml, async () => {
  const { parse } = await import("yaml"), dir = path.join(ROOT, "courses"), core = fs.readFileSync(path.join(THREE, "core.js"), "utf8");
  const marks = new RegExp(core.match(/const storyteller = .*?\/(\^\(host\|[^/]*\$)\/\.test/)[1]);
  for (const c of ["believe-3d", "celebrate-3d", "pray-3d", "live-3d", "history-3d", "history-middle-3d", "history-missions-3d"]) for (const d of fs.readdirSync(path.join(dir, c))) {
    const f = path.join(dir, c, d, "lesson.yml"); if (!fs.existsSync(f)) continue;
    const cast = parse(fs.readFileSync(f, "utf8")).stage?.cast || {};
    assert.ok(Object.values(cast).some((p) => marks.test(p.mark || "")), `${c}/${d}: nobody on the host's mark`);
  }
});

test("gray spots in the hosts' hair and beard go with the head (his note, Dec 26, 2026)", needsYaml, async () => {
  const { figureCells } = await import("../scripts/three.mjs"), { splitHead } = loadCore(), look = { hair: "#0e0c0d", eyes: "#120d0b", skin: "#94694e" };
  const gray = (c) => ["#75716f", "#4e4b4a", "#8f8b8c", "#5f5b5d", "#2c292b"].includes(String(c[3]).toLowerCase());
  for (const who of ["host-dad-idle", "host-mom-idle"]) for (const f of figureCells(who, look)) {
    const { head, body } = splitHead(f, look.eyes, 1, look.hair);
    assert.ok(head.some(gray), who); assert.equal(body.filter(gray).length, 0, `${who}: a gray spot stays on the clothes`);
  }
});

test("whoever sings (`sing:`) and whoever speaks (`voices:`) is in the lesson", { skip: !hasYaml && "needs the workshop's packages" }, async () => {
  const YAML = await import("yaml"), root = path.join(ROOT, "courses");
  for (const c of fs.readdirSync(root).filter((x) => x.endsWith("-3d"))) for (const d of fs.readdirSync(path.join(root, c))) {
    const f = path.join(root, c, d, "lesson.yml"); if (!fs.existsSync(f)) continue;
    const L = YAML.parse(fs.readFileSync(f, "utf8")), people = new Set([L.stage, ...Object.values(L.stage?.away || {})].flatMap((s) => Object.keys(s?.cast || {})));
    for (const s of L.sections || []) {
      for (const q of s.cues || []) for (const n of [].concat(q.sing ?? [])) if (n !== true && n !== "none") assert.ok(people.has(n), `${c}/${d} ${s.id}: "sing" names ${n}`);
      for (const n of Object.values(s.voices || {})) assert.ok(L.voice.cast?.[n], `${c}/${d} ${s.id}: no voice for ${n}`);
    }
  }
});

test("a TV's picture gets as sharp as it can keep up with, and no sharper", () => {
  const { pace } = loadCore([], { devicePixelRatio: 2 }), room = { traverse() {} }, three = { BasicShadowMap: 0, PCFSoftShadowMap: 2 };
  const run = (costOf) => {                                             // a TV of 60 beats a second whose picture takes costOf(lines) ms
    let h = 0, changes = 0; const r = { shadowMap: {}, debug: {} }, p = pace(three, r, { tv: true, changed: () => { h = p.ratio(540, 2) * 540; changes++; } }); h = p.ratio(540, 2) * 540;
    let now = 0; for (let i = 0; i < 12000; i++) { now += 1000 / 60; if (p.ready(now, room)) now += Math.max(0, Math.ceil(costOf(h) / (1000 / 60)) - 1) * (1000 / 60); }
    return [h, changes, r.shadowMap.enabled];
  };
  assert.deepEqual(run(() => 9), [1080, 2, true], "a quick TV: full HD");
  assert.deepEqual(run((h) => (h > 800 ? 60 : 20)), [720, 2, true], "tries sharper once, comes back, and stays");
  assert.equal(run((h) => (h * h) / 4000)[0], 432, "a weak one goes all the way down");
  assert.equal(run(() => 90)[0], 720, "slow whatever the picture: it stays as sharp as it began");
});

test("a halo's hidden shape stays behind its light, or every halo is gone (Dec 27)", () => {
  const src = fs.readFileSync(new URL("../three/core.js", import.meta.url), "utf8"), f = src.slice(src.indexOf("function haloLight("), src.indexOf("function haloLight(") + 3500);
  const [shape, light] = [...f.matchAll(/polygonOffsetUnits: (\d+)/g)].map((m) => +m[1]);
  assert.ok(shape > light, `shape ${shape}, light ${light}`);
});
