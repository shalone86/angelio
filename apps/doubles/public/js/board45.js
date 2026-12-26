// Grades 4 and 5: the tap-to-solve boards. Like the bead boards in board.js, each one is worked by tapping
// (rounds to deal, digits to slide, groups to mark) and never works the answer out for the kid: taps build
// the model, and the kid does the multiplying and counting (an area box or a stacked row is opened by
// picking its value). Only the Watch demo (animate) and the reveal after an answer show the totals.
// Each sets stageEl.animateVisualStep (the Watch page's middle step) and stageEl.revealSolution (correct
// answer or second mistake), then fills the answer box.

import { el, sfx, speak, spoken } from "./kit/index.js";
import {
  fmt, placeParts, tokens, showExpr, sayExpr, nextStep, solveSteps, shiftPoint,
  describePieces, pieceName, tradeText, partChoices,
} from "./upper.js";

const say = (text) => speak(spoken(text));
const tok = (t, cls = "eq-token") => `<span class="${cls}">${t}</span>`;
const box = `<span class="empty-box">?</span>`;
const eqLine = (...parts) => parts.join("");
const op = (t) => `<span class="eq-op">${t}</span>`;

/** One green button that does the next step each time it's pressed. */
function runner(parent, actions, doneLabel) {
  let i = 0;
  const btn = el("button", { class: "btn small pill action-helper-btn pulse u-run" });
  const paint = () => {
    if (i >= actions.length) {
      btn.innerHTML = doneLabel;
      btn.disabled = true;
      btn.classList.remove("pulse");
    } else btn.innerHTML = actions[i].label;
  };
  const step = (speakIt = true) => {
    if (i >= actions.length) return;
    actions[i++].run(speakIt);
    if (speakIt) sfx.pop();
    paint();
  };
  btn.onclick = () => step(true);
  paint();
  parent.append(btn);
  return { step, runTo: (n) => { while (i < Math.min(n, actions.length)) step(false); }, get at() { return i; }, get total() { return actions.length; } };
}

// ─── Pieces: tens bars, hundred squares, decimal and money pieces ───
const icons = (n, cls, max = 40) => `<span class="u-icons">${`<span class="${cls}"></span>`.repeat(Math.min(n, max))}${n > max ? `<b>+${n - max}</b>` : ""}</span>`;
const PIECE_CLS = { dec: ["u-whole", "u-tenth", "u-hundth"], money: ["u-dollar", "u-dime", "u-penny"] };
/** bare: the pieces without their counts, for a pile that holds the answer (the kid counts it). */
function piecesHtml(c, isMoney = false, bare = false) {
  const cls = PIECE_CLS[isMoney ? "money" : "dec"];
  const rows = c.map((n, i) => (n ? `<div class="u-piece-row">${icons(n, cls[i], bare ? 40 : 20)}${bare ? "" : `<span class="u-piece-count">${n} ${pieceName(i, n, isMoney)}</span>`}</div>` : ""));
  return rows.join("") || `<div class="u-piece-row"><span class="u-piece-count">0</span></div>`;
}

/** Tap a box (or a row), then pick its value from three: the kid does the multiplying, with a nudge for a miss. */
function partPicker(anchor) {
  const panel = el("div", { class: "u-pick hidden-soft", role: "group" });
  anchor.after(panel);
  let asking = null;
  const close = () => {
    panel.classList.add("hidden-soft");
    panel.innerHTML = "";
    asking?.b.classList.remove("u-asking");
    asking = null;
  };
  const ask = (part, onRight) => {
    if (asking === part) return;
    close();
    asking = part;
    part.b.classList.add("u-asking");
    const { value, options, hint } = partChoices(part.r, part.c);
    const nudge = el("div", { class: "u-pick-hint" });
    const row = el("div", { class: "u-pick-row" });
    options.forEach((o) => {
      const b = el("button", { class: "u-pick-btn", text: o });
      b.onclick = () => {
        if (o === value) { close(); onRight(); return; }
        sfx.bonk?.();
        b.disabled = true;
        b.classList.add("wrong");
        nudge.textContent = hint;
        say(hint);
      };
      row.append(b);
    });
    panel.append(el("div", { class: "u-pick-q", html: `<b>${fmt(part.r)} × ${fmt(part.c)}</b> = ?` }), row, nudge);
    panel.classList.remove("hidden-soft");
    say(`What is ${fmt(part.r)} × ${fmt(part.c)}?`);
  };
  return { ask, close };
}

