// "How it works" cards shown before the first problem of each level (kit lesson.js).
// Built from each level's own worked example, so the numbers match "Watch how".

import { PLACES, WORLDS, count, exampleFor, zeroExampleFor, hasZeroDemo, plan, digits, placesFor, fmtProb, meetTasks } from "./math.js";
import { spoken } from "./spoken.js";

const c = (i, text) => `<b class="c${i}">${text}</b>`; // text in a place's color
const step = (html) => `<div class="lesson-step lesson-focus">${html}</div>`;
/** A number with each digit in its place's color, with its point or comma and $. */
const colored = (n, places, p = {}) => {
  const dec = p.dec || 0;
  const len = Math.max(String(n).length, dec ? dec + 1 : 0);
  const ds = digits(n, places).map((d, i) => ({ d, i })).filter(({ i }) => i < len).reverse();
  const html = ds.map(({ d, i }) => `${dec && i === dec - 1 ? "." : !dec && places >= 5 && i === 2 && len > 3 ? "," : ""}${c(i, d)}`).join("");
  return p.money ? `$${html}` : html;
};

/** Small helpers for one card: lane names of this example's world. */
const names = (p) => {
  const PL = placesFor(p);
  return { PL, name: (i) => PL[i].name, one: (i) => PL[i].one };
};

function addCard(stage, w) {
  const ex = exampleFor({ ...stage, op: "add" });
  const P = ex.places;
  const { name, one } = names(ex);
  const col = plan(ex).cols.find((x) => x.regroup);
  const i = col.i;
  return {
    emoji: w.emoji,
    title: "Adding with a trade",
    rule: `Add one lane at a time, starting with the ${c(0, name(0))}. When a lane gets <b>10 or more</b>, trade 10 of them for 1 of the next lane. It moves <b>left ⬅</b>.`,
    exampleHtml: `
      <p class="lesson-problem">${colored(ex.a, P, ex)} + ${colored(ex.b, P, ex)}</p>
      ${step(`${c(i, `${col.carryIn ? "1 + " : ""}${col.top} + ${col.bot} = ${col.sum} ${name(i)}`)}: that's 10 or more!`)}
      ${step(`10 ${c(i, name(i))} → 1 ${c(i + 1, one(i + 1))}, and it moves left ⬅`)}
      ${step(`${colored(ex.a, P, ex)} + ${colored(ex.b, P, ex)} = ${colored(ex.a + ex.b, P, ex)} ✅`)}`,
    voice: `Add one lane at a time, starting with the ${name(0)}. When a lane gets ten or more, trade ten of them for one of the next lane, and it moves left. For example, ${fmtProb(ex, ex.a)} plus ${fmtProb(ex, ex.b)}: ${col.carryIn ? "1 plus " : ""}${col.top} plus ${col.bot} is ${col.sum} ${name(i)}. That's ten or more, so ten ${name(i)} become one ${one(i + 1)}. The answer is ${fmtProb(ex, ex.a + ex.b)}.`,
  };
}

/** The extra worked example for levels where a zero can be in the way: 402 − 158. */
function zeroSteps(stage) {
  const ex = zeroExampleFor(stage), P = ex.places;
  const { PL } = names(ex);
  const cols = plan(ex).cols;
  const top = cols.map((x, i) => (i === 0 ? x.work : x.top)); // the number after the trades, per place
  const parts = top.map((n, i) => ({ n, i })).reverse();
  const say = parts.map(({ n, i }) => count(n, i, PL)).join(", ");
  const html = parts.map(({ n, i }) => c(i, `${n} ${n === 1 ? PL[i].one : PL[i].name}`)).join(", ");
  const html2 = `
      <p class="lesson-problem lesson-zero">${colored(ex.a, P, ex)} − ${colored(ex.b, P, ex)}</p>
      ${step(`A <b>0</b> can't give: pass the trade along!`)}
      ${step(`${colored(ex.a, P, ex)} → ${html}`)}`;
  return {
    html: html2,
    voice: ` Watch out for a zero! A zero has nothing to give, so the trade passes along. For example, ${fmtProb(ex, ex.a)} minus ${fmtProb(ex, ex.b)}: ${fmtProb(ex, ex.a)} becomes ${say}. Now we can take away.`,
  };
}

function subCard(stage, w) {
  const ex = exampleFor({ ...stage, op: "sub" });
  const P = ex.places;
  const { name, one } = names(ex);
  const col = plan(ex).cols.find((x) => x.regroup);
  const i = col.i;
  const z = hasZeroDemo(stage) ? zeroSteps(stage) : null;
  return {
    emoji: w.emoji,
    title: "Taking away with a trade",
    rule: `Take away one lane at a time, starting with the ${c(0, name(0))}. If there aren't enough, trade 1 from the next lane for 10. It moves <b>right ➡</b>.`,
    exampleHtml: `
      <p class="lesson-problem">${colored(ex.a, P, ex)} − ${colored(ex.b, P, ex)}</p>
      ${step(`${c(i, `${col.top} − ${col.bot}`)}? Not enough ${c(i, name(i))}!`)}
      ${step(`1 ${c(i + 1, one(i + 1))} → 10 ${c(i, name(i))}, and it moves right ➡. Now ${c(i, `${col.work} − ${col.bot} = ${col.digit}`)}`)}
      ${z ? "" : step(`${colored(ex.a, P, ex)} − ${colored(ex.b, P, ex)} = ${colored(ex.a - ex.b, P, ex)} ✅`)}${z ? z.html : ""}`,
    voice: `Take away one lane at a time, starting with the ${name(0)}. If there aren't enough, trade one from the next lane for ten, and it moves right. For example, ${fmtProb(ex, ex.a)} minus ${fmtProb(ex, ex.b)}: ${col.top} take away ${col.bot}? Not enough! Trade one ${one(i + 1)} for ten ${name(i)}. Now ${col.work} take away ${col.bot} is ${col.digit}. The answer is ${fmtProb(ex, ex.a - ex.b)}.${z ? z.voice : ""}`,
  };
}

