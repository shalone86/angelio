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

/** The days' HTML: a list per week, a card per day with its reading, where it points to Jesus, and ▶ Watch. */
export function daysHtml() {
  return WEEKS.map((w, k) => {
    const to = WEEKS[k + 1]?.from ?? ORNAMENTS.length + 1;
    const days = ORNAMENTS.slice(w.from - 1, to - 1).map((o, i) => {
      const n = w.from + i;
      return `        <li class="jt-day" id="day-${n}" data-id="${esc(o.id)}">
          <button type="button" class="jt-play" data-play="${esc(o.id)}" aria-label="Watch day ${n}: ${esc(o.name)}">▶</button>
          <div><h4><span class="jt-n">Day ${n} · ${DAY_NAMES[(n - 1) % 7]}</span> ${esc(o.name)}</h4>
          <p class="jt-ref">📖 ${esc(o.ref)}${o.to ? ` <span class="jt-to">→ ${esc(o.to)}</span>` : ""}${o.note ? ` <span class="jt-note">(${esc(o.note)})</span>` : ""}</p>
          <p>${esc(o.line)}</p>
          <p class="jesse-jesus">${esc(o.jesus)}</p></div></li>`;
    }).join("\n");
    return `      <h3 class="jt-week">Week ${k + 1}: ${esc(w.title)}</h3>\n      <ol class="jt-days" start="${w.from}">\n${days}\n      </ol>`;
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
