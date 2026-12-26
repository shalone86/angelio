// Every sentence Regroup's hosts can say: plays every question of every set round (js/math.js ROUNDS) with no screen, right and wrong, with the blocks and without,
// and every way a line can be put (js/ways.js). linesOf() → { animal: [sentences] }. The test checks each one is recorded; run it to write lines-regroup.json.
import fs from "node:fs";
const J = (f) => import(new URL(`../../apps/regroup/public/js/${f}`, import.meta.url).href);
const M = await J("math.js"), SE = await J("sense.js"), E = await J("estimate.js"), { HOSTS } = await J("things.js"), { splitSentences } = await J("kit/tts.js"), { spoken } = await J("spoken.js"), V = await J("kit/vary.js"), { Game } = await J("game.js"), { Quick } = await J("quick.js"), { Meet } = await J("meet.js"),
  L = await J("lessons.js"), EL = await J("estlessons.js"), { setRound, hintOf, sayable, answerVoice, GOOD } = await J("senseview.js"), EV = await J("estview.js");
const FINISH = ["Wow! Your sticker grew into a giant sticker!", "You did it with no mistakes! You got a giant sticker!", "Perfect! Here's a giant sticker!", "You did it! You got a mini sticker. Play again with no mistakes to make it giant!",
  "Nice work! Here's a mini sticker. No mistakes next time makes it giant!", "You did it! No mistakes!", "You did it!"];
export const sentences = (text) => splitSentences(String(text ?? "").replace(/_{2,}/g, "blank").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim()).map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x));
// A line with several ways in it is written \x01one\x02another\x03 while it plays, and opened into all of them here.
const open = (t) => { const m = t.match(/\x01([^\x01\x03]*)\x03/); return m ? m[1].split("\x02").flatMap((w) => open(t.slice(0, m.index) + w + t.slice(m.index + m[0].length))) : [t]; };
// A stand-in for anything on the screen: it can be called, read and set, and nothing happens.
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.iterator ? function* () {} : k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : k === "length" ? 0 : k === "finished" ? Promise.resolve() : nothing), set: () => true, apply: () => nothing, construct: () => nothing });

/** Plays one question: `right` answers it right, `alt` types just the ones digit when that's allowed. Every line goes to add(). */
async function play(Kind, args, { right, alt = false, blocks = true }, add) {
  const els = { bubble: nothing, board: nothing, dock: nothing }, k = class extends Kind {};
  Object.assign(k.prototype, {
    async say(t, { aloud = t } = {}) { add(aloud); }, dock() {}, async wait() {}, paint() {}, build(L) { this.L = L; this.board = nothing; }, setActive(i) { this.active = i; }, async mergeCol() {},
    async choice(o, correct, wrongMsg, aloud = wrongMsg) { if (!right) add(aloud); return right; },
    async numberPad({ correct, alt: a, hint }) { add(hint); add(`It's ${correct}. Let's write it in!`); return alt && a !== null && a !== undefined ? a : correct; },
    async askNumber({ correct, hint }) { add(hint); add(`It's ${correct}. Let's write it in!`); return correct; },
    async choose(o) { return right ? this.want : o.find((x) => x.value !== this.want).value; },
    async input() { return right ? "points" : "right"; },
    async tapOn(_, wrong) { add(wrong); }, async action() {}, async button() {}, q: () => nothing, cell: () => nothing, tray: () => nothing, srcCell: () => nothing, mount() { this.root = nothing; },
    async tradeUp() {},
    async takeAway(i, n) { add(`Take away ${this.cnt(n, i)}. Then tap Done!`); add("Oops! Count carefully and try again!"); },
  });
  if (Kind !== Game) k.prototype.lane = () => nothing;
  const game = new k(...args(els));
  if (Kind === Game) { game.lane = new Proxy({}, { get: () => nothing }); game.boardEl = nothing; game.blocks = blocks; }
  if (Kind === Quick) { game.want = game.it.type === "need" ? M.tradeWhy(game.it).need : null; game.els.board = nothing; }
  if (Kind === Meet) { const step = game.decide, quiz = game.quiz; game.decide = function (t) { this.want = t.yes; return step.call(this, t); }; game.quiz = function (a, t, v, n) { this.want = v; return quiz.call(this, a, t, v, n); }; }
  if (!(await game.run())) throw new Error("a question stopped early");
}

