# Bug sweep: math apps (snap, regroup, doubles, fractions, measure, maps)

Read-only review. Own code only (not `public/js/kit/`). All six test suites pass. Ranked, most harmful first.

## 1. doubles: typed equation silently changed — CONFIRMED
`apps/doubles/public/js/doubles.js:1105` `analyzeMathInput` (used by `copy.js` Show & Copy Board).
Clamps and `Math.max(1, …)` change what the child typed, then show/speak the changed sum as if it were theirs:
`25 × 4` → `20 × 4 = 80` · `3 ÷ 5` → `3 ÷ 5 = 1 R3` (true: 0 R3) · `7/10` → `7 ÷ 10 = 1 R7` · `250` → `100 + 100 = 200` ·
`0` → `6 + 6 = 12` · `1.5` → `15 + 15 = 30` · `5 ÷ 0` → `5 ÷ 1 = 5` · `12 + 60` → `12 + 50 = 62` · `0 × 5` → `1 × 5 = 5`.
Proof: script `am.mjs` (scratchpad `sweep-math/`). Fix: reject out-of-range input with a gentle message instead of clamping; allow quotient 0.

## 2. maps: true answer marked wrong (quadrilaterals / polygons) — CONFIRMED (combos listed)
`apps/maps/public/js/maps.js:636` ("Name this quadrilateral…") and `:483` ("name of this polygon").
Distractors include broader names that are also true: shape = square with [Parallelogram, Rectangle, Square];
rectangle with [Parallelogram, Rectangle, Rhombus]; rhombus with [Parallelogram, …]; g2-polygons square with [Rectangle, Rhombus, Square] (and the `-intro` match variants).
A child who picks "Rectangle" for a square is marked wrong. Fix: drop distractors that also describe the shape.

## 3. regroup World 5 (Decimals): need/review stages are whole numbers — CONFIRMED
`apps/regroup/public/js/math.js:243` `if (stage.kind === "warm") return warmSpec(stage.places, index)`; `warmSpec` (:236) has no `dec`.
Stages 5-need / 5-review get integers like `{"op":"add","a":3242,"b":236,"places":4}` (1579 of 5-need, 213 of 5-review in 400 seeds each). Decimal practice isn't practiced there. Fix: pass `dec` through `warmSpec` when the stage is decimal.

## 4. fractions g4-decompose: picture contradicts the label — CONFIRMED
`apps/fractions/public/js/fractions45.js:147` `decompose`: with n=3, `int(rand,4,n)` gives k=4>n → "Which one is NOT a way to make 4/3?" with `visual.rows[{k:4,n:3}]`; `barSvg(4,3)` (draw.js) shades only 3 of 3 parts, so a full bar is labelled 4/3 (108 of 300 seeds). Fix: cap k at n, or draw a second bar for k>n.

## 5. Singular/plural text mismatches (spoken + shown) — CONFIRMED, low harm
- regroup `math.js` STORIES (~366+): "Sam read 69 pages last week and 1 pages this week"; also "1 songs / chicks / apples", "gave 1 loaves" (b can be 1 in World 1; 11 cases in 1-word).
- fractions `fractions45.js:206`: "1 3/4 is 1 whole and 3/4. 1 wholes = 4/4." (second "wholes" not pluralised on w=1).
- maps (g2-chance-intro bag): "nine green and one yellow marbles."
- measure `measure.js:711`: "Count by 5s 1 times." (g2-clock-5min).
Fix: a shared `plural(n, one, many)` at each spot.

## 6. regroup numberPad: third digit within 350 ms auto-check — POSSIBLE
`apps/regroup/public/js/game.js` ~line 100-106: `if (typed.length >= len) typed = ""; typed += n; … if (typed.length >= len) timer = setTimeout(check, 350)`.
Typing an extra digit during the 350 ms wait resets `typed` to just that digit but the pending `check` still fires on it. Not run in a browser. Fix: clear `timer` in `press` / ignore presses once full.

## 7. fractions "?/4" blanks sent raw to TTS — POSSIBLE
`apps/fractions/public/js/app.js` `voiceOf`: handles mixed numbers and "= ?" but not "?/4". May be read as "question mark slash four" depending on voice. Not verified.

## Checked clean (no bug found)
Document keydown listeners: regroup `app.js:353` (removed in `go`), regroup `game.js` numberPad (`offKeys`), fractions `asks.js:258` (`finally` removes). Maps/regroup `runner.js` listeners were skimmed, not proven.
sw.js ASSETS for all six apps list every html-referenced file and every static import (no ghost entries; hub trip-assets test passes).

## Looked at
Fuzzed with independent answer checks (all 0 problems unless listed above):
- snap: 7 number levels × 3000 seeds (105,000); 16 PreK levels × 3000 (240,000 questions).
- regroup: every non-meet stage × 400 (147,200 items); 9 SENSE_LEVELS × 3000 (216,000 questions). Hint arithmetic scanned.
- doubles: all lower STAGES × 300 (49,500); all upper (grades 4–5) stages × 5 seeds (1,140); 534 hint equations scanned; 30 static sense questions read.
- fractions: all STAGES × 400 (102,400); "Which is more?" 1000 cases.
- measure: 28 LEVELS × 1500 (252,000) plus interactive validity (set-clock, pour, money, ruler, plot: 58,500).
- maps: all LEVELS × 1000 (174,000).
- Existing test suites run: snap 12, regroup 53, doubles 18, fractions 37, measure 48, maps 32 (all pass).
- Scratch scripts: `/tmp/claude-0/s/974614714592/scratchpad/sweep-math/`.

## Not looked at
`public/js/kit/` copies; Workers; most DOM/CSS view code (regroup board/mat/show/quick/meet/runner visuals, doubles board/board45/game/mat/watch, fractions senseview and drag interactions, measure `measure-svg`/scenes/`app.js`, maps `maps-svg`/watch/`app.js`); progress/stars persistence and mastery saving; `today.js` files; old-browser syntax scan; real-browser/TTS behaviour.
