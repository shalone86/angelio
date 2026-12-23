// The nightly copy of the Studio's documents into the repo (studio-backup.mjs): only the Studio's own documents, only
// into the backup folder, written again only when they changed.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { backup, backupPath, pretty } from "../studio-backup.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

test("only the Studio's documents get a place in the backup", () => {
  assert.equal(backupPath("studio/site.json"), "site.json");
  assert.equal(backupPath("studio/index.json"), "index.json");
  assert.equal(backupPath("studio/post/lesson/why-do-we-veil-statues.json"), "post/lesson/why-do-we-veil-statues.json");
  assert.equal(backupPath("studio/post/page/about.json"), "post/page/about.json");
  for (const key of ["studio/history/site/2026-12-22T10:00:00.000Z.json", "studio/post/lesson/../../x.json", "studio/post/other/x.json", "studio/post/lesson/x.txt",
    "studio/post/lesson/a/b.json", "content/studio/2026/12/a.png", "studio/../x.json", "studio//site.json", "site.json", "studio/post/lesson/.json"]) assert.equal(backupPath(key), "", key);
});

/** Cloudflare's answers, from a small set of stored documents. */
const cloud = (stored, pages = 1) => async (p) => {
  const answer = (body, status = 200) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  if (p.startsWith("objects?")) {
    const q = new URLSearchParams(p.slice(8)), keys = Object.keys(stored).filter((k) => k.startsWith(q.get("prefix"))).sort();
    const size = Math.ceil(keys.length / pages) || 1, at = +(q.get("cursor") ?? 0), part = keys.slice(at, at + size);
    return answer({ result: part.map((key) => ({ key })), result_info: at + size < keys.length ? { is_truncated: true, cursor: String(at + size) } : {} });
  }
  const key = decodeURIComponent(p.slice("objects/".length));
  return key in stored ? answer(stored[key]) : answer("no", 404);
};

test("it copies what is saved, skips the older versions, and writes a file again only when it changed", async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "backup-"));
  const stored = {
    "studio/site.json": '{"name":"Catholic Courses","title":"A"}',
    "studio/post/lesson/one.json": '{"slug":"one"}', "studio/post/blog/two.json": '{"slug":"two"}', "studio/post/page/about.json": '{"slug":"about"}',
    "studio/post/lesson/Bad Name.json": "{}", "studio/history/site/2026-12-22T10:00:00.000Z.json": '{"old":true}',
  };
  let r = await backup({ get: cloud(stored, 2), out });               // (the list comes in two parts)
  assert.equal(r.documents, 4); assert.deepEqual(r.changed.sort(), ["post/blog/two.json", "post/lesson/one.json", "post/page/about.json", "site.json"]);
  assert.equal(fs.readFileSync(path.join(out, "site.json"), "utf8"), '{\n "name": "Catholic Courses",\n "title": "A"\n}\n');
  assert.ok(!fs.existsSync(path.join(out, "index.json")), "the lists were never saved in the Studio: nothing to copy");
  assert.ok(!fs.existsSync(path.join(out, "history")));
  r = await backup({ get: cloud(stored), out });
  assert.deepEqual(r, { documents: 4, changed: [] }, "a second night with no saves changes nothing");
  stored["studio/site.json"] = '{"name":"Catholic Courses","title":"B"}'; stored["studio/index.json"] = '{"topics":[]}';
  r = await backup({ get: cloud(stored), out });
  assert.deepEqual(r.changed.sort(), ["index.json", "site.json"]);
  assert.equal(pretty('{"a":[1,2]}'), '{\n "a": [\n  1,\n  2\n ]\n}\n');
  fs.rmSync(out, { recursive: true, force: true });
});

test("a failure is an error, never a half-quiet backup", async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "backup-"));
  await assert.rejects(backup({ get: async () => new Response("no", { status: 403 }), out }), /403/);
  await assert.rejects(backup({ get: cloud({ "studio/site.json": "not json" }), out }), SyntaxError);
  fs.rmSync(out, { recursive: true, force: true });
});

test("the nightly job runs the script, on main only, and its commits don't deploy", () => {
  const job = fs.readFileSync(path.join(ROOT, ".github", "workflows", "courses-studio-backup.yml"), "utf8"), deploy = fs.readFileSync(path.join(ROOT, ".github", "workflows", "deploy.yml"), "utf8");
  assert.match(job, /node courses\/studio-backup\.mjs/); assert.match(job, /schedule:\s*\n\s*- cron:/); assert.match(job, /github\.ref == 'refs\/heads\/main'/);
  assert.match(job, /git add backup\/courses-studio\n/, "it commits only the backup folder");
  assert.doesNotMatch(job, /studio-backup\.mjs \|/, "no pipe after the script: a failure must fail the step");
  assert.match(deploy, /startsWith\(github\.event\.head_commit\.message \|\| '', 'Studio backup:'\)/);
  assert.ok(fs.readFileSync(path.join(ROOT, "courses", "studio-backup.mjs"), "utf8").includes("`Studio backup: courses site ("), "its commit message starts the way the deploy skips");
});
