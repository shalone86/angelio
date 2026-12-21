#!/usr/bin/env node
// Makes workshop/three/kits/missal.js: the letters of the 3D lessons' missal look (`cards: missal`), packed into the
// kit itself so they are there offline, in the saved one-file page and in the video export alike.
// The letters are Spectral (Production Type), free under the SIL Open Font License 1.1: workshop/three/fonts/Spectral-OFL.txt.
//   npm install --prefix <folder> @fontsource/spectral@5.3.1
//   node tools/missal-kit.mjs <folder>/node_modules/@fontsource/spectral/files
// Then: node tools/lesson3d-sync.mjs, and bump apps/watch/public/sw.js VERSION.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.argv[2];
if (!dir) { console.error("node tools/missal-kit.mjs <folder with spectral-latin-*.woff2>"); process.exit(1); }
const b64 = (f) => fs.readFileSync(path.join(dir, `spectral-latin-${f}.woff2`)).toString("base64");
const FILES = { regular: b64("400-normal"), medium: b64("500-normal"), semibold: b64("600-normal"), mediumItalic: b64("500-italic") };

const js = `// The letters of the missal look (grown-up lessons: \`cards: missal\` and this kit in \`kits:\`; his pick, Dec 21, 2026).
// Made by tools/missal-kit.mjs: don't edit here. Spectral (Production Type), SIL Open Font License 1.1
// (workshop/three/fonts/Spectral-OFL.txt), the Latin letters only, packed in so they work offline, in the saved page
// and in the video. The player asks for the weights the kids look uses (700 words, 800 strong, 900 strongest): here
// those are the book's regular, medium and semibold. No rooms, no props.
(function (root) {
  "use strict";
  const FILES = ${JSON.stringify(FILES, null, 2).replace(/\n/g, "\n  ")};
  // [family, weight the player asks for, style, file]
  const FACES = [["Missal", "700", "normal", "regular"], ["Missal", "800", "normal", "medium"], ["Missal", "900", "normal", "semibold"],
    ["Missal", "800", "italic", "mediumItalic"], ["Missal Display", "800", "normal", "semibold"]];
  root.LessonCore.missalFaces = FACES.map(([family, weight, style]) => ({ family, weight, style }));
  if (typeof FontFace === "undefined" || typeof document === "undefined" || !document.fonts || typeof atob === "undefined") return;   // node (tests): nothing to draw with
  for (const [family, weight, style, file] of FACES) {
    const face = new FontFace(family, Uint8Array.from(atob(FILES[file]), (ch) => ch.charCodeAt(0)).buffer, { weight, style });
    document.fonts.add(face); face.load().catch(() => {});             // the player waits for document.fonts.ready
  }
})(typeof window !== "undefined" ? window : globalThis);
`;
const out = path.join(ROOT, "workshop/three/kits/missal.js");
fs.writeFileSync(out, js);
console.log(`${path.relative(ROOT, out)}: ${Math.round(js.length / 1024)} KB`);
