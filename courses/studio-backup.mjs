// node courses/studio-backup.mjs: copy what he has saved in the courses site's Studio (Cloudflare storage, bucket
// courses-media, studio/…) into backup/courses-studio/ in the repo, so there is a copy outside Cloudflare.
// Run every night by .github/workflows/courses-studio-backup.yml, which commits what changed ("Studio backup: …").
// Needs CLOUDFLARE_API_TOKEN (and CLOUDFLARE_ACCOUNT_ID; without it, the token's own account is used).
//
// Copied: the front page words (site.json), the lists (index.json) and every lesson, long read, blog post and plain
// page he has saved (post/<kind>/<slug>.json). Not copied: the older versions (studio/history/, they stay in the
// storage) and uploaded pictures, video and sound (content/studio/…, too big for git).
// To put a document back: `npx wrangler r2 object put courses-media/studio/<name> --file backup/courses-studio/<name> --remote`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "..", "backup", "courses-studio");
const BUCKET = "courses-media", API = "https://api.cloudflare.com/client/v4";
const DOC = /^(site|index)\.json$|^post\/(lesson|course|blog|page)\/[a-z0-9_][a-z0-9_-]*\.json$/;

/** The file in the backup for a name in the storage, or "" for anything that is not one of the Studio's documents. */
export function backupPath(key, prefix = "studio/") {
  const name = key.startsWith(prefix) ? key.slice(prefix.length) : "";
  return DOC.test(name) && name.length < 200 ? name : "";
}
/** A document as it is written into the repo: one value a line, so a change reads well on GitHub. */
export const pretty = (text) => JSON.stringify(JSON.parse(text), null, 1) + "\n";

/** Copy the Studio's documents into `out`; gives { documents, changed: [names] }. `get(path)` asks Cloudflare. */
export async function backup({ get, out = OUT, prefix = "studio/" }) {
  const keys = [`${prefix}site.json`, `${prefix}index.json`];
  for (let cursor = ""; ;) {
    const r = await get(`objects?prefix=${encodeURIComponent(`${prefix}post/`)}&per_page=1000${cursor && `&cursor=${encodeURIComponent(cursor)}`}`);
    if (!r.ok) throw new Error(`Cloudflare said ${r.status} listing the Studio's documents`);
    const j = await r.json();
    keys.push(...j.result.map((o) => o.key));
    cursor = j.result_info?.is_truncated ? j.result_info.cursor : "";
    if (!cursor) break;
  }
  const changed = []; let documents = 0;
  for (const key of keys) {
    const name = backupPath(key, prefix);
    if (!name) continue;
    const r = await get(`objects/${key.split("/").map(encodeURIComponent).join("/")}`);
    if (r.status === 404) continue;                                    // not saved in the Studio yet: the site still uses its own copy
    if (!r.ok) throw new Error(`Cloudflare said ${r.status} reading ${key}`);
    const text = pretty(await r.text()), file = path.join(out, name);
    documents++;
    if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === text) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    changed.push(name);
  }
  return { documents, changed };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) { console.error("CLOUDFLARE_API_TOKEN is not set."); process.exit(1); }
  const headers = { authorization: `Bearer ${token}` };
  let account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!account) {
    const r = await fetch(`${API}/accounts`, { headers });
    account = r.ok ? (await r.json()).result?.[0]?.id : "";
    if (!account) { console.error("Couldn't find the Cloudflare account: set CLOUDFLARE_ACCOUNT_ID."); process.exit(1); }
  }
  const args = process.argv.slice(2), flag = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  const { documents, changed } = await backup({
    get: (p) => fetch(`${API}/accounts/${account}/r2/buckets/${BUCKET}/${p}`, { headers }),
    out: flag("--out") ?? OUT, prefix: flag("--prefix") ?? "studio/",
  });
  // one line the workflow uses as its commit message
  console.log(changed.length ? `Studio backup: courses site (${changed.length === 1 ? changed[0] : `${changed.length} documents`})` : `Nothing new: ${documents} saved in the Studio, all backed up already.`);
}
