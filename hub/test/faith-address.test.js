// angelio.org/faith/ is the Faith app's address (his ask, Jan 2, 2027); /watch/, its old one, keeps working with no redirect (home screens, saved trips, the TV app).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import hub from "../worker/index.js";
import { todayStep, stageHref } from "../public/js/today.js";

const env = { WATCH: { fetch: async (r) => new Response(new URL(r.url).pathname) } }, get = (p) => hub.fetch(new Request(`https://angelio.org${p}`), env);
test("both addresses open the same app, and neither sends people to the other", async () => {
  for (const a of ["faith", "watch"]) {
    for (const p of ["/", "/which-way/", "/media/files/a.mp4", "/data/library.json", "/sw.js"]) { const r = await get(`/${a}${p}`); assert.equal(r.status, 200); assert.equal(await r.text(), p); }
    const r = await get(`/${a}?x=1`); assert.equal(r.status, 301); assert.equal(r.headers.get("location"), `https://angelio.org/${a}/?x=1`);
  }
});
test("Today's Lesson opens the new address, and a lesson open at the old one still counts", () => {
  const step = { app: "watch", stage: "who-is-god", title: "Who Is God?" }, hash = "#/lesson/who-is-god"; assert.equal(stageHref(step), `/faith/${hash}`);
  const plan = JSON.stringify({ v: 1, date: "2027-01-02", track: "catechism", grade: "1", i: 0, steps: [step] }), store = { getItem: () => plan, removeItem() {}, setItem() {} };
  for (const pathname of ["/faith/", "/watch/"]) assert.ok(todayStep({ pathname, hash }, store), pathname);
  assert.equal(todayStep({ pathname: "/games/", hash }, store), null);
});
test("offline, what was saved at one address plays at the other (videos, pictures, the library)", async () => {
  const at = new Map([["https://angelio.org/watch/media/files/a.mp4", "video"], ["https://angelio.org/watch/data/library.json", "library"], ["https://angelio.org/faith/js/app.js", "app"]]);
  const match = async (r) => { const t = at.get(r.url ?? r); return t ? new Response(t) : undefined; }, self = { location: new URL("https://angelio.org/faith/sw.js") };
  vm.runInNewContext(fs.readFileSync(new URL("../public/js/sw-offline.js", import.meta.url), "utf8"), { self, URL, Request, Response, Headers, Set, caches: { match, open: async () => ({ match, keys: async () => [] }), keys: async () => [] }, fetch: async () => { throw new Error("offline"); } });
  const off = self.angelioOffline, req = (p) => new Request(`https://angelio.org${p}`);
  for (const a of ["faith", "watch"]) {
    assert.equal(await (await off.handle(req(`/${a}/media/files/a.mp4`))).text(), "video");
    assert.equal(await (await off.saved(req(`/${a}/data/library.json`))).text(), "library");
    assert.equal(await (await off.saved(req(`/${a}/js/app.js`))).text(), "app");
  }
  assert.equal(await off.saved(req("/math/index.html")), undefined);
});
test("the site's own links go to the new address", () => {
  const pub = new URL("../public/", import.meta.url), files = fs.readdirSync(pub, { recursive: true }).map(String).filter((f) => /\.(js|html)$/.test(f) && !/^(vendor|studio\/lesson3d)/.test(f));
  for (const f of files) assert.doesNotMatch(fs.readFileSync(new URL(f, pub), "utf8"), /href(="|: "|: `|: c \? `|\s*=\s*`)\/watch\/(["#?$`]|which-way)/, f);
});
