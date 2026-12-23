// A 3D lesson's click-along as ONE file that loads nothing from anywhere else, for his own sites (catholiccourses.org):
//   node site-page.cjs <course>/<lesson> <out.html>
// The studio's saved page (/three?id=…&download=1) still asks cdnjs for three.js and Google for two fonts. Here three.js
// (the pinned r128 the apps carry, apps/watch/public/vendor/) goes inside, and a missal lesson's Google Fonts lines go
// (its letters are packed in the missal kit; the kids' fonts are not used). So the page works in a frame on any site,
// under a strict content policy, and offline, and no visitor is sent to another company's server.
// Needs the studio running (cd workshop && node studio/server.mjs --no-open).
const fs = require("fs"), path = require("path");
const [id, out] = process.argv.slice(2), ROOT = path.join(__dirname, "../../../..");
(async () => {
  if (!id || !out) throw new Error("node site-page.cjs <course>/<lesson> <out.html>");
  const res = await fetch(`http://localhost:5178/three?id=${encodeURIComponent(id)}&download=1`);
  if (!res.ok) throw new Error(`The studio answered ${res.status}: is it running, and is the lesson's id right?`);
  let html = await res.text();
  const three = fs.readFileSync(path.join(ROOT, "apps/watch/public/vendor/three-r128.min.js"), "utf8").replace(/<\/script/gi, "<\\/script");
  const tag = /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/;
  if (!tag.test(html)) throw new Error("The page no longer loads three.js r128 from cdnjs: update this tool.");
  html = html.replace(tag, () => `<script>\n${three}\n</script>`);
  if (/"cards":"missal"/.test(html)) html = html.replace(/<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?/g, "");
  const outside = [...new Set(html.match(/(?:src|href)="https?:\/\/[^"]+"/g) || [])];
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`${out}: ${(html.length / 1e6).toFixed(1)} MB; loads from outside: ${outside.length ? outside.join(" ") : "nothing"}`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
