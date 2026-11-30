// "Meet …" cards and the animated "Watch how" demos for the estimation stages.
// The number line is drawn here (lineHtml) and used by the cards, the demos and the questions.

import { fmt, roundTo, bracket, PLACE, DEMO } from "./estimate.js";

const step = (html) => `<div class="lesson-step lesson-focus">${html}</div>`;
const ABOUT = `<b class="about">≈</b> means <b>about</b>`;

/** Where (0–100 %) a number sits on a line from lo to hi: the ends keep 12 % room for their labels. */
export const posOf = (n, lo, hi) => 12 + 76 * Math.min(1, Math.max(0, (n - lo) / (hi - lo)));

/**
 * A number line from `lo` to `hi` with the number as a dot. `buttons`: the two ends are big tap targets
 * (data-v). `focus`: end to highlight. `dot`: a label for the dot, `emoji` the little hopper.
 */
export function lineHtml({ n, lo, hi, buttons = false, focus = null, emoji = "🐸", halfway = true }) {
  const mid = (lo + hi) / 2;
  const end = (v, side) => {
    const cls = `nl-end ${side}${focus === v ? " focus" : ""}`;
    return buttons
      ? `<button type="button" class="${cls}" data-v="${v}" style="left:${side === "l" ? 12 : 88}%" aria-label="${fmt(v)}"><b>${fmt(v)}</b></button>`
      : `<span class="${cls}" data-v="${v}" style="left:${side === "l" ? 12 : 88}%"><b>${fmt(v)}</b></span>`;
  };
  return `<div class="nl" aria-hidden="${buttons ? "false" : "true"}">
    <div class="nl-track"></div>
    ${halfway ? `<span class="nl-mid" style="left:50%"><i></i><small>halfway</small></span>` : ""}
    ${end(lo, "l")}${end(hi, "r")}
    <span class="nl-dot" style="left:${posOf(n, lo, hi)}%"><span class="nl-emoji">${emoji}</span><b>${fmt(n)}</b></span>
  </div>`;
}

/** The "How it works" cards (kit lesson.js). */
export function estIntro(level) {
  switch (level.id) {
    case "est-round-10": return {
      emoji: level.emoji, title: "Meet Rounding",
      rule: `<b>Rounding</b> means finding the <b>closer ten</b>. Look at the ones digit: <b>5 or more</b> rounds <b>up</b>, <b>4 or less</b> stays down. ${ABOUT}.`,
      exampleHtml: `${lineHtml({ n: 37, lo: 30, hi: 40, emoji: level.emoji })}
        ${step(`37 is closer to <b>40</b> than to 30`)}
        ${step(`37 ${"<b class=\"about\">≈</b>"} 40 <span class="muted">(about 40)</span>`)}
        ${step(`<b>5</b> rounds <b>up</b>: 45 → 50`)}`,
      voice: "Rounding means finding the closer ten. Here's 37 on the number line, between 30 and 40. It's closer to 40, so 37 rounds to 40. If the ones digit is 5 or more, round up. If it's 4 or less, stay down. And a number exactly halfway, like 45, rounds up to 50. This sign means about. 37 is about 40!",
    };
    case "est-round-100": return {
      emoji: level.emoji, title: "Rounding to hundreds",
      rule: `Now find the <b>closer hundred</b>. Look at the <b>tens digit</b>: <b>5 or more</b> rounds up, <b>4 or less</b> stays down. ${ABOUT}.`,
      exampleHtml: `${lineHtml({ n: 683, lo: 600, hi: 700, emoji: "🐘" })}
        ${step(`683 is closer to <b>700</b> than to 600`)}
        ${step(`683 <b class="about">≈</b> 700 <span class="muted">(about 700)</span>`)}
        ${step(`<b>450</b> is halfway, so it rounds <b>up</b> to 500`)}`,
      voice: "Now we round to the nearest hundred. Here's 683, between 600 and 700. It's closer to 700, so 683 rounds to 700. Look at the tens digit. If it's 5 or more, round up. A number exactly halfway, like 450, rounds up to 500. This sign means about. 683 is about 700!",
    };
    case "est-sum": return {
      emoji: level.emoji, title: "Estimate sums & differences",
      rule: `<b>Estimate</b> means a quick answer that's <b>close</b>. <b>Round</b> each number, then add or take away. ${ABOUT}.`,
      exampleHtml: `<p class="lesson-problem">48 + 31</p>
        ${step(`48 <b class="about">≈</b> <b>50</b> and 31 <b class="about">≈</b> <b>30</b>`)}
        ${step(`50 + 30 = <b>80</b>`)}
        ${step(`48 + 31 <b class="about">≈</b> 80 ✅`)}
        ${step(`Check: does 79 make sense? It's close to 80. Yes!`)}`,
      voice: "To estimate, round each number first, then add. For 48 plus 31, 48 is about 50, and 31 is about 30. 50 plus 30 is 80. So 48 plus 31 is about 80. This sign means about. Then we can check our answer. If we got 79, that's close to 80, so it makes sense!",
    };
    default: return {
      emoji: level.emoji, title: "Round to any place & estimate",
      rule: `Round to the place you need: <b>ones, tens, hundreds, thousands</b>. Look at the digit to its <b>right</b>. ${ABOUT}.`,
      exampleHtml: `${lineHtml({ n: 4812, lo: 4000, hi: 5000, emoji: "🚀" })}
        ${step(`4,812 <b class="about">≈</b> <b>5,000</b>`)}
        ${step(`3,190 <b class="about">≈</b> <b>3,000</b>`)}
        ${step(`4,812 + 3,190 <b class="about">≈</b> 5,000 + 3,000 = <b>8,000</b>`)}`,
      voice: "We can round to any place. Look at the digit to the right of the place you want. 4812 rounds to 5000 in the thousands. 3190 rounds to 3000. So 4812 plus 3190 is about 5000 plus 3000, which is 8000. This sign means about!",
    };
  }
}

