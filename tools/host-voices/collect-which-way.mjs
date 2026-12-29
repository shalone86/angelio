#!/usr/bin/env node
// Every sentence Which Way, Lord? says (apps/watch/public/which-way/): walks thousands of lives down every road, the page's own story code, and
// writes lines-which-way.json, { sentences: { id: words } }.   node tools/host-voices/collect-which-way.mjs [lives]
// Then: WHO=mom LIST=lines-which-way.json ~/catechism-voices/.venv/bin/python tools/host-voices/record-main.py <folder> (and WHO=dad), and tools/main-voice.mjs.
import fs from "node:fs";
import path from "node:path";
const J = path.join(import.meta.dirname, "../../apps/watch/public/js");
const [{ newLife, sceneOf, goOn }, { SKINS, HAIRS }, { splitSentences, lineId, lineKey }] = await Promise.all(["which-way/story.js", "which-way/people.js", "kit/tts.js"].map((f) => import(`${J}/${f}`)));
/** Everything the page says: the story's words, the answers, the picture book's pages, and the page's own few lines. */
export function whichWayLines(lives = 6000) {
  const out = new Map(), add = (t) => { for (const s of splitSentences(String(t ?? "")).map((x) => x.trim())) if (/[\p{L}\p{N}]/u.test(s)) { const id = lineId(lineKey(s)); if (!out.has(id)) out.set(id, s); } };
  for (const [, name] of [...SKINS, ...HAIRS]) add(name);
  const main = fs.readFileSync(`${J}/which-way/main.js`, "utf8"), warn = /const WARN = (\[.*?\]);/s.exec(main);
  if (!warn) throw new Error("WARN is gone from main.js");
  for (const t of JSON.parse(warn[1])) add(t);
  for (const t of ["Start a new life?", "Yes, start again", "No, keep going"]) { if (!main.includes(t)) throw new Error(`gone from main.js: ${t}`); add(t); }
  for (let i = 0; i < lives; i++) {
    const L = newLife(i * 7919 + 13); let h = i;
    for (let n = 0; n < 200; n++) {
      const s = sceneOf(L); add(s.say); add(s.page);
      for (const c of s.choices) { add(c.text); add(c.reply); add(c.page); }
      if (s.end) break;
      const c = s.choices.filter((x) => !x.stay); h = (h * 48271 + 11) % 2147483647;
      goOn(L, s, c.length ? c[h % c.length] : null);
    }
    for (const p of L.book) add(p.page);
  }
  return out;
}
if (process.argv[1] === import.meta.filename) {
  const L = whichWayLines(Number(process.argv[2]) || 6000);
  fs.writeFileSync(path.join(import.meta.dirname, "lines-which-way.json"), JSON.stringify({ sentences: Object.fromEntries([...L].sort(([a], [b]) => a.localeCompare(b))) }, null, 1) + "\n");
  console.log(L.size, "sentences,", [...L.values()].join(" ").split(/\s+/).length, "words");
}
