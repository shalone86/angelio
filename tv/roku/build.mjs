// Packs the Roku app: node tv/roku/build.mjs [--clips=https://.../]  → tv/roku/out/angelio-roku.zip
// With --serve it also hands out the clips from this Mac, for trying the app on a Roku on the same Wi-Fi.
import { execFileSync } from "node:child_process";
import fs from "node:fs"; import http from "node:http"; import os from "node:os"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname), arg = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || "").slice(n.length + 3);
const clips = path.resolve(arg("dir") || path.join(here, "clips")), port = +(arg("port") || 8790);
const lan = Object.values(os.networkInterfaces()).flat().find((i) => i.family === "IPv4" && !i.internal)?.address || "localhost";
const url = arg("clips") || `http://${lan}:${port}/`, out = path.join(here, "out"), pkg = path.join(out, "app"), zip = path.join(out, "angelio-roku.zip");
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(here, "app"), pkg, { recursive: true });
fs.writeFileSync(path.join(pkg, "manifest"), fs.readFileSync(path.join(pkg, "manifest"), "utf8").replace("CLIPS_URL", url));
execFileSync("zip", ["-qr9X", zip, ".", "-x", "*.DS_Store"], { cwd: pkg });
const kb = Math.round(fs.statSync(zip).size / 1024); if (kb > 4096) throw new Error(`${kb} KB: Roku allows 4 MB`);
console.log(`${zip} (${kb} KB), clips from ${url}`);
if (process.argv.includes("--serve")) http.createServer((q, r) => {
  const f = path.join(clips, path.normalize(decodeURIComponent(q.url.split("?")[0]))), type = { ".mp4": "video/mp4", ".jpg": "image/jpeg", ".json": "application/json" }[path.extname(f)];
  if (!type || !f.startsWith(clips + path.sep) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (a > b) { r.writeHead(416, { "Content-Range": `bytes */${size}` }).end(); return; }
  r.writeHead(m ? 206 : 200, { "Content-Type": type, "Content-Length": b - a + 1, "Accept-Ranges": "bytes", ...(m ? { "Content-Range": `bytes ${a}-${b}/${size}` } : {}) });
  if (q.method === "HEAD") r.end(); else fs.createReadStream(f, { start: a, end: b }).pipe(r);
}).listen(port, () => console.log("Handing out the clips. Leave this open while you play; Ctrl+C stops it."));
