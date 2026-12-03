// "Meet trading": a first, gentle lesson on a two-lane mat. Bundle 10 into 1 (it moves left), break 1 into
// 10 (it moves right), and say when a trade is needed. The steps are fixed (meetTasks in math.js).

import { placesFor, meetTasks, count } from "./math.js";
import * as B from "./board.js";
import { sfx } from "./kit/sound.js";
import { praise, vary } from "./kit/vary.js";
import { pointTo } from "./kit/point.js";
import { Runner, Abort } from "./runner.js";

export class Meet extends Runner {
  constructor(stage, els) {
    super(els);
    this.stage = stage;
    this.PL = placesFor(stage);
    this.tasks = meetTasks(stage);
    this.onStep = null;
  }

  name(i) { return this.PL[i].name; }
  one(i) { return this.PL[i].one; }

  build(L) {
    const lanes = [L + 1, L].map((i) => `
      <div class="lane p${i}" data-i="${i}">
        ${B.laneHead(i, this.PL)}
        <div class="cell big"></div>
        <div class="tray ta p${i}"></div>
      </div>`).join("");
    this.els.board.innerHTML = `<div class="meet"><div class="board mat places-2 meet-board${this.stage.dec ? " is-dec" : ""}">${lanes}</div></div>`;
    this.board = this.els.board.querySelector(".board");
    this.L = L;
  }
  lane(i) { return this.board.querySelector(`.lane[data-i="${i}"]`); }
  tray(i) { return this.lane(i).querySelector(".tray"); }

  paint(c, hidden = {}) {
    [this.L, this.L + 1].forEach((i) => {
      const n = i === this.L ? c.low : c.high;
      const cell = this.lane(i).querySelector(".big");
      cell.innerHTML = n > 9
        ? `<b class="d c${i + 1} lead">${String(n)[0]}</b><b class="d c${i}">${String(n)[1]}</b>`
        : `<b class="d c${i}">${n}</b>`;
      B.fillTray(this.tray(i), i, n, hidden[i] ?? 0);
    });
  }

  async run() {
    try {
      for (const [k, t] of this.tasks.entries()) {
        const before = this.mistakes;
        if (!this.board || this.L !== t.lane) this.build(t.lane);
        const c = { low: t.low, high: t.high };
        this.paint(c);
        if (t.kind === "bundle") await this.bundle(t, c);
        else if (t.kind === "break") await this.breakOne(t, c);
        else await this.decide(t);
        this.onStep?.(k, this.mistakes > before);
      }
      return { mistakes: this.mistakes, hints: this.hints };
    } catch (e) {
      if (e instanceof Abort) return null;
      throw e;
    }
  }

  async button(label) {
    this.dock(`<button class="btn big primary pulse" data-go>${label}</button>`);
    const btn = this.els.dock.querySelector("[data-go]");
    const hand = pointTo(() => btn, { host: btn }); // the pointing hand: this is the button to tap (never a quiz answer)
    try {
      await this.input((done) => { btn.onclick = () => { sfx.click(); this.dock(""); done(); }; });
    } finally {
      hand.stop();
    }
  }

  async quiz(ask, t, value, nameOf) {
    await this.say(ask);
    const picked = await this.choose(t.choices.map((v) => ({ label: String(v), value: v })));
    if (picked === value) {
      sfx.right();
      await this.say(`${praise()} ${nameOf}`);
    } else {
      this.mistakes++;
      sfx.oops();
      await this.say(`Not quite. It's ${value}. ${nameOf}`);
    }
    await this.wait(1700);
  }

  async bundle(t, c) {
    const L = t.lane;
    await this.say(`We have ${count(c.low, L, this.PL)}. That's 10 or more! 10 ${this.name(L)} make 1 ${this.one(L + 1)}. Tap the button to trade. It moves left!`);
    await this.button("⬅ Trade 10 for 1");
    B.arrow(this.lane(L), this.lane(L + 1), `10 ${this.name(L)} = 1 ${this.one(L + 1)}`, L + 1);
    await B.bundle(this.tray(L), this.tray(L + 1), L, () => {
      c.low -= 10;
      c.high += 1;
      this.paint(c, { [L + 1]: 1 });
    });
    this.paint(c);
    const after = `Now ${count(t.after.low, L, this.PL)} and ${count(t.after.high, L + 1, this.PL)}.`;
    await this.quiz(`${after} How many ${this.name(L + 1)} do we have now?`, t, t.answer, `${count(t.answer, L + 1, this.PL)}!`);
  }

  async breakOne(t, c) {
    const L = t.lane;
    await this.say(`Now we have ${count(c.high, L + 1, this.PL)}. 1 ${this.one(L + 1)} can break into 10 ${this.name(L)}. Tap the button. It moves right!`);
    await this.button("Break 1 into 10 ➡");
    B.arrow(this.lane(L + 1), this.lane(L), `1 ${this.one(L + 1)} = 10 ${this.name(L)}`, L);
    await B.breakApart(this.tray(L + 1), this.tray(L), L, () => {
      c.high -= 1;
      c.low += 10;
      this.paint(c, { [L]: 10 });
    });
    this.paint(c);
    await this.quiz(`Now ${count(t.after.high, L + 1, this.PL)} and ${count(t.after.low, L, this.PL)}. How many ${this.name(L)} do we have now?`, t, t.answer, `${count(t.answer, L, this.PL)}!`);
  }

  async decide(t) {
    const L = t.lane;
    await this.say(vary("meet-decide", [`We have ${count(t.low, L, this.PL)}. Can we trade 10 of them for 1 ${this.one(L + 1)}?`, `Look at the ${this.name(L)}: ${count(t.low, L, this.PL)}. Is there a trade to make?`]));
    const said = await this.choose([{ label: "🔁 Yes, trade!", value: true }, { label: "✋ No trade", value: false }]);
    if (said === t.yes) {
      sfx.right();
      await this.say(t.yes ? `${praise()} ${t.low} is 10 or more, so 10 ${this.name(L)} can trade for 1 ${this.one(L + 1)}.` : `${praise()} Only ${t.low}. We need 10 or more to trade!`);
    } else {
      this.mistakes++;
      sfx.oops();
      await this.say(t.yes ? `Not quite. ${t.low} is 10 or more, so we can trade!` : `Not quite. Only ${t.low}. We need 10 or more to trade!`);
    }
    await this.wait(1700);
  }
}
