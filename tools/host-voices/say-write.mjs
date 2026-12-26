// Every sentence the hosts of Writing can say: every lesson card, question, hint, answer, choice, tile and message (its questions are a fixed set, so
// this is all of them). What a child types is read by the usual voice. linesOf() → { animal: [sentences] }; the test checks each one is recorded; run it to write lines-write.json.
import fs from "node:fs";
const R = "../../apps/write/public/js/", J = (f) => import(new URL(R + f, import.meta.url).href), SRC = (f) => fs.readFileSync(new URL(R + f, import.meta.url), "utf8");
const M = await J("writing.js"), { todoVoice, aloud } = await J("writing-check.js"), { HOSTS } = await J("things.js"), T = await J("kit/tts.js"), { splitSentences } = T, V = await J("kit/vary.js"), P = await J("proof.js");
export const FINISH = [...fs.readFileSync(new URL(`${R}kit/ui.js`, import.meta.url), "utf8").matchAll(/"([^"\n]*(?:giant sticker|mini sticker|You did it)[^"\n]*)"/g)].map((m) => m[1]);
export const sentences = (text) => splitSentences(aloud(text).replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank").replace(/\bpronoun(s?)\b/gi, "pro-noun$1").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim()).flatMap((x) => (x.includes("{{") ? T.speechPieces(x).filter((p) => p.text && !p.clip).map((p) => p.text) : [x])).map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x) && !/^[A-Za-z][.!?]?$/.test(x));
const strip = (t) => t.replace(/[.,!?]+$/, ""), attrs = (html) => [...String(html ?? "").matchAll(/data-say-row="([^"]*)"/g)].map((m) => m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
// messages with nothing of the child's in them, straight from the code
const said = [...SRC("app.js").matchAll(/ctx\.tell\("([^"\n]+)"(?:, "([^"\n]+)")?/g)].flatMap((m) => [m[2] ?? m[1]]);
const checks = [...SRC("writing-check.js").matchAll(/(?:msg|voice|failMsg|DIRECTIONS_\w+)(?::| =) (?:rules\.\w+ \?\? )?"([^"\n]+)"(?!,\s*voice:)/g)].map((m) => m[1]);
const stuck = [...SRC("stuck.js").matchAll(/"([^"\n]{20,})"/g)].map((m) => m[1]).filter((x) => !/here…$/.test(x));
const typed = ["the whole sentence again, the right way", "the two sentences as one new sentence", "the whole new sentence"].flatMap((w) => [`Your turn! Type ${w}, on the keyboard.`, `Use the keyboard to write ${w}.`]);
const board = (q) => q.base ? q.base.join(" ") : q.paper ? [q.paper.date, q.paper.greeting, q.paper.body, q.paper.closing, q.paper.signature].filter(Boolean).join(". ")
  : q.envelope ? [q.envelope.name, q.envelope.street, q.envelope.city].join(". ") : q.text ? [q.text, q.todo && todoVoice(q.todo)].filter(Boolean).join("\n") : q.say; // boardVoiceText in app.js
export function linesOf() {
  T.setClips(() => "x"); // the letter sounds are recordings
  const out = Object.fromEntries(Object.values(HOSTS).map((h) => [h, new Set()]));
  for (const l of M.LEVELS) {
    const S = out[HOSTS[l.grade]], add = (...ts) => { for (const t of ts) for (const x of sentences(t)) S.add(x); };
    add(l.say, ...attrs(l.example), "Tap the glowing key to start.", ...typed, ...stuck, ...said, ...checks, "Check the spelling, or use a word you know.", "Check the spelling, or use words you know.", "It's a label, not part of the sentence!", "Take one out!", "Use a word that tells something!", "Listen to what you wrote:", "Here's a sample sentence:");
    for (let k = 1; k <= 60; k++) for (const q of M.makeLevel(l, k)) one(q); // (proof cards are built from banks)
    for (const it of l.items) one({ ...it, type: it.type ?? l.kind });
    function one(q) {
      const r = q.rules ?? {}, d = q.prefill ?? "", min = r.minWords ?? 5;
      add(q.say, q.hint, q.why, board(q), q.title, `Here's the answer. ${q.why}`, `Which mark means that? ${q.hint}`, `The right parts stay! ${q.hint}`, `The right words stay! ${q.hint}`, `The right letters stay! ${q.hint}`, `That sentence fits the topic! ${q.hint}`);
      add(...(q.choices ?? []).filter((c) => !P.MARKS[c]), ...(q.steps ?? []), ...(q.labels ?? []), ...(q.sentences ?? []));
      for (const w of q.words ?? []) add(strip(w));
      if (q.type === "build") add(`Here's the sentence: ${q.why}`); if (q.type === "order") add(`Here's the order. ${q.why}`);
      if (q.type === "tap-sentence") add(`${q.title}. ${q.sentences.join(" ")}`, q.say.replace(/^Find the mistake\.\s*/, "")); if (q.type === "proof") add(q.say.replace(/^Find the mistake\.\s*/, ""));
      if (q.type === "type-word") { add(q.text.replace("___", q.answer), `Here's the word: ${q.why}`); }
      if (q.type === "type-sentence") add(q.model, `Here's one great way to write it. ${q.answer}`);
      if (q.type === "write-free") { add(`Here's a sample sentence: ${q.sample}`, r.copyMsg, r.topicMsg, r.skillMsg, `Write a full sentence (at least ${min} words).`, r.maxWords && `Keep it to one clear sentence (${r.maxWords} words or fewer).`, r.avoidWord && `Show it with sights, sounds, or actions instead of using the word "${r.avoidWord}"!`); for (const g of r.groups ?? []) add(g.failMsg); }
    }
  }
  for (const S of Object.values(out)) for (const t of [...FINISH, ...V.LEAD_INS, ...V.PRAISE, ...V.TRY_AGAIN]) for (const x of sentences(t)) S.add(x);
  return Object.fromEntries(Object.entries(out).map(([h, s]) => [h, [...s].sort()]));
}
if (process.argv[1]?.endsWith("say-write.mjs")) {
  const L = linesOf(); fs.writeFileSync(new URL("lines-write.json", import.meta.url), JSON.stringify(L, null, 1));
  console.log(Object.entries(L).map(([h, l]) => `${h} ${l.length}`).join(", "), "| all", Object.values(L).reduce((a, l) => a + l.length, 0));
}
