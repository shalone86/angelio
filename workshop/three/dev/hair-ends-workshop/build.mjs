// node build.mjs <out.html>: page.html + core.js as it was before his pick (way 1 is in core.js now), patched + the women as blocks, one file
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process"; import { figureCells } from "../../../scripts/three.mjs"; import { patch } from "./patch.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), L = (hair, skin, more = {}) => ({ hair, eyes: "#2a1a10", skin, ...more });
const PEOPLE = {
  nun: ["Nun", "nun-brown-idle", L("#5a3018", "#c89060")],
  gran: ["Grandmother", "old-woman-idle", L("#aaaaaa", "#e8b890", { dress: "#5a4a7a", belt: "#3a2a4a", shoes: "#3a2a20" })],
  veil: ["Woman with a veil", "woman-veil-idle", L("#33200f", "#a8703e", { dress: "#3f6a9a", belt: "#e2b444", shoes: "#5a4030" })],
  magdalene: ["Mary Magdalene", "mary-magdalene-idle", L("#5a3018", "#d8a878")],
  long: ["Long hair", "woman-idle", L("#8a4a24", "#f0c69a", { dress: "#8a3a6a", belt: "#4a2c1a", shoes: "#3a2a20" })],
};
const people = Object.fromEntries(Object.entries(PEOPLE).map(([k, [name, figure, look]]) => [k, { name, look, cells: figureCells(figure, look).map((f) => f.map((c) => [c[0], c[1], c[2], String(c[3]).toLowerCase() === "#3399cc" ? look.skin : c[3]])) }]));
const html = fs.readFileSync(path.join(HERE, "page.html"), "utf8").replace("/*CORE*/", () => patch(execFileSync("git", ["show", "c6cca35e:workshop/three/core.js"], { cwd: HERE, encoding: "utf8", maxBuffer: 1e8 })).replace(/<\/script/gi, "<\\/script")).replace("/*DATA*/null", () => JSON.stringify({ people }));
fs.mkdirSync(path.dirname(process.argv[2]), { recursive: true }); fs.writeFileSync(process.argv[2], html); console.log(Math.round(html.length / 1024), "KB");
