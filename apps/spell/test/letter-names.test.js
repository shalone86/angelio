// A spelled-out word plays Mom's or Dad's own letter names (angelio.org/admin/sounds, "Letter names"), all in one person's voice.
import test from "node:test";
import assert from "node:assert/strict";
import { setLineIndex, speechPieces } from "../public/js/kit/tts.js";
const said = (t) => speechPieces(t).filter((p) => !p.pause).map((p) => (p.clip ? p.clip.match(/set=(\w)&id=([\w-]+)/).slice(1).join(":") : p.text));
test("letter names are the family's recordings when one of them has every letter", () => {
  setLineIndex({ f: { ay: 1, "name-b": 1, "name-g": 1 }, m: { ay: 1, "name-b": 1, "name-t": 1 } });
  assert.deepEqual(said("Bag. B, A, G."), ["Bag.", "f:name-b", "f:ay", "f:name-g"]);
  assert.deepEqual(said("Bat. B, A, T."), ["Bat.", "m:name-b", "m:ay", "m:name-t"]); // Mom has no T: Dad says them all
  assert.deepEqual(said("Cab. C, A, B."), ["Cab.", "C, A, B."]); // nobody has C yet: the usual voice
  setLineIndex(null);
});
test("A and I as words, and T-shirt, stay with the sentence", () => {
  setLineIndex({ f: { ay: 1, eye: 1, "name-t": 1 }, m: {} });
  for (const t of ["A cat ran.", "I am here.", "Wear a T-shirt."]) assert.deepEqual(said(t), [t]);
  setLineIndex(null);
});