export async function linesOf(rounds = M.ROUNDS) {
  const out = Object.fromEntries(Object.values(HOSTS).map((h) => [h, new Set()])), keep = { setTimeout: globalThis.setTimeout, document: globalThis.document };
  globalThis.__angelioWays = (o) => `\x01${o.join("\x02")}\x03`; globalThis.document = nothing; globalThis.getComputedStyle ??= () => nothing; globalThis.requestAnimationFrame ??= (f) => f(); globalThis.setTimeout = (f) => { queueMicrotask(f); return 0; };
  try {
    for (const stage of M.STAGES) {
      const seen = new Set(), S = out[HOSTS[stage.world]], put = (t) => { for (const x of open(spoken(t))) for (const y of sentences(x)) S.add(y); }, add = (t) => { if (t && !seen.has(t)) { seen.add(t); put(t); } };
      for (const x of sentences(L.introFor(stage).voice)) S.add(x);
      if (stage.kind === "meet") { for (const right of [true, false]) await play(Meet, (els) => [stage, els], { right }, add); continue; }
      const items = Array.from({ length: rounds }, (_, n) => M.makeStage(stage, n + 1)).flatMap((r) => r.map((it, index) => [it, index]));
      for (const [it, index] of items) for (const right of [true, false]) {
        if (["need", "missing", "add3", "align"].includes(it.type)) await play(Quick, (els) => [it, els, { index }], { right }, add);
        else for (const blocks of [true, false]) await play(Game, (els) => [it, els, { index }], { right, blocks, alt: !right }, add);
      }
      if (M.WATCH_KINDS.includes(stage.kind)) {
        const shown = stage.kind === "zeros" ? [M.zeroExampleFor(stage)] : [M.exampleFor(stage), ...(M.hasZeroDemo(stage) ? [M.zeroExampleFor(stage)] : [])];
        for (const it of shown) await play(Game, (els) => [it, els, { auto: true }], { right: true }, add);
        add("Now a tricky one! Watch out for a zero."); add("Now it's your turn!");
      }
    }
  } finally { delete globalThis.__angelioWays; globalThis.setTimeout = keep.setTimeout; if (keep.document) globalThis.document = keep.document; else delete globalThis.document; }
  for (const level of E.EST_LEVELS) {
    const S = out[HOSTS[level.grade]], add = (...ts) => { for (const t of ts) for (const y of sentences(t)) S.add(y); };
    add(EL.estIntro(level).voice, "Now it's your turn!", "Here's the answer.", ...EV.GOOD, ...EL.demoFrames(level).map((f) => f.say));
    for (let n = 1; n <= rounds; n++) for (const q of E.makeEstLevel(level, n)) add(q.say, q.hint, q.explainSay);
  }
  for (const level of SE.SENSE_LEVELS) {
    const S = out[HOSTS[level.grade]], voiceOf = (t, own) => own ?? (level.kind ? sayable(t) : t), add = (...ts) => { for (const t of ts) for (const y of sentences(t)) S.add(y); };
    add(L.senseIntro(level).voice, "Here's the answer.", ...GOOD);
    for (let n = 1; n <= rounds; n++) for (const q of setRound(level, n)) { add(voiceOf(q.ask, q.askSay), voiceOf(hintOf(q)), answerVoice(level, q)); if (["words", "compare"].includes(q.show.kind)) add(SE.words(q.show.kind === "compare" ? q.show.left.value : q.show.value ?? q.n)); }
  }
  for (const S of Object.values(out)) for (const t of [...FINISH, ...V.LEAD_INS, ...V.PRAISE, ...V.TRY_AGAIN]) for (const x of sentences(t)) S.add(x);
  return Object.fromEntries(Object.entries(out).map(([h, s]) => [h, [...s].sort()]));
}
if (process.argv[1]?.endsWith("say-regroup.mjs")) {
  const X = await linesOf(+process.argv[2] || M.ROUNDS); if (!process.argv[2]) fs.writeFileSync(new URL("lines-regroup.json", import.meta.url), JSON.stringify(X, null, 1));
  console.log(Object.entries(X).map(([h, s]) => `${h} ${s.length}`).join(", "), "| all", Object.values(X).reduce((a, s) => a + s.length, 0));
}
