import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("the hub's copy of kids.js is identical to the kit's master (npm run kit-sync)", () => {
  assert.equal(fs.readFileSync(new URL("../public/js/kids.js", import.meta.url), "utf8"), fs.readFileSync(new URL("../../kit/kids.js", import.meta.url), "utf8"));
});

test("the picker page exists and its script imports the hub's copy", () => {
  assert.ok(fs.existsSync(new URL("../public/kids/index.html", import.meta.url)));
  assert.match(fs.readFileSync(new URL("../public/kids/kids-page.js", import.meta.url), "utf8"), /from "\/js\/kids\.js"/);
});
