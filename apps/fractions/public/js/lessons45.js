// "How it works" cards for the Mix-Up levels and for Grades 4 and 5. Each shows a small animated demo: the
// .lesson-focus pieces pop in one by one (the kit's showLesson), and cut lines draw themselves (css .cut).

import { shapeSvg, barSvg, fracHtml } from "./draw.js";
import { gridSvg, areaSvg, dotsSvg, cutBarSvg } from "./visuals.js";

const eq = (n) => Array(n).fill(1 / n);
const on = (...i) => new Set(i);
const step = (html, extra = "") => `<span class="lesson-focus ${extra}">${html}</span>`;
const row = (label, svg) => `<div class="bar-row">${step(`<span class="bar-label">${label}</span>`)}${step(svg)}</div>`;
const sym = (t) => step(`<b class="demo-sym">${t}</b>`);
const eqn = (...parts) => `<div class="demo-eqn">${parts.join("")}</div>`;
const f = fracHtml;

const mixUp = (title, emoji, what) => ({
  emoji, title,
  rule: `A mix of everything from this grade: ${what}. Some are harder. <b>Take your time!</b>`,
  exampleHtml: `<div class="lesson-pair">${step(shapeSvg({ shape: "circle", cuts: eq(4) }, on(0, 1, 2)))}${step(`<span class="big-frac">${f(3, 4)}</span>`)}${step(`<b class="demo-sym">?</b>`)}</div>`,
  voice: `Time for a mix-up! Questions from all over this grade, mixed together. Some are a bit harder. Take your time, and do your best.`,
});

