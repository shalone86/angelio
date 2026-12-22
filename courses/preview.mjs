// node courses/preview.mjs [port]: the site on this computer (http://localhost:5190), run by the same Worker code
// that runs it on Cloudflare, with the files in public/ standing in for the Worker's assets.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./worker/index.js";
const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".m4a": "audio/mp4", ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8" };
/** What `env.ASSETS` does on Cloudflare: the file in public/ at the request's path, or a 404. */
export const assets = { async fetch(request) {
  const file = path.join(PUB, decodeURIComponent(new URL(request.url).pathname));
  if (!file.startsWith(PUB + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(file), { headers: { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" } });
} };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = +process.argv[2] || 5190;
  http.createServer(async (req, res) => {
    try {
      const r = await worker.fetch(new Request(`http://localhost:${port}${req.url}`, { method: req.method }), { ASSETS: assets, OLD_SITE: "https://catholiccourses.org" });
      res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  }).listen(port, () => console.log(`http://localhost:${port}`));
}
