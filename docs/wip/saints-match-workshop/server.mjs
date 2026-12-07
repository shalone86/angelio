import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const REPO_THREE = "/Users/shalone/angelio/apps/match/public/vendor/three-r128.min.js";
const PORT = Number(process.env.PORT || 4188);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".vox": "application/octet-stream",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const send = (res, status, body, type = "text/plain; charset=utf-8") => {
  res.writeHead(status, {
    "content-type": type,
    "cache-control": "no-store",
  });
  res.end(body);
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);
    const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const target = path.resolve(ROOT, rel);

    if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
      return send(res, 403, "Forbidden");
    }

    try {
      const data = await fs.readFile(target);
      return send(res, 200, data, MIME[path.extname(target).toLowerCase()] || "application/octet-stream");
    } catch (err) {
      // Allow running from inside the Angelio repo (docs/wip/saints-match-workshop/) without duplicating Three.js.
      if (rel === "vendor/three-r128.min.js") {
        const repoFallback = path.resolve(ROOT, "../../../apps/match/public/vendor/three-r128.min.js");
        for (const p of [repoFallback, REPO_THREE]) {
          try {
            const data = await fs.readFile(p);
            return send(res, 200, data, MIME[".js"]);
          } catch {
            /* try next */
          }
        }
      }
      if (err.code === "ENOENT") return send(res, 404, "Not found");
      throw err;
    }
  } catch (err) {
    return send(res, 500, String(err?.stack || err));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Saints Match Workshop ready at http://127.0.0.1:${PORT}/`);
});