export const LESSONS45 = {
  "g1-review": mixUp("Grade 1 mix-up", "🎈", "fair shares, halves and fourths"),
  "g2-review": mixUp("Grade 2 mix-up", "🎈", "halves, thirds, fourths, and shading"),
  "g3-review": mixUp("Grade 3 mix-up", "🎈", "naming fractions, the number line, equal fractions and comparing"),
  "g4-review": mixUp("Grade 4 mix-up", "🎈", "equal fractions, adding, mixed numbers, times a whole number and decimals"),
  "g5-review": mixUp("Grade 5 mix-up", "🎈", "unlike denominators, sharing, fractions of fractions, percent and word problems"),

  // A whole as a fraction (Grade 3, between Equal Fractions and Bigger or Smaller)
  "g3-whole": {
    emoji: "🍩", title: "Meet a whole as a fraction",
    rule: `When <b>every part</b> is shaded, you have <b>1 whole</b>. Cut into 4 equal parts and shade all 4: <b>4/4 = 1</b>. The top number is the <b>same</b> as the bottom number.`,
    exampleHtml: `<div class="bars">${row(f(4, 4), barSvg(4, 4))}${row(f(2, 2), barSvg(2, 2, "b"))}</div>${eqn(step(f(4, 4)), sym("="), step("1"), sym("="), step(f(2, 2)))}`,
    voice: "When every part is shaded, you have one whole. Cut a bar into four equal parts and shade all four. That is four fourths, and four fourths is the same as one whole. Two halves make one whole too. The top number is the same as the bottom number.",
  },

  // ───────── Grade 4 ─────────
  "g4-equiv": {
    emoji: "✖️", title: "Meet equal fractions ×",
    rule: `Cut every piece into <b>2</b> smaller pieces. You have <b>twice</b> as many pieces, but the same amount. Multiply the <b class="top">top</b> and the <b class="bottom">bottom</b> by the same number. To make it <b>simpler</b>, <b>divide</b> both by the same number: 4/6 = 2/3.`,
    exampleHtml: `<div class="bars">${row(f(1, 2), barSvg(1, 2))}${row(f(2, 4), cutBarSvg(1, 2, 2, true))}</div>${eqn(step(f(1, 2)), sym("×"), step(f(2, 2)), sym("="), step(f(2, 4)))}${eqn(step(f(4, 6)), sym("÷"), step(f(2, 2)), sym("="), step(f(2, 3)))}`,
    voice: "Here's a neat trick. Cut every piece of one half into two smaller pieces. Now there are twice as many pieces, but the shaded amount is the same. One half equals two fourths. So multiply the top and the bottom by the same number, and you get a fraction that is equal. To make a fraction simpler, go the other way: divide the top and the bottom by the same number. Four sixths divided by two over two is two thirds.",
  },
  "g4-compare": {
    emoji: "⚖️", title: "Meet comparing unlike fractions",
    rule: `Hard to compare different sizes of pieces? Use <b>1/2</b> as a landmark, or give both fractions the <b>same bottom number</b>. To find one, <b>count by the bigger bottom number</b> until the other one fits: for 1/5 and 1/6, count 6, 12, 18, 24, 30. 5 fits in 30!`,
    exampleHtml: `<div class="bars">${row(f(1, 2), barSvg(1, 2))}${row(f(3, 8), barSvg(3, 8, "b"))}</div>${eqn(step(f(3, 8)), sym("&lt;"), step(f(1, 2)))}${eqn(step(f(2, 3)), sym("="), step(f(8, 12)), "<small> same bottom number</small>")}${eqn(step("6, 12, 18, 24, <b>30</b>"), "<small> count by 6: 5 fits in 30</small>")}`,
    voice: "When the pieces are different sizes, use one half as a landmark. Three eighths is less than a half, because half of eight is four. Or give both fractions the same bottom number, then compare the tops. To find a same bottom number, count by the bigger bottom number until the other one fits. For one fifth and one sixth, count by six: six, twelve, eighteen, twenty-four, thirty. Five fits in thirty!",
  },
  "g4-decompose": {
    emoji: "🧩", title: "Meet breaking a fraction apart",
    rule: `A fraction is a pile of unit pieces. <b>3/4</b> is <b>1/4 + 1/4 + 1/4</b>. You can break it apart in different ways, like <b>2/4 + 1/4</b>.`,
    exampleHtml: `<div class="bars">${row(f(3, 4), barSvg(3, 4))}</div>${eqn(step(f(3, 4)), sym("="), step(f(1, 4)), sym("+"), step(f(1, 4)), sym("+"), step(f(1, 4)))}${eqn(step(f(3, 4)), sym("="), step(f(2, 4)), sym("+"), step(f(1, 4)))}`,
    voice: "A fraction is a pile of equal pieces. Three fourths is one fourth, plus one fourth, plus one fourth. You can also break it apart another way: two fourths plus one fourth. The tops add up to three, and the bottom stays the same.",
  },
  "g4-addsub": {
    emoji: "➕", title: "Adding and subtracting",
    rule: `Same bottom number? The pieces are the same size, so <b>add the tops</b> and keep the <b class="bottom">bottom</b> the same. If the top gets bigger than the bottom, you have <b>more than 1 whole</b>: 8/8 is 1 whole, so 12/8 is more than 1 whole.`,
    exampleHtml: `<div class="bars">${row(f(2, 5), barSvg(2, 5))}${row(f(1, 5), barSvg(1, 5, "b"))}${row(f(3, 5), barSvg(3, 5))}</div>${eqn(step(f(2, 5)), sym("+"), step(f(1, 5)), sym("="), step(f(3, 5)))}`,
    voice: "When the pieces are the same size, adding is easy. Two fifths plus one fifth: add the tops, two plus one is three. The pieces are still fifths. The answer is three fifths. Subtracting works the same way. Sometimes the top gets bigger than the bottom, like twelve eighths. Eight eighths is one whole, so twelve eighths is more than one whole.",
  },
  "g4-mixed": {
    emoji: "🥧", title: "Meet mixed numbers",
    rule: `<b>2 1/4</b> is 2 wholes and 1/4 more. Each whole is <b>4/4</b>, so 2 1/4 = 4/4 + 4/4 + 1/4 = <b>9/4</b>.`,
    exampleHtml: `<div class="mixed-bars">${step(barSvg(4, 4))}${step(barSvg(4, 4))}${step(barSvg(1, 4, "b"))}</div>${eqn(step(`2 ${f(1, 4)}`), sym("="), step(f(9, 4)))}`,
    voice: "A mixed number has whole pieces and a fraction. Two and one fourth is two wholes and one fourth more. Each whole is four fourths. Count all the fourths: four, eight, nine. Two and one fourth equals nine fourths.",
  },
  "g4-mixedop": {
    emoji: "🍰", title: "Mixed numbers: add and subtract",
    rule: `Add the <b>wholes</b>, then add the <b>pieces</b>. If the pieces make a whole or more, <b>trade</b> them for 1 more whole.`,
    exampleHtml: `${eqn(step(`1 ${f(3, 4)}`), sym("+"), step(`2 ${f(3, 4)}`))}${eqn(step(`3 ${f(6, 4)}`), sym("="), step(`4 ${f(2, 4)}`))}<div class="mixed-bars">${step(barSvg(4, 4))}${step(barSvg(2, 4, "b"))}</div>`,
    voice: "To add mixed numbers, add the wholes, then add the pieces. One and three fourths plus two and three fourths. One plus two is three wholes. Three fourths plus three fourths is six fourths. Six fourths is one whole and two fourths. So we trade, and the answer is four and two fourths.",
  },
  "g4-times": {
    emoji: "🔁", title: "Meet times a whole number",
    rule: `<b>3 × 2/5</b> means 3 groups of 2/5. That's 2/5 + 2/5 + 2/5 = <b>6/5</b>. Multiply the top, keep the <b class="bottom">bottom</b>.`,
    exampleHtml: `<div class="group-bars">${step(barSvg(2, 5))}${step(barSvg(2, 5))}${step(barSvg(2, 5))}</div>${eqn(step(`3 × ${f(2, 5)}`), sym("="), step(f(6, 5)), step(`= 1 ${f(1, 5)}`))}`,
    voice: "Three times two fifths means three groups of two fifths. Two fifths, plus two fifths, plus two fifths. That's six fifths, which is one whole and one fifth. Just multiply the top number by three, and keep the bottom number the same.",
  },
  "g4-tenths": {
    emoji: "💯", title: "Meet tenths and hundredths",
    rule: `<b>3/10</b> is the same as <b>0.3</b>. Cut each tenth into 10 and you get <b>30/100</b>, which is <b>0.30</b>. They are all the same amount!`,
    exampleHtml: `<div class="bars">${row(f(3, 10), barSvg(3, 10))}${row(f(30, 100), barSvg(30, 100, "b"))}</div>${eqn(step(f(3, 10)), sym("="), step("0.3"), sym("="), step(f(30, 100)))}`,
    voice: "Tenths and hundredths can be written as decimals. Three tenths is zero point three. Cut each tenth into ten smaller pieces, and you get thirty hundredths, zero point three zero. They are all the same amount.",
  },
  "g4-halves-dec": {
    emoji: "🥛", title: "Meet halves and quarters as decimals",
    rule: `<b>1/2 = 5/10 = 0.5</b>. <b>1/4 = 25/100 = 0.25</b>. <b>3/4 = 75/100 = 0.75</b>. Cut into tenths or hundredths, then write the decimal.`,
    exampleHtml: `<div class="bars">${row(f(1, 2), barSvg(1, 2))}${row(f(5, 10), barSvg(5, 10, "b"))}${row(f(1, 4), barSvg(1, 4))}${row(f(25, 100), barSvg(25, 100, "b"))}</div>${eqn(step(f(1, 2)), sym("="), step("0.5"))}${eqn(step(f(1, 4)), sym("="), step("0.25"))}${eqn(step(f(3, 4)), sym("="), step("0.75"))}`,
    voice: "Halves and quarters can be written as decimals. One half is the same as five tenths, which is zero point five. One fourth is the same as twenty-five hundredths, which is zero point two five. Three fourths is seventy-five hundredths, zero point seven five.",
  },
  "g4-decimals": {
    emoji: "🔢", title: "Comparing decimals",
    rule: `To compare decimals, write both with the <b>same number of places</b>. 0.3 = <b>0.30</b>, and 30 hundredths is more than 27 hundredths. So <b>0.3 &gt; 0.27</b>.`,
    exampleHtml: `${eqn(step("0.3"), sym("="), step("0.30"))}${eqn(step("0.30"), sym("&gt;"), step("0.27"))}<div class="bars">${row("0.3", barSvg(30, 100))}${row("0.27", barSvg(27, 100, "b"))}</div>`,
    voice: "To compare decimals, give them the same number of places. Zero point three is the same as zero point three zero. Thirty hundredths is more than twenty-seven hundredths. So zero point three is bigger than zero point two seven, even though it has fewer digits!",
  },

  // ───────── Grade 5 ─────────
  "g5-addunlike": {
    emoji: "🍕", title: "Meet unlike denominators",
    rule: `Different size pieces? <b>Cut them smaller</b> so they match. <b>1/2 + 1/4</b>: 1/2 is 2/4, so 2/4 + 1/4 = <b>3/4</b>.`,
    exampleHtml: `<div class="bars">${row(f(1, 2), barSvg(1, 2))}${row(f(2, 4), cutBarSvg(1, 2, 2, true))}${row(f(1, 4), barSvg(1, 4, "b"))}</div>${eqn(step(f(2, 4)), sym("+"), step(f(1, 4)), sym("="), step(f(3, 4)))}`,
    voice: "You can only add pieces that are the same size. One half and one fourth are different sizes. So cut the half into fourths: one half is two fourths. Now two fourths plus one fourth is three fourths.",
  },
  "g5-subunlike": {
    emoji: "🥖", title: "Subtracting unlike fractions",
    rule: `Same trick: match the pieces first. <b>3/4 − 1/2</b>: 1/2 is 2/4, so 3/4 − 2/4 = <b>1/4</b>.`,
    exampleHtml: `<div class="bars">${row(f(3, 4), barSvg(3, 4))}${row(f(1, 2), cutBarSvg(1, 2, 2, true))}</div>${eqn(step(f(3, 4)), sym("−"), step(f(2, 4)), sym("="), step(f(1, 4)))}`,
    voice: "To subtract fractions with different bottom numbers, match the pieces first. One half is two fourths. Three fourths minus two fourths is one fourth.",
  },
  "g5-division": {
    emoji: "🍕", title: "Fractions are sharing",
    rule: `<b>3 ÷ 4</b> is 3 pizzas shared by 4 kids. Cut each pizza in 4: each kid gets one piece from each pizza, <b>3/4</b>. A fraction bar means <b>divide</b>.`,
    exampleHtml: `<div class="share-pies">${step(shapeSvg({ shape: "circle", cuts: eq(4) }, on(0)))}${step(shapeSvg({ shape: "circle", cuts: eq(4) }, on(0)))}${step(shapeSvg({ shape: "circle", cuts: eq(4) }, on(0)))}</div>${eqn(step("3 ÷ 4"), sym("="), step(f(3, 4)))}`,
    voice: "Three pizzas shared by four kids. Cut every pizza into four pieces, and give each kid one piece from each pizza. Each kid gets three fourths of a pizza. So three divided by four equals three fourths. A fraction is a division in disguise!",
  },
  "g5-timesfrac": {
    emoji: "🟩", title: "Meet fraction times fraction",
    rule: `Draw it as a rectangle. <b>1/2 × 1/3</b> is half of a third. The overlap is <b>1</b> of <b>6</b> little squares: <b>1/6</b>. Multiply the tops and the bottoms.`,
    exampleHtml: `${step(areaSvg([1, 3], [1, 2]))}${eqn(step(`${f(1, 2)} × ${f(1, 3)}`), sym("="), step(f(1, 6)))}`,
    voice: "Let's multiply fractions with a picture. One third goes across. One half goes down. Where they cross is the answer: one little square out of six. One half times one third is one sixth. Just multiply the tops, and multiply the bottoms.",
  },
  "g5-ofset": {
    emoji: "🍪", title: "A fraction of a number",
    rule: `<b>2/3 of 12</b>: split 12 into <b>3</b> equal groups of 4, then take <b>2</b> groups. 2 × 4 = <b>8</b>.`,
    exampleHtml: `${step(dotsSvg(12, 3, 2))}${eqn(step("12 ÷ 3 = 4"), sym("→"), step(`2 × 4 = 8`))}`,
    voice: "To find two thirds of twelve, split twelve into three equal groups. That's four in each group. Now take two of the groups: two times four is eight. Two thirds of twelve is eight.",
  },
  "g5-divunit": {
    emoji: "🍫", title: "Sharing a fraction",
    rule: `<b>1/3 ÷ 2</b>: cut one third into 2 equal pieces. Each piece is <b>1/6</b>, because the whole is now cut into 6 pieces.`,
    exampleHtml: `<div class="bars">${row(f(1, 3), barSvg(1, 3))}${row(f(1, 6), cutBarSvg(1, 3, 2, true))}</div>${eqn(step(`${f(1, 3)} ÷ 2`), sym("="), step(f(1, 6)))}`,
    voice: "What is one third divided by two? Take one third of a bar, and cut it into two equal pieces. Each piece is one sixth of the whole bar. So one third divided by two is one sixth.",
  },
  "g5-divwhole": {
    emoji: "🥤", title: "How many fit?",
    rule: `<b>3 ÷ 1/4</b> asks: how many fourths fit in 3 wholes? Each whole has 4 fourths, so 3 × 4 = <b>12</b>.`,
    exampleHtml: `<div class="mixed-bars">${step(barSvg(4, 4))}${step(barSvg(4, 4))}${step(barSvg(4, 4))}</div>${eqn(step(`3 ÷ ${f(1, 4)}`), sym("="), step("3 × 4 = 12"))}`,
    voice: "How many fourths fit in three wholes? Each whole has four fourths. Three wholes have three times four, which is twelve fourths. So three divided by one fourth is twelve.",
  },
  "g5-words": {
    emoji: "📖", title: "Fraction word problems",
    rule: `Read it slowly. Ask: <b>put together</b> (+)? <b>take away</b> (−)? <b>groups of</b> (×)? <b>sharing</b> (÷)? Draw a picture if it helps.`,
    exampleHtml: `<div class="lesson-pair">${step(`<b class="demo-sym">➕</b>`)}${step(`<b class="demo-sym">➖</b>`)}${step(`<b class="demo-sym">✖️</b>`)}${step(`<b class="demo-sym">➗</b>`)}</div>`,
    voice: "In a word problem, think about what is happening. Putting things together means add. Taking away means subtract. Groups of, or a fraction of something, means multiply. Sharing equally means divide. A picture can help!",
  },
  "g5-percent": {
    emoji: "💯", title: "Meet percent",
    rule: `<b>Per cent</b> means <b>out of 100</b>. 50 squares out of 100 is <b>50%</b>. And 1/2 = 0.50 = <b>50%</b>: three ways to say the same thing.`,
    exampleHtml: `${step(gridSvg(50))}${eqn(step(f(1, 2)), sym("="), step("0.50"), sym("="), step("50%"))}${eqn(step(`${f(1, 4)} = 0.25 = 25%`), step(`${f(3, 4)} = 0.75 = 75%`))}`,
    voice: "Percent means out of one hundred. Fifty squares out of one hundred is fifty percent. And that's exactly one half! One half, zero point five zero, and fifty percent are three ways to say the same amount. One fourth is twenty-five percent. Three fourths is seventy-five percent.",
  },
};
