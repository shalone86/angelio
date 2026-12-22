// node courses/old-site/fetch.mjs <folder>: download the old site's public pages (the ones its own page lists name),
// one file each, slowly, into <folder>, named the way import.cjs reads them. Skips a page that is already there.
import fs from "node:fs";
import path from "node:path";
const OLD = "https://catholiccourses.org", out = process.argv[2];
if (!out) { console.error("node courses/old-site/fetch.mjs <folder>"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.text(); };
const urls = new Set();
for (const list of ["posts", "pages", "tags"]) for (const m of (await get(`${OLD}/sitemap-${list}.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)) if (!m[1].includes("/content/")) urls.add(m[1]);
let n = 0;
for (const u of [...urls].sort()) {
  const p = u.slice(OLD.length).replace(/^\/|\/$/g, ""), file = path.join(out, `${p ? p.replace(/\//g, "__") : "_home"}.html`);
  if (fs.existsSync(file) && fs.statSync(file).size) continue;
  fs.writeFileSync(file, await get(u)); n++;
  await new Promise((ok) => setTimeout(ok, 250));
}
console.log(`${urls.size} pages, ${n} downloaded now, in ${out}`);
