// node build.mjs <out.html>: page.html + the halo workshop's style + core.js + the risen Jesus as blocks, one file
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { figureCells } from "../../../scripts/three.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = (p) => fs.readFileSync(path.join(HERE, p), "utf8");
const look = { hair: "#3a2414", eyes: "#2a1a10", skin: "#c89060" };   // as in the lessons
const cells = Object.fromEntries([["orans", "jesus-risen-orans"], ["idle", "jesus-risen-idle"]].map(([k, f]) => [k, figureCells(f, look)]));
const halo = read("../halo-workshop/page.html"), css = halo.slice(halo.indexOf("<style>"), halo.indexOf("</style>") + 8);
const html = read("page.html").replace("/*CSS*/", () => css).replace("/*CORE*/", () => read("../../core.js").replace(/<\/script/gi, "<\\/script")).replace("/*DATA*/null", () => JSON.stringify({ look, cells }));
fs.mkdirSync(path.dirname(path.resolve(process.argv[2])), { recursive: true }); fs.writeFileSync(process.argv[2], html); console.log(Math.round(html.length / 1024), "KB");
