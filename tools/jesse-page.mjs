// Writes the 28 days of the Jesse Tree into the Jesse Tree page (hub/public/jesse-tree/index.html, between the
// <!-- days … --> and <!-- /days --> lines) from hub/public/js/jesse-tree.js, as plain HTML, so search engines read
// every story. Run after changing the days: `node tools/jesse-page.mjs`. hub/test/jesse-page.test.js fails if it's stale.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ORNAMENTS, WEEKS } from "../hub/public/js/jesse-tree.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PAGE = path.join(ROOT, "hub/public/jesse-tree/index.html");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The days' HTML: a list per week, Watch & Sing's course rows: each day is a link to its own story screen (#/day/<id>),
 *  with its reading, its line and (for search engines, shown on the story's screen) where it points to Jesus. */
export function daysHtml() {
  return WEEKS.map((w, k) => {
    const to = WEEKS[k + 1]?.from ?? ORNAMENTS.length + 1;
    const days = ORNAMENTS.slice(w.from - 1, to - 1).map((o, i) => {
      const n = w.from + i;
      return `        <li id="day-${n}" data-id="${esc(o.id)}"><a class="course-item jt-day" href="#/day/${esc(o.id)}" data-play="${esc(o.id)}">
          <span class="num" data-n="${n}">${n}</span>
          <span class="jt-thumb"><img alt="" data-thumb="${esc(o.id)}" hidden></span>
          <span class="course-name"><span class="jt-n">Day ${n} · ${DAY_NAMES[(n - 1) % 7]}</span> <b class="jt-name">${esc(o.name)}</b>
          <span class="jt-ref">📖 ${esc(o.ref)}${o.to ? ` <span class="jt-to">→ ${esc(o.to)}</span>` : ""}${o.note ? ` <span class="jt-note">(${esc(o.note)})</span>` : ""}</span>
          <span class="jt-line">${esc(o.line)}</span>
          <span class="jt-jesus">${esc(o.jesus)}</span></span></a></li>`;
    }).join("\n");
    return `      <h3 class="jt-week">Week ${k + 1}: ${esc(w.title)}</h3>\n      <ol class="course-list jt-days" start="${w.from}">\n${days}\n      </ol>`;
  }).join("\n");
}

/** The page with today's days put in. */
export function withDays(html) {
  const a = html.indexOf("<!-- days:"), b = html.indexOf("<!-- /days -->");
  if (a < 0 || b < a) throw new Error("the page has no <!-- days: --> … <!-- /days --> lines");
  const head = html.slice(0, html.indexOf("\n", a) + 1);
  return `${head}${daysHtml()}\n${html.slice(b)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = fs.readFileSync(PAGE, "utf8"), out = withDays(html);
  if (out !== html) { fs.writeFileSync(PAGE, out); console.log("jesse-tree/index.html: the 28 days written."); }
  else console.log("jesse-tree/index.html: already up to date.");
}
