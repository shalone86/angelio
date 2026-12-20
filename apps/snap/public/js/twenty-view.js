// The "To 20" screens (twenty.js makes the questions): count 11 to 20, ten and some more, match, make 10, bridge to 20.
// Dots are drawn by twenty.js (tenFrameHtml); a miss gets a hint, two misses show the answer (same as the other PreK levels).

import { speak } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { say } from "./kit/ui.js";
import { vary, leadIn } from "./kit/vary.js";
import { choose } from "./prek-view.js";
import { tenFrameHtml, pictureHtml, word, NUM_WORDS } from "./twenty.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const numCard = (n, i) => `<button class="choice-card num-choice teen-choice" data-i="${i}" aria-label="${NUM_WORDS[n]}"><b>${n}</b></button>`;
const picCard = (n, i) => `<button class="choice-card pic-choice" data-i="${i}" aria-label="${NUM_WORDS[n]} dots">${pictureHtml(n, "mini")}</button>`;
const opener = (ctx) => (ctx.k > 0 ? `${leadIn()} ` : "");

export const TWENTY_LESSONS = {
  "teen-count": { emoji: "🔟", title: "Count to 20", rule: "A <b>full frame</b> is <b>10</b>. Keep counting the yellow dots: <b>11, 12, 13</b>… up to <b>20</b>!",
    exampleHtml: `${pictureHtml(13)}<p class="lesson-say"><span class="lesson-focus">10… 11, 12, <b>13</b>!</span></p>`,
    voice: "After ten, we keep counting! A full frame is ten dots. Then count on the yellow ones: eleven, twelve, thirteen. Thirteen dots! Tap each dot to count, then pick the number." },
  "teen-ten": { emoji: "🔢", title: "Ten and some more", rule: "A teen number is <b>ten and some more</b>. <b>10 + 3</b> is <b>13</b>: ten and three is thirteen.",
    exampleHtml: `${pictureHtml(13)}<p class="lesson-say"><span class="lesson-focus">10 + 3 = <b>13</b></span></p>`,
    voice: "A teen number is ten and some more. A full frame is ten. Ten and three more is thirteen. Ten and four more is fourteen. Look at the dots, and pick the number!" },
  "teen-match": { emoji: "🎯", title: "Match the number", rule: "Every number has a <b>name</b>, a <b>numeral</b> and a <b>picture</b>. <b>16</b> is sixteen: ten and six.",
    exampleHtml: `<div class="lesson-say"><b class="big-num">16</b></div>${pictureHtml(16)}`,
    voice: "Every number has a name, a numeral, and a picture. This numeral is sixteen. The picture shows a full ten, and six more. Find the picture that matches the number!" },
  "make-ten": { emoji: "🧩", title: "Make 10", rule: "How many <b>more</b> make <b>10</b>? Count the <b>empty boxes</b>. 7 and <b>3</b> more make 10!",
    exampleHtml: `<div class="tfs">${tenFrameHtml(7, 3)}</div><p class="lesson-say"><span class="lesson-focus">7 and <b>3</b> make 10</span></p>`,
    voice: "Let's make ten! This frame has seven dots. Count the empty boxes. There are three. Seven and three more make ten! Count the empty boxes, and pick the number." },
  bridge: { emoji: "🌉", title: "Bridge to 20", rule: "Fill the first frame to <b>10</b> first. Then count on the rest. <b>8 + 5</b>: 8 and 2 make 10, then 3 more is <b>13</b>!",
    exampleHtml: `<div class="tfs">${tenFrameHtml(8, 2)}${tenFrameHtml(0, 3)}</div><p class="lesson-say"><span class="lesson-focus">8 + 2 = 10, then 3 more: <b>13</b></span></p>`,
    voice: "To add past ten, fill the first frame first. Eight and two make ten. Then add the three that are left. Ten and three is thirteen. So eight and five make thirteen!" },
};

/** Tap the dots to count them out loud, one more each tap (a tap on a counted dot counts the next new one). */
function countDots(box, ctx) {
  let n = 0;
  const on = (e) => {
    if (!box.contains(e.target)) return;
    const dots = [...box.querySelectorAll(".dot")];
    let d = e.target.closest(".dot");
    if (!d || d.dataset.n) d = dots.find((x) => !x.dataset.n);
    if (!d) { dots.forEach((x) => { delete x.dataset.n; x.classList.remove("counted"); }); n = 0; d = dots[0]; }
    n++; d.dataset.n = n; d.classList.add("counted");
    FX.pop(d, 1.3); sfx.key(n); speak(NUM_WORDS[n]);
  };
  ctx.stage.addEventListener("click", on);
  box.classList.add("counting");
  return () => { ctx.stage.removeEventListener("click", on); box.classList.remove("counting"); };
}

const numbers = (q) => `<div class="choices teen-choices">${q.choices.map(numCard).join("")}</div>`;

