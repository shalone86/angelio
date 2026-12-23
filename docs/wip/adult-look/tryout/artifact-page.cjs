// A 3D lesson's one-file click-along page, made ready to publish as a claude.ai artifact (how he asked to be shown
// the interactive lesson, Dec 21, 2026):
//   node artifact-page.cjs <course>/<lesson> <out/index.html> "<title>" "<two to four plain sentences on what the page is>"
// It takes the studio's own saved page (/three?id=…&download=1: engine, voice and pictures inside; three.js and one
// font come from cdnjs and Google Fonts, which artifacts allow) and changes three things:
//   - the voice clips become MP3 (an artifact with M4A sound inside can't be opened by people outside his account)
//   - <title> is the artifact's title
//   - the search line artifacts ask for, right after <title>
// Needs the studio running (cd workshop && node studio/server.mjs --no-open) and ffmpeg. Then publish the file.
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const [id, out, title, about] = process.argv.slice(2);
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
(async () => {
  if (!id || !out || !title || !about) throw new Error("node artifact-page.cjs <course>/<lesson> <out.html> <title> <about>");
  if (about.length > 600) throw new Error(`The search line is ${about.length} characters: 600 at most.`);
  const res = await fetch(`http://localhost:5178/three?id=${encodeURIComponent(id)}&download=1`);
  if (!res.ok) throw new Error(`The studio answered ${res.status}: is it running, and is the lesson's id right?`);
  let html = await res.text();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "artifact-page-")), made = new Map();
  try {
    html = html.replace(/data:audio\/mp4;base64,([A-Za-z0-9+/=]+)/g, (all, b64) => {
      if (!made.has(b64)) {
        const m4a = path.join(tmp, `${made.size}.m4a`), mp3 = path.join(tmp, `${made.size}.mp3`);
        fs.writeFileSync(m4a, Buffer.from(b64, "base64"));
        execFileSync("ffmpeg", ["-y", "-v", "error", "-i", m4a, "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", mp3]);
        made.set(b64, `data:audio/mpeg;base64,${fs.readFileSync(mp3).toString("base64")}`);
      }
      return made.get(b64);
    });
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  if (!/<title>[^<]*<\/title>/.test(html)) throw new Error("The page has no <title>.");
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>\n<meta name="claude:search" content="${esc(about)}">`);
  const left = (html.match(/data:audio\/mp4/g) || []).length, outside = [...new Set((html.match(/(?:src|href)="https?:\/\/[^"]+"/g) || []))];
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`${out}: ${(html.length / 1e6).toFixed(1)} MB, ${made.size} voice clips as MP3${left ? `, ${left} M4A LEFT` : ""}`);
  console.log(`loads from outside: ${outside.join(" ")}`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
