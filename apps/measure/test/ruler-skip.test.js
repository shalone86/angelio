// Dec 2026: the ruler slides by dragging it (finger or mouse) as well as the Slide buttons, and leaving a new
// question's "Watch how" walkthrough before it has played asks first, out loud.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { rulerSvg, rulerGeom, dragRuler, RULER_SLIDE } from "../public/js/measure-svg.js";
import { SKIP_WARN, warnBeforeSkip, levelById, makeLevel } from "../public/js/measure.js";

const read = (f) => fs.readFileSync(new URL(`../public/${f}`, import.meta.url), "utf8");
const APP = read("js/app.js");
const fnBody = (name) => { const a = APP.indexOf(`function ${name}(`); return APP.slice(a, APP.indexOf("\nasync function ", a + 10) > 0 ? APP.indexOf("\nasync function ", a + 10) : undefined); };

test("dragging moves the ruler one step per ruler cap, and snaps to the nearest step", () => {
  const { CAP } = rulerGeom();
  assert.deepEqual(dragRuler(0, 0), { live: 0, snap: 0 });
  assert.deepEqual(dragRuler(1, -CAP), { live: 0, snap: 0 }, "drag left one step lines up 0 from +1");
  assert.equal(dragRuler(-1, CAP * 0.6).snap, 0, "past halfway snaps to the next step");
  assert.equal(dragRuler(-1, CAP * 0.4).snap, -1, "short of halfway stays");
  assert.deepEqual(dragRuler(1, CAP * 10), { live: RULER_SLIDE.max, snap: RULER_SLIDE.max }, "can't drag past the end");
  assert.deepEqual(dragRuler(-1, -CAP * 10), { live: RULER_SLIDE.min, snap: RULER_SLIDE.min });
});

test("every start offset of an align-ruler question can be dragged to 0", () => {
  const { CAP } = rulerGeom();
  let n = 0;
  for (const id of ["g2-ruler-measure", "g3-quarter-lineplot"]) {
    const lvl = levelById(id);
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of makeLevel(lvl, seed).filter((x) => x.type === "align-ruler")) {
        const start = q.ruler.startOffset ?? 1;
        assert.ok(start >= RULER_SLIDE.min && start <= RULER_SLIDE.max, `${id} start ${start} in range`);
        assert.equal(dragRuler(start, -start * CAP).snap, 0);
        n++;
      }
    }
  }
  assert.ok(n > 20, "found align-ruler questions");
});

test("the ruler body (wood, ticks, numbers) is one group the drag can move; the object stays put", () => {
  const svg = rulerSvg({ unit: "in", max: 6, obj: { kind: "pencil", units: 4 }, rulerOffset: 1, showZeroGuide: true });
  const g = svg.slice(svg.indexOf("<g class=\"ruler-body\" data-ruler-body>"), svg.lastIndexOf("</g>"));
  assert.ok(g.length > 0, "ruler body group");
  assert.match(g, /fill="#ffe580"/, "wood inside the group");
  assert.match(g, />0</, "0 label inside the group");
  assert.doesNotMatch(g, /line up 0!/, "the 0 guide stays outside");
});

test("align-ruler question: drag by pointer, keep both Slide buttons, snap on release", () => {
  const f = fnBody("askAlignRuler");
  assert.match(f, /data-slide="-1"/);
  assert.match(f, /data-slide="1"/);
  for (const ev of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) assert.ok(f.includes(`"${ev}"`), ev);
  assert.match(f, /setPointerCapture/);
  assert.match(f, /dragRuler\(/);
  assert.match(f, /offset = snap;\s*drawStage\(\)/, "lands on a whole step and redraws");
  const css = read("css/app.css");
  assert.match(css, /\.ruler-drag\.can-drag \{[^}]*touch-action: pan-y/, "sideways drags the ruler, up-down still scrolls");
});

test("skipping an unlearned walkthrough asks first", () => {
  assert.equal(SKIP_WARN, "You haven't learned this yet. Are you sure you want to skip?");
  assert.equal(warnBeforeSkip({ watched: false, levelDone: 0 }), true);
  assert.equal(warnBeforeSkip({ watched: true, levelDone: 0 }), false, "watched to the end: no question");
  assert.equal(warnBeforeSkip({ watched: false, levelDone: 2 }), false, "finished this level before: no question");
  assert.equal(warnBeforeSkip(), true);

  const f = fnBody("showWatchHow");
  assert.match(f, /onSceneDone: \(\) => \{ watched = true; \}/);
  assert.match(f, /warnBeforeSkip\(\{ watched, levelDone: S\.progress\(level\.id\)\.done \}\)/);
  assert.match(f, /showMsg\(bubble, [^\n]*SKIP_WARN, \{ doSpeak: isVoiceActive\(\)/, "read aloud as well as shown");
  assert.match(f, /data-keep-watching/);
  assert.match(f, /data-skip-anyway/);
  assert.match(f, /btn big primary pulse" data-keep-watching/, "keep watching is the big main button");
  assert.match(f, /stopDemo\.pause\?\.\(\)/, "the walkthrough waits while it asks");
  assert.match(f, /stopDemo\.replay\?\.\(\)/, "keep watching starts it over");
});
