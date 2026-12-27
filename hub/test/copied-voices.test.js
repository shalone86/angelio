// Who reads: Mom until somebody picks, in her own recordings and then in a copy of her voice; Dad's lines when he's picked.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
const store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
const { setCopies, setLineIndex, setHostLines, speechPieces, lineId, lineKey, chosenVoice } = await import("../../kit/tts.js");
const id = (t) => lineId(lineKey(t)).slice(5), clip = (t) => speechPieces(t).map((p) => p.clip ?? p.text);
beforeEach(() => { delete store["angelio:voice"]; setHostLines(null); setLineIndex(null); setCopies({ m: `${id("Great job!")} ${id("Tap a pew.")}`, f: `${id("Great job!")} ${id("Come in!")}` }, "v1"); });
test("Mom reads first, however the line ends; Dad has what she hasn't", () => {
  assert.equal(chosenVoice(), "f");
  assert.deepEqual(clip("Great job! Come in!"), [`/voices/said/f/line-${id("great job")}.m4a?v=v1`, `/voices/said/f/line-${id("come in")}.m4a?v=v1`]);
  assert.deepEqual(clip("Tap a pew."), [`/voices/said/m/line-${id("tap a pew")}.m4a?v=v1`]);
  assert.deepEqual(clip("Nobody said this."), ["Nobody said this."]);
});
test("Dad when he's picked; no copies with the robot; a real recording before a copy", () => {
  store["angelio:voice"] = "m"; assert.match(clip("Great job!")[0], /said\/m\//);
  store["angelio:voice"] = "robot"; assert.deepEqual(clip("Great job!"), ["Great job!"]);
  store["angelio:voice"] = "m"; setLineIndex({ m: { [lineId("Great job!")]: 7 }, f: {} });
  assert.match(clip("Great job!")[0], /^\/api\/clip\?set=m&id=line-\w+&v=7$/);
});
test("a host reads its lesson whether Dad or Mom reads the rest, not when a friend is picked", () => {
  setHostLines((s) => (s === "Great job!" ? [{ clip: "crab", text: s }] : null));
  for (const v of ["m", "f"]) { store["angelio:voice"] = v; assert.deepEqual(clip("Great job!"), ["crab"]); }
  store["angelio:voice"] = "v-aunt"; assert.match(clip("Great job!")[0], /said\/f\//);
});
