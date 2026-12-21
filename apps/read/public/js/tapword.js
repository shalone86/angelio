// Tap a story word: the same help Read Together gives a parent (hub/public/read-together/page.js): a word we can sound out splits into
// its chunks, each chunk is said (the grown-ups' recordings first) and then the whole word; a heart word ("we just know it", like the) is
// said whole; a name or anything else we can't split is said whole too. The word lists and rules are an exact copy of the hub's
// (fluency-words.js); only the screen is this app's own. `look` is pure (tested); `soundOutWord` does the speaking.
import * as P from "./phonics.js";
import { makeLexicon, pieces } from "./fluency-words.js";
import { speak, stop } from "./kit/tts.js";

let lex = null, lexFor = null;
const looks = new Map();
/** The word lists for a story: Read Together's own plus the Studio's extra words and hearts that came with it. */
function lexicon(extra) {
  if (!lex || lexFor !== extra) { lex = makeLexicon(P, extra ?? {}); lexFor = extra; looks.clear(); }
  return lex;
}

/** The word in a story token ("chicks," → { key: "chicks", word: "chicks" }), or null for punctuation only. */
export function wordIn(token) {
  const p = pieces(String(token)).find((x) => x.word);
  return p ? { key: p.key, word: p.word } : null;
}

/** How to show one word: { kind: "heart" } | { kind: "chunks", parts: [{ t, s, silent }] } | { kind: "plain" } (say it whole). */
export function look(token, level, extra) {
  const w = wordIn(token);
  if (!w) return { kind: "plain", word: "" };
  const id = `${w.key}|${level}|${w.word}`;
  if (looks.has(id)) return looks.get(id);
  let out = { kind: "plain", word: w.word, key: w.key };
  try {
    const r = lexicon(extra).lookup(w.key, level);
    if (r.kind === "heart") out = { kind: "heart", word: w.word, key: w.key };
    else if ((r.kind === "chunks" || r.kind === "hard") && r.spec) {
      let at = 0;
      const parts = P.chunks(r.spec, r.syl).map((c) => { const t = w.word.slice(at, at + c.t.length) || c.t; at += c.t.length; return { ...c, t }; });
      if (parts.map((c) => c.t).join("").toLowerCase() === w.key.replace(/’/g, "'")) out = { kind: "chunks", parts, word: w.word, key: w.key };
    }
  } catch { /* plain: just say it */ }
  looks.set(id, out);
  return out;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let run = 0;
/** Say it: each chunk (lighting up through `onStep(index | -1 for the whole word | null when done)`), then the whole word. A newer call or `stopWord()` cancels. */
export async function soundOutWord(lk, onStep = () => {}, gap = 380) {
  const mine = ++run;
  stop();
  try {
    if (lk.kind === "chunks") {
      for (let i = 0; i < lk.parts.length && mine === run; i++) {
        const c = lk.parts[i];
        if (c.silent) continue;
        onStep(i);
        await speak(`{{${c.s}}}`, { force: true });
        if (mine === run) await sleep(gap);
      }
    }
    if (mine !== run) return false;
    onStep(-1);
    await speak(lk.word.replace(/'s$/, "’s"), { force: true });
    return mine === run;
  } finally { if (mine === run) onStep(null); }
}
export function stopWord() { run++; stop(); }
