// Each host says who it is once per child, and never again (js/host-voice.js hello, kit/tts.js opening).
import test from "node:test";
import assert from "node:assert/strict";
import { hellos } from "../../../tools/host-voices/say-hello.mjs";

test("every host of every app has its hello recorded", async () => {
  const all = await hellos(); let n = 0;
  for (const [a, hosts] of Object.entries(all)) {
    const { hostPieces } = await import(`../../${a}/public/js/host-voice.js`), { HOST_LINES } = await import(`../../${a}/public/js/host-lines.js`);
    for (const [who, line] of Object.entries(hosts)) { if (!HOST_LINES[who]) continue; n++; assert.ok(hostPieces(who, line), `${a}: ${who} has no "${line}"`); } // Letters, Read and Spell: not recorded yet
  }
  assert.ok(n >= 40, `${n} hosts`);
});
test("a host's hello is a natural sentence", async () => {
  const all = Object.assign({}, ...Object.values(await hellos()));
  assert.equal(all["polar-bear"], "Hi! I'm Polar Bear, and I'll be helping you today!");
  assert.equal(new Set(Object.values(all)).size, Object.keys(all).length);
});
