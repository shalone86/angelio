// The learning apps' hosts have about 40,000 recordings. For a trip (hub/public/trip) that many downloads are slow, so when an
// app is put up (tools/deploy.mjs) its recordings are also packed, each host's in a few big files with one list for them all:
//   said/<host>.<n>.pack   the recordings, one right after another (10 MB at most: Cloudflare takes no file over 25 MB)
//   said/packs.json        { v: HOST_VERSION, packs: [[host, n, "id:bytes id:bytes …"], …] }, in the same order
// They're made again every time and never in git (.gitignore). Dad's and Mom's copied voices (the hub's voices/) are packed the same way. By hand: node tools/host-packs.mjs read voices
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
export const MOST = 10e6;

export async function makePacks(root, out = `${root}/said`) {
  const list = path.resolve(root, "js/host-lines.js");
  if (!fs.existsSync(list)) return null;
  const { HOST_LINES, HOST_VERSION } = await import(pathToFileURL(list)), packs = [];
  fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(out)) if (/\.pack$/.test(f)) fs.rmSync(`${out}/${f}`);
  for (const [who, ids] of Object.entries(HOST_LINES)) {
    let part = [], names = [], size = 0, n = 0;
    const close = () => {
      if (!part.length) return;
      fs.writeFileSync(`${out}/${who}.${n}.pack`, Buffer.concat(part));
      packs.push([who, n++, names.join(" ")]); part = []; names = []; size = 0;
    };
    for (const id of ids.split(" ").filter(Boolean)) {
      const b = fs.readFileSync(`${root}/said/${who}/line-${id}.m4a`);
      if (size + b.length > MOST) close();
      part.push(b); names.push(`${id}:${b.length}`); size += b.length;
    }
    close();
  }
  fs.writeFileSync(`${out}/packs.json`, JSON.stringify({ v: HOST_VERSION, packs }));
  return packs.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const a of process.argv.slice(2)) console.log(a, await makePacks(a === "voices" ? "hub/public/voices" : `apps/${a}/public`), "packs");
