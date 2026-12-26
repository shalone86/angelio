// Every line the hosts of Letter Lane (letters), Read Aloud (read) and Spelling (spell) can say. The hints, answers and "not that one" lines are taken from
// each app's own js/app.js, so they can't drift apart. Letter sounds ({{sss}}) and recorded sound-outs stay the family's own recordings: a host reads only the
// words around them. Word parts ("sev · en") stay with the usual voice too. A single word tapped inside a sentence or a story is said by the usual voice (they are thousands). linesOf(app) → { animal: [lines] }; each app's test checks every one is recorded. node tools/host-voices/say-reading.mjs <letters|read|spell>
import fs from "node:fs";
const CLIPS = JSON.parse(fs.readFileSync(new URL("sounds-recorded.json", import.meta.url))); // which sounds the family has recorded (/api/clips)
const LETTERS_ONLY = /^(?:[A-Za-z]{1}(?:,? |[.!?]*$))+$/; // a lone letter or a spelled-out word ("B, A, G."): never a computer-made host voice
export async function linesOf(app) {
  const R = new URL(`../../apps/${app}/public/js/`, import.meta.url).href, J = (f) => import(R + f), src = fs.readFileSync(new URL(R + "app.js"), "utf8");
  const T = await J("kit/tts.js"), V = await J("kit/vary.js"), { HOSTS } = await J("things.js"), out = Object.fromEntries(Object.values(HOSTS).map((h) => [h, new Set()]));
  let bit = false; T.setClips((s) => (CLIPS.includes(s) ? "x" : ((bit = true), null))); // bit: a word part nobody recorded T.setLineClips?.(() => null);
  const clean = (t) => String(t ?? "").replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank").replace(/\bpronoun(s?)\b/gi, "pro-noun$1").replace(/\s+/g, " ").trim();
  const fn = (name) => { const i = src.indexOf(`function ${name}(`); return i < 0 ? "" : src.slice(i, src.indexOf("\n}\n", i) + 2); }, line = (re) => src.match(re)?.[0] ?? "";
  const ui = fs.readFileSync(new URL(R + "kit/ui.js"), "utf8"), FINISH = [...ui.matchAll(/"([^"\n]*(?:giant sticker|mini sticker|You did it)[^"\n]*)"/g)].map((m) => m[1]);
  let add; const common = () => { add(...FINISH, ...V.LEAD_INS, ...V.PRAISE, ...V.TRY_AGAIN, "Here's the answer."); };
  const to = (grade) => { const S = out[HOSTS[grade]]; add = (...ts) => { for (const t of ts) if (t) for (const sent of T.splitSentences(clean(t))) { bit = false; const parts = [...sent.matchAll(/[^\s:]+(?: · [^\s]+)+/g)].flatMap((m) => m[0].replace(/[.!?]$/, "").split(" · ")), pcs = T.speechPieces(sent); if (bit) continue; for (const p of pcs) if (!parts.includes(p.text) && !LETTERS_ONLY.test(p.text) && p.text && !p.clip && /[\p{L}\p{N}]/u.test(p.text)) S.add(p.text.replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim()); } }; };
  if (app === "spell") {
    const M = await J("spelling.js"), plain = (h) => String(h).replace(/<[^>]+>/g, ""), rounds = (l) => M.setRounds(l) || 300;
    const { hintFor, rightLine } = new Function("letterNames", "plain", `${line(/const NTH = .*;/)}\n${line(/const ONE = .*;/)}\n${line(/const markSounds = .*;/)}\n${fn("hintFor")}\n${fn("rightLine")}\nreturn { hintFor, rightLine };`)(M.letterNames, plain);
    for (const l of M.LEVELS) {
      to(l.grade); common(); const seen = new Set();
      add(l.say, "Keep going! Fill all the boxes.", "The right ones stay.", "Fill every box!", "Put every word in a box!", "Here's how to spell it.", "Here's the A B C order.", "Before this page.", "On this page.", "After this page.", ...Array.from({ length: 14 }, (_, i) => [i === 0 ? "1 box is still empty." : `${i + 1} boxes are still empty.`, `${i + 1} left.`]).flat());
      for (let n = 1; n <= rounds(l); n++) for (const q of M.makeLevel(l, n)) {
        add(q.say); const k = [q.type, q.word, q.answer, q.guides, q.sentence].join("|"); if (seen.has(k) && q.type !== "page") continue; seen.add(k);
        add(hintFor(q, l), rightLine(q), `Here's how to spell it. ${rightLine(q)}`, q.type === "abc" && `Here's the A B C order. ${rightLine(q)}`, q.word, q.sentence && `${q.word}. ${q.sentence}`, q.word && `Listen again. ${q.word}.`, ...(q.words ?? []));
        if (q.type === "page") add(...q.choices);
        if (l.grade === 3) for (const c of [...(q.type === "missing" ? q.choices : []), ...(q.tiles ?? [])]) add(M.soundSpeak(c), M.soundSpeak(c, { end: true }));
      }
    }
  } else {
    const M = await J("reading.js"), PH = await J("phonics.js"), { snd } = await J("letter-sounds.js"), { LESSONS } = await J("lessons.js"), env = { LETTERS: M.LETTERS, soundSay: M.soundSay, snd, patternById: PH.patternById };
    const make = (body, ...args) => new Function(...Object.keys(env), ...args, body);
    const tools = make(`${line(/const owTip = .*;/)}\n${fn("hintFor")}\n${fn("rightLine")}\nreturn { hintFor, rightLine, owTip: typeof owTip === "undefined" ? () => "" : owTip };`)(...Object.values(env)); Object.assign(env, tools);
    const wrong = {}; // question type → what a wrong choice is told
    for (const m of src.matchAll(/^ {2}async "?([\w-]+)"?\(q, ctx\) \{([\s\S]*?)^ {2}\},/gm)) { const w = m[2].match(/onWrong: (\(v?\) => .*?) \}\);/s); if (w) wrong[m[1]] = make(`return ${w[1]};`, "q")(...Object.values(env), undefined) && ((q) => make(`return ${w[1]};`, "q")(...Object.values(env), q)); }
    for (const s of M.STAGES) {
      to(s.grade); common(); add(LESSONS[s.id]?.voice, "This one is quiet!", "Say it slowly.", "Say it slowly:", "Say it slowly and clap:"); const seen = new Set();
      if (s.type === "story") continue;
      for (let n = 1; n <= (M.setRounds?.(s) || 300); n++) for (const q of M.makeStage(s, n)) {
        add(q.say); const vs = (q.choices ?? []).map((c) => c.word ?? c), k = JSON.stringify([q.type, q.word, q.answer, q.letter, q.text, q.kind, q.up, [...vs].sort()]); if (seen.has(k)) continue; seen.add(k);
        add(tools.hintFor(q), tools.rightLine(q), q.word, q.text);
        if (wrong[q.type]) for (const v of vs) if (v !== q.answer) add(wrong[q.type](q)(v));
        if (["meaning", "pick-sentence", "letters-picture", "rhyme"].includes(q.type)) add(...vs);
        if (q.type === "meaning") add(q.root ? q.say : q.sentence);
        for (const c of q.chunks ?? []) if (!c.silent) add(snd(c.s));
        if (q.type === "sight") add(`${q.word}, like in ${q.phrase}`);
        if (q.type === "letters") add(M.soundSay(q.letter), ...vs.map((v) => M.soundSay(v)));
        if (q.type === "beats") { const has = `${q.word} has ${q.answer} beat${q.answer > 1 ? "s" : ""}: ${q.parts.join(" · ")}.`; add(has, `Say it slowly and clap: ${q.parts.join(" · ")}.`); }
        if (q.type === "build") add(`${q.letters.map((l) => snd(M.LETTERS[l].sound)).join(", ")}: ${q.word}!`, ...q.tiles.map((l) => snd(M.LETTERS[l].sound)));
        if (q.type === "build-chunks") { add(`${q.word}!`, `Here's how to spell it. ${q.chunks.map((c) => [...c.t].map((l) => l.toUpperCase()).join(" ")).join(", ")}. ${q.word}.`); for (const t of q.tiles) add(snd(PH.chunks(t, PH.patternById(q.pattern).syllables)[0]?.s ?? t)); }
      }
    }
    if (app === "read") { // the Stories: every page, question and answer
      const X = await J("stories.js"), D = (f) => JSON.parse(fs.readFileSync(new URL(`../../hub/public/data/${f}`, import.meta.url)));
      for (const st of X.storiesFrom(D("fluency.json"), D("fluency-quiz.json"))) {
        to(st.grade); common(); add("You can look back at the story.", "The story says this.");
        for (const p of st.pages) add(p);
        for (const q of st.quiz) { const c = X.clueFor(st, q); add(q.q, ...q.choices, ...q.choices.map((x) => `${x}.`), c && `The story says this. ${c}`); }
      }
      for (const m of fs.readFileSync(new URL(R + "story-play.js"), "utf8").matchAll(/hello = [^;]*?["`]([^"`$]+)["`]/g)) for (const g of new Set(M.STAGES.map((s) => s.grade))) { to(g); add(m[1]); }
    }
  }
  T.setClips(() => null);
  const { hostKey, letterParts } = await J("host-voice.js"); for (const S of Object.values(out)) for (const x of [...S]) for (const p of letterParts(x) ?? []) if (p.text) S.add(p.text); // the words around a letter's name, which is Mom's or Dad's
  // "Bag." and "bag!" are one recording
  return Object.fromEntries(Object.entries(out).map(([h, s]) => [h, [...new Map([...s].sort().reverse().map((x) => [hostKey(x), x])).values()].sort()]));
}
if (process.argv[1]?.endsWith("say-reading.mjs")) {
  const app = process.argv[2], L = await linesOf(app); fs.writeFileSync(new URL(`lines-${app}.json`, import.meta.url), JSON.stringify(L, null, 1));
  console.log(app, Object.entries(L).map(([h, l]) => `${h} ${l.length}`).join(", "), "| all", Object.values(L).reduce((a, l) => a + l.length, 0)); process.exit(0);
}
