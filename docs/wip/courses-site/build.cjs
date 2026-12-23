// node docs/wip/courses-site/build.cjs [out.html]: the site mock-up as ONE page (mock.html with the letters, the two
// thumbnails and the Marriage lesson's real quotations and questions put in). ?look=missal|candle|plain&page=home|lesson
// opens it on a look and a page; &bare=1 hides the mock-up's own switches (for pictures). Needs ffmpeg.
const fs = require("fs"), os = require("os"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..", "..", ".."), out = process.argv[2] || path.join(ROOT, "workshop", "dist", "courses-mock", "index.html");
const yaml = require(path.join(ROOT, "workshop", "node_modules", "yaml"));
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// the missal's letters (Spectral, OFL), from the lesson kit
const kit = fs.readFileSync(path.join(ROOT, "workshop", "three", "kits", "missal.js"), "utf8");
const FILES = vm.runInNewContext("(" + kit.slice(kit.indexOf("{", kit.indexOf("const FILES")), kit.indexOf("};", kit.indexOf("const FILES")) + 1) + ")");
const faces = [["regular", 400, "normal"], ["medium", 500, "normal"], ["semibold", 600, "normal"], ["mediumItalic", 500, "italic"]].filter(([k]) => FILES[k]);
const FONTS = faces.map(([k, w, s]) => `@font-face { font-family: "Spectral"; font-weight: ${w}; font-style: ${s}; font-display: swap; src: url(data:font/woff2;base64,${FILES[k]}) format("woff2"); }`).join("\n");
// the thumbnails, smaller
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mock-"));
const thumb = (name) => { const f = path.join(tmp, name + ".jpg"); execFileSync("ffmpeg", ["-y", "-v", "error", "-i", path.join(ROOT, "docs", "wip", "adult-look", "thumbs", name + ".jpg"), "-vf", "scale=960:540", "-q:v", "5", f]); return "data:image/jpeg;base64," + fs.readFileSync(f).toString("base64"); };
// the lesson's own words: each quotation with its source, each question
const L = yaml.parse(fs.readFileSync(path.join(ROOT, "workshop", "courses", "grown-ups-3d", "02-marriage", "lesson.yml"), "utf8"));
const curly = (t) => t.replace(/"([^"]*)"/g, "“$1”").replace(/'/g, "’");
const QUOTES = L.sections.filter((s) => s.quote).map((s) => `        <li><blockquote>${esc(curly(s.say))}</blockquote><cite>${esc(s.quote.cite)}</cite></li>`).join("\n");
const QUESTIONS = L.sections.filter((s) => s.ask && s.ask.recap).map((s) => `        <li>${esc(curly(s.ask.recap.q || s.ask.recap.say))}</li>`).join("\n");
let html = fs.readFileSync(path.join(__dirname, "mock.html"), "utf8");
for (const [k, v] of Object.entries({ FONTS, QUOTES, QUESTIONS, THUMB_MARRIAGE: thumb("marriage"), THUMB_CONFESSION: thumb("confession") })) html = html.split("{{" + k + "}}").join(v);
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error("a placeholder is left in the page");
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html); fs.rmSync(tmp, { recursive: true, force: true });
console.log(out, (html.length / 1024).toFixed(0) + " KB", faces.length + " font faces", (QUOTES.match(/<li>/g) || []).length + " quotations", (QUESTIONS.match(/<li>/g) || []).length + " questions");
