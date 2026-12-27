#!/usr/bin/env node
// Every line Watch & Sing's pages say, put together by the page's own code: tools/host-voices/lines-watch.json, { calm: { id: words }, excited: { id: words } }.
//   node tools/host-voices/collect-watch.mjs [library.json]   (default: angelio.org/watch/data/library.json)
// Then: ~/catechism-voices/.venv/bin/python tools/host-voices/record-watch.py <folder>, which leaves <folder>/calm and /excited for tools/main-voice.mjs: they join Dad's copied voice.
// Run it again when a course, a season line or a classic quiz changes; only new lines are recorded.
import fs from "node:fs";
import path from "node:path";
const J = path.join(import.meta.dirname, "../../apps/watch/public/js"), from = process.argv[2];
const LIB = from ? JSON.parse(fs.readFileSync(from, "utf8")) : await fetch("https://angelio.org/watch/data/library.json", { headers: { "User-Agent": "angelio-lesson-studio/1.0" } }).then((r) => r.json());
const [{ spoken, answerText }, { splitSentences, lineId }, V, { SEASONS }, { HISTORY }, { SAINTS }, { CLASSIC }, { resultLine }, { leftLine }, say] = await Promise.all(
  ["quiz.js", "kit/tts.js", "kit/vary.js", "season.js", "history.js", "saints.js", "classic.js", "search.js", "party.js", "kit/speech.js"].map((f) => import(`${J}/${f}`)));
// the words alone: "Great job!" and "great job." are one recording (the same as lineKey in kit/tts.js)
const hostId = (text) => lineId(String(text ?? "").toLowerCase().replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim().replace(/[.!?…:,\s]+$/, ""));
const calm = new Map(), excited = new Map(), add = (text, to = calm) => { for (const s of splitSentences(say.spoken(text))) { const t = s.trim(); if (/[\p{L}\p{N}]/u.test(t) && !calm.has(hostId(t)) && !excited.has(hostId(t))) to.set(hostId(t), t); } };
// praise and good news, in the happy voice
const APP = fs.readFileSync(`${J}/app.js`, "utf8"), UI = fs.readFileSync(`${J}/kit/ui.js`, "utf8"), strings = (s) => [...s.matchAll(/"((?:[^"\\]|\\.)+)"/g)].map((m) => JSON.parse(m[0])), block = (src, a, b) => { const i = src.indexOf(a); if (i < 0) throw new Error(`gone from the page: ${a}`); return src.slice(i, src.indexOf(b, i)); };
for (const t of V.PRAISE) add(t, excited);
for (const t of strings(block(UI, "const spokenLine = byStars", "app.innerHTML")).filter((x) => / /.test(x))) add(t, excited);
for (const t of strings(block(APP, "const SONG_STAR", ";"))) add(t, excited);
for (const t of strings(block(APP, "const JUST_WATCHED", "};"))) add(t, excited);
add("Great watching! Ready for the quiz?", excited);
// pages
const L = block(APP, "const LISTS", "\n};");
for (const m of L.matchAll(/title: "([^"]+)"/g)) add(`All the ${m[1].toLowerCase()}.`);
for (const s of [HISTORY, SAINTS, CLASSIC]) add(`${s.title}. ${s.blurb}`);
for (const c of [...LIB.courses, { title: "The Modern Church" }]) add(`${c.title}.`);
for (const s of Object.values(SEASONS)) s.lines.forEach((t) => add(t));
for (const p of LIB.people) add(`Songs with ${p.name}.`);
for (let n = 0; n <= 60; n++) { add(`${n} lessons.`); add(resultLine(n)); }
for (let n = 1; n <= 30; n++) add(`The party opens when you have watched every lesson. ${leftLine(n)}`);
for (const t of strings(block(APP, "const NOT_YET", "\n};")).filter((x) => !/^▶/.test(x))) add(t);
for (const m of APP.matchAll(/const line = "([^"]+)"/g)) add(m[1]);
// the classic videos' quizzes
for (const t of V.LEAD_INS) add(t);
for (const t of V.TRY_AGAIN) add(`${t} Think about the video.`);
add("Here's the answer.");
for (const l of LIB.lessons) if (l.quiz && !l.lesson3d) for (const q of l.quiz) {
  add(spoken(q)); if (q.why) add(q.why);
  if (q.type === "choice" || q.type === "blank") add(`${answerText(q)}.`);
  for (const t of q.type === "blank" ? q.words : q.type === "order" ? q.items : q.type === "match" ? q.pairs.flat() : []) add(t);
}
const out = { calm: Object.fromEntries(calm), excited: Object.fromEntries(excited) };
fs.writeFileSync(path.join(import.meta.dirname, "lines-watch.json"), JSON.stringify(out, null, 1) + "\n");
console.log(calm.size, "calm,", excited.size, "excited,", Math.round([...calm.values(), ...excited.values()].join("").length / 1000), "thousand letters");
