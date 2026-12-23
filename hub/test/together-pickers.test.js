// Play together's setup sheet (kit/together.js): characters AND scenery are picture rows that open the picture grid, in every arcade
// game, never a long list of text buttons (his note, Dec 23: "picking the scenery (like banner) should be just like picking characters").
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { playerRows } from "../../kit/together.js";

const read = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const games = fs.readdirSync(new URL("../../apps/", import.meta.url)).filter((a) => fs.existsSync(new URL(`../../apps/${a}/public/js/app.js`, import.meta.url)) && /openTogetherSetup\(/.test(read(`apps/${a}/public/js/app.js`)));

test("every two-player game gives the setup sheet picture rows, and none lists its scenery as buttons", () => {
  assert.deepEqual(games, ["belltower", "candles", "garden", "kitchen", "match", "porter", "procession", "usher"]);
  for (const g of games) {
    const app = read(`apps/${g}/public/js/app.js`), call = app.slice(app.indexOf("openTogetherSetup({"));
    assert.match(call.slice(0, 2600), /pickers: /, g);
    assert.doesNotMatch(app, /characters: ?[[{]/, `${g}: no list of buttons for characters or scenery`);
    assert.doesNotMatch(app, /tg-chef/, `${g}: no copy of its own`);
  }
  for (const [g, cat] of [["candles", "rack"], ["garden", "gardenStyle"], ["kitchen", "kitchenStyle"], ["porter", "gate"]])
    assert.match(read(`apps/${g}/public/js/app.js`), new RegExp(`category: "${cat}"[^}]*surprise: true[^}]*pick: shared`), `${g}: the scenery opens the home card's grid`);
});

test("the kit: a row keeps its pick to itself, and the sheet has no option for a list of characters", () => {
  const kit = read("kit/together.js"), fn = kit.slice(kit.indexOf("function pickerRow"), kit.indexOf("export function openTogetherSetup"));
  assert.match(fn, /let mem = getUnlockState\(S\)/); assert.match(fn, /S: SS/);
  assert.doesNotMatch(fn, /equipItem\(|[^S]S\.setSetting/, "the saved pick never changes here");
  assert.doesNotMatch(kit.slice(kit.indexOf("export function openTogetherSetup")), /characters/);
});

test("playerRows: one for Blue, one for Red, each writing its own side", () => {
  const pick = { blue: "a", red: "b" }, rows = playerRows({ items: [], category: "chef", kind: "who", pick, thing: "chef" });
  assert.deepEqual(rows.map((r) => [r.player, r.key, r.label, r.ask]), [["blue", "blue", "Blue's chef", "Blue, pick your chef!"], ["red", "red", "Red's chef", "Red, pick your chef!"]]);
  assert.ok(rows.every((r) => r.pick === pick && r.category === "chef" && r.kind === "who"));
});
