// Every line the main Angelio voice says, in place of Cloudflare's live voice: the home pages' greetings, the shared buttons, stickers and surprises,
// and the games. Writes lines-main.json, { app: [sentences] } ("kit" is what every app shares), and prints the lines with blanks (`${…}`) still to spell out.
// Run: node tools/host-voices/say-main.mjs. Whole sentences written in an app's code count, so a few that are only shown get in too.
import fs from "node:fs";
const ROOT = new URL("../../", import.meta.url), read = (p) => fs.readFileSync(new URL(p, ROOT), "utf8");
const { splitSentences } = await import(new URL("kit/tts.js", ROOT)), { hostKey } = await import(new URL("apps/read/public/js/host-voice.js", ROOT)), { spoken } = await import(new URL("kit/speech.js", ROOT));
const GAMES = ["belltower", "candles", "garden", "kitchen", "match", "porter", "procession", "usher"], LEARN = ["snap", "fractions", "maps", "measure", "doubles", "grammar", "regroup", "letters", "read", "spell", "write"];
const clean = (t) => t.replace(/\\n/g, " ").replace(/\\(["'`])/g, "$1").replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/<[^>]+>/g, "").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim();
const blanks = {};
function literals(where, src) {
  // shown, never spoken: descriptions beside a "say", song words and credits, badges, and bubbles that ask for no voice
  src = src.split("\n").filter((l) => !/speakText: false/.test(l)).join("\n").replace(/\b(?:blurb|credit|check|note|label|badge|w|t|title|html|alt|aria): ?(?:"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, "");
  const out = [], code = src.replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "").replace(/\s\/\/ .*$/gm, "");
  for (const m of code.matchAll(/"((?:[^"\\\n]|\\.){3,500})"|`((?:[^`\\]|\\.){3,500})`/g)) {
    const raw = m[1] ?? m[2], t = clean(raw);
    if (!/^[\p{Lu}“"'¡(]/u.test(t) || !/[.!?…]["”)]?$/.test(t) || !/\p{Ll}{2}/u.test(t) || /\p{L}- |_ _|_ /u.test(t) || /[{}=;]|https?:|\.\w+\(|^\(/.test(t.replace(/\$\{[^}]*\}/g, "X"))) continue;
    if (raw.includes("${")) (blanks[where] ??= new Set()).add(t); else out.push(t);
  }
  return out;
}
const L = {}, seen = new Set(), add = (app, ts) => { for (const t of ts) for (const s of splitSentences(spoken(t)).map((x) => x.trim())) if (/\p{L}/u.test(s) && !seen.has(hostKey(s))) { seen.add(hostKey(s)); (L[app] ??= []).push(s); } };
add("kit", fs.readdirSync(new URL("kit/", ROOT)).filter((f) => f.endsWith(".js") && !/^(?:arcade-music|music|sync(?!-banner)|kids|codes|store|host-|error|stickers|content)/.test(f)).flatMap((f) => literals("kit", read(`kit/${f}`))));
for (const a of GAMES) add(a, fs.readdirSync(new URL(`apps/${a}/public/js/`, ROOT)).filter((f) => f.endsWith(".js") && f !== "worker.js").flatMap((f) => literals(a, read(`apps/${a}/public/js/${f}`))));
const missing = [];
for (const a of LEARN) { // "Keep going with …!": every lesson's title
  const { stagesFor } = await import(new URL(`apps/${a}/public/js/today.js`, ROOT)), T = new Set(["PreK", "K", "1", "2", "3", "4", "5"].flatMap((g) => [g, +g, `G${g}`, `Grade ${g}`]).flatMap((g) => { try { return stagesFor(g) ?? []; } catch { return []; } }).map((s) => s.title));
  if (!T.size) missing.push(a); add(a, [...T].flatMap((t) => [`Keep going with ${t}!`, `Next up: ${t}!`, `${t}!`]));
}
fs.writeFileSync(new URL("lines-main.json", import.meta.url), JSON.stringify(L, null, 1));
console.log(Object.entries(L).map(([a, l]) => `${a} ${l.length}`).join(", "), "| all", seen.size, "letters", [...Object.values(L)].flat().join("").length, "| no lesson titles found:", missing.join(" ") || "none");
if (process.argv[2]) for (const [a, s] of Object.entries(blanks)) for (const t of s) console.log(a, "|", t.slice(0, 170)); else console.log("lines with blanks", Object.entries(blanks).map(([a, s]) => `${a} ${s.size}`).join(", "));
process.exit(0);
