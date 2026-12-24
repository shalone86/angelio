import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ICONS, parts } from "../public/js/icons.js";
import { THING_PICS } from "../public/js/things.js";

const read = (f) => fs.readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");
test("an emoji on a button becomes its icon and the words stay", () => {
  assert.deepEqual(parts("🔊 Listen again"), ["🔊", " Listen again"]);
  assert.deepEqual(parts("Start ▶"), ["Start ", "▶"]);
  assert.deepEqual(parts("⚙️"), ["⚙"]);
  assert.deepEqual(parts("Same"), ["Same"]);
});
test("every emoji on the kit's How it works card has an icon", () => {
  const card = read("js/kit/lesson.js").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l) && !l.includes('?? "💡"')).join("\n");
  for (const [e] of card.matchAll(/\p{Extended_Pictographic}/gu)) assert.ok(ICONS[e], e);
});
test("the snap blocks are drawings, with no faces", () => {
  for (const f of ["🟦", "🟨"]) assert.ok(read("css/app.css").includes(`things/${THING_PICS[f]}.webp`));
  assert.ok(!/radial-gradient\(circle at 34%/.test(read("css/app.css")));
});
