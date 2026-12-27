import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { LOOKS } from "./looks.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), html = fs.readFileSync(path.join(HERE, "page.html"), "utf8").replace("/*CORE*/", () => fs.readFileSync(path.join(HERE, "../../core.js"), "utf8").replace(/<\/script/gi, "<\\/script")).replace("/*DATA*/null", () => JSON.stringify(LOOKS));
fs.mkdirSync(path.dirname(process.argv[2]), { recursive: true }); fs.writeFileSync(process.argv[2], html); console.log(Math.round(html.length / 1024), "KB");
