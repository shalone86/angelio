import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { hostKey, hostPieces, READERS } from "../public/js/host-voice.js";
import { HOST_LINES } from "../public/js/host-lines.js";
import { HOSTS } from "../public/js/things.js";

const words = (p) => p?.map((x) => (x.pause ? "-" : x.text)).filter((x) => x !== "-").join(" ");

test("every topic with an animal on the card has that animal's voice", () => {
  assert.deepEqual(Object.keys(READERS).sort(), Object.keys(HOSTS).sort());
  for (const who of Object.values(READERS)) assert.ok(HOST_LINES[who]?.split(" ").length > 30, `${who} has recordings`);
});
test("each recording listed is in the app, and nothing else is", () => {
  for (const [who, ids] of Object.entries(HOST_LINES)) assert.deepEqual(fs.readdirSync(new URL(`../public/said/${who}/`, import.meta.url)).sort(), ids.split(" ").map((i) => `line-${i}.m4a`).sort());
});
test("a line is found however it ends, and a counted number is its word", () => {
  assert.equal(hostKey("Great job!"), hostKey("great  job."));
  assert.equal(hostKey("3"), hostKey("Three."));
  assert.equal(hostPieces("bear", "Great job!").length, 1);
});
test("a pattern is said word by word", () => {
  assert.equal(words(hostPieces("songbird", "Say it out loud: red, blue, blue, red, blue, blue… What comes next?")), "Say it out loud red blue blue red blue blue What comes next?");
  assert.equal(words(hostPieces("songbird", "Red red, blue blue, red red!")), "red red blue blue red red");
});
test("a line nobody recorded is left to the usual voice", () => assert.equal(hostPieces("bear", "Somebody wrote this line yesterday."), null));
