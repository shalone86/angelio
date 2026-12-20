import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeDraft, reconcileDraft, mergeMessage } from "../public/studio/draft-merge.js";

const spec = { lists: ["lessons", "songs"], maps: ["words"] };
const L = (id, t = id) => ({ id, title: t });
const base = { lessons: [L("a"), L("b"), L("c")], songs: [], words: { x: 1 } };
const clone = (o) => JSON.parse(JSON.stringify(o));

test("his edit is kept when another item changed elsewhere", () => {
  const draft = clone(base); draft.lessons[0].title = "A2";
  const fresh = clone(base); fresh.lessons[1].title = "B2";
  const m = mergeDraft(base, draft, fresh, spec);
  assert.deepEqual(m.merged.lessons.map((x) => x.title), ["A2", "B2", "c"]);
  assert.equal(m.kept, 1); assert.deepEqual(m.conflicts, []);
});
test("his add is kept (appended after fresh order)", () => {
  const draft = clone(base); draft.lessons.push(L("n"));
  const fresh = clone(base); fresh.lessons.unshift(L("z"));
  const m = mergeDraft(base, draft, fresh, spec);
  assert.deepEqual(m.merged.lessons.map((x) => x.id), ["z", "a", "b", "c", "n"]);
});
test("his delete is kept", () => {
  const draft = clone(base); draft.lessons.splice(1, 1);
  const fresh = clone(base); fresh.lessons[2].title = "C2";
  const m = mergeDraft(base, draft, fresh, spec);
  assert.deepEqual(m.merged.lessons.map((x) => x.id), ["a", "c"]);
  assert.equal(m.merged.lessons[1].title, "C2"); assert.equal(m.kept, 1);
});
test("same item changed on both sides: fresh wins and is reported", () => {
  const draft = clone(base); draft.lessons[0].title = "mine";
  const fresh = clone(base); fresh.lessons[0].title = "theirs";
  const m = mergeDraft(base, draft, fresh, spec);
  assert.equal(m.merged.lessons[0].title, "theirs");
  assert.equal(m.kept, 0); assert.deepEqual(m.conflicts, ["lessons: mine"]);
  assert.match(mergeMessage(m), /lessons: mine/);
});
test("deleted by him but edited elsewhere: fresh kept and listed", () => {
  const draft = clone(base); draft.lessons.splice(0, 1);
  const fresh = clone(base); fresh.lessons[0].title = "A!";
  const m = mergeDraft(base, draft, fresh, spec);
  assert.equal(m.merged.lessons.length, 3); assert.equal(m.conflicts.length, 1);
});
test("maps merge by key", () => {
  const draft = clone(base); draft.words.y = 2; delete draft.words.x;
  const fresh = clone(base); fresh.words.w = 9;
  const m = mergeDraft(base, draft, fresh, spec);
  assert.deepEqual(m.merged.words, { w: 9, y: 2 });
});
test("only reordered: fresh order kept, nothing to carry", () => {
  const draft = clone(base); draft.lessons.reverse();
  const fresh = clone(base); fresh.lessons.push(L("d"));
  const m = mergeDraft(base, draft, fresh, spec);
  assert.deepEqual(m.merged.lessons.map((x) => x.id), ["a", "b", "c", "d"]); assert.equal(m.kept, 0);
});
test("no change: nothing", () => {
  const m = mergeDraft(base, clone(base), clone(base), spec);
  assert.equal(m.kept, 0); assert.deepEqual(m.conflicts, []);
});
test("reconcileDraft: never silently drops a draft", () => {
  const draft = clone(base); draft.lessons[0].title = "A2";
  const fresh = clone(base); fresh.lessons[1].title = "B2";
  assert.equal(reconcileDraft(null, "v2", fresh, "lib", spec).action, "none");
  assert.equal(reconcileDraft({ base: "v2", lib: draft }, "v2", fresh, "lib", spec).action, "same");
  assert.equal(reconcileDraft({ base: "v1", lib: draft }, "v2", fresh, "lib", spec).action, "ask-old");
  const r = reconcileDraft({ base: "v1", baseLib: base, lib: draft }, "v2", fresh, "lib", spec);
  assert.equal(r.action, "merge"); assert.equal(r.kept, 1);
  assert.equal(reconcileDraft({ base: "v1", baseLib: base, lib: clone(base) }, "v2", fresh, "lib", spec).action, "none");
});