function mixCard(stage, w) {
  const z = hasZeroDemo(stage) ? zeroSteps(stage) : null;
  const { name, one } = names(stage);
  return {
    emoji: w.emoji,
    title: "Adding and taking away",
    rule: "Look at the sign first! <b>+</b>: when a lane gets 10 or more, trade it <b>left ⬅</b>. <b>−</b>: when a lane doesn't have enough, trade from the left, and it moves <b>right ➡</b>.",
    exampleHtml: `
      ${step(`<b>+</b> 10 ${c(0, name(0))} → 1 ${c(1, one(1))} ⬅`)}
      ${step(`<b>−</b> 1 ${c(1, one(1))} → 10 ${c(0, name(0))} ➡`)}${z ? z.html : ""}`,
    voice: "Look at the sign first! When you add and a lane gets ten or more, trade it to the left. When you take away and a lane doesn't have enough, trade from the left, and it moves right." + (z ? z.voice : ""),
  };
}

const lane0 = (stage) => names(stage).name(0);

/** The cards for the new kinds of stage. */
function kindCard(stage, w) {
  const { PL, name, one } = names(stage);
  const dec = !!stage.dec;
  switch (stage.kind) {
    case "meet": {
      const L = meetTasks(stage)[0].lane;
      return {
        emoji: w.emoji,
        title: stage.label,
        rule: `${stage.world >= 4 && stage.world < 5 ? "Bigger places work the same way! " : ""}10 ${c(L, name(L))} can <b>trade</b> for 1 ${c(L + 1, one(L + 1))}. And 1 ${c(L + 1, one(L + 1))} can <b>break</b> into 10 ${c(L, name(L))}. The number stays the same!`,
        exampleHtml: `
          ${step(`10 ${c(L, name(L))} → 1 ${c(L + 1, one(L + 1))} ⬅ <span class="muted">(trade)</span>`)}
          ${step(`1 ${c(L + 1, one(L + 1))} → 10 ${c(L, name(L))} ➡ <span class="muted">(break)</span>`)}
          ${dec ? step(`Like 10 pennies = 1 dime, and 10 dimes = 1 dollar!`) : ""}`,
        voice: `Ten ${name(L)} can trade for one ${one(L + 1)}, and it moves to the left. And one ${one(L + 1)} can break into ten ${name(L)}, and they move to the right. The number stays the same!${dec ? " It's like ten pennies make a dime, and ten dimes make a dollar." : ""} Let's try it on the mat.`,
      };
    }
    case "warm":
    case "need":
      return {
        emoji: w.emoji,
        title: stage.kind === "warm" ? "Not every problem needs a trade" : "Do I need to trade?",
        rule: `Look at each lane first. <b>Adding:</b> a lane that adds up to <b>9 or less</b> needs no trade. <b>Taking away:</b> if the top digit is <b>big enough</b>, no trade.`,
        exampleHtml: `
          ${step(`${c(0, "3 + 4 = 7")}: 9 or less. <b>No trade</b> ✅`)}
          ${step(`${c(0, "7 + 5 = 12")}: 10 or more. <b>Trade!</b> 🔁`)}
          ${step(`${c(0, "8 − 3")}: enough! <b>No trade</b> ✅`)}
          ${step(`${c(0, "2 − 6")}: not enough. <b>Trade!</b> 🔁`)}`,
        voice: "Look at each lane first. When you add, a lane that adds up to nine or less needs no trade. When you take away, if the top digit is big enough, there's no trade. Three plus four is seven: no trade. Seven plus five is twelve: trade! Two take away six: not enough, so trade.",
      };
    case "missing":
      return {
        emoji: w.emoji,
        title: "Missing digits",
        rule: "A digit is hiding in a box! Work one lane at a time, <b>starting on the right</b>, and think about the trades.",
        exampleHtml: `
          <p class="lesson-problem">4<b class="blankmark">?</b> + 2${c(0, "8")} = 73</p>
          ${step(`${c(0, "? + 8")} has to end in 3. ${c(0, "5 + 8 = 13")}: trade 1 ten!`)}
          ${step(`${c(1, "4 + 2 + 1 = 7")} ✅ The digit is <b>5</b>.`)}`,
        voice: "A digit is hiding in a box! Work one lane at a time, starting on the right, and think about the trades. For example, something plus eight has to end in three. Five plus eight is thirteen. So the missing digit is five.",
      };
    case "check":
      return {
        emoji: w.emoji,
        title: "Check with the opposite",
        rule: "Adding and taking away are <b>opposites</b>. To check an addition, <b>take away</b> one number from the answer. You should get the other number back!",
        exampleHtml: `
          ${step(`27 + 15 = 42`)}
          ${step(`Check: 42 − 15 = <b>27</b> ✅ We got 27 back!`)}
          ${step(`To check a take away, <b>add</b> instead.`)}`,
        voice: "Adding and taking away are opposites. To check an addition, take away one number from the answer. You should get the other number back! Twenty-seven plus fifteen is forty-two. Forty-two take away fifteen is twenty-seven. We got twenty-seven back, so it's right! To check a take away, add instead.",
      };
    case "word":
      return {
        emoji: w.emoji,
        title: "Story problems",
        rule: "Listen to the story. Do things get <b>put together</b> (add) or do some <b>go away</b> (take away)? Then trade on the mat.",
        exampleHtml: `
          ${step(`Put together: <b>in all</b>, <b>together</b>, <b>altogether</b> → ➕`)}
          ${step(`Go away: <b>left</b>, <b>gave away</b>, <b>how many more</b> → ➖`)}`,
        voice: "Listen to the story. Do things get put together, so we add? Or do some go away, so we take away? Words like in all and together mean add. Words like left and gave away mean take away. Then we solve it on the mat.",
      };
    case "add3":
      return {
        emoji: w.emoji,
        title: "Adding three numbers",
        rule: `Add one lane at a time, <b>all three numbers</b>. A lane can get 20 or more, so you may trade <b>2</b> to the next lane!`,
        exampleHtml: `
          <p class="lesson-problem">${colored(27, 2)} + ${colored(15, 2)} + ${colored(38, 2)}</p>
          ${step(`${c(0, "7 + 5 + 8 = 20")} ${name(0)}`)}
          ${step(`Write 0, and trade <b>2</b> ${c(1, "tens")} ⬅`)}
          ${step(`${c(1, "2 + 1 + 3 + 2 = 8")} ✅ 80!`)}`,
        voice: "Add one lane at a time, all three numbers. Seven plus five plus eight is twenty. Write zero, and trade two tens to the next lane. Then two plus one plus three plus two is eight. The answer is eighty!",
      };
    case "zeros":
      return { ...subCard({ ...stage, kind: "sub", op: "sub" }, w), title: "Taking away across zeros" };
    case "align":
      return {
        emoji: w.emoji,
        title: "Line up the point",
        rule: "Before adding decimals, <b>line up the decimal points</b>, one under the other. Fill empty places with <b>zeros</b>. Then add like always!",
        exampleHtml: `
          <p class="lesson-problem lesson-lined">&nbsp;3.50<br>+12.25</p>
          ${step(`3.5 is the same as 3.50`)}
          ${step(`The points are in a line. Start on the right!`)}`,
        voice: "Before adding decimals, line up the decimal points, one under the other. Fill empty places with zeros. Three and five tenths is the same as three and fifty hundredths. Then add like always!",
      };
    case "review":
      return {
        emoji: w.emoji,
        title: "Mixed review",
        rule: "A little of everything! Trade or not, missing digits, stories, and checking. You can do it!",
        exampleHtml: `${step(`🤔 Trade or not?`)}${step(`➕ ➖ Trade on the mat`)}${step(`📖 Stories and 🔍 checking`)}`,
        voice: "A little of everything! Trade or not, stories, and checking. You can do it!",
      };
    default:
      return null;
  }
}

