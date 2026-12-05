// The diorama's phone layout ("Corners") turns on by one query. Phones of every size get it, standing up or
// lying down; tablets and computers never do, so they keep the shelf-and-tabs layout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../public/games/diorama/${f}`, import.meta.url), "utf8");
const css = read("diorama.css");
const app = read("app.js");
const html = read("index.html");
const QUERY = app.match(/PHONE_QUERY = "([^"]+)"/)?.[1];

/** Does a media query list like "(max-width: 599px), (max-height: 499px)" match a viewport? */
function matches(query, w, h) {
  return query.split(",").some((part) => part.split(" and ").every((c) => {
    const m = c.trim().match(/^\((max|min)-(width|height):\s*(\d+)px\)$/);
    if (!m) throw new Error(`can't read ${c}`);
    const v = m[2] === "width" ? w : h;
    return m[1] === "max" ? v <= Number(m[3]) : v >= Number(m[3]);
  }));
}

test("the phone layout uses one query in the stylesheet and the script", () => {
  assert.ok(QUERY, "app.js has PHONE_QUERY");
  assert.ok(css.includes(`@media ${QUERY} {`), "diorama.css has the same query");
});

test("every phone gets Corners, standing up and lying down (browser bars taken off)", () => {
  const phones = [[360, 640], [375, 553], [390, 664], [412, 680], [430, 740], [568, 260], [667, 300], [844, 340], [855, 250], [932, 380]];
  for (const [w, h] of phones) assert.ok(matches(QUERY, w, h), `phone ${w}x${h}`);
});

test("tablets and computers keep the old layout, both ways round", () => {
  const big = [
    [744, 1133], [1133, 690], [768, 1024], [1024, 768], [1024, 690], [820, 1180], [1180, 820], [834, 1194], [1194, 760],
    [600, 960], [960, 530], [800, 1280], [1280, 740], [1280, 600], [1366, 640], [1440, 800], [1920, 960],
  ];
  for (const [w, h] of big) assert.ok(!matches(QUERY, w, h), `tablet or computer ${w}x${h}`);
});

test("the phone-only buttons and drawers are in the page and hidden everywhere else", () => {
  for (const id of ["world-pill", "world-name", "more-btn", "fig-btn", "more-sheet", "sheet-scrim"]) assert.match(html, new RegExp(`id="${id}"`));
  for (const act of ["help", "sound", "reset", "clear"]) assert.match(html, new RegExp(`data-more="${act}"`));
  assert.match(html, /data-act="done"/);
  const before = css.slice(0, css.indexOf(`@media ${QUERY} {`));
  assert.match(before, /\.world-pill, \.more-btn, \.fig-btn, \.sheet-grab, \.sheet-close, \.sheet-scrim, \.more-sheet, \.sel-done \{ display: none; \}/);
});

// ───────── swipe a drawer to close it ─────────
import { swipeIntent, closeDistance } from "../public/games/diorama/swipe.js";

test("drawers close with a swipe toward their edge, and lists scroll back first", () => {
  // Standing up: the drawer is at the bottom, so a swipe down closes it
  assert.equal(swipeIntent(0, 12), "close");
  assert.equal(swipeIntent(3, 12), "close");
  assert.equal(swipeIntent(0, -12), "scroll", "up scrolls the list");
  assert.equal(swipeIntent(14, 5), "scroll", "sideways scrolls the category chips");
  assert.equal(swipeIntent(0, 12, { listScrolled: true }), "scroll", "a scrolled list scrolls back up first");
  // Lying down: the drawer is on the right, so a swipe right closes it
  assert.equal(swipeIntent(12, 2, { sideways: true }), "close");
  assert.equal(swipeIntent(-12, 0, { sideways: true }), "scroll");
  assert.equal(swipeIntent(2, 12, { sideways: true }), "scroll", "up and down scrolls the list");
  // A short drag springs back; a quarter of the drawer (at most 110px) closes it
  assert.equal(closeDistance(460), 110);
  assert.equal(closeDistance(300), 75);
  assert.equal(closeDistance(100), 40);
  assert.match(app, /attachSwipeClose\(\$\("#shelf-sheet"\)/);
  assert.match(app, /attachSwipeClose\(\$\("#more-sheet"\)/);
  assert.match(readFileSync(new URL("../public/games/sw.js", import.meta.url), "utf8"), /diorama\/swipe\.js/);
});
