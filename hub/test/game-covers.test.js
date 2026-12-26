// Every game's card on the games page has its own icon's gradient behind the icon, never the plain blue one.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { APP_LIST } from "../public/js/apps.js";
const css = fs.readFileSync(new URL("../public/css/hub.css", import.meta.url), "utf8");
test("every playable game has a color behind its icon", () => {
  for (const a of APP_LIST.filter((x) => x.subject === "games" && (x.path || x.href))) {
    const id = a.path || a.href.split("/").filter(Boolean).pop();
    assert.ok(css.includes(`.game-tile[data-game="${id}"] .game-cover { background: linear-gradient(`), id);
  }
});
