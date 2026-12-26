// The questions that are not played on the mat: "Do I need to trade?", missing digits, adding three numbers in a
// column, and lining up decimal points. Each draws a little column sum (colored lanes, like the mat) and uses the
// number pad or big answer buttons. Same shape as Game: run() → { mistakes, hints }.

import { placesFor, digits, lengthOf, fmtNum, fmtProb, tradeWhy, addNPlan, alignLayouts, OPS, count } from "./math.js";
import { sfx } from "./kit/sound.js";
import * as B from "./board.js";
import { leadIn, praise, vary } from "./ways.js";
import { Runner, Abort } from "./runner.js";

const dig = (d, i, cls = "") => `<b class="d c${i} ${cls}">${d}</b>`;

/** A column sum as HTML. rows: [{ id, sign, cls, cells: { laneIndex: html } }]. */
export function stackHtml({ n, dec = 0, rows, PL }) {
  const sepAt = dec ? dec - 1 : n >= 5 ? 2 : -1;
  const lanes = Array.from({ length: n }, (_, k) => n - 1 - k);
  const head = `<div class="qrow qhead"><span class="qsign"></span>${lanes.map((i) => `<span class="qc${i === sepAt ? ` sep-before ${dec ? "sep-dot" : "sep-comma"}` : ""}"><span class="chipmini c${i}">${PL[i].letter}</span></span>`).join("")}</div>`;
  const row = (r) => `<div class="qrow ${r.cls ?? ""}"><span class="qsign">${r.sign ?? ""}</span>${lanes.map((i) =>
    `<span class="qc${i === sepAt ? ` sep-before ${dec ? "sep-dot" : "sep-comma"}` : ""}" data-i="${i}" data-row="${r.id ?? ""}">${r.cells[i] ?? ""}</span>`).join("")}</div>`;
  return `<div class="qstack places-${n}" style="--n:${n}">${head}${rows.map(row).join("")}</div>`;
}
/** The digits of a number as cells (leading zeros left out, except a decimal's ones place). */
export function numCells(num, n, dec = 0, mark = null) {
  const out = {};
  const len = Math.max(lengthOf(num), dec ? dec + 1 : 0);
  digits(num, n).forEach((d, i) => { if (i < len) out[i] = mark ? mark(i, d) : dig(d, i); });
  return out;
}

export class Quick extends Runner {
  constructor(item, els, opts = {}) {
    super(els);
    this.it = item;
    this.index = opts.index ?? 0;
    this.PL = placesFor(item);
    this.dec = item.dec || 0;
    this.n = item.places;
    this.t = (v) => fmtProb(item, v);
  }

  lead() { return this.index > 0 ? `${leadIn()} ` : ""; }
  name(i) { return this.PL[i].name; }
  one(i) { return this.PL[i].one; }

  mount(rows) {
    this.els.board.innerHTML = `<div class="quick">${stackHtml({ n: this.n, dec: this.dec, rows, PL: this.PL })}</div>`;
    this.root = this.els.board.querySelector(".quick");
  }
  cell(row, i) { return this.root.querySelector(`.qc[data-row="${row}"][data-i="${i}"]`); }

  async run() {
    try {
      const t = this.it.type;
      if (t === "need") await this.need();
      else if (t === "missing") await this.missing();
      else if (t === "add3") await this.add3();
      else if (t === "align") await this.align();
      return { mistakes: this.mistakes, hints: this.hints };
    } catch (e) {
      if (e instanceof Abort) return null;
      throw e;
    }
  }

  // ───────── do we need to trade? ─────────

  async need() {
    const it = this.it;
    const sign = OPS[it.op].sign;
    this.mount([
      { id: "a", cells: numCells(it.a, this.n, this.dec) },
      { id: "b", sign, cells: numCells(it.b, this.n, this.dec) },
      { cls: "qline", cells: {} },
    ]);
    const why = tradeWhy(it);
    await this.say(`${this.lead()}${this.t(it.a)} ${sign} ${this.t(it.b)}. Do we need to trade?`);
    const said = await this.choose([{ label: "🔁 Yes, trade!", value: true }, { label: "✅ No trade", value: false }]);
    if (why.col >= 0) this.root.querySelectorAll(`.qc[data-i="${why.col}"]`).forEach((c) => c.classList.add("hot"));
    if (said === why.need) { sfx.right(); await this.say(`${praise()} ${why.text}`); } else {
      this.mistakes++;
      sfx.oops();
      await this.say(`Not quite. ${why.text}`);
    }
    await this.wait(2600);
  }

