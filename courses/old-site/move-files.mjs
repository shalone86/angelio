// node courses/old-site/move-files.mjs [--check]: copy every file the old pages use (/content/…: video, sound,
// pictures, PDFs) from the old server into the site's own storage (R2 bucket courses-media), under the same path, so
// /content/… keeps working when the old server is gone. Nothing is deleted anywhere. Run it again and it goes on where
// it stopped (old-site/moved.txt lists what is done). --check only compares the list with moved.txt.
// Needs wrangler signed in (CLOUDFLARE_API_TOKEN). Files pass through a scratch folder, one at a time each of 4 lines.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { storeKey } from "../worker/index.js";
const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "..", ".."), OLD = "https://catholiccourses.org", BUCKET = "courses-media";
const TYPES = { mp4: "video/mp4", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml", pdf: "application/pdf" };

/** Every /content/… address in the imported pages. */
export function contentFiles(dir = path.join(HERE, "..", "public", "data", "old")) {
  const seen = new Set();
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (p.endsWith(".json")) for (const m of fs.readFileSync(p, "utf8").matchAll(/"(\/content\/[^"\\]+)"/g)) seen.add(m[1]); } };
  walk(dir);
  return [...seen].sort();
}
const doneFile = path.join(HERE, "moved.txt");
export const moved = () => new Set(fs.existsSync(doneFile) ? fs.readFileSync(doneFile, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")[0]) : []);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = contentFiles(), done = moved(), todo = all.filter((u) => !done.has(u));
  if (process.argv.includes("--check")) { console.log(`${all.length} files, ${all.length - todo.length} moved, ${todo.length} to go`); process.exit(todo.length ? 1 : 0); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "move-")), wrangler = path.join(ROOT, "node_modules", "wrangler", "bin", "wrangler.js");
  let n = 0, bytes = 0, failed = [];
  async function one(u, i) {
    const type = TYPES[u.split(".").pop().toLowerCase()];
    if (!type) throw new Error(`no type known for ${u}`);
    const file = path.join(tmp, `f${i}`);
    await run("curl", ["-sS", "--fail", "-L", "--retry", "3", "-m", "900", "-o", file, OLD + u]);
    const size = fs.statSync(file).size;
    if (!size) throw new Error("came empty");
    await run(process.execPath, [wrangler, "r2", "object", "put", `${BUCKET}/${storeKey(u)}`, "--file", file, "--content-type", type, "--remote"], { cwd: path.join(HERE, ".."), maxBuffer: 1 << 24 });
    fs.rmSync(file, { force: true });
    fs.appendFileSync(doneFile, `${u}\t${size}\n`); n++; bytes += size;
    if (n % 10 === 0 || size > 5e7) console.log(`${n} of ${todo.length} (${(bytes / 1e9).toFixed(2)} GB)`);
  }
  const queue = todo.map((u, i) => [u, i]);
  await Promise.all([0, 1, 2, 3].map(async () => { for (let job; (job = queue.shift());) { try { await one(...job); } catch (e) { failed.push(job[0]); console.log(`FAILED ${job[0]}: ${String(e.message || e).split("\n")[0].slice(0, 200)}`); } } }));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`moved ${n} now (${(bytes / 1e9).toFixed(2)} GB); ${failed.length} failed; ${all.length - moved().size} still to go`);
  process.exit(failed.length ? 1 : 0);
}
