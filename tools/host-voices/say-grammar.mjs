// Every sentence Grammar's hosts can say, worked out from the question banks (each question always has its choices in the same order, js/marks.js fixedOrder).
// linesOf() → { animal: [sentences] }. The test checks each one is recorded; node tools/host-voices/say-grammar.mjs writes lines-grammar.json for record-app.py.
import fs from "node:fs";
const J = (f) => import(new URL(`../../apps/grammar/public/js/${f}`, import.meta.url).href);
const G = await J("grammar.js"), S = await J("sense.js"), { HOSTS } = await J("things.js"), { spoken } = await J("kit/speech.js"), { splitSentences } = await J("kit/tts.js"), V = await J("kit/vary.js"), { Game, FOLLOWUP_PROMPTS } = await J("game.js"), { aloud, choiceSaid } = await J("aloud.js"), { readText } = await J("senseview.js");
export const FINISH = ["Wow! Your sticker grew into a giant sticker!", "You did it with no mistakes! You got a giant sticker!", "Perfect! Here's a giant sticker!", "You did it! You got a mini sticker. Play again with no mistakes to make it giant!",
  "Nice work! Here's a mini sticker. No mistakes next time makes it giant!", "You did it! No mistakes!", "You did it!"];
/** What the voice is given (cleanText in kit/tts.js), sentence by sentence. */
export const sentences = (text) => splitSentences(aloud(text).replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank").replace(/\bpronouns\b/gi, "pro-nouns").replace(/\bpronoun\b/gi, "pro-noun")
  .replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim()).map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x));

export function linesOf() {
  const out = Object.fromEntries(Object.values(HOSTS).map((h) => [h, new Set()]));
  const P = G.PARTS_OF_SPEECH, cap = (d) => d[0].toUpperCase() + d.slice(1);
  for (const stage of G.STAGES) {
    const L = out[HOSTS[stage.world]], add = (...ts) => { for (const t of ts) if (t) for (const x of sentences(t)) L.add(x); }, say = (...ts) => add(...ts.map((t) => t && spoken(aloud(t))));
    const game = Object.assign(Object.create(Game.prototype), { stage }), intro = G.lessonIntroFor(stage), done = new Set();
    add(intro?.voice);
    for (const m of (intro?.exampleHtml ?? "").matchAll(/data-verb-say="([^"]*)"/g)) add(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
    for (let seed = 1; seed <= 400; seed++) for (const q of G.makeStage(stage, seed)) {
      const id = JSON.stringify([q.key, q.instruction, q.answer, q.choices]); if (done.has(id)) continue; done.add(id);
      const hint = q.hint || P[q.targetPos]?.hint;
      say(q.instruction, game.readAloudText(q), hint, q.clue && `Find ${q.clue}!`, ...Object.values(q.feedback ?? {})); add(game.readAloudText(q), q.spoken);
      // The speakers: beside each choice, and on each word tile.
      if (q.mode !== "proof" && q.subMode !== "proof-meet" || q.dir !== "mark" && q.subMode === "proof-meet") add(...(q.mode === "montessori-intro" ? (q.askType === "name" ? q.choices.map((c) => P[c].name) : []) : (q.choices ?? []).filter((c) => typeof c === "string").map((c) => choiceSaid(c, q))));
      const tiles = q.mode === "order" ? q.scrambled : q.mode === "punct-end" ? String(q.lead).split(/\s+/) : ["fill-blank", "fragment"].includes(q.subMode) ? String(q.subMode === "fragment" ? q.sentence || q.prompt : q.prompt).split(/\s+/).filter((w) => !w.includes("___")) : [];
      add(...tiles.map((w) => w.replace(/[.,!?]/g, "")));
      if (q.mode === "analysis") for (const w of q.words) say(`"${w.word.replace(/[.,!?]/g, "")}" is a ${P[w.pos].name}!`);
      if (q.story) { for (const [day, line] of Object.entries(q.story)) add(line.includes("___") ? `${cap(day)} ${line.split("___")[0].trim()}, what word?` : `${cap(day)} ${line}`); add(...q.choices.map(cap)); }
      if (q.mode === "proof") say("Yes, that's the mistake! Now pick the mark that fixes it.", "I'll show you!", "Not that spot. Read it again slowly. You can tap 💬 to hear it!");
    }
    const w = G.makeStage(stage, 42)[0], meta = P[w.targetPos]; // the "Watch how" page (js/watch.js) always shows deal 42
    if (w.mode === "order") say("Let's put the scrambled words in order. First, look for the word with a capital letter!", ...w.targetWords.map((x, i) => (i ? `Next comes "${x}"!` : `"${x}" starts with a capital letter, so it goes first!`)), `Complete sentence: "${w.spoken}"!`);
    else if (w.mode === "spacing") say("Look how squished these words are! Tap right between the two words to split them apart.", `Ah, so much better! "${w.correct}"`);
    else if (w.mode === "capital-start" || w.mode === "capital-names") say(`Fixed! "${w.correct || w.fixedSentence}"`);
    else if (w.mode === "classify") say(`Let's find the ${meta.name}. ${meta.hint}`, `Found it! "${w.answer}" is the ${meta.name}!`);
    else if (w.mode === "analysis") say("Watch how each word in the sentence gets its own Montessori grammar symbol!", `Every word is matched! "${w.spoken}"`);
    else say(`Here is the question: ${w.instruction}`, `The correct answer is "${String(w.answer).replace(/\*/g, "")}"! ${w.hint}`);
  }
  const plain = (t) => S.plainTitle(t).replace(/_{2,}/g, " blank ").replace(/\s+/g, " ").trim();
  for (const level of S.SENSE_LEVELS) {
    const L = out[HOSTS[level.grade]], say = (...ts) => { for (const t of ts) if (t) for (const x of sentences(spoken(aloud(plain(t))))) L.add(x); }, done = new Set();
    for (let n = 0; n < 3000; n++) for (const q of S.makeSenseRound(level.id)) { // the rounds are dealt at random: 3,000 of them show every question
      const id = `${q.q}|${q.sentence}|${q.answer}`; if (done.has(id)) continue; done.add(id);
      const meta = P[q.pos];
      for (const c of q.choices) for (const x of sentences(choiceSaid(c, q))) L.add(x);
      say(readText(q), q.hint || meta?.hint, ...Object.values(q.feedback ?? {}), `Here's the answer: ${q.answer}${/[.?!]$/.test(q.answer) ? "" : "."} ${q.hint ?? ""}`, q.spoken ?? (q.sentence?.includes("_____") ? S.filled(q) : ""));
    }
  }
  for (const L of Object.values(out)) for (const t of [...FINISH, ...V.PRAISE, ...FOLLOWUP_PROMPTS, "Yes!", "Super!", "Correct!", "Try another choice!", "Read each choice carefully!", "Not quite!", "I'll give you the answer!", "Let's watch how to solve this step by step!"]) for (const x of sentences(spoken(t))) L.add(x);
  return Object.fromEntries(Object.entries(out).map(([h, s]) => [h, [...s].sort()]));
}
if (process.argv[1]?.endsWith("say-grammar.mjs")) {
  const L = linesOf(); fs.writeFileSync(new URL("lines-grammar.json", import.meta.url), JSON.stringify(L, null, 1));
  console.log(Object.entries(L).map(([h, s]) => `${h} ${s.length}`).join(", "), "| all", Object.values(L).reduce((a, s) => a + s.length, 0));
}