/** Draws q's board into visualCard and its equation into eqBar. */
export function renderUpperBoard(q, { visualCard, eqBar, stageEl, fillEquationSlots }) {
  const card = el("div", { class: `u-board u-${q.kind}` });
  visualCard.append(card);
  const title = (html) => card.append(el("div", { class: "pile-title", html }));
  const caption = (html = "") => { const c = el("div", { class: "board-sub-caption", html }); card.append(c); return c; };
  let animate = () => {}, reveal = () => {};

  switch (q.kind) {
    // ── Times tens: a groups, each a few ten-bars (or hundred squares) ──
    case "times-tens": {
      const word = q.unit === 100 ? "hundreds" : "tens", cls = q.unit === 100 ? "u-hundred" : "u-ten";
      title(`<b>${q.a}</b> groups of <b>${fmt(q.b)}</b>: each is ${q.digit} ${word}`);
      const grid = el("div", { class: "u-groups" });
      const cap = caption(`Count all the ${word}, and tap each group as you go!`);
      // A tap only marks the group (so the kid keeps their place): the counting is theirs.
      const cards = Array.from({ length: q.a }, () => {
        const b = el("button", { class: "u-group", html: `<span class="u-group-top">${fmt(q.b)}</span>${icons(q.digit, cls)}` });
        b.onclick = () => { sfx.pop(); b.classList.toggle("counted"); };
        grid.append(b);
        return b;
      });
      card.insertBefore(grid, cap);
      animate = () => { cards.forEach((b) => b.classList.add("counted")); cap.innerHTML = `<b>${q.fact} ${word}</b> in all`; };
      reveal = () => { animate(); cap.innerHTML = `<b>${q.fact} ${word}</b> is <b>${fmt(q.a * q.b)}</b>`; };
      eqBar.innerHTML = eqLine(tok(q.a), op("×"), tok(fmt(q.b)), op("="), box);
      break;
    }

    // ── Area models: a rectangle split by place value ──
    case "area":
    case "area2": {
      const rows = q.kind === "area2" ? q.rowsParts : [q.a];
      const cols = q.kind === "area2" ? q.colsParts : q.parts;
      const weight = (p) => [1.4, 2, 3, 4][String(p).length - 1] || 4;
      title(q.kind === "area2" ? `Split <b>${q.a}</b> and <b>${q.b}</b>. Tap each box to multiply!` : `Split <b>${fmt(q.b)}</b> into ${cols.map(fmt).join(" + ")}. Tap each box!`);
      const grid = el("div", { class: "u-area" });
      grid.style.gridTemplateColumns = `auto ${cols.map((c) => `${weight(c)}fr`).join(" ")}`;
      grid.append(el("span", { class: "u-area-corner", text: "×" }));
      cols.forEach((c) => grid.append(el("span", { class: "u-area-head", text: fmt(c) })));
      const cells = [];
      rows.forEach((r) => {
        grid.append(el("span", { class: "u-area-head u-area-side", text: fmt(r) }));
        cols.forEach((c) => {
          const b = el("button", { class: `u-area-box u-place-${String(c).length}`, html: `<span class="u-area-fact">${fmt(r)} × ${fmt(c)}</span><span class="u-area-val">?</span>` });
          b.style.minHeight = `${rows.length > 1 ? weight(r) * 26 : 70}px`;
          const cell = { b, v: r * c, r, c, open: false };
          b.onclick = () => { if (!cell.open) { sfx.pop(); pick.ask(cell, () => open(cell, true)); } };
          cells.push(cell);
          grid.append(b);
        });
      });
      card.append(grid);
      const pick = partPicker(grid);
      const sum = caption("Add the boxes: " + cells.map(() => "?").join(" + "));
      const open = (cell, speakIt) => {
        if (cell.open) return;
        cell.open = true;
        cell.b.classList.add("counted");
        cell.b.querySelector(".u-area-val").textContent = fmt(cell.v);
        sum.innerHTML = "Add the boxes: " + cells.map((x) => (x.open ? `<b>${fmt(x.v)}</b>` : "?")).join(" + ");
        if (speakIt) { sfx.pop(); say(`Yes! ${fmt(cell.r)} × ${fmt(cell.c)} = ${fmt(cell.v)}`); }
      };
      animate = () => { pick.close(); cells.forEach((c) => open(c, false)); };
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(fmt(q.a)), op("×"), tok(fmt(q.b)), op("="), box);
      break;
    }

    // ── Remainders: deal rounds onto plates, extras go in the bowl ──
    case "remainder": {
      title(`🍪 Deal <b>${q.total}</b> cookies onto <b>${q.plates}</b> plates`);
      let left = q.total, round = 0;
      const pile = el("div", { class: "u-pile" });
      const plates = el("div", { class: "plates-grid" });
      const plateEls = Array.from({ length: q.plates }, (_, p) => {
        const pl = el("div", { class: "share-plate u-plate", html: `<div class="plate-title">Plate ${p + 1}</div><div class="u-cookies"></div>` });
        plates.append(pl);
        return pl;
      });
      const bowl = el("div", { class: "u-bowl hidden-soft", html: `<div class="plate-title">Left over</div><div class="u-cookies"></div>` });
      // Only the starting pile is numbered: after a deal, the kid counts the plates and the leftovers.
      const paintPile = () => { pile.innerHTML = `<span class="u-cookies">${"🍪".repeat(left)}</span>${left === q.total ? `<span class="u-piece-count">${left} to deal</span>` : ""}`; };
      paintPile();
      card.append(pile, plates, bowl);
      const actions = Array.from({ length: q.quotient }, () => ({
        label: "🍪 Deal a round ▶",
        run: (speakIt) => {
          round++;
          left -= q.plates;
          plateEls.forEach((pl) => { pl.classList.add("dealt"); pl.querySelector(".u-cookies").textContent = "🍪".repeat(round); });
          paintPile();
          if (speakIt) say(left >= q.plates ? (round === 1 ? "One for each plate! Keep dealing!" : "Another round! Keep dealing!") : left ? "Not enough left for every plate!" : "All dealt, and none left!");
        },
      }));
      if (q.rem) actions.push({
        label: `Put the last ${q.rem} in the bowl ▶`,
        run: (speakIt) => {
          bowl.classList.remove("hidden-soft");
          bowl.querySelector(".u-cookies").textContent = "🍪".repeat(left);
          left = 0;
          paintPile();
          if (speakIt) say(`Those are left over: the remainder!`);
        },
      });
      const run = runner(card, actions, "✨ Count one plate, then the leftovers!");
      animate = () => run.runTo(actions.length);
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(q.total), op("÷"), tok(q.plates), op("="), box);
      break;
    }

    // ── Leftover stories: fill the vans (or share), then decide ──
    case "remainder-story": {
      // Group stories make the vans (bags, teams…) only when they're filled: how many there are can be the answer.
      const share = q.model === "share";
      const n = share ? q.size : q.quotient + (q.rem ? 1 : 0);
      const plural = (w) => (/(x|sh|ch)$/.test(w) ? `${w}es` : /f$/.test(w) ? `${w.slice(0, -1)}ves` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`);
      const Box = q.box[0].toUpperCase() + q.box.slice(1);
      title(share ? `${q.emoji} Share <b>${q.total}</b> with <b>${q.size}</b>` : `${q.emoji} <b>${q.total}</b> in all, <b>${q.size}</b> in each ${q.box}`);
      const grid = el("div", { class: "plates-grid" });
      const bowl = el("div", { class: "u-bowl hidden-soft", html: `<div class="plate-title">Left over</div><div class="u-slots"></div>` });
      const slots = (filled, size) => `${'<span class="u-dot on"></span>'.repeat(filled)}${'<span class="u-dot"></span>'.repeat(Math.max(0, size - filled))}`;
      const makeBox = (i) => {
        // No numbers on the boxes: how many there are can be the answer.
        const b = el("div", { class: "share-plate u-plate", html: `<div class="plate-title">${Box}</div><div class="u-slots"></div><div class="plate-count"></div>` });
        grid.append(b);
        return b;
      };
      const boxes = share ? Array.from({ length: n }, (_, i) => makeBox(i)) : [];
      boxes.forEach((b) => { b.querySelector(".u-slots").innerHTML = slots(0, q.quotient); });
      if (!share) grid.append(el("div", { class: "board-sub-caption", text: `Fill one ${q.box} at a time: ${q.size} in each!` }));
      card.append(grid);
      if (share) card.append(bowl);
      const fill = (speakIt) => {
        if (!share) { grid.innerHTML = ""; for (let i = 0; i < n; i++) boxes.push(makeBox(i)); }
        boxes.forEach((b, i) => {
          const isLast = !share && i === n - 1 && q.rem;
          const k = share ? q.quotient : isLast ? q.rem : q.size;
          b.querySelector(".u-slots").innerHTML = slots(k, share ? q.quotient : q.size);
          b.querySelector(".plate-count").textContent = isLast ? "not full" : `${k}`;
          b.classList.add(isLast ? "u-partial" : "dealt");
        });
        if (share) { bowl.classList.remove("hidden-soft"); bowl.querySelector(".u-slots").innerHTML = slots(q.rem, q.rem); }
        if (speakIt) say(share ? "Shared out! Count them, then read the question again!"
          : `Filled! Count the ${plural(q.box)}, then read the question again!`);
      };
      const run = runner(card, [{ label: share ? "Share them out ▶" : `Fill the ${plural(q.box)} ▶`, run: fill }], "✨ Now, what does the question ask?");
      animate = () => run.runTo(1);
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(q.total), op("÷"), tok(q.size), op("➜"), box, `<span class="eq-word">${q.storyKind === "left" ? "left over" : q.unit}</span>`);
      break;
    }

    // ── Share the tens, then the ones: place-value pieces onto plates ──
    case "share-tens": {
      const names = ["ones", "tens", "hundreds"], cls = ["u-one", "u-ten", "u-hundred"];
      const digits = String(q.total).split("").reverse().map(Number);
      const top = digits.length - 1;
      const pile = digits.slice();
      const each = [0, 0, 0];
      title(`🎁 Share <b>${q.total}</b> onto <b>${q.plates}</b> plates`);
      const pileEl = el("div", { class: "u-pile" });
      const plates = el("div", { class: "plates-grid" });
      const plateEls = Array.from({ length: q.plates }, (_, p) => {
        const pl = el("div", { class: "share-plate u-plate", html: `<div class="plate-title">Plate ${p + 1}</div><div class="u-place"></div>` });
        plates.append(pl);
        return pl;
      });
      // The pile shows its counts (they say what to trade); a plate shows only its pieces, for the kid to count.
      const placeRows = (counts, bare = false) => [2, 1, 0].filter((i) => i <= top).map((i) => counts[i]
        ? `<div class="u-piece-row">${icons(counts[i], cls[i])}${bare ? "" : `<span class="u-piece-count">${counts[i]} ${counts[i] === 1 ? names[i].slice(0, -1) : names[i]}</span>`}</div>` : "").join("");
      const paint = () => {
        pileEl.innerHTML = `<div class="plate-title">To share</div>${placeRows(pile) || '<span class="u-piece-count">all shared!</span>'}`;
        plateEls.forEach((pl) => { pl.querySelector(".u-place").innerHTML = placeRows(each, true); if (each.some(Boolean)) pl.classList.add("dealt"); });
      };
      paint();
      card.append(pileEl, plates);
      const actions = [];
      q.steps.forEach((s, k) => {
        actions.push({
          label: `Share the ${s.name} ▶`,
          run: (speakIt) => {
            each[s.place] = s.each;
            pile[s.place] = s.left;
            paint();
            const last = k === q.steps.length - 1;
            if (speakIt) say(s.each ? `Shared the ${s.name}!${s.left ? (last ? " Some are left over." : " Trade the extra!") : ""}` : s.have === 1 ? `1 ${s.name.replace(/s$/, "")} can't go around. Trade it!` : `${s.have} ${s.name} can't go around. Trade them!`);
          },
        });
        if (s.left && s.place > 0) actions.push({
          label: `Trade ${s.left} ${s.left === 1 ? s.name.slice(0, -1) : s.name} for ${s.left * 10} ${names[s.place - 1]} ▶`,
          run: (speakIt) => {
            pile[s.place] = 0;
            pile[s.place - 1] += s.left * 10;
            paint();
            if (speakIt) say(`Now there are ${pile[s.place - 1]} ${names[s.place - 1]} to share!`);
          },
        });
      });
      const run = runner(card, actions, `✨ Count one plate${q.rem ? ", and the leftovers" : ""}!`);
      animate = () => run.runTo(actions.length);
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(q.total), op("÷"), tok(q.plates), op("="), box);
      break;
    }

    // ── Factor pairs and primes: build rectangles ──
    case "factors": {
      title(`🔑 <b>${q.n}</b> beads: how many rows?`);
      const pick = el("div", { class: "u-rows-pick" });
      const shape = el("div", { class: "u-rect" });
      const result = el("div", { class: "board-sub-caption", text: "Tap a number of rows to build a rectangle!" });
      const found = el("div", { class: "u-found" });
      const pairs = new Map();
      const tryRows = (r, speakIt) => {
        const c = Math.floor(q.n / r), extra = q.n % r;
        const size = Math.max(3, Math.min(16, Math.floor(260 / Math.max(c, extra, 1)) - 2));
        shape.style.setProperty("--dot", `${size}px`);
        shape.innerHTML = Array.from({ length: r }, () => `<div class="u-rect-row">${'<span class="u-dot on"></span>'.repeat(c)}</div>`).join("")
          + (extra ? `<div class="u-rect-row u-extra">${'<span class="u-dot on"></span>'.repeat(extra)}</div>` : "");
        pick.querySelectorAll("button").forEach((b) => b.classList.toggle("on", Number(b.dataset.r) === r));
        if (!extra && c > 0) {
          pairs.set(Math.min(r, c), Math.max(r, c));
          result.innerHTML = `✓ <b>${r}</b> row${r === 1 ? "" : "s"} of <b>${c}</b>: a full rectangle!`;
          found.innerHTML = `Factor pairs found: ${[...pairs].sort((x, y) => x[0] - y[0]).map(([x, y]) => `<b>${x} × ${y}</b>`).join(", ")}`;
          if (speakIt) say(`${r} row${r === 1 ? "" : "s"} of ${c}. A full rectangle!`);
        } else {
          result.innerHTML = `✗ ${r} rows of ${c}, and ${extra} left over: not a rectangle.`;
          if (speakIt) say(`${extra} left over. Not a rectangle!`);
        }
      };
      const most = Math.min(q.n, 9);
      for (let r = 1; r <= most; r++) {
        const b = el("button", { class: "u-row-btn", text: `${r} row${r === 1 ? "" : "s"}` });
        b.dataset.r = r;
        b.onclick = () => { sfx.pop(); tryRows(r, true); };
        pick.append(b);
      }
      card.append(pick, shape, result, found);
      animate = () => { for (let r = 1; r <= most; r++) tryRows(r, false); const [a, b] = q.type === "pair" ? q.answer.split(" × ").map(Number) : [1, q.n]; tryRows(a, false); };
      reveal = animate;
      eqBar.innerHTML = q.type === "pair" ? eqLine(box, op("="), tok(q.n))
        : q.type === "prime" ? eqLine(tok(q.n), `<span class="eq-word">is</span>`, box)
        : eqLine(tok(q.n), `<span class="eq-word">has</span>`, box, `<span class="eq-word">factor pairs</span>`);
      break;
    }

    // ── Order of operations: tap the sign that goes first ──
    case "order-ops": {
      title("Tap the sign that goes first!");
      card.append(el("div", { class: "u-rules", html: "<span>1. ( )</span><span>2. × ÷</span><span>3. + −</span>" }));
      const row = el("div", { class: "u-expr" });
      const cap = caption("");
      let cur = q.toks.slice(), fresh = -1;
      const paint = () => {
        const left = solveSteps(cur).length;
        row.innerHTML = "";
        cur.forEach((t, i) => {
          if (typeof t === "string" && "+−×÷".includes(t)) {
            const b = el("button", { class: "u-op-btn", text: t, disabled: left <= 1 });
            b.onclick = () => tap(i);
            row.append(b);
          } else row.append(el("span", { class: `u-tok${i === fresh ? " u-fresh" : ""}${t === "(" || t === ")" ? " u-paren" : ""}`, text: String(t) }));
        });
        cap.innerHTML = left === 0 ? "" : left === 1
          ? `Last step: work out <b>${showExpr(cur)}</b> and pick your answer!`
          : "Parentheses first, then × and ÷, then + and −, left to right.";
      };
      const collapse = (speakIt) => {
        const s = nextStep(cur);
        if (!s) return;
        fresh = s.opIndex - 1 - (s.tokens.length === cur.length - 4 ? 1 : 0);
        cur = s.tokens;
        paint();
        if (speakIt) { sfx.pop(); say(`${sayExpr([s.a, s.op, s.b])} is ${s.value}!`); }
      };
      const tap = (i) => {
        const s = nextStep(cur);
        if (!s) return;
        if (i === s.opIndex) return collapse(true);
        // Why not this one?
        let open = -1, inner = [0, cur.length];
        for (let k = 0; k < cur.length; k++) { if (cur[k] === "(") open = k; if (cur[k] === ")" && open >= 0) { inner = [open, k]; break; } }
        const msg = s.inParens && (i < inner[0] || i > inner[1]) ? "Parentheses go first!"
          : "+−".includes(cur[i]) && "×÷".includes(s.op) ? "Times and divide go before plus and minus!"
          : "Go from left to right!";
        sfx.bonk?.();
        cap.innerHTML = `🤔 ${msg}`;
        say(msg);
      };
      paint();
      card.insertBefore(row, cap);
      animate = () => { while (solveSteps(cur).length > 1) collapse(false); };
      reveal = () => { while (solveSteps(cur).length > 0) collapse(false); cap.innerHTML = ""; };
      eqBar.innerHTML = eqLine(tok(q.expr), op("="), box);
      break;
    }

    // ── Words to expressions: tap the colored words to see what they mean ──
    case "expr-words": {
      const meaning = el("div", { class: "u-meanings" });
      const seen = new Set();
      const show = (key, text, b, speakIt) => {
        b.classList.add("on");
        if (!seen.has(key)) { seen.add(key); meaning.append(el("div", { html: text })); }
        if (speakIt) { sfx.pop(); say(text.replace(/<[^>]+>/g, "")); }
      };
      const keyBtns = [];
      if (q.compare) {
        title("Compare without solving!");
        const k = q.keys[0], at = q.big.indexOf(k);
        const outside = Number(k.replace(/\D/g, ""));
        const text = k.startsWith("÷")
          ? `<b>${k}</b> splits what's in the parentheses into <b>${outside}</b> equal parts and keeps one.`
          : `<b>${k}</b> means <b>${outside}</b> groups of what's in the parentheses.`;
        const line = el("div", { class: "u-expr u-words" });
        line.append(document.createTextNode(q.big.slice(0, at)));
        const b = el("button", { class: "u-key", text: k });
        b.onclick = () => show(k, text, b, true);
        keyBtns.push([b, k, text]);
        line.append(b, document.createTextNode(q.big.slice(at + k.length)));
        card.append(line, el("div", { class: "board-sub-caption", html: `compared to <b>${q.small}</b>` }));
      } else {
        title("Tap the colored words!");
        const MEAN = [
          [/^then (multiply|divide)/i, (m) => `<b>then ${m[1].toLowerCase()}</b>: what came before happens first, so it goes in ( ).`],
          [/^then (add|subtract)/i, (m) => `<b>then ${m[1].toLowerCase()}</b>: this comes last.`],
          [/^add/i, () => "<b>add</b> means +"], [/^subtract/i, () => "<b>subtract</b> means −"],
          [/^multiply/i, () => "<b>multiply</b> means ×"], [/^divide/i, () => "<b>divide</b> means ÷"],
          [/^from/i, () => "<b>from</b>: subtract 5 from 20 starts with 20, so 20 − 5"],
          [/^sum/i, () => "the <b>sum</b> is what you get when you add (+)"], [/^difference/i, () => "the <b>difference</b> is what you get when you subtract (−)"],
          [/^product/i, () => "the <b>product</b> is what you get when you multiply (×)"], [/^times/i, () => "<b>times</b> means ×"],
          [/^twice|^double/i, () => "<b>twice</b> or <b>double</b> means × 2"], [/^half/i, () => "<b>half</b> means ÷ 2"],
        ];
        const line = el("div", { class: "u-expr u-words" });
        const keys = q.keys.map((k) => ({ k, at: q.words.toLowerCase().indexOf(k.toLowerCase()) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at);
        let pos = 0;
        for (const { k, at } of keys) {
          if (at < pos) continue;
          line.append(document.createTextNode(q.words.slice(pos, at)));
          const word = q.words.slice(at, at + k.length);
          const found = MEAN.find(([re]) => re.test(word));
          const text = found ? found[1](word.match(found[0])) : `<b>${word}</b>`;
          const b = el("button", { class: "u-key", text: word });
          b.onclick = () => show(k, text, b, true);
          keyBtns.push([b, k, text]);
          line.append(b);
          pos = at + k.length;
        }
        line.append(document.createTextNode(q.words.slice(pos)));
        card.append(line);
      }
      card.append(meaning);
      animate = () => keyBtns.forEach(([b, k, text]) => show(k, text, b, false));
      reveal = animate;
      eqBar.innerHTML = q.compare ? eqLine(`<span class="eq-word">It's</span>`, box) : eqLine(`<span class="eq-word">Matches:</span>`, box);
      break;
    }

    // ── Powers of 10: slide the digits on a place-value chart ──
    case "pow10": {
      const PLACES = [3, 2, 1, 0, -1, -2];
      const HEADS = { 3: "Thou&shy;sands", 2: "Hun&shy;dreds", 1: "Tens", 0: "Ones", "-1": "Tenths", "-2": "Hun&shy;dredths" };
      const digitMap = (str, shift = 0) => {
        const [int, dec = ""] = String(str).replace(/,/g, "").split(".");
        return new Map([...int].map((d, i) => [int.length - 1 - i + shift, d]).concat([...dec].map((d, i) => [-1 - i + shift, d])));
      };
      const start = digitMap(q.start);
      let moved = 0;
      title(q.exponent ? `${q.exprText}: the little ${q.power} means slide ${q.power} places` : `${q.start} ${q.dir > 0 ? "×" : "÷"} ${fmt(q.power)}: slide every digit ${q.slides} place${q.slides === 1 ? "" : "s"}`);
      const chart = el("div", { class: "u-chart" });
      const paint = () => {
        const slid = digitMap(q.start, moved * q.dir); // where the digits went
        const now = digitMap(shiftPoint(q.start, moved * q.dir)); // the number as it's written
        chart.innerHTML = PLACES.map((p) => {
          const d = now.get(p) ?? slid.get(p);
          // faded: a zero that holds a place, or one that slid off the end and isn't written
          const faded = d !== undefined && (!slid.has(p) || !now.has(p));
          return `${p === -1 ? '<span class="u-point">.</span>' : ""}<div class="u-col"><span class="u-head">${HEADS[p]}</span><span class="u-digit${faded ? " u-zero" : ""}">${d ?? ""}</span></div>`;
        }).join("");
      };
      paint();
      card.append(chart);
      const actions = Array.from({ length: q.slides }, () => ({
        label: q.dir > 0 ? "⬅ Slide (× 10)" : "Slide (÷ 10) ➡",
        run: (speakIt) => { moved++; paint(); if (speakIt) say(q.dir > 0 ? "Times 10: every digit slides one place bigger!" : "Divided by 10: every digit slides one place smaller!"); },
      }));
      const run = runner(card, actions, "✨ Read the number on the chart!");
      animate = () => run.runTo(q.slides);
      reveal = animate;
      eqBar.innerHTML = q.exponent ? eqLine(tok(q.exprText), op("="), box) : eqLine(tok(q.start), op(q.dir > 0 ? "×" : "÷"), tok(fmt(q.power)), op("="), box);
      break;
    }

    // ── The stacked way: multiply by the ones, then the tens, then add ──
    case "stacked": {
      title("Tap each row to multiply!");
      const zeroLast = (n) => fmt(n).replace(/0$/, '<span class="u-zero">0</span>');
      const grid = el("div", { class: "u-stack" });
      grid.innerHTML = `<span></span><span class="u-num">${fmt(q.a)}</span><span class="eq-op">×</span><span class="u-num">${q.b}</span><span class="u-line"></span>`;
      const rows = [[q.ones, q.p1, ""], [q.tens, q.p2, "+"]].map(([m, v, sign]) => {
        const b = el("button", { class: "u-stack-row", html: `<span class="u-stack-note">${sign} ${fmt(q.a)} × ${m}</span><span class="u-num">?</span>` });
        const row = { b, v, m, r: q.a, c: m, open: false };
        b.onclick = () => { if (!row.open) { sfx.pop(); pick.ask(row, () => openRow(row, true)); } };
        return row;
      });
      rows.forEach((r) => grid.append(r.b));
      grid.append(el("span", { class: "u-line" }));
      card.append(grid);
      const pick = partPicker(grid);
      const cap = caption(`Row 1: ${fmt(q.a)} × the ${q.ones} ones. Row 2: ${fmt(q.a)} × the ${q.tens / 10} ten${q.tens === 10 ? "" : "s"}, which is ${q.tens}.`);
      const openRow = (r, speakIt) => {
        if (r.open) return;
        r.open = true;
        r.b.classList.add("counted");
        r.b.querySelector(".u-num").innerHTML = r.m >= 10 ? zeroLast(r.v) : fmt(r.v);
        if (rows.every((x) => x.open)) cap.innerHTML = `Now add the two rows: <b>${fmt(q.p1)} + ${fmt(q.p2)}</b>`;
        if (speakIt) { sfx.pop(); say(`Yes! ${fmt(q.a)} × ${r.m} = ${fmt(r.v)}${r.m >= 10 ? ". It ends in zero, because it's tens!" : ""}`); }
      };
      animate = () => { pick.close(); rows.forEach((r) => openRow(r, false)); };
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(fmt(q.a)), op("×"), tok(q.b), op("="), box);
      break;
    }

    // ── Dividing by 2-digit numbers: take away big groups ──
    case "div2": {
      title(`🚚 Take away big groups of <b>${q.d}</b> from <b>${fmt(q.total)}</b>`);
      const list = el("div", { class: "u-chunks" });
      const tally = caption("Groups taken: none yet");
      card.insertBefore(list, tally);
      const taken = [];
      const actions = q.steps.map((s) => ({
        label: `Take away ${s.groups} group${s.groups === 1 ? "" : "s"} of ${q.d} (${fmt(s.take)}) ▶`,
        run: (speakIt) => {
          taken.push(s.groups);
          list.append(el("div", { class: "u-chunk", html: `<span>${fmt(s.before)} − ${fmt(s.take)} = <b>${fmt(s.after)}</b></span><span class="u-chunk-tag">${s.groups} group${s.groups === 1 ? "" : "s"}</span>` }));
          const done = taken.length === q.steps.length;
          tally.innerHTML = `Groups taken: <b>${taken.join(" + ")}</b>${done ? (q.rem ? `, with <b>${q.rem}</b> left over (less than ${q.d})` : ", and nothing left") : ""}`;
          if (speakIt) say(`${s.groups} group${s.groups === 1 ? "" : "s"} of ${q.d} is ${fmt(s.take)}. ${fmt(s.after)} left.`);
        },
      }));
      const run = runner(card, actions, "✨ Now add up the groups!");
      animate = () => run.runTo(actions.length);
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(fmt(q.total)), op("÷"), tok(q.d), op("="), box);
      break;
    }

    // ── Decimal doubles and halves: wholes, tenths (or dollars, dimes, pennies) ──
    case "dec-double": {
      const m = q.money;
      const tile = (label) => { const t = el("div", { class: "u-dec-card" }); t.innerHTML = `<div class="plate-title">${label}</div><div class="u-dec-pieces"></div>`; return t; };
      const setPieces = (t, c, bare = false) => { t.querySelector(".u-dec-pieces").innerHTML = piecesHtml(c, m, bare); };
      const actions = [];
      if (q.op === "double") {
        title(`🦋 Double <b>${q.value}</b>: ${q.value} + ${q.value}`);
        const row = el("div", { class: "u-dec-row" });
        const left = tile(q.value), right = tile("Tap the mirror!"), both = tile("Together");
        setPieces(left, q.pieces);
        right.querySelector(".u-dec-pieces").innerHTML = "🪞";
        both.classList.add("hidden-soft");
        row.append(left, right);
        card.append(row, both);
        q.steps.forEach((s) => actions.push({
          label: s.type === "double" ? "🪞 Double it ▶" : `Trade 10 ${pieceName(s.from, 10, m)} for 1 ${pieceName(s.from - 1, 1, m)} ▶`,
          run: (speakIt) => {
            if (s.type === "double") { right.querySelector(".plate-title").textContent = q.value; setPieces(right, q.pieces); }
            both.classList.remove("hidden-soft");
            setPieces(both, s.counts, true); // the pieces together are the answer: the kid counts them
            if (speakIt) say(s.type === "double" ? "Put together! Count the pieces." : `Traded 10 ${pieceName(s.from, 10, m)} for 1 ${pieceName(s.from - 1, 1, m)}!`);
          },
        }));
        right.onclick = () => { if (run.at === 0) run.step(true); };
      } else {
        title(`🦋 Half of <b>${q.value}</b>: split it into 2 equal parts`);
        const pile = tile(q.value);
        setPieces(pile, q.pieces);
        const row = el("div", { class: "u-dec-row hidden-soft" });
        const h1 = tile("Half"), h2 = tile("Half");
        row.append(h1, h2);
        card.append(pile, row);
        q.steps.forEach((s) => actions.push({
          label: s.type === "half" ? "✂ Split into 2 ▶" : `Trade 1 ${pieceName(s.from, 1, m)} for 10 ${pieceName(s.from + 1, 10, m)} ▶`,
          run: (speakIt) => {
            if (s.type === "half") {
              row.classList.remove("hidden-soft");
              setPieces(h1, s.counts, true); setPieces(h2, s.counts, true); // one half is the answer: the kid counts it
              pile.classList.add("u-spent");
              if (speakIt) say("Split into 2 equal halves! Count one half.");
            } else {
              setPieces(pile, s.counts);
              if (speakIt) say(`${tradeText([s], m)}. Now it's ${describePieces(s.counts, m)}.`);
            }
          },
        }));
      }
      const run = runner(card, actions, q.op === "double" ? "✨ Count the pieces together!" : "✨ Count one half!");
      animate = () => run.runTo(actions.length);
      reveal = animate;
      eqBar.innerHTML = q.op === "double" ? eqLine(tok(q.value), op("+"), tok(q.value), op("="), box) : eqLine(`<span class="eq-word">half of</span>`, tok(q.value), op("="), box);
      break;
    }

    // ── Groups of tenths: count every group's pieces, then trade 10 for 1 ──
    case "dec-times": {
      title(`🍬 <b>${q.n}</b> groups of <b>${q.value}</b>`);
      const grid = el("div", { class: "u-groups" });
      const groups = Array.from({ length: q.n }, () => {
        const g = el("button", { class: "u-group u-dec-group", html: `<span class="u-group-top">${q.value}</span>${piecesHtml(q.pieces)}` });
        grid.append(g);
        return g;
      });
      const tallyCard = el("div", { class: "u-dec-card hidden-soft", html: `<div class="plate-title">All together</div><div class="u-dec-pieces"></div>` });
      card.append(grid, tallyCard);
      let counted = 0, picked = null;
      const sumOf = (k) => q.pieces.map((x) => x * k);
      const actions = groups.map(() => ({
        label: "Count the next group ▶",
        run: (speakIt) => {
          (picked || groups.find((g) => !g.classList.contains("counted"))).classList.add("counted");
          picked = null;
          counted++;
          tallyCard.classList.remove("hidden-soft");
          // All together is the answer: the pieces show without their counts, so the kid counts them.
          tallyCard.querySelector(".u-dec-pieces").innerHTML = piecesHtml(sumOf(counted), false, true);
        },
      })).concat(q.steps.map((s) => ({
        label: `Trade 10 ${pieceName(s.from, 10)} for 1 ${pieceName(s.from - 1, 1)} ▶`,
        run: (speakIt) => {
          tallyCard.querySelector(".u-dec-pieces").innerHTML = piecesHtml(s.counts, false, true);
          if (speakIt) say(`Traded 10 ${pieceName(s.from, 10)} for 1 ${pieceName(s.from - 1, 1)}!`);
        },
      })));
      groups.forEach((g) => (g.onclick = () => { if (!g.classList.contains("counted") && run.at < q.n) { picked = g; run.step(true); } }));
      const run = runner(card, actions, "✨ Count the pieces: what number is that?");
      animate = () => run.runTo(actions.length);
      reveal = animate;
      eqBar.innerHTML = eqLine(tok(q.n), op("×"), tok(q.value), op("="), box);
      break;
    }
    default:
      card.append(el("div", { class: "board-sub-caption", text: q.instruction }));
      eqBar.innerHTML = box;
  }

  if (eqBar.textContent.replace(/\s+/g, "").length > 14) eqBar.classList.add("u-long");
  stageEl.animateVisualStep = () => animate();
  stageEl.revealSolution = () => { reveal(); fillEquationSlots(); };
}
