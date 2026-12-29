#!/usr/bin/env node
// Watch & Sing's copy of the 3D lesson engine (Dec 2026). The workshop (workshop/three/) is the master: its core.js,
// music.js, player.js and kits/*.js, and its page.html made into apps/watch/public/lesson3d.html, the page that plays a
// click-along lesson there (?src=media/….json, the file "Approve and send" uploads). Run after changing workshop/three/:
//   node tools/lesson3d-sync.mjs        (then bump apps/watch/public/sw.js VERSION; npm test fails while they differ)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "workshop/three");
const OUT = path.join(ROOT, "apps/watch/public");

/** { "<path under apps/watch/public>": text } for every file Watch & Sing needs. */
export function lesson3dFiles() {
  const read = (f) => fs.readFileSync(path.join(SRC, f), "utf8");
  const kits = fs.readdirSync(path.join(SRC, "kits")).filter((f) => f.endsWith(".js")).sort();
  const files = { "js/lesson3d/core.js": read("core.js"), "js/lesson3d/sounds.js": read("sounds.js"), "js/lesson3d/boba-synth.js": read("boba-synth.js"), "js/lesson3d/vcsl-pack.js": read("vcsl-pack.js"), "js/lesson3d/music.js": read("music.js"), "js/lesson3d/player.js": read("player.js") };
  for (const k of kits) files[`js/lesson3d/kits/${k}`] = read(`kits/${k}`);
  files["lesson3d.html"] = page(read("page.html"), kits.map((k) => k.replace(/\.js$/, "")));
  return files;
}

function page(html, kits) {
  const loader = `<script type="application/json" id="lesson-data">{}</script>
<script>
// Made by tools/lesson3d-sync.mjs from workshop/three/page.html: don't edit here. Loads the lesson file (?src=), then
// three.js, the engine, the lesson's kits and the player, all from this app (so a saved trip plays it offline).
(async () => {
  const KITS = ${JSON.stringify(kits)};
  const src = new URLSearchParams(location.search).get("src") || "";
  const fail = (m) => { const d = document.getElementById("err"); d.hidden = false; d.textContent = m; try { parent.postMessage({ three: "error", message: m }, location.origin); } catch (e) {} };
  if (!/^(?:media\\/[\\w./-]+|party\\/[\\w-]+)\\.json$/.test(src) || src.includes("..")) return fail("This lesson can't be found.");
  let b;
  try { const r = await fetch(src); if (!r.ok) throw new Error(r.status); b = await r.json(); }
  catch (e) { return fail(navigator.onLine ? "This lesson couldn't load. Try again in a minute." : "This lesson isn't saved on this device. Connect to the internet to play it."); }
  document.getElementById("lesson-data").textContent = JSON.stringify(b.lesson);
  const load = (f) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f; s.async = false; s.onload = ok; s.onerror = () => no(new Error(f)); document.body.append(s); });
  try {
    // fetched side by side, run in this order. boba-synth: the Boba Beats synth & drums; vcsl-pack: the acoustic samples (VCSL, CC0); music: LessonMusic, under the voice
    const files = ["vendor/three-r128.min.js", ...["core", "sounds", "boba-synth", "vcsl-pack", "music"].map((f) => \`js/lesson3d/\${f}.js\`)];
    const kits = b.kits || [];
    if (!kits.includes("icon-screen") && (kits.includes("east") || kits.includes("mary"))) kits.unshift("icon-screen");   // lessons sent before the painted icons get them too
    await Promise.all([...files, ...kits.filter((k) => KITS.includes(k)).map((k) => \`js/lesson3d/kits/\${k}.js\`), "js/lesson3d/player.js"].map(load));
  } catch (e) { fail("This lesson couldn't load. Try again in a minute."); }
})();
</script>`;
  const out = html
    .replace("{{TITLE}}", "Lesson")
    .replace('<body class="{{MODE}}">', '<body class="app">')
    .replace(/<script type="application\/json" id="lesson-data">[\s\S]*?<\/body>/, () => `${loader}\n</body>`);
  if (out.includes("{{")) throw new Error("page.html changed: update tools/lesson3d-sync.mjs");
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = lesson3dFiles();
  fs.rmSync(path.join(OUT, "js/lesson3d"), { recursive: true, force: true });
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true });
    fs.writeFileSync(path.join(OUT, rel), text);
  }
  console.log(`Wrote ${Object.keys(files).length} files to apps/watch/public. Bump apps/watch/public/sw.js VERSION.`);
}