  // ───────── missing digits ─────────

  hintFor(bl, filled) {
    const it = this.it;
    const nm = this.name(bl.pos);
    const known = (row) => bl.pos < it.lens[row] && (!it.blanks.some((x) => x.row === row && x.pos === bl.pos) || filled.has(`${row}${bl.pos}`));
    const dgt = (row) => digits(it.rows[row], it.lens[row])[bl.pos];
    if (it.op === "add" && bl.row !== "c") {
      const other = bl.row === "a" ? "b" : "a";
      const o = bl.pos < it.lens[other] ? dgt(other) : 0;
      if (known("c") && known(other) !== false) {
        // The ones lane has nothing on its right, so no trade can come in: say what the lane must make (? + 7 = 11).
        if (bl.pos === 0) return `Look at the ${nm} lane: ? + ${o} has to end in ${dgt("c")}. What plus ${o} makes ${o + dgt(bl.row)}?`;
        if (bl.pos >= it.lens[other]) return `Look at the ${nm} lane: ? has to end in ${dgt("c")}. Did a trade come from the right?`;
        return `Look at the ${nm} lane: ? + ${o} has to end in ${dgt("c")}. Did a trade come from the right?`;
      }
    }
    if (bl.row === "c") return bl.pos === 0 ? `Add up the ${nm} lane. If it makes 10 or more, a ten trades over and the ones stay here.` : `Add up the ${nm} lane. Did a trade come in from the lane on the right?`;
    return `Look at the ${nm} lane. Think about the trades. Which digit makes it work?`;
  }

  async missing() {
    const it = this.it;
    const sign = OPS[it.op].sign;
    const filled = new Set();
    const blank = '<span class="qblank">?</span>';
    const cells = (row) => numCells(it.rows[row], this.n, 0, (i, d) => (it.blanks.some((b) => b.row === row && b.pos === i) ? blank : dig(d, i)));
    this.mount([
      { id: "a", cells: cells("a") },
      { id: "b", sign, cells: cells("b") },
      { id: "c", cls: "qline", cells: cells("c") },
    ]);
    await this.say(`${this.lead()}A digit is hiding! ${it.blanks.length > 1 ? "Find the missing digits." : "Find the missing digit."} Start on the right.`);
    for (const [k, bl] of it.blanks.entries()) {
      const cell = this.cell(bl.row, bl.pos);
      cell.classList.add("asking");
      const want = digits(it.rows[bl.row], it.lens[bl.row])[bl.pos];
      await this.say(k === 0 ? `What digit goes in the ${this.name(bl.pos)} box?` : vary("miss-next", [`Now the ${this.name(bl.pos)} box. What digit?`, `Next, the ${this.name(bl.pos)}. Which digit?`]));
      await this.askNumber({
        len: 1, correct: want, place: bl.pos, shakeEl: cell,
        hint: this.hintFor(bl, filled),
        show: (typed, state) => { cell.innerHTML = typed ? dig(typed, bl.pos, state === "ok" ? "fresh" : "") : '<span class="qblank">?</span>'; },
      });
      cell.classList.remove("asking");
      cell.innerHTML = dig(want, bl.pos, "fresh");
      B.pop(cell, 1.4);
      filled.add(`${bl.row}${bl.pos}`);
    }
    await this.say(`${this.t(it.rows.a)} ${sign} ${this.t(it.rows.b)} = ${this.t(it.rows.c)}. ${praise()}`);
    await this.wait(1800);
  }

  // ───────── adding three numbers ─────────