/**
 * The demo, as frames: { say, html? (replaces the stage), hop? (move the dot to this number), focus? (light up an end),
 * rows? (steps added one by one) }. view code plays them with pauses.
 */
export function demoFrames(level) {
  const d = DEMO[level.id];
  const name = (p) => PLACE[p].one;
  if (level.id === "est-round-10" || level.id === "est-round-100") {
    const { lo, hi } = bracket(d.n, d.p), r = roundTo(d.n, d.p);
    const t = bracket(d.then, d.p), tr = roundTo(d.then, d.p);
    return [
      { say: `Here is ${d.n} on the number line. It's between ${lo} and ${hi}.`, html: lineHtml({ n: d.n, lo, hi, emoji: level.emoji }) },
      { say: `Is ${d.n} closer to ${lo}, or to ${hi}? Let's see. It's closer to ${hi}!`, focus: hi },
      { say: `Hop! ${d.n} rounds to ${r}.`, hop: r, focus: r },
      { say: `This sign means about. ${d.n} is about ${r}.`, rows: [`${fmt(d.n)} <b class="about">≈</b> ${fmt(r)} <span class="muted">(about ${fmt(r)})</span>`] },
      { say: `Now ${d.then}. It's exactly halfway between ${t.lo} and ${t.hi}.`, html: lineHtml({ n: d.then, lo: t.lo, hi: t.hi, emoji: level.emoji }), clearRows: true },
      { say: `Halfway? Five rounds up! ${d.then} rounds to ${tr}.`, hop: tr, focus: tr },
      { say: `Round up when it's 5 or more. Stay down when it's 4 or less.`, rows: [`<b>5 or more</b> → up ⬆ &nbsp; <b>4 or less</b> → stay ⬇`] },
    ];
  }
  const sign = d.op === "add" ? "+" : "−", word = d.op === "add" ? "plus" : "minus";
  const ra = roundTo(d.a, d.p), rb = roundTo(d.b, d.p), best = d.op === "add" ? ra + rb : ra - rb;
  const exact = d.op === "add" ? d.a + d.b : d.a - d.b;
  const first = { say: `Let's estimate ${d.a} ${word} ${d.b}. First, round each number to the nearest ${name(d.p)}.`, html: `<p class="lesson-problem est-eq">${fmt(d.a)} ${sign} ${fmt(d.b)}</p><div class="est-rows"></div>` };
  const frames = [first,
    { say: `${d.a} is about ${ra}.`, rows: [`${fmt(d.a)} <b class="about">≈</b> <b>${fmt(ra)}</b>`] },
    { say: `${d.b} is about ${rb}.`, rows: [`${fmt(d.b)} <b class="about">≈</b> <b>${fmt(rb)}</b>`] },
    { say: `Now we can do the easy math. ${ra} ${word} ${rb} is ${best}.`, rows: [`${fmt(ra)} ${sign} ${fmt(rb)} = <b>${fmt(best)}</b>`] },
    { say: `So ${d.a} ${word} ${d.b} is about ${best}. This sign means about!`, rows: [`${fmt(d.a)} ${sign} ${fmt(d.b)} <b class="about">≈</b> <b>${fmt(best)}</b> ✅`] },
    { say: `Now we can check. If we worked it out and got ${exact}, is that close to ${best}? Yes! It makes sense.`, rows: [`Our answer: ${fmt(exact)}. Close to ${fmt(best)}? <b>Yes!</b> 👍`] },
  ];
  return frames;
}
