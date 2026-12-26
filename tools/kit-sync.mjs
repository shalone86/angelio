// The shared kit has ONE master copy: kit/ at the top of the repo. Each app gets an exact copy in
// public/js/kit/ (apps are deployed separately, so each carries its own). Change kit/, then run
//   npm run kit-sync
// and commit. `npm test` fails if any app's copy differs from kit/ (tools/kit-check.mjs --strict).
// Articulate isn't on the kit: it's an older, separate design with its own voice and recorder.
import fs from "node:fs";
export const KIT_APPS = ["template", ...fs.readdirSync("apps").filter((a) => a !== "articulate").map((a) => `apps/${a}`)];
// Other places that carry an identical copy of one kit file (the hub and Articulate aren't on the kit).
export const EXTRA_COPIES = [["kit/kids.js", "hub/public/js/kids.js"], ["kit/kids.js", "apps/articulate/public/js/kids.js"], ["kit/today.js", "hub/public/js/today.js"], ["kit/sync-merge.js", "hub/public/js/sync-merge.js"], ["kit/sync.js", "hub/public/js/sync.js"], ["kit/sync-ui.js", "hub/public/js/sync-ui.js"],
  ["kit/sw-offline.js", "hub/public/js/sw-offline.js"], ["kit/sw-offline.js", "apps/articulate/public/js/sw-offline.js"],
  ["kit/emoji-fallback.js", "hub/public/js/emoji-fallback.js"], ["kit/emoji-fallback.js", "apps/articulate/public/js/emoji-fallback.js"],
  ["kit/gamepad.js", "hub/public/js/gamepad.js"], ["kit/gamepad.js", "apps/articulate/public/js/gamepad.js"],
  ["kit/stickers.js", "hub/public/js/stickers.js"], ["kit/sticker-pics.js", "hub/public/js/sticker-pics.js"],
  ["kit/no-zoom.js", "hub/public/js/no-zoom.js"], // the diorama and Sticker World keep the page from zooming the same way // the hub's diorama prices Prize Boxes with the same rules
  ["kit/arcade-music.js", "workshop/three/arcade-music.js"]]; // the games' chant music; the workshop's music tests use the same file
// Kept in kit/ (the master) but not copied into the apps, so they aren't in any app's download (Dec 18, his word:
// "remove the chiptune sample kit to save space in the download. But keep it in the repo"). The games' music is off.
// To bring the music back: take a file off this list, run kit-sync, and add it to the games' sw.js ASSETS again.
export const REPO_ONLY = ["arcade-music.js", "game-music.js", "host-voice.js", "host-bob.js", "icons.js"];
/** Files only the learning apps carry (the games have their own front pages). Doubles to Write, and PreK Math. */
export const LEARNING_ONLY = ["front.js", "front-look.js"];
export const LEARNING_APPS = ["snap", "regroup", "doubles", "fractions", "maps", "measure", "grammar", "letters", "read", "spell", "write"].map((a) => `apps/${a}`);
/** Learning apps whose animals read (kit/host-voice.js), one a grade. */
export const HOST_APPS = ["fractions", "maps", "measure", "doubles", "grammar", "regroup", "letters", "read", "spell", "write"];
export const KIT_FILES = fs.readdirSync("kit").filter((f) => f.endsWith(".js") && !REPO_ONLY.includes(f) && !LEARNING_ONLY.includes(f));
for (const f of LEARNING_ONLY) for (const a of LEARNING_APPS) EXTRA_COPIES.push([`kit/${f}`, `${a}/public/js/kit/${f}`]);
/** Learning apps with our pictures in place of emoji (kit/icons.js with the app's own js/things.js). PreK Math has an older one of its own. */
export const PICTURE_APPS = ["fractions", "maps", "measure", "doubles", "grammar", "regroup", "letters", "read", "spell", "write"];
for (const a of PICTURE_APPS) EXTRA_COPIES.push(["kit/icons.js", `apps/${a}/public/js/icons.js`]);
for (const a of HOST_APPS) EXTRA_COPIES.push(["kit/host-voice.js", `apps/${a}/public/js/host-voice.js`]);
for (const a of [...HOST_APPS, "snap"]) EXTRA_COPIES.push(["kit/host-bob.js", `apps/${a}/public/js/host-bob.js`]);
EXTRA_COPIES.push(["kit/front-look.js", "apps/articulate/public/js/front-look.js"]);
if (process.argv[1]?.endsWith("kit-sync.mjs")) {
  let changed = 0;
  for (const d of KIT_APPS) {
    const dest = `${d}/public/js/kit`;
    fs.mkdirSync(dest, { recursive: true });
    for (const f of KIT_FILES) {
      const src = fs.readFileSync(`kit/${f}`);
      if (!fs.existsSync(`${dest}/${f}`) || !src.equals(fs.readFileSync(`${dest}/${f}`))) { fs.writeFileSync(`${dest}/${f}`, src); changed++; }
    }
    for (const f of REPO_ONLY) if (fs.existsSync(`${dest}/${f}`)) { fs.rmSync(`${dest}/${f}`); changed++; }
  }
  for (const [from, to] of EXTRA_COPIES) {
    const src = fs.readFileSync(from);
    if (!fs.existsSync(to) || !src.equals(fs.readFileSync(to))) { fs.writeFileSync(to, src); changed++; }
  }
  console.log(changed ? `kit-sync: updated ${changed} files in ${KIT_APPS.length} apps. Bump each changed app's sw.js VERSION, test, commit.` : "kit-sync: every app already matches kit/.");
}