  async add3() {
    const it = this.it;
    const pl = addNPlan(it.nums, this.n);
    const rows = [{ id: "carry", cls: "qcarry", cells: {} }];
    it.nums.forEach((num, k) => rows.push({ id: `n${k}`, sign: k === it.nums.length - 1 ? "+" : "", cells: numCells(num, this.n, 0) }));
    rows.push({ id: "ans", cls: "qline", cells: {} });
    this.mount(rows);
    await this.say(`${this.lead()}${it.nums.map((x) => this.t(x)).join(" + ")}. Three numbers! Add one lane at a time, starting with the ${this.name(0)}.`);
    for (let i = 0; i < this.n; i++) {
      const col = pl.cols[i];
      const terms = [col.carryIn ? col.carryIn : null, ...it.nums.map((num, k) => (i < lengthOf(num) ? col.ds[k] : null))].filter((x) => x !== null);
      if (!terms.length) continue;
      this.root.querySelectorAll(`.qc[data-i="${i}"]`).forEach((c) => c.classList.add("hot"));
      const ansCell = this.cell("ans", i);
      if (terms.length === 1) {
        await this.say(`Only ${terms[0]} ${terms[0] === 1 ? this.one(i) : this.name(i)} here, so write it down.`);
        ansCell.innerHTML = dig(col.digit, i, "fresh");
        await this.wait(1100);
      } else {
        await this.say(`${i === 0 ? "" : `${vary("a3-next", ["Next lane!", "Now this lane!", "On to the next lane!"])} `}Add the ${this.name(i)}! ${terms.join(" + ")} = ?`);
        const len = String(col.sum).length;
        await this.askNumber({
          len, correct: col.sum, place: i, shakeEl: ansCell,
          hint: `Count up. Start at ${Math.max(...terms)} and add the rest, one at a time.`,
          show: (typed, state) => { ansCell.innerHTML = typed ? `<span class="typing">${[...typed].map((ch, k, all) => dig(ch, i + (all.length - 1 - k))).join("")}</span>` : '<span class="typing empty">?</span>'; },
        });
        ansCell.innerHTML = dig(col.digit, i, "fresh");
        B.pop(ansCell, 1.3);
        if (col.carryOut) {
          const next = this.cell("carry", i + 1);
          if (next) { next.innerHTML = `<b class="d c${i + 1} carried">${col.carryOut}</b>`; B.pop(next, 1.5); }
          sfx.land();
          await this.say(`${col.sum} ${this.name(i)}! Write ${col.digit}. Trade ${col.carryOut} ${col.carryOut === 1 ? this.one(i + 1) : this.name(i + 1)} to the left ⬅`);
          await this.wait(1700);
        } else await this.wait(500);
      }
      this.root.querySelectorAll(".qc.hot").forEach((c) => c.classList.remove("hot"));
    }
    await this.say(`${it.nums.map((x) => this.t(x)).join(" + ")} = ${this.t(pl.answer)}. ${praise()}`);
    await this.wait(1800);
  }

  // ───────── line up the decimal point ─────────

  async align() {
    const it = this.it;
    const layouts = alignLayouts(it.a, it.b, it.op);
    const sign = OPS[it.op].sign;
    const lineHtml = (l, k) => {
      const text = l.text;
      const body = l.pad ? `${text.slice(0, text.length - l.pad)}<i class="padz">${text.slice(text.length - l.pad)}</i>` : text;
      return `<span class="ql">${k === 1 ? sign : " "} ${body}</span>`;
    };
    this.els.board.innerHTML = `<div class="quick"><div class="qalign">${it.order.map((idx) => {
      const o = layouts[idx];
      return `<button type="button" class="qopt" data-id="${o.id}" aria-label="Choice">${o.lines.map(lineHtml).join("")}<span class="ql qlbar"></span></button>`;
    }).join("")}</div></div>`;
    this.root = this.els.board.querySelector(".quick");
    await this.say(`${this.lead()}Which one is lined up the right way to ${it.op === "add" ? "add" : "take away"} ${it.a} and ${it.b}? The decimal points must line up, one under the other.`);
    this.dock("");
    const picked = await this.input((done) => {
      this.root.querySelectorAll(".qopt").forEach((b) => { b.onclick = () => { sfx.select(); done(b.dataset.id); }; });
    });
    const right = this.root.querySelector('[data-id="points"]');
    this.root.querySelectorAll(".qopt").forEach((b) => { b.disabled = true; });
    right.classList.add("right");
    const padded = layouts[0].lines.map((l) => l.text.trim());
    const why = `The decimal points line up, one under the other. We fill the empty places with zeros: ${padded[0]} and ${padded[1]}.`;
    if (picked === "points") { sfx.right(); await this.say(`${praise()} ${why}`); } else {
      this.mistakes++;
      sfx.oops();
      this.root.querySelector(`[data-id="${picked}"]`).classList.add("wrong");
      await this.say(`Not that one. Look at the decimal points: they have to be in a line. This one! ${why}`);
    }
    await this.wait(2600);
  }
}

export { count, fmtNum };
