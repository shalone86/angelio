# Math apps: plan vs. what is built (audit, Dec 20, 2026)

Source of "plan": `ROADMAP.md` (Next up, Next apps, Ideas from workbooks, Curriculum essentials incl. per-app lists).
Levels read by importing each app's own level tables in Node. Nothing was changed except this file.
**BUILT** = a level does it · **PARTLY** = some of it · **NOT BUILT** = searched the app, not there.
Items under "Explicitly Out" (financial literacy, Roman numerals, stem-and-leaf, pre-algebra, standalone Geometry app…) are not judged.

---
## 1. PreK Math (`apps/snap`)
Menu is by **topic**, not grade (23 levels). Plan puts it at PreK–K.
- Numbers (7): count-5, snap-5, split-5, count-10, snap-10, split-10, mix-10 (count, join, take away, all ≤10)
- Shapes (3): shapes-1 find circle/square/triangle/rectangle · shapes-2 star/heart/oval/diamond · shapes-3 shapes in real things
- Colors & sorting (4): colors-1 find color · sort-color · sort-shape · odd-one (which doesn't belong)
- Patterns (3): pattern-ab · pattern-abb (ABB/AAB) · pattern-abc (ABC/AABB)
- More or fewer (3): more-fewer · more-same · sizes (big/small, long/short, tall)
- About how many? (3): about-1, about-2, about-3 (jar guessing; Today's Lesson gives these to K/1st, not PreK)

| Planned item | Status | Where / what's missing |
|---|---|---|
| Counting, snap, split | BUILT | Numbers, to 10 |
| Shapes, colors, sorting, patterns, more/fewer | BUILT | levels above |
| Count to 20 / teen numbers | NOT BUILT | everything stops at 10 |
| Make 10 & bridge to 20 (two ten-frames) | NOT BUILT | one ten-frame only |
| 3D solid shapes | NOT BUILT | only flat shapes; "cube" appears only in Maps volume |
| Sides & corners | NOT BUILT here | exists in Maps `k1-sides-corners`, not in PreK Math |
| Position words (above/below/next to) | NOT BUILT here | Maps `k1-position` has above/below/left/right; no "next to" anywhere |
| Make your own pattern ("next idea") | NOT BUILT | patterns are only "what comes next" |
| "Meet" intros | BUILT | every level has a how-it-works card |

Levels per grade (Today's Lesson view): PreK 20 · K 10 · 1st 4 (mix-10 + 3 About). **K only gets numbers + About: no shapes/sorting/patterns.**

---
## 2. Regroup! (`apps/regroup`)
Grade = world. Stages per world: Meet, no-trade, trade-or-not, add, take away, mix, missing digits, check, story problems, add three, review (G1–3: 11 each; G4: 9 incl. Across the zeros; G5: 9 incl. Line up the point).
- G1 Tens & Ones (1-*) · G2 Hundreds (2-*) · G3 Thousands (3-*) · G4 Big Numbers to 999,999 (4-*) · G5 Decimals & Money (5-*)
- Rounding: est-round-10 (G2, "Meet Rounding") · est-round-100 (G3) · est-sum (G3, estimate sums/differences) · est-any (G4)
- Number Sense: sense-2 (G1) · sense-3 (G2) · sense-4 (G3) · sense-6, sense-cmp, sense-x10 (G4) · sense-dec, sense-dcmp, sense-tenth (G5)
- Also tools: Play Mat, Big Number Board.

| Planned item | Status | Where / what's missing |
|---|---|---|
| Trading add/subtract, 2→4 digits | BUILT | worlds 1–3 |
| Compare (`< > =`) & order | PARTLY | only G4 (`sense-cmp`, big numbers) and G5 (`sense-dcmp`, decimals). **No whole-number compare in G1–3.** |
| Even / odd | NOT BUILT | no mention in Regroup (Doubles has "even" questions only inside its quiz) |
| Rounding (10/100) | BUILT | est-round-10, est-round-100, est-any |
| Word problems | BUILT | `1-word` … `5-word` |
| G4–5 cap: multi-digit arithmetic | BUILT | worlds 4–5 |
| Decimals world with trading lanes | BUILT | world 5 |
| Number Sense 4–5 (to 999,999, compare, ten times, thousandths, compare decimals, one tenth) | BUILT | sense-6, cmp, x10, dec, dcmp, tenth |
| "Meet …" intros | BUILT | meet stage in worlds 1–5, Meet Rounding |
| Hidden levels | none found | all stages and est cards are on Home |

Levels per grade (stages + rounding + sense): G1 12 · G2 13 · G3 14 · G4 13 · G5 12 (64 total).

---
## 3. Doubles (`apps/doubles`)
- G1 (6): g1-mirror-doubles, fair-halves, near-doubles, double-detective, big-doubles (to 50+50), skip-count
- G2 (5): equal-groups, skip-count stepping stones, array-builder, double-double (×2/×4), ten-and-five (×10, ×5)
- G3 (5): fair-share (÷), group-division, fact-family, missing-factor, master-mix
- G4 (9): times-tens, meet-area, area-hundreds, area-two (2×2 digit), meet-remainders, leftover-stories, share-tens, factor-pairs (& primes), all-stars
- G5 (8): meet-order, words-to-math, powers-of-ten, meet-stacked, two-digit-divisors, decimal-doubles, tenths-groups, champion
- Quiz "Number Sense" for G1–3 (3 rounds), plus Show & Copy board.

| Planned item | Status | Where / what's missing |
|---|---|---|
| Doubles, halves, skip counting, arrays, equal groups, dealing into groups, fact families | BUILT | G1–3 |
| Arrays → area model | BUILT | g2-array-builder → g4-meet-area / area-hundreds / area-two |
| Remainders | BUILT | g4-meet-remainders, leftover-stories |
| Factors / primes | BUILT | g4-factor-pairs |
| Order of operations | BUILT | g5-meet-order, words-to-math |
| ×/÷ by 10, 100, 1,000, powers of 10 | BUILT | g5-powers-of-ten |
| `×0, 1, 3, 6, 7, 8, 9` strategy levels (facts to 12) | NOT BUILT | only ×2, ×4, ×5, ×10 have levels. Fixed question lists lean on ×2–×5; ×6–×9 show up only a few times; nothing teaches ×0/×1/×11/×12 |
| Area & Perimeter on the array grid | NOT BUILT | area model ≠ area/perimeter. Perimeter & area are taught in Measure `g3-perimeter-area` instead |
| Word problems | PARTLY | only g4-leftover-stories (division) and g5-words-to-math (expressions). None in G2–3 (× / ÷ stories) |
| Doubles Sense for 4–5 | NOT BUILT | quiz is G1–3 only (roadmap lists it as "still to add") |
| "Meet …" intros | BUILT | G4–5 each new idea starts with Meet; G1–3 levels have intro cards |
| Hidden levels | none found | all 33 listed on Home |

Levels per grade: G1 6 (+1 quiz) · G2 5 (+1) · G3 5 (+1) · G4 9 · G5 8. **G2 and G3 are the thinnest, and that is where the times tables should live.**

---
## 4. Fraction Feast (`apps/fractions`)
- G1 (3): g1-fair, halves-fourths, review
- G2 (3): g2-parts, shade, review
- G3 (6): g3-meet (sixths & eighths), name, line (0–1), equal, compare (incl. order, compare to a whole), review
- G4 (10): equiv, compare unlike, decompose, add/sub, mixed numbers, add/sub mixed, times a whole number, tenths & hundredths, compare decimals, review
- G5 (10): add unlike, subtract unlike, fractions = sharing (÷), fraction × fraction, fraction of a number, share a fraction, how many fit, word problems, Meet Percent, review
- Fraction Sense: one round per grade (g1–g5).

| Planned item | Status | Where / what's missing |
|---|---|---|
| Fair shares, halves/thirds/fourths, naming, shading | BUILT | G1–2 |
| Number line, equal fractions, compare | BUILT | g3-line, g3-equal, g3-compare |
| Ordering | BUILT | `order` questions in g3-compare, G4 compare |
| Fractions = whole numbers (4/4 = 1, 3 = 6/2) | PARTLY | only one "compare with a whole" question type (`compareWhole` in g3-compare) and mixed-number work; **no level that teaches n/n = 1 or whole numbers as fractions** |
| Mixed numbers / fractions > 1 | BUILT | g4-mixed, g4-mixedop; number line goes to 2 |
| Add/subtract (like and unlike) | BUILT | g4-addsub, g5-addunlike, g5-subunlike |
| Multiply fractions | BUILT | g4-times, g5-timesfrac, g5-ofset |
| Fractions ↔ decimals | PARTLY | tenths & hundredths only (g4-tenths, g4-decimals). No ½ = 0.5, ¾ = 0.75 style conversions |
| Animate equivalent fractions (cut each half into 2) | PARTLY | G4/G5 lesson cards have small animated demos; no dedicated "cut it again" level (not checked in play) |
| "Meet …" intros | BUILT | every level has a how-it-works card; named "Meet" at g3-meet, g5-percent |
| Hidden levels | none found | |

Levels per grade (levels + Fraction Sense): G1 4 · G2 4 · G3 7 · G4 11 · G5 11 (37 total). No Kindergarten.

---
## 5. Measurement, Time & Money (`apps/measure`)
27 levels (roadmap text still says 23). The "4 tabs" are not tabs: one list by grade. Grade K–1 and 4–5 are merged groups.
- K–1 (6): k1-compare (longer/heavier, balance), k1-coins-intro (Meet), k1-coins-count (1¢/5¢/10¢), k1-clock-intro (Meet), k1-clock-half (:00/:30), k1-calendar-tally
- G2 (7): g2-ruler-intro (Meet), ruler-measure (in/cm), coins-dollar, clock-5min (+a.m./p.m.), graphs (picture & bar), units-intro (Meet ft/yd/m), estimate-unit
- G3 (8): exact-intro (Meet), elapsed-time, money-change, quarter-lineplot, liquid-mass-intro (Meet), pour-weigh, perimeter-intro (Meet), perimeter-area
- G4–5 (6): convert-intro (Meet), convert-units, schedules (elapsed), g5-budget-change (decimal money), g5-frac-bridge (add/sub fractions on a line), g5-frac-lineplot (⅛ plots)

| Planned item | Status | Where / what's missing |
|---|---|---|
| 1. Rulers, weight & volume | BUILT | ruler G2; liquid & mass G3 |
| …+ G4–5 unit conversions | BUILT | g4-convert-intro, convert-units |
| 2. Clocks, elapsed time, calendars | BUILT | clock K–3, calendar K–1, elapsed g3-elapsed-time, g4-schedules. Calendars only in K–1 |
| 3. Money: coins, bills, counting, change | BUILT | k1-coins-*, g2-coins-dollar, g3-money-change, g5-budget-change |
| 4. Charts & graphs: tallies | BUILT | k1-calendar-tally |
| …picture / bar graphs | PARTLY | one level, G2 only (g2-graphs); no bar-graph step after G2 |
| …line plots | BUILT | g3-quarter-lineplot, g5-frac-lineplot |
| …G4–5 mean / median / mode | NOT BUILT | no search hit for mean, median, mode or average in the app |
| Hidden levels | none found | all 27 on Home |

Missing "Meet" intro where a new idea starts: calendars & tallies (K–1), graphs (G2), money change (G3), line plots (G3 and G4–5), a.m./p.m. (G2).
Levels per grade: K–1 6 · G2 7 · G3 8 · G4–5 6 (G4 and G5 are not separate).

---
## 6. Maps, Grids & Geometry (`apps/maps`)
29 levels (roadmap text says 23: the new ones are the Chance levels).
- K–1 (5): k1-position (above/below/left/right), step-path, sides-corners, symmetry-yesno, find-landmark (town map)
- G2 (7): grid-address (A3), compass, map-key & distance (block scale), polygons-intro (Meet), polygons, mirror-grid, chance-intro (Meet Chance)
- G3 (9): lines-intro, lines, angles-intro, angles (+Corner Tester), quadrilaterals-intro, quadrilaterals, symmetry-intro, symmetry-lines, chance-compare
- G4–5 (8): coord-intro, coord-read, coord-plot (Quadrant I), angles-intro (protractor), measure-angles (incl. missing angles), volume-intro, volume (unit cubes, layer builder), chance-fraction

| Planned item | Status | Where / what's missing |
|---|---|---|
| Directions / position words | BUILT | k1-position, k1-step-path |
| Grid addresses | BUILT | g2-grid-address |
| Compass rose & block scale | BUILT | g2-compass, g2-map-key |
| Polygons | BUILT | g2-polygons(-intro) |
| Mirror grid & lines of symmetry | BUILT | g2-mirror-grid, g3-symmetry-* |
| Points / segments / rays / lines | BUILT | g3-lines(-intro) |
| Angles + Corner Tester | BUILT | g3-angles |
| Quadrilaterals | BUILT | g3-quadrilaterals |
| Quadrant I (x, y) | BUILT | g4-coord-* |
| Protractors & missing angles | BUILT | g4-measure-angles |
| 3D unit-cube volume | BUILT | g5-volume |
| Hidden levels | none found | all 29 on Home |

Not in the roadmap (extra): Chance (4 levels). 3D solid shapes (cube, sphere, cone…) are planned for PreK Math, not here, and nowhere built.
Missing "Meet" intro: grid addresses & compass (G2), mirror grid (G2), sides & corners and symmetry (K–1), "Which is more likely" (G3).
Levels per grade: K–1 5 · G2 7 · G3 9 · G4–5 8 (G4 and G5 are not separate).

---
## Biggest gaps (ranked)
1. **Times tables 6–9, ×0/×1, to 12 (Doubles).** Planned strategy levels don't exist; G2–3 have only 5 levels each.
2. **PreK Math stops at 10.** No count to 20/teens, no Make 10 / bridge to 20.
3. **Mean, median, mode (Measure G4–5)** and the only bar-graph level is G2.
4. **Even/odd (Regroup)** and **whole-number compare `< > =` in G1–3 (Regroup)**; compare exists only from G4.
5. **Fractions = whole numbers (4/4 = 1)** has no level; fractions ↔ decimals only tenths/hundredths.
6. **Doubles word problems and Area & Perimeter** (planned, absent); Doubles Sense for G4–5 absent.
7. **PreK Math: 3D solid shapes, sides & corners, "next to" position word, make-your-own pattern.** (Some exist only in Maps.) K only sees numbers + About, no shapes.
8. **Missing "Meet" intros** in Measure (graphs, money change, line plots) and Maps (grid addresses, compass, mirror grid).

## How I checked / not checked
- Imported each app's level tables in Node (snap `problems.js`/`prek.js`, regroup `math.js`/`sense.js`/`estimate.js`, doubles `doubles.js`/`upper.js`, fractions `fractions.js`, measure/maps `LEVELS`, plus scene keys and generated questions for maps/measure). Counted by grade; compared with Home screen code and each app's `today.js`.
- Searched each app's `public/js` (not `kit/`) for the planned ideas under other names (even/odd, compare, median/mean/average, perimeter, solid/3D, teen/20, "next to", ×-table words).
- Not checked: playing the apps; whether every question is correct; exact tables used in Doubles banks beyond sampling; Studio/R2 content; ROADMAP ideas outside the math apps; the "animate equivalent fractions" claim in play. Roadmap counts (23/23 levels) are out of date: code has 27 and 29.
