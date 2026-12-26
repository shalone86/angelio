// The one line each host says the first time it reads to a child ("Hi! I'm Crab …"): writes lines-hello.json, { host: [line] }, for record-app.py hello <out folder>.
import fs from "node:fs";
const J = (f) => import(new URL(`../../apps/${f}`, import.meta.url).href);
export const APPS = ["snap", "fractions", "maps", "measure", "doubles", "grammar", "regroup", "letters", "read", "spell", "write"];
/** { app: { host: line } } */
export async function hellos() {
  const out = {};
  for (const a of APPS) { const V = await J(`${a}/public/js/host-voice.js`), who = Object.values(V.READERS ?? (await J(`${a}/public/js/things.js`)).HOSTS); out[a] = Object.fromEntries(who.map((h) => [h, V.helloLine(h)])); }
  return out;
}
if (process.argv[1]?.endsWith("say-hello.mjs")) {
  const all = Object.assign({}, ...Object.values(await hellos()));
  fs.writeFileSync(new URL("lines-hello.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(all).map(([h, t]) => [h, [t]])), null, 1)); console.log(Object.keys(all).length, "hosts");
}
