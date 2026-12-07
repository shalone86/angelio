import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT || 4192);
const WORKSHOP_DIR = "/Users/shalone/.gemini/antigravity/scratch/saints-match-layout-workshop";
const MATCH_DIR = "/Users/shalone/angelio/apps/match/public";
const HUB_DIR = "/Users/shalone/angelio/hub/public";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
};

const safeJoin = (root, rel) => {
  const fp = path.resolve(root, rel.replace(/^\/+/, ""));
  return fp.startsWith(root + path.sep) || fp === root ? fp : null;
};

http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  if (urlPath === "/api/art") {
    res.writeHead(200, { "content-type": MIME[".json"] });
    return res.end('{"voxels":{},"drawings":{}}');
  }

  let root = WORKSHOP_DIR;
  let rel = urlPath === "/" ? "index.html" : urlPath;
  if (urlPath.startsWith("/match/")) {
    root = MATCH_DIR;
    rel = urlPath.slice("/match/".length) || "index.html";
  } else if (urlPath.startsWith("/fonts/") || urlPath.startsWith("/emoji/") || urlPath.startsWith("/vendor/")) {
    root = HUB_DIR;
    rel = urlPath.slice(1);
  }

  let fp = safeJoin(root, rel);
  if (!fp) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  try {
    const st = await fs.stat(fp);
    if (st.isDirectory()) fp = path.join(fp, "index.html");
    const data = await fs.readFile(fp);
    res.writeHead(200, { "content-type": MIME[path.extname(fp)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Saints Match Layout & UX Workshop listening at http://127.0.0.1:${PORT}/`);
});
