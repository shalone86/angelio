# Small math gaps (Dec 21, 2026)

**Status:** built and tested in 3 apps (gaps 6–8 of `README.md`). Each level played in headless Chromium at 390×780 to its finish screen, with a wrong answer, no page errors. Not on main yet.
**Next step:** he looks at the cards and levels; then push and deploy. Not done: Regroup's Home blurb wasn't reworded.
Every question has one right answer; mode sets have exactly one mode, median sets an odd count, mean divides evenly.

## Regroup! (`apps/regroup`, Number Sense)

| Level | Grade | Does | Doesn't |
|---|---|---|---|
| `sense-cmp2` Greater & Less | 1, after `sense-2` | `< > =`, two-digit numbers (reuses the compare kind, new `digits` option) | no ordering of 3+ numbers beyond what compare has |
| `sense-cmp3` Greater & Less: Hundreds | 2, after `sense-3` | same, three-digit | — |
| `sense-evenodd` Even & Odd | 2 | dot pairs, even/odd of a number, pick the even/odd one, next even (new kind, `sense12.js`) | no even+odd rules |

Cards: **Meet Greater & Less** "Look at the tens first: more tens is the bigger number. If the tens are the same, look at the ones. > is greater than, < is less than, = is the same. The open side faces the bigger number." · **Meet Greater & Less: Hundreds** "Start with the hundreds. If they are the same, look at the tens, then the ones. The first place that's different decides." · **Meet Even & Odd** "Even: dots make pairs with none left over. Odd: one is left over. Look at the ones digit: 0, 2, 4, 6 and 8 are even. 1, 3, 5, 7 and 9 are odd."

![](math-gaps-regroup-sense-evenodd-0-card.png) ![](math-gaps-regroup-sense-evenodd-q0.png) ![](math-gaps-regroup-sense-cmp3-q3.png)

## Fraction Feast (`apps/fractions`)

| Level | Grade | Does | Doesn't |
|---|---|---|---|
| `g3-whole` Meet a Whole as a Fraction | 3, between `g3-equal` and `g3-compare` | 4/4 = 1, 2/2 = 1; name, top/bottom, typed number, stories (new `bridges.js`) | no fractions above 1 |
| `g4-halves-dec` Halves & Quarters as Decimals | 4, between `g4-tenths` and `g4-decimals` | 1/2 = 0.5, 1/4 = 0.25, 3/4 = 0.75 | no other fractions as decimals |

Cards: **Meet a whole as a fraction** "When every part is shaded, you have 1 whole. Cut into 4 equal parts and shade all 4: 4/4 = 1. The top number is the same as the bottom number." · **Meet halves and quarters as decimals** "1/2 = 5/10 = 0.5. 1/4 = 25/100 = 0.25. 3/4 = 75/100 = 0.75. Cut into tenths or hundredths, then write the decimal."

![](math-gaps-fractions-g3-whole-0-card.png) ![](math-gaps-fractions-g4-halves-dec-0-card.png) ![](math-gaps-fractions-g4-halves-dec-q1-wrong.png)

## Measure (`apps/measure`, now 33 levels; new `stats.js` + a "Watch how" `dataset` scene)

| Level | Grade | Does | Doesn't |
|---|---|---|---|
| `g3-bar-graphs` Read & Compare Bar Graphs | 3, after `g3-quarter-lineplot` | read a value, compare two bars, how many more, tallest, total | scales 1/2/5/10 only |
| `g4-bar-problems` Bar Graph Problems | 4, after `g4-schedules` | fewer, total, more, spread, twice | scales 5/10/20/25 |
| `g4-mode` Meet Mode | 4 (level 2, after `g5-frac-lineplot`) | one mode per set | no ties |
| `g4-median` Meet Median | 4 | odd count, whole-number middle | no even counts |
| `g5-mean` Meet Mean | 4 | shares evenly, whole-number answers | no decimals |
| `g5-data-mix` Mode, Median or Mean? | 4 | picks the word, then finds it | — |

Cards: **bar graphs** "Read the numbers on the side first. Follow the top of a bar across to find its number. To find how many more, take away: big bar − small bar." · **bar problems** "Read each bar first. Add to put bars together. Take away to find how many more or fewer. Check the number scale: it can count by 5s, 10s or 20s!" · **mode** "The mode is the number that shows up the most. In 2, 5, 5, 7 the mode is 5, because it shows up twice." · **median** "The median is the number in the middle. First put the numbers in order: 3, 9, 5, 7, 4 becomes 3, 4, 5, 7, 9. The median is 5." · **mean** "The mean is what each one gets when everything is shared equally. Add the numbers, then divide by how many numbers there are." · **mix** "Mode = the number that shows up the most. Median = the middle number, in order. Mean = share equally: add, then divide."

![](math-gaps-measure-g4-mode-0-card.png) ![](math-gaps-measure-g4-median-wrong.png) ![](math-gaps-measure-g5-mean-1-watch.png)
