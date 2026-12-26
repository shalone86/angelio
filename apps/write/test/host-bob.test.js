// The host hops on the syllables of what it says (js/host-bob.js), and only then.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { syllables, hopAt } from "../public/js/host-bob.js";

const RATE = 24000;
/** A made-up voice: a 500 Hz swell at each of these times. */
const voice = (times, secs) => Float32Array.from({ length: secs * RATE }, (_, i) => { const t = i / RATE; return times.reduce((s, x) => s + 0.4 * Math.exp(-(((t - x) / 0.05) ** 2)), 0) * Math.sin(2 * Math.PI * 500 * t); });

test("every syllable is found, where it is loudest", () => {
  const times = [0.3, 0.52, 0.8, 1.6, 1.85], got = syllables(voice(times, 2.4), RATE);
  assert.equal(got.length, times.length);
  got.forEach((b, i) => assert.ok(Math.abs(b.t - times[i]) < 0.03, `${b.t} is near ${times[i]}`));
});
test("silence has no syllables", () => assert.deepEqual(syllables(new Float32Array(RATE), RATE), []));
test("up on a syllable, on the ground in a pause", () => {
  const beats = [{ t: 0.3, s: 1 }, { t: 0.8, s: 0.6 }];
  assert.equal(hopAt(beats, 0.3).h, 1); assert.equal(hopAt(beats, 0.8).h, 0.6);
  for (const t of [0, 0.6, 1.2]) assert.equal(hopAt(beats, t).h, 0);
  assert.notEqual(hopAt(beats, 0.3).side, hopAt(beats, 0.8).side);
});
test("every app with a host has a picture that hops, and only a host's voice moves it", () => {
  for (const a of fs.readdirSync(new URL("../../", import.meta.url))) {
    const f = (x) => new URL(`../../${a}/public/js/${x}`, import.meta.url);
    if (!fs.existsSync(f("host-voice.js"))) continue;
    assert.match(fs.readFileSync(f("things.js"), "utf8"), /hostPic = .*data-host/, a);
    assert.match(fs.readFileSync(f("host-voice.js"), "utf8"), /import "\.\/host-bob\.js"[\s\S]*host: true/, a);
    assert.match(fs.readFileSync(new URL(`../../${a}/public/sw.js`, import.meta.url), "utf8"), /js\/host-bob\.js/, `${a} works offline`);
  }
});