/** The card for a play level. */
export function introFor(stage) {
  const w = WORLDS[stage.world - 1];
  let card;
  if (stage.kind === "add") card = addCard(stage, w);
  else if (stage.kind === "sub") card = subCard(stage, w);
  else if (stage.kind === "mix") card = mixCard(stage, w);
  else card = kindCard(stage, w);
  return { ...card, voice: spoken(card.voice) };
}

/** The card for a Number Sense round. */
export function senseIntro(level) {
  const n = { 2: 47, 3: 347, 4: 2347 }[level.places] ?? 347;
  const P = level.places;
  const parts = digits(n, P).map((d, i) => ({ d, i })).reverse();
  const words = { 47: "forty-seven", 347: "three hundred forty-seven", 2347: "two thousand three hundred forty-seven" }[n];
  return {
    emoji: level.emoji,
    title: "Every digit has a place",
    rule: `Each digit's <b>place</b> tells what it's worth: ${parts.map(({ i }) => c(i, PLACES[i].name)).join(", ")}.`,
    exampleHtml: `
      <p class="lesson-problem">${colored(n, P)}</p>
      ${step(parts.map(({ d, i }) => c(i, d * 10 ** i)).join(" + "))}
      ${step(words)}`,
    voice: `Each digit's place tells what it's worth. ${n} is ${parts.map(({ d, i }) => d * 10 ** i).join(" plus ")}. We say it: ${words}.`,
  };
}