export async function runTwentyQuestion(q, ctx) {
  const { stage, dock, bubble } = ctx;
  const buttons = () => [...dock.querySelectorAll("[data-i]")];
  const o = opener(ctx);

  if (q.type === "teen-count" || q.type === "teen-ten") {
    stage.innerHTML = `${pictureHtml(q.n)}${q.type === "teen-ten" && q.ask === "ten" ? `<p class="teen-sum"><b class="cb">10</b> + <b class="cy">${q.extra}</b></p>` : ""}`;
    dock.innerHTML = numbers(q);
    say(bubble, `${o}${q.say}`);
    const off = q.type === "teen-count" ? countDots(stage.querySelector(".tfs"), ctx) : () => {};
    const ok = await choose(ctx, buttons(), q.answer, { hint: q.hint, right: q.right, reveal: q.reveal });
    off();
    return ok;
  }

  if (q.type === "teen-match") {
    stage.innerHTML = `<div class="teen-big">${q.n}</div>`;
    dock.innerHTML = `<div class="choices pic-choices">${q.choices.map(picCard).join("")}</div>`;
    say(bubble, `${o}${q.say}`);
    const ok = await choose(ctx, buttons(), q.answer, { hint: q.hint, right: q.right, reveal: q.reveal });
    return ok;
  }

  if (q.type === "make-ten") {
    stage.innerHTML = `<div class="tfs">${tenFrameHtml(q.have, 0, { off: q.need })}</div><p class="teen-sum"><b class="cb">${q.have}</b> + <b class="cy">?</b> = 10</p>`;
    dock.innerHTML = numbers(q);
    say(bubble, `${o}${q.say}`);
    const ok = await choose(ctx, buttons(), q.answer, { hint: q.hint, right: q.right, reveal: q.reveal });
    stage.querySelectorAll(".dot.off").forEach((d, i) => setTimeout(() => { d.classList.remove("off"); sfx.key(q.have + i + 1); }, 150 * i));
    stage.querySelector(".teen-sum").innerHTML = `<b class="cb">${q.have}</b> + <b class="cy">${q.need}</b> = 10`;
    await FX.sleep(150 * q.need + 300);
    return ok;
  }

  // bridge: frame one holds `a` blue dots, `b` yellow ones wait below. Tap: some fill the first frame to ten, the rest go to the second.
  stage.innerHTML = `<div class="tfs">${tenFrameHtml(q.a, 0)}${tenFrameHtml(0, 0, { cls: "second" })}</div>
    <div class="tray" aria-label="${q.b} more dots">${Array.from({ length: q.b }, () => `<i class="dot b"></i>`).join("")}</div>
    <p class="teen-sum"><b class="cb">${q.a}</b> + <b class="cy">${q.b}</b></p>`;
  const frames = [...stage.querySelectorAll(".tf")], tray = stage.querySelector(".tray");
  say(bubble, `${o}${q.say}`);
  dock.innerHTML = `<p class="hint">👆 Tap the dots</p>`;
  tray.classList.add("tap-here");
  await new Promise((resolve) => { const on = () => { tray.removeEventListener("click", on); sfx.tap(); resolve(); }; tray.addEventListener("click", on); });
  if (!ctx.alive()) return false;
  tray.classList.remove("tap-here");
  dock.innerHTML = "";
  const dots = [...tray.querySelectorAll(".dot")];
  const place = async (list, frame) => {
    const cells = [...frame.querySelectorAll(".tcell")].filter((c) => !c.firstChild).slice(0, list.length);
    const before = FX.capture(list);
    list.forEach((d, i) => cells[i].append(d));
    sfx.whoosh();
    await FX.flip(before, { dur: 600, arc: 30, stagger: 60 });
  };
  await place(dots.slice(0, q.fill), frames[0]);
  sfx.snap();
  say(bubble, `${cap(word(q.a))} and ${word(q.fill)} make ten! The first frame is full.`);
  speak(`${cap(word(q.a))} and ${word(q.fill)} make ten!`);
  stage.querySelector(".teen-sum").innerHTML = `<b class="cb">${q.a}</b> + <b class="cy">${q.fill}</b> = <b>10</b>`;
  await FX.sleep(1500);
  if (!ctx.alive()) return false;
  await place(dots.slice(q.fill), frames[1]);
  stage.querySelector(".teen-sum").innerHTML = `<b>10</b> + <b class="cy">${q.rest}</b> = ?`;
  say(bubble, `${cap(word(q.rest))} are left. Ten and ${word(q.rest)} is…? How many in all?`);
  dock.innerHTML = numbers(q);
  const off = countDots(stage.querySelector(".tfs"), ctx);
  const ok = await choose(ctx, buttons(), q.answer, { hint: q.hint, right: q.right, reveal: q.reveal });
  off();
  stage.querySelector(".teen-sum").innerHTML = `<b class="cb">${q.a}</b> + <b class="cy">${q.b}</b> = <b>${q.sum}</b>`;
  return ok;
}
