// How each newer kind of question is played: split (cut a bar), pick (which picture), mc (multiple choice with a picture),
// enter (type the numbers on a keypad), place / readline (number line), buildeq (shade to match) and order (tap in order).
// app.js passes in its helpers (tell, right, wrong, choose…) so these share the same look, sounds and mistake counting.

import { thing } from "./things.js";
import { shapeSvg, barSvg, fracHtml } from "./draw.js";
import { visualHtml } from "./visuals.js";
import { fieldIds, checkEntry, typeKey } from "./entry.js";
import { inTolerance, snapTo } from "./place.js";
import { fractionWords } from "./words.js";
import { nearestSplitSlot } from "./fractions.js";

const SYM_WORD = { "<": "is less than", "=": "equals", ">": "is more than" };

export function makeAsks(h) {
  const { tell, right, wrong, choose, fmt, voiceOf, esc, sfx, FX } = h;
  const thingLine = (q) => `<div class="thing-name"><span aria-hidden="true">${q.thing.pic ? thing(q.thing.pic) : q.thing.emoji}</span> ${esc(q.thing.name)}</div>`;

  /** Tap parts, then Check: shared by "shade it" and "build the equal fraction". */
  async function tapShade(ctx, { board, parts, expected, describe, wrap, reveal }) {
    const count = board.querySelector(".shade-count");
    const on = () => parts.filter((p) => p.classList.contains("on")).length;
    const show = () => { const k = on(); count.innerHTML = describe(k); };
    show();
    let done = false, tries = 0;
    parts.forEach((p, i) => p.addEventListener("click", () => {
      if (done || !ctx.alive()) return;
      p.classList.toggle("on");
      p.classList.contains("on") ? sfx.key(i + 1) : sfx.back();
      show();
    }));
    ctx.dock.innerHTML = `<div class="row center"><button class="btn big" data-clear>↺ Clear</button><button class="btn big primary" data-check>✓ Check</button></div>`;
    ctx.dock.querySelector("[data-clear]").onclick = () => { parts.forEach((p) => p.classList.remove("on")); show(); };
    await new Promise((resolve) => {
      ctx.dock.querySelector("[data-check]").onclick = () => {
        if (done || !ctx.alive()) return;
        const k = on();
        if (k === expected.count) { done = true; right(ctx, wrap, expected.explain); resolve(); return; }
        if (wrong(ctx, wrap, ++tries, expected.hint(k))) {
          done = true;
          parts.forEach((p, i) => p.classList.toggle("on", i < expected.count));
          show();
          tell(ctx.bubble, reveal);
          resolve();
        }
      };
    });
  }

  // ───────── plain tapping and choosing ─────────

  /** Multiple choice, with a picture above. */
  async function mc(q, ctx, lead) {
    ctx.board.innerHTML = visualHtml(q.visual);
    const said = q.sym ? q.choices.map((c) => SYM_WORD[c]).join(", ") : q.choices.map((c) => voiceOf(c)).join(", ");
    tell(ctx.bubble, `${lead}${q.prompt}`, ` Is it ${said.replace(/, ([^,]*)$/, ", or $1")}?`);
    await choose(ctx, q, (c) => (q.sym ? `<span class="sym">${esc(c)}</span><small>${SYM_WORD[c]}</small>` : fmt(c)), { hint: q.hint });
  }

  /** Which picture? Three shapes to pick from. */
  async function pick(q, ctx, lead) {
    ctx.board.innerHTML = `<div class="pick-hint muted">Tap the one that fits.</div>`;
    tell(ctx.bubble, `${lead}${q.prompt}`);
    await choose(ctx, q, (c) => shapeSvg(q.options[+c], new Set(q.options[+c].shaded ?? [])), {
      hint: q.hint, answerText: "the one that fits",
    });
  }

  // ───────── building ─────────

  /** Cut a bar into n equal parts by tapping where the cuts go. Guided (grades 1–2): the parts are numbered, the cuts are
   *  counted ("✂️ 1 of 2 cuts"), Check waits for the right number of cuts, a wrong try points at the part that's too big,
   *  and a second wrong try shows dotted lines where the cuts go before the answer is given. */
  async function split(q, ctx, lead) {
    const slots = new Set();
    const W = 292, X0 = 4;
    ctx.board.innerHTML = `${thingLine(q)}<div class="shape-wrap split-wrap tappable"><svg class="shape bar splitbar" viewBox="0 0 300 80" role="img" aria-label="a bar to cut into ${q.n} equal parts"></svg></div><p class="shade-count" aria-live="polite"></p>`;
    const svg = ctx.board.querySelector("svg"), count = ctx.board.querySelector(".shade-count");
    const allowed = q.slots ?? Array.from({ length: q.grid - 1 }, (_, i) => i + 1);
    const x = (s) => X0 + (s / q.grid) * W;
    const need = q.n - 1, guided = !!q.guided;
    let big = -1, guides = false; // guided: the part to point at after a wrong try; dotted lines where the cuts go
    const draw = () => {
      const cuts = [...slots].sort((a, b) => a - b), edges = [0, ...cuts, q.grid];
      let out = edges.slice(0, -1).map((s, i) => `<path class="part${i % 2 ? " alt" : ""}${i === big ? " big" : ""}" d="M ${x(s)} 8 H ${x(edges[i + 1])} V 56 H ${x(s)} Z"/>`).join("");
      if (guided) out += edges.slice(0, -1).map((s, i) => `<text class="partnum" x="${(x(s) + x(edges[i + 1])) / 2}" y="40" text-anchor="middle">${i + 1}</text>`).join("");
      if (guides) for (let i = 1; i < q.n; i++) out += `<line class="guide" x1="${x((i * q.grid) / q.n)}" y1="2" x2="${x((i * q.grid) / q.n)}" y2="62"/>`;
      for (const s of allowed) out += `<line class="notch" x1="${x(s)}" y1="58" x2="${x(s)}" y2="70"/>`;
      for (const s of cuts) out += `<line class="cutline" x1="${x(s)}" y1="2" x2="${x(s)}" y2="62"/>`;
      svg.innerHTML = out;
      if (guided) {
        const icons = Array.from({ length: need }, (_, i) => `<span class="cutmark${i < cuts.length ? " on" : ""}" aria-hidden="true">✂️</span>`).join("");
        const left = need - cuts.length;
        const say = left > 0 ? `${cuts.length} of ${need} cut${need === 1 ? "" : "s"}. Make ${left === 1 ? "1 more cut" : `${left} more cuts`}.`
          : left === 0 ? `${need} cut${need === 1 ? "" : "s"} → ${q.n} parts. Are they all the same size? Tap ✓ Check.` : `Too many cuts! ${q.n} parts need only ${need}. Tap a cut to take it away.`;
        count.innerHTML = `${icons} <span>${esc(say)}</span>`;
        const check = ctx.dock.querySelector("[data-check]");
        if (check) check.disabled = done || left !== 0;
      } else count.textContent = cuts.length ? `${cuts.length} cut${cuts.length === 1 ? "" : "s"} → ${cuts.length + 1} part${cuts.length ? "s" : ""}` : "Tap the bar to make a cut.";
    };
    let done = false, tries = 0;
    draw();
    tell(ctx.bubble, `${lead}${q.prompt}`);
    svg.addEventListener("click", (e) => {
      if (done || !ctx.alive()) return;
      const r = svg.getBoundingClientRect();
      const vx = ((e.clientX - r.left) / r.width) * 300;
      const pos = ((vx - X0) / W) * q.grid;
      const s = nearestSplitSlot(allowed, pos);
      slots.has(s) ? slots.delete(s) : slots.add(s);
      slots.has(s) ? sfx.key(slots.size) : sfx.back();
      big = -1; draw();
    });
    ctx.dock.innerHTML = `<div class="row center"><button class="btn big" data-clear>↺ Clear</button><button class="btn big primary" data-check>✓ Check</button></div>`;
    ctx.dock.querySelector("[data-clear]").onclick = () => { slots.clear(); big = -1; draw(); };
    draw();
    const want = Array.from({ length: q.n - 1 }, (_, i) => ((i + 1) * q.grid) / q.n);
    await new Promise((resolve) => {
      ctx.dock.querySelector("[data-check]").onclick = () => {
        if (done || !ctx.alive()) return;
        const got = [...slots].sort((a, b) => a - b);
        if (got.length === want.length && got.every((s, i) => s === want[i])) { done = true; big = -1; guides = false; draw(); right(ctx, svg, q.explain); resolve(); return; }
        if (guided) {
          // point at the biggest part, then (second try) show where the cuts go; the answer only after a third try
          const edges = [0, ...got, q.grid], sizes = edges.slice(1).map((e, i) => e - edges[i]);
          big = sizes.indexOf(Math.max(...sizes));
          tries++;
          if (tries === 1) { wrong(ctx, svg, 1, `Part ${big + 1} is bigger than the others. Move a cut so every part is the same size.`); draw(); return; }
          if (tries === 2) { guides = true; big = -1; wrong(ctx, svg, 1, `Look for the dotted lines. Put your cuts right on them.`); draw(); return; }
          wrong(ctx, svg, 3, "");
          done = true; big = -1; guides = false; slots.clear(); want.forEach((s) => slots.add(s)); draw();
          tell(ctx.bubble, `Here are ${q.n} equal parts. ${q.explain}`);
          resolve(); return;
        }
        const hint = got.length < want.length ? `You need ${want.length} cut${want.length === 1 ? "" : "s"} for ${q.n} parts. Make more.`
          : got.length > want.length ? `That's too many cuts. ${q.n} parts need only ${want.length}.` : "Right number of cuts, but are the parts all the same size? Space the cuts evenly.";
        if (wrong(ctx, svg, ++tries, hint)) {
          done = true; slots.clear(); want.forEach((s) => slots.add(s)); draw();
          tell(ctx.bubble, `Here are ${q.n} equal parts. ${q.explain}`);
          resolve();
        }
      };
    });
  }

  /** Shade the bottom bar so it equals the top one. */
  async function buildeq(q, ctx, lead) {
    ctx.board.innerHTML = `<div class="bars">
      <div class="bar-row"><span class="bar-label">${fracHtml(q.k, q.n)}</span>${barSvg(q.k, q.n)}</div>
      <div class="bar-row"><span class="bar-label"><b class="qmark">?</b></span><div class="bar-slot tappable">${barSvg(0, q.d, "b")}</div></div>
    </div><p class="shade-count" aria-live="polite"></p>`;
    tell(ctx.bubble, `${lead}${q.prompt}`);
    const parts = [...ctx.board.querySelectorAll(".bar-slot .part")];
    const wrap = ctx.board.querySelector(".bar-slot");
    await tapShade(ctx, {
      board: ctx.board, parts, wrap,
      describe: (k) => (k ? `Shaded: ${fracHtml(k, q.d)}` : "Tap the bottom bar to shade parts."),
      expected: { count: q.kk, explain: q.explain, hint: (k) => (k === 0 ? q.hint : k > q.kk ? `That's ${fractionWords(k, q.d)}, too much. Make the bars the same length.` : `That's ${fractionWords(k, q.d)}, not enough. Make the bars the same length.`) },
      reveal: `Here it is: ${q.explain}`,
    });
  }

  /** Tap fractions (or decimals) from smallest to biggest. */
  async function order(q, ctx, lead) {
    const chips = q.items.map((t, i) => `<button class="choice-card order-chip" data-i="${i}">${fmt(t)}</button>`).join("");
    ctx.board.innerHTML = `<div class="order-slots" aria-live="polite">${q.order.map((_, s) => `<span class="slot" data-s="${s}">${s === 0 ? "smallest" : s === q.order.length - 1 ? "biggest" : ""}</span>`).join("")}</div>`;
    ctx.dock.innerHTML = `<div class="choices order-choices">${chips}</div>`;
    tell(ctx.bubble, `${lead}${q.prompt}`);
    let placed = 0, tries = 0;
    await new Promise((resolve) => {
      const place = (btn) => {
        const slot = ctx.board.querySelector(`[data-s="${placed}"]`);
        slot.innerHTML = btn.innerHTML; slot.classList.add("filled");
        btn.disabled = true; btn.classList.add("right");
        placed++; tries = 0;
      };
      ctx.dock.querySelectorAll(".order-chip").forEach((btn) => btn.onclick = () => {
        if (!ctx.alive() || btn.disabled) return;
        sfx.select();
        if (+btn.dataset.i === q.order[placed]) {
          place(btn);
          if (placed === q.order.length) { ctx.dock.querySelectorAll("button").forEach((b) => (b.disabled = true)); right(ctx, ctx.board.querySelector(".order-slots"), q.explain); resolve(); }
          else sfx.right();
          return;
        }
        btn.classList.add("wrong");
        setTimeout(() => btn.classList.remove("wrong"), 600);
        if (wrong(ctx, btn, ++tries, q.hint)) {
          const ok = ctx.dock.querySelector(`[data-i="${q.order[placed]}"]`);
          place(ok);
          tell(ctx.bubble, `This one is next. ${q.hint}`);
          if (placed === q.order.length) { ctx.dock.querySelectorAll("button").forEach((b) => (b.disabled = true)); resolve(); }
        }
      });
    });
  }

  // ───────── typing numbers ─────────

  const fieldHtml = (id, v) => `<span class="fld" data-f="${id}" role="button" tabindex="0" aria-label="box ${id}">${v ?? ""}</span>`;
  function layoutHtml(q) {
    return q.layout.map((it) => {
      switch (it.k) {
        case "txt": return `<span class="eq-t">${fmt(it.v)}</span>`;
        case "fr": return fracHtml(it.a, it.b);
        case "num": return `<span class="eq-n">${it.v}</span>`;
        case "fld": return fieldHtml(it.id);
        case "ffr": return `<span class="frac ffr"><b>${typeof it.top === "string" ? fieldHtml(it.top) : it.top}</b><i>${typeof it.bot === "string" ? fieldHtml(it.bot) : it.bot}</i></span>`;
        default: return "";
      }
    }).join("");
  }

  /** Type the answer: boxes in the picture, a number pad in the dock. Typing a box's number moves on to the next box
   *  by itself (entry.js typeKey); →, Enter, Tab, / and ↓ move on too, and ⌫ in an empty box goes back. */
  async function enter(q, ctx, lead) {
    const ids = [...new Set(fieldIds(q))];
    let st = { vals: {}, focus: ids[0], fresh: false };
    let tries = 0, done = false;
    ctx.board.innerHTML = `${visualHtml(q.visual)}<div class="eq-row">${layoutHtml(q)}</div>`;
    document.body.classList.add("has-keypad");
    tell(ctx.bubble, `${lead}${q.prompt}`);
    const boxes = (id) => [...ctx.board.querySelectorAll(`[data-f="${id}"]`)];
    const refresh = () => ids.forEach((id) => boxes(id).forEach((b) => {
      b.textContent = st.vals[id] ?? "";
      b.classList.toggle("focus", id === st.focus && !done);
      b.classList.toggle("fresh", id === st.focus && st.fresh && !done);
      b.classList.toggle("filled", !!st.vals[id]);
    }));
    /** The cursor jumped to another box: make it hop so the eye follows it. */
    const arrive = () => boxes(st.focus).forEach((b) => { b.classList.remove("arrive"); void b.offsetWidth; b.classList.add("arrive"); });
    const dec = q.keys === "dec";
    const keys = [..."1234567890"].map((d) => `<button class="key" data-k="${d}">${d}</button>`).join("");
    ctx.dock.innerHTML = `<div class="keypad">
      <div class="keys">${keys}<button class="key" data-k="." ${dec ? "" : "hidden"}>.</button><button class="key alt" data-k="back" aria-label="erase">⌫</button></div>
      <div class="row center"><button class="btn big" data-next-box ${ids.length > 1 ? "" : "hidden"} aria-label="next box">→</button><button class="btn big primary" data-check>✓ Check</button></div></div>`;
    refresh();
    ids.forEach((id) => boxes(id).forEach((b) => { b.onclick = () => { if (done) return; st = { ...st, focus: id, fresh: !!st.vals[id] }; sfx.select(); refresh(); }; }));
    const press = (k) => {
      if (done || !ctx.alive()) return;
      const before = st.focus;
      const r = typeKey(q, ids, st, k);
      st = { vals: r.vals, focus: r.focus, fresh: r.fresh };
      if (r.check) { ctx.dock.querySelector("[data-check]").click(); return; }
      if (k === "back") sfx.back(); else if (st.focus !== before) sfx.select(); else sfx.key(1);
      refresh();
      if (r.moved || st.focus !== before) arrive();
    };
    ctx.dock.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => press(b.dataset.k));
    ctx.dock.querySelector("[data-next-box]").onclick = () => press("next");
    const KEYS = { Backspace: "back", Delete: "back", Tab: "next", "/": "next", ArrowDown: "next", ArrowRight: "next", ArrowUp: "prev", ArrowLeft: "prev", Enter: "enter" };
    const onKey = (e) => {
      if (done || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = /^[0-9.]$/.test(e.key) ? e.key : e.key === "Tab" && e.shiftKey ? "prev" : KEYS[e.key];
      if (!k) return;
      e.preventDefault(); // Enter would also press the focused button; / opens quick find in Firefox
      press(k);
    };
    document.addEventListener("keydown", onKey);
    try {
      await new Promise((resolve) => {
        ctx.dock.querySelector("[data-check]").onclick = () => {
          if (done || !ctx.alive()) return;
          const res = checkEntry(q, st.vals);
          const wrap = ctx.board.querySelector(".eq-row");
          if (res.empty) { sfx.back(); tell(ctx.bubble, "Type a number in every box first."); const miss = ids.find((id) => !st.vals[id]); if (miss) { st = { ...st, focus: miss, fresh: false }; refresh(); arrive(); } return; }
          if (res.ok) { done = true; refresh(); right(ctx, wrap, q.explain); resolve(); return; }
          if (wrong(ctx, wrap, ++tries, res.hint ?? q.hint)) {
            done = true;
            st = { ...st, vals: Object.fromEntries(ids.map((id) => [id, String(q.answer[id] ?? st.vals[id] ?? "")])) };
            refresh();
            tell(ctx.bubble, `Here's the answer. ${q.explain}`);
            resolve();
          }
        };
      });
    } finally {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("has-keypad");
    }
  }

  // ───────── number line ─────────

  function lineHtml({ n, max, ticks, flag, label }) {
    const segs = ticks ? Array.from({ length: n * max }, () => "<i></i>").join("") : "";
    const whole = Array.from({ length: max + 1 }, (_, i) => `<span class="nl-end" style="left:${(100 * i) / max}%">${i}</span>`).join("");
    return `<div class="nline free${ticks ? " ticked" : ""}" style="--n:${n * max}">
      <div class="nl-track"><div class="nl-segs">${segs}</div></div>${whole}
      <span class="nl-flag" hidden><i></i><b></b></span><span class="nl-flag ans" hidden><i></i><b></b></span>
      <div class="nl-hit" aria-label="number line from 0 to ${max}" role="button" tabindex="0"></div></div>`;
  }
  const setFlag = (el, q, v, text) => {
    el.hidden = false;
    el.style.left = `${(100 * v) / q.max}%`;
    el.querySelector("b").innerHTML = text ?? "";
  };

  /** Tap the spot on the line. With the jumps drawn, the flag snaps to a jump; without, it goes where you tap. */
  async function place(q, ctx, lead) {
    ctx.board.innerHTML = `${lineHtml(q)}<p class="place-label">${fmt(q.label)}</p>`;
    tell(ctx.bubble, `${lead}${q.prompt}`);
    const hit = ctx.board.querySelector(".nl-hit"), track = ctx.board.querySelector(".nl-track");
    const flag = ctx.board.querySelector(".nl-flag:not(.ans)"), ans = ctx.board.querySelector(".nl-flag.ans");
    let x = null, done = false, tries = 0;
    ctx.dock.innerHTML = `<div class="row center"><button class="btn big primary" data-check disabled>✓ Check</button></div>`;
    const check = ctx.dock.querySelector("[data-check]");
    hit.addEventListener("click", (e) => {
      if (done || !ctx.alive()) return;
      const r = track.getBoundingClientRect();
      let v = ((e.clientX - r.left) / r.width) * q.max;
      v = Math.min(q.max, Math.max(0, v));
      x = q.ticks ? snapTo(q, v) : v;
      setFlag(flag, q, x);
      flag.classList.remove("wrong");
      check.disabled = false;
      sfx.select();
    });
    await new Promise((resolve) => {
      check.onclick = () => {
        if (done || x === null || !ctx.alive()) return;
        if (inTolerance(q, x)) { done = true; flag.classList.add("right"); setFlag(flag, q, x, fmt(q.label)); right(ctx, flag, q.explain); resolve(); return; }
        flag.classList.add("wrong");
        if (wrong(ctx, flag, ++tries, q.hint)) {
          done = true; flag.hidden = true;
          setFlag(ans, q, q.tk / q.n, fmt(q.label)); ans.classList.add("right");
          tell(ctx.bubble, `It goes here. ${q.explain}`);
          resolve();
        }
      };
    });
  }

  /** What fraction is the flag pointing at? */
  async function readline(q, ctx, lead) {
    ctx.board.innerHTML = lineHtml({ n: q.n, max: 1, ticks: true });
    setFlag(ctx.board.querySelector(".nl-flag:not(.ans)"), { max: 1 }, q.k / q.n, "");
    ctx.board.querySelector(".nl-hit").remove();
    tell(ctx.bubble, `${lead}${q.prompt}`);
    await choose(ctx, q, (c) => fmt(c), { hint: q.hint });
  }

  return { mc, pick, split, buildeq, order, enter, place, readline, tapShade, thingLine };
}
