// Old browsers show newer emoji (2019 and later) as empty boxes, so kit/emoji-fallback.js swaps each one for a picture
// from hub/public/emoji/ on those browsers. This check (part of npm test) finds every newer or joined emoji the site uses
// and fails if its picture is missing.
//   node tools/emoji-check.mjs          list what's missing
//   node tools/emoji-check.mjs --add    download the missing pictures from Twemoji (CC-BY 4.0) into hub/public/emoji/
import fs from "node:fs";
import path from "node:path";
import { EMOJI_SOURCE, pictureName } from "../kit/emoji-fallback.js";

process.chdir(new URL("..", import.meta.url).pathname);
const DIR = "hub/public/emoji";
const ROOTS = ["kit", "hub/public", "template/public", ...fs.readdirSync("apps").map((a) => `apps/${a}/public`)];
const SKIP_DIRS = new Set(["vendor", "node_modules", "emoji", "fonts", "icons"]);
const TEXT = /\.(js|mjs|html|css|json|webmanifest)$/;

const found = new Map(); // picture name -> { emoji, where }
const re = new RegExp(EMOJI_SOURCE, "gu");
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p); continue; }
    if (!TEXT.test(e.name)) continue;
    const text = fs.readFileSync(p, "utf8");
    for (const m of text.matchAll(re)) {
      const name = pictureName(m[0]);
      if (!found.has(name)) found.set(name, { emoji: m[0], where: p });
    }
  }
};
ROOTS.filter((r) => fs.existsSync(r)).forEach(walk);

const missing = [...found].filter(([name]) => !fs.existsSync(`${DIR}/${name}.svg`));
if (missing.length && process.argv.includes("--add")) {
  for (const [name, { emoji }] of missing) {
    const res = await fetch(`https://cdn.jsdelivr.net/npm/@twemoji/svg@15.0.0/${name}.svg`);
    if (!res.ok) { console.log(`emoji-check: no Twemoji picture for ${emoji} (${name}); pick another emoji.`); continue; }
    fs.writeFileSync(`${DIR}/${name}.svg`, await res.text());
    console.log(`emoji-check: added ${emoji} (${name}.svg)`);
  }
} else if (missing.length) {
  console.error("emoji-check: these newer emoji show as empty boxes on old browsers and have no picture in hub/public/emoji/:");
  for (const [name, { emoji, where }] of missing) console.error(`  ${emoji}  ${name}.svg  (first used in ${where})`);
  console.error("Run `node tools/emoji-check.mjs --add` to download them (then bump the hub's sw.js VERSION), or use an older emoji.");
  process.exit(1);
} else console.log(`emoji-check: all ${found.size} newer emoji have a picture for old browsers.`);
