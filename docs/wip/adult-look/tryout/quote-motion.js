// Full-screen motion graphics for a quotation: try-outs (his wish, Dec 22, 2026: "a full screen motion graphic for
// catechism quotes where each word is animating in nicely and maybe there's some other motion lines"). Each style is
// one function draw(c, t, Q, W, H): plain canvas drawing from the clock and the voice's word timings, the way the
// lesson player draws its cards, so the one he picks can move into workshop/three/player.js as it is.
// Q: { words: [[start, end, word]…], hi: [first, last] (the words to mark), cite, t0, t1 }.
(function (root) {
  "use strict";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3), io = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const back = (x) => { x = clamp(x); const s = 1.7; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const T = "Missal, Georgia, serif", D = "'Missal Display', Georgia, serif";
  const CREAM = "#f3e8cf", INK = "#1b1410", RED = "#b3231d", GOLD = "#d9a441";
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // steady: the same every frame
  const isHi = (Q, i) => Q.hi && i >= Q.hi[0] && i <= Q.hi[1];
  const inK = (Q, i, t, lead = 0.12, d = 0.45) => (t - Q.words[i][0] + lead) / d;                         // how far in a word is (0 to 1 and on)

  /** The words set in lines inside a box maxW wide, the biggest size of `sizes` that keeps to maxLines.
   *  indent(line): room kept free at the start of a line (a drop cap); maxH: the most height the lines may take. Gives [{ i, text, x, y, w, line }] with
   *  .size, .lh, .lines, .top, .bottom, .left, .right. */
  function setWords(c, Q, weight, family, sizes, maxW, maxLines, cx, cy, o = {}) {
    let best = null;
    for (const size of sizes) {
      c.font = `${weight} ${size}px ${family}`;
      const sp = c.measureText(" ").width, lines = [[]], ind = (l) => (o.indent ? o.indent(l, size) : 0); let w = ind(0);
      Q.words.forEach(([, , text], i) => {
        const ww = c.measureText(text).width;
        if (w + ww > maxW && lines[lines.length - 1].length) { lines.push([]); w = ind(lines.length - 1); }
        lines[lines.length - 1].push({ i, text, w: ww, x: w }); w += ww + sp;
      });
      best = { size, lines, sp };
      if (lines.length <= maxLines && (!o.maxH || lines.length * size * (o.lh || 1.32) <= o.maxH)) break;
    }
    const { size, lines } = best, lh = size * (o.lh || 1.32), h = lines.length * lh, out = [];
    const blockW = Math.max(...lines.map((l) => l[l.length - 1].x + l[l.length - 1].w));
    let left = Infinity, right = -Infinity;
    lines.forEach((l, li) => {
      const lw = l[l.length - 1].x + l[l.length - 1].w, x0 = o.align === "left" ? cx - blockW / 2 : cx - lw / 2;
      for (const wd of l) { out.push({ ...wd, x: x0 + wd.x, y: cy - h / 2 + lh * li + size * 0.86, line: li }); left = Math.min(left, x0 + wd.x); right = Math.max(right, x0 + wd.x + wd.w); }
    });
    return Object.assign(out, { size, lh, lines: lines.length, top: cy - h / 2, bottom: cy + h / 2, left, right, x0: cx - blockW / 2, x1: cx + blockW / 2, font: `${weight} ${size}px ${family}` });
  }
  /** Capitals set apart (a rubric). align: "left", "right" or "center" at x. */
  function caps(c, text, x, y, size, color, align = "left", gap = 0.16) {
    c.font = `900 ${size}px ${T}`; const s = String(text).toUpperCase(); let w = 0;
    for (const ch of s) w += c.measureText(ch).width + size * gap;
    w -= size * gap; let px = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    c.fillStyle = color; for (const ch of s) { c.fillText(ch, px, y); px += c.measureText(ch).width + size * gap; }
    return w;
  }
  /** A line that draws itself: k of the way along the points. */
  function drawn(c, pts, k) {
    if (k <= 0) return; let total = 0; const seg = [];
    for (let i = 0; i + 1 < pts.length; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(d); total += d; }
    let left = total * clamp(k); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < seg.length && left > 0; i++) { const f = Math.min(1, left / seg[i]); c.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f); left -= seg[i]; }
    c.stroke();
  }
  const cross = (c, x, y, a, wd, color) => { c.fillStyle = color; c.fillRect(x - wd / 2, y - a, wd, a * 2); c.fillRect(x - a * 0.72, y - a * 0.36 - wd / 2, a * 1.44, wd); };

  // ───────── 1. The missal page: parchment, a red rule that draws itself, a drop cap, the words inked in ─────────
  function page(c, t, Q, W, H) {
    c.fillStyle = CREAM; c.fillRect(0, 0, W, H);
    let g = c.createRadialGradient(W / 2, H * 0.45, H * 0.2, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, "rgba(255,251,238,0.55)"); g.addColorStop(1, "rgba(134,92,38,0.32)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // a soft light drifting across the page
    const bx = ((t * 46) % (W + 700)) - 350; g = c.createLinearGradient(bx - 220, 0, bx + 220, 0);
    g.addColorStop(0, "rgba(255,255,245,0)"); g.addColorStop(0.5, "rgba(255,255,245,0.16)"); g.addColorStop(1, "rgba(255,255,245,0)");
    c.save(); c.transform(1, 0, -0.35, 1, 0, 0); c.fillStyle = g; c.fillRect(bx - 220, 0, 440 + H * 0.4, H); c.restore();
    // the double rule, drawn round the page
    const k = io(t / 1.2), rule = (m, lw) => { c.strokeStyle = RED; c.lineWidth = lw; drawn(c, [[m, m], [W - m, m], [W - m, H - m], [m, H - m], [m, m]], k); };
    rule(30, 3); rule(42, 1);
    // a red ribbon comes down the side
    const rb = out3((t - 0.2) / 0.9) * 190; c.fillStyle = "#8f1d18";
    c.beginPath(); c.moveTo(W - 132, 0); c.lineTo(W - 100, 0); c.lineTo(W - 100, rb); c.lineTo(W - 116, rb - 14); c.lineTo(W - 132, rb); c.closePath(); c.fill();
    // the words, with a drop cap two lines high (the first word goes on without its first letter)
    const cap = Q.words[0][2][0], Qp = { ...Q, words: Q.words.map((w, i) => (i ? w : [w[0], w[1], w[2].slice(1)])) }, CAP = 2.9;
    const words = setWords(c, Qp, 700, T, [68, 62, 56, 52, 46, 42, 38], W - 300, 5, W / 2, H * 0.47, { align: "left", indent: (l, size) => { if (l > 1) return 0; c.save(); c.font = `800 ${size * CAP}px ${D}`; const w = c.measureText(cap).width + size * 0.16; c.restore(); return w; } });
    const ck = out3((t - 0.15) / 0.7);
    c.globalAlpha = ck; c.fillStyle = RED; c.font = `800 ${words.size * CAP}px ${D}`;
    c.fillText(cap, words.x0 - 3, words.top + words.lh + words.size * 0.86 + (1 - ck) * 10); c.globalAlpha = 1;
    c.font = words.font;
    for (const wd of words) {
      const p = inK(Q, wd.i, t); if (p <= 0) continue;
      const e = out3(p);
      c.globalAlpha = e; c.fillStyle = isHi(Q, wd.i) ? RED : INK; c.fillText(wd.text, wd.x, wd.y + (1 - e) * 12);
    }
    c.globalAlpha = 1;
    underline(c, t, Q, words, RED, 3, 0.22);
    // the citation: a small cross, red capitals, a gold rule growing to them
    const ek = out3((t - Q.t1 - 0.15) / 0.7);
    if (ek > 0) {
      c.globalAlpha = ek; const y = words.bottom + 58, x = words.x1;
      const w = caps(c, Q.cite, x, y, 24, RED, "right"); cross(c, x - w - 24, y - 9, 10, 2.5, RED);
      c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w - 48, y - 9); c.lineTo(x - w - 48 - 240 * ek, y - 9); c.stroke(); c.globalAlpha = 1;
    }
  }
  /** A line under the marked words that follows the voice (one piece a line). */
  function underline(c, t, Q, words, color, lw, drop) {
    if (!Q.hi) return; const a = Q.words[Q.hi[0]][0], b = Q.words[Q.hi[1]][1], k = clamp((t - a) / Math.max(0.2, b - a));
    if (k <= 0) return; const hw = words.filter((w) => isHi(Q, w.i)), total = hw.reduce((s, w) => s + w.w, 0); let done = total * k;
    c.strokeStyle = color; c.lineWidth = lw; c.lineCap = "round";
    for (const line of new Set(hw.map((w) => w.line))) {
      const l = hw.filter((w) => w.line === line), x0 = l[0].x, x1 = l[l.length - 1].x + l[l.length - 1].w, part = l.reduce((s, w) => s + w.w, 0), f = clamp(done / part); done -= part;
      if (f > 0) { c.beginPath(); c.moveTo(x0, l[0].y + words.size * drop); c.lineTo(x0 + (x1 - x0) * f, l[0].y + words.size * drop); c.stroke(); }
    }
    c.lineCap = "butt";
  }

  // ───────── 2. Candlelight: a dark church, beams of light, dust in the air, the words glowing in ─────────
  function candle(c, t, Q, W, H) {
    c.fillStyle = "#0c0705"; c.fillRect(0, 0, W, H);
    const br = 1 + 0.025 * Math.sin(t * 1.7) + 0.015 * Math.sin(t * 4.3);
    let g = c.createRadialGradient(W * 0.5, H * 0.44, 0, W * 0.5, H * 0.44, H * 0.95 * br);
    g.addColorStop(0, "rgba(150,78,26,0.62)"); g.addColorStop(0.5, "rgba(84,40,14,0.36)"); g.addColorStop(1, "rgba(12,7,5,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // beams from a high window on the left, turning slowly
    c.save(); c.globalCompositeOperation = "lighter"; const ox = W * 0.1, oy = -H * 0.3, kb = io(t / 1.4);
    for (let i = 0; i < 7; i++) {
      const a = 0.5 + i * 0.105 + Math.sin(t * 0.16 + i * 1.9) * 0.03, half = 0.016 + rnd(i) * 0.02, L = W * 1.7;
      g = c.createLinearGradient(ox, oy, ox + Math.cos(a) * L, oy + Math.sin(a) * L);
      g.addColorStop(0, `rgba(255,206,130,${0.17 * kb})`); g.addColorStop(0.75, "rgba(255,196,120,0.03)"); g.addColorStop(1, "rgba(255,196,120,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(a - half) * L, oy + Math.sin(a - half) * L); c.lineTo(ox + Math.cos(a + half) * L, oy + Math.sin(a + half) * L); c.closePath(); c.fill();
    }
    // dust in the light
    for (let i = 0; i < 54; i++) {
      const x = (rnd(i) * W + t * (5 + rnd(i + 9) * 11)) % W, y = H - ((rnd(i + 3) * H + t * (7 + rnd(i + 5) * 13)) % H);
      c.fillStyle = `rgba(255,214,150,${(0.1 + 0.34 * Math.abs(Math.sin(t * (0.5 + rnd(i + 11)) + i))) * kb})`;
      c.beginPath(); c.arc(x, y, 0.9 + rnd(i + 7) * 1.9, 0, 7); c.fill();
    }
    c.restore();
    const words = setWords(c, Q, 800, T, [70, 62, 56, 50, 44, 40], W - 260, 5, W / 2, H * 0.45);
    c.font = words.font;
    for (const wd of words) {
      const p = inK(Q, wd.i, t); if (p <= 0) continue;
      const e = out3(p), hi = isHi(Q, wd.i), sc = 1 + (1 - e) * 0.14;
      c.save(); c.translate(wd.x + wd.w / 2, wd.y - words.size * 0.3 + (1 - e) * 12); c.scale(sc, sc);
      c.globalAlpha = e; c.shadowColor = hi ? "rgba(255,196,90,0.95)" : "rgba(255,206,140,0.8)"; c.shadowBlur = 6 + 34 * (1 - clamp(p / 2.4));
      c.fillStyle = hi ? "#f3c665" : "#f6ecd6"; c.fillText(wd.text, -wd.w / 2, words.size * 0.3); c.restore();
    }
    // a little star at the end of the marked words, once they are said
    if (Q.hi) {
      const last = words.find((w) => w.i === Q.hi[1]), sk = clamp((t - Q.words[Q.hi[1]][1]) / 0.5);
      if (sk > 0) { const tw = 0.6 + 0.4 * Math.sin(t * 5), x = last.x + last.w + 16, y = last.y - words.size * 0.62, r = 19 * back(sk) * tw; c.fillStyle = "#ffe2a0"; c.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, rr = j % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.fill(); }
    }
    const ek = io((t - Q.t1 - 0.1) / 0.8);
    if (ek > 0) {
      const y = words.bottom + 44; c.strokeStyle = "rgba(217,164,65,0.9)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W / 2 - 190 * ek, y); c.lineTo(W / 2 + 190 * ek, y); c.stroke();
      c.globalAlpha = ek; caps(c, Q.cite, W / 2, y + 42, 24, "#e9b45a", "center"); c.globalAlpha = 1;
    }
  }

  // ───────── 3. Bold: big words on red that drop into place, streaks of speed behind them ─────────
  function bold(c, t, Q, W, H) {
    c.fillStyle = "#8a1a15"; c.fillRect(0, 0, W, H);
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "rgba(255,120,80,0.16)"); g.addColorStop(1, "rgba(30,0,0,0.42)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // slow bands on the slant
    c.save(); c.transform(1, 0, -0.5, 1, 0, 0); c.fillStyle = "rgba(0,0,0,0.085)";
    for (let i = -2; i < 9; i++) { const x = i * 230 + ((t * 34) % 230) + H * 0.3; c.fillRect(x, 0, 96, H); }
    c.restore();
    const words = setWords(c, Q, 900, T, [92, 84, 76, 68, 60, 54, 48], W - 190, 5, W / 2, H * 0.455, { align: "left", lh: 1.16 });
    // a ring that jumps with each word
    let cur = -1; for (let i = 0; i < Q.words.length; i++) if (t >= Q.words[i][0] - 0.12) cur = i;
    if (cur >= 0) { const age = t - (Q.words[cur][0] - 0.12), wd = words.find((w) => w.i === cur), r = 60 + 170 * out3(age / 0.6); c.strokeStyle = `rgba(255,236,200,${0.3 * (1 - clamp(age / 0.6))})`; c.lineWidth = 3; c.beginPath(); c.arc(wd.x + wd.w / 2, wd.y - words.size * 0.3, r, 0, 7); c.stroke(); }
    // streaks: three for each word, shot across behind it
    for (const wd of words) {
      const age = t - (Q.words[wd.i][0] - 0.12); if (age < 0 || age > 0.55) continue;
      for (let j = 0; j < 3; j++) {
        const y = wd.y - words.size * 0.3 + (rnd(wd.i * 3 + j) - 0.5) * words.size * 1.5, head = -260 + (W + 700) * out3(age / 0.55) * (0.8 + rnd(wd.i + j * 7) * 0.4), len = 180 + rnd(wd.i * 5 + j) * 260;
        g = c.createLinearGradient(head - len, 0, head, 0); g.addColorStop(0, "rgba(255,236,200,0)"); g.addColorStop(1, `rgba(255,236,200,${0.5 * (1 - age / 0.55)})`);
        c.fillStyle = g; c.fillRect(head - len, y, len, 3 + rnd(j + wd.i) * 4);
      }
    }
    c.font = words.font;
    for (const wd of words) {
      const p = inK(Q, wd.i, t, 0.12, 0.38); if (p <= 0) continue;
      const e = back(p), a = clamp(p * 2.2), hi = isHi(Q, wd.i), now = wd.i === cur && t < Q.words[wd.i][1] + 0.1;
      c.save(); c.translate(wd.x + wd.w / 2, wd.y - words.size * 0.3 + (1 - e) * 46); c.rotate((1 - e) * -0.07); c.scale(1 + (1 - e) * 0.22, 1 + (1 - e) * 0.22);
      c.globalAlpha = a; c.fillStyle = "rgba(40,0,0,0.35)"; c.fillText(wd.text, -wd.w / 2 + 3, words.size * 0.3 + 4);
      c.fillStyle = hi ? "#f8c84f" : now ? "#ffffff" : "#f6e7cc"; c.fillText(wd.text, -wd.w / 2, words.size * 0.3); c.restore();
    }
    underline(c, t, Q, words, "#f8c84f", 7, 0.16);
    const ek = out3((t - Q.t1 - 0.1) / 0.6);
    if (ek > 0) { const y = Math.min(H - 50, words.bottom + 66), x = words.x0; c.globalAlpha = ek; c.fillStyle = "#f6e7cc"; c.fillRect(x - (1 - ek) * 60, y - 30, 6, 38); caps(c, Q.cite, x + 22 - (1 - ek) * 60, y, 29, "#f6e7cc"); c.globalAlpha = 1; }
  }

  // ───────── 4. Stained glass: lead lines that draw themselves, panes that light up, the words in a window ─────────
  const GLASS = ["#1f4fa8", "#b3231d", "#d9a441", "#1d6b4a", "#5b2a86", "#2a7fb8", "#c7542a"];
  function glass(c, t, Q, W, H) {
    c.fillStyle = "#08070d"; c.fillRect(0, 0, W, H);
    const S = 118, cx = W / 2, cy = H / 2, reach = t * 780;
    let said = 0; for (const w of Q.words) if (t >= w[0]) said++;
    // the panes: diamonds, lit by a wave from the middle; each spoken word wakes a few more
    for (let r = -1; r * S / 2 < H + S; r++) for (let q = -1; q * S < W + S; q++) {
      const x = q * S + (r % 2 ? S / 2 : 0), y = r * S / 2, d = Math.hypot(x - cx, y - cy), n = q * 31 + r * 17;
      const lit = io((reach - d) / 240); if (lit <= 0) continue;
      const wake = rnd(n + 5) * Q.words.length < said ? 1 : 0.35, tw = 0.85 + 0.15 * Math.sin(t * (0.8 + rnd(n)) + n);
      c.globalAlpha = lit * (0.3 + 0.6 * wake) * tw; c.fillStyle = GLASS[Math.floor(rnd(n + 2) * GLASS.length)];
      c.beginPath(); c.moveTo(x, y - S / 2); c.lineTo(x + S / 2, y); c.lineTo(x, y + S / 2); c.lineTo(x - S / 2, y); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    // the lead: both slants, drawn out from the middle
    c.save(); c.beginPath(); c.arc(cx, cy, reach + 60, 0, 7); c.clip(); c.strokeStyle = "#050408"; c.lineWidth = 6;
    for (let i = -12; i < 26; i++) { c.beginPath(); c.moveTo(i * S, -S); c.lineTo(i * S + (H + 2 * S), H + S); c.stroke(); c.beginPath(); c.moveTo(i * S, -S); c.lineTo(i * S - (H + 2 * S), H + S); c.stroke(); }
    c.restore();
    let g = c.createRadialGradient(cx, cy, 0, cx, cy, H * 0.9);       // daylight behind the glass
    g.addColorStop(0, `rgba(255,214,150,${0.2 * io(t / 1.6)})`); g.addColorStop(1, "rgba(255,214,150,0)");
    c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    g = c.createRadialGradient(cx, cy, H * 0.35, cx, cy, H * 1.05); g.addColorStop(0, "rgba(8,7,13,0)"); g.addColorStop(1, "rgba(8,7,13,0.66)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // the window in the middle: a pointed arch of pale glass
    const pk = out3((t - 0.25) / 0.8), pw = 850, ph = 640, x0 = cx - pw / 2, y1 = cy + ph / 2 - 4 + (1 - pk) * 30, y0 = y1 - ph, sh = y0 + 250;
    const arch = () => { c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0, sh); c.quadraticCurveTo(x0 + 34, y0 + 96, cx, y0); c.quadraticCurveTo(x0 + pw - 34, y0 + 96, x0 + pw, sh); c.lineTo(x0 + pw, y1); c.closePath(); };
    c.globalAlpha = pk; arch(); c.fillStyle = "rgba(246,236,212,0.965)"; c.fill(); c.strokeStyle = "#050408"; c.lineWidth = 9; c.stroke();
    c.save(); arch(); c.clip(); c.strokeStyle = GOLD; c.lineWidth = 2; c.translate(cx, cy); c.scale(0.955, 0.955); c.translate(-cx, -cy); arch(); c.stroke(); c.restore();
    // a roundel at the top of the arch: blue glass, a gold cross, rays that turn
    const ry = y0 + 122;
    c.save(); c.translate(cx, ry); c.rotate(t * 0.2); c.strokeStyle = GOLD; c.lineWidth = 2;
    for (let j = 0; j < 12; j++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, -46); c.lineTo(0, j % 2 ? -56 : -64); c.stroke(); }
    c.restore();
    c.fillStyle = "#1f4fa8"; c.beginPath(); c.arc(cx, ry, 38, 0, 7); c.fill(); c.strokeStyle = "#050408"; c.lineWidth = 5; c.stroke();
    cross(c, cx, ry + 3, 22, 6, "#e9b94f");
    const words = setWords(c, Q, 800, T, [48, 44, 40, 36, 33, 30], pw - 170, 6, cx, cy + 58, { maxH: 340 });
    c.font = words.font;
    for (const wd of words) {
      const p = inK(Q, wd.i, t); if (p <= 0) continue;
      const e = out3(p); c.globalAlpha = e * pk; c.fillStyle = isHi(Q, wd.i) ? RED : INK; c.fillText(wd.text, wd.x, wd.y + (1 - e) * 9);
    }
    c.globalAlpha = pk; underline(c, t, Q, words, RED, 2.5, 0.22);
    const ek = out3((t - Q.t1 - 0.1) / 0.7);
    if (ek > 0) { c.globalAlpha = ek; caps(c, Q.cite, cx, Math.min(y1 - 30, words.bottom + 48), 21, RED, "center"); }
    c.globalAlpha = 1;
  }

  // ───────── 5. Ink: one pen line draws a cross and long flowing lines; the words are written in ─────────
  function ink(c, t, Q, W, H) {
    c.fillStyle = "#f6efdc"; c.fillRect(0, 0, W, H);
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(150,110,60,0.2)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // flowing lines across the page: drawn in, then drifting
    for (let i = 0; i < 6; i++) {
      const k = io((t - i * 0.12) / 1.5), y0 = H * (0.14 + i * 0.145), amp = 16 + rnd(i) * 22, ph = t * (0.22 + rnd(i + 4) * 0.2) + i * 1.7, pts = [];
      for (let x = -20; x <= W + 20; x += 20) pts.push([x, y0 + Math.sin(x * 0.0052 + ph) * amp + Math.sin(x * 0.013 + ph * 1.7) * amp * 0.3]);
      c.strokeStyle = i === 2 ? "rgba(179,35,29,0.4)" : "rgba(27,20,16,0.14)"; c.lineWidth = i === 2 ? 1.8 : 1.3; drawn(c, pts, k);
    }
    // the cross with its rays, drawn by the pen
    const ex = W * 0.17, ey = H * 0.46; c.strokeStyle = INK; c.lineCap = "round"; c.lineWidth = 7;
    drawn(c, [[ex, ey - 150], [ex, ey + 170]], io(t / 0.7)); drawn(c, [[ex - 78, ey - 62], [ex + 78, ey - 62]], io((t - 0.45) / 0.5));
    c.lineWidth = 2;
    const ck = io((t - 0.8) / 0.9); if (ck > 0) { c.beginPath(); c.arc(ex, ey - 62, 112, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ck); c.stroke(); }
    c.strokeStyle = RED; c.lineWidth = 2.5;
    for (let j = 0; j < 16; j++) { const an = j * Math.PI / 8 + t * 0.12, rk = io((t - 1.1 - j * 0.04) / 0.4), r0 = 126, r1 = r0 + (j % 2 ? 16 : 30) * rk; if (rk > 0) { c.beginPath(); c.moveTo(ex + Math.cos(an) * r0, ey - 62 + Math.sin(an) * r0); c.lineTo(ex + Math.cos(an) * r1, ey - 62 + Math.sin(an) * r1); c.stroke(); } }
    const bw = W * 0.58, bx = W * 0.36 + bw / 2;
    const words = setWords(c, Q, 700, T, [56, 50, 45, 41, 37, 34], bw, 6, bx, H * 0.45, { align: "left" });
    c.font = words.font;
    let pen = -1; for (const wd of words) if (inK(Q, wd.i, t, 0.12, 0.42) > 0) pen = wd.i;
    for (const wd of words) {
      const p = inK(Q, wd.i, t, 0.12, 0.42); if (p <= 0) continue;
      const e = out3(p);                                                // written from the left: a wipe
      c.save(); c.beginPath(); c.rect(wd.x - 4, wd.y - words.size * 1.1, (wd.w + 8) * e, words.size * 1.6); c.clip();
      c.fillStyle = isHi(Q, wd.i) ? RED : INK; c.fillText(wd.text, wd.x, wd.y); c.restore();
      if (p < 1 && wd.i === pen) { c.fillStyle = INK; c.beginPath(); c.arc(wd.x + (wd.w + 4) * e, wd.y - words.size * 0.28, 3.2, 0, 7); c.fill(); }   // the pen's point
    }
    // a hand-drawn line under the marked words
    if (Q.hi) {
      const a = Q.words[Q.hi[0]][0], b = Q.words[Q.hi[1]][1], k = clamp((t - a) / Math.max(0.2, b - a)), hw = words.filter((w) => isHi(Q, w.i));
      c.strokeStyle = RED; c.lineWidth = 3; let n = 0; const lines = [...new Set(hw.map((w) => w.line))];
      for (const line of lines) {
        const l = hw.filter((w) => w.line === line), x0 = l[0].x - 4, x1 = l[l.length - 1].x + l[l.length - 1].w + 6, y = l[0].y + words.size * 0.24, pts = [];
        for (let s = 0; s <= 24; s++) pts.push([x0 + (x1 - x0) * s / 24, y + Math.sin(s * 0.55 + line) * 2.4 + (s / 24) * -3]);
        drawn(c, pts, clamp(k * lines.length - n)); n++;
      }
    }
    // the citation with a flourish
    const ek = io((t - Q.t1 - 0.1) / 0.9);
    if (ek > 0) {
      const y = words.bottom + 60, x1 = W * 0.36 + bw, pts = [];
      for (let s = 0; s <= 40; s++) { const u = s / 40; pts.push([x1 - 470 + u * 150, y - 7 + Math.sin(u * Math.PI * 2) * 13 * (1 - u * 0.4)]); }
      c.strokeStyle = INK; c.lineWidth = 1.8; drawn(c, pts, ek); c.globalAlpha = ek; caps(c, Q.cite, x1, y, 24, RED, "right"); c.globalAlpha = 1;
    }
    c.lineCap = "butt";
  }

  // ───────── 6. Line by line: close in on the line being said, moving down with the voice; at the end, back to see it all ─────────
  function follow(c, t, Q, W, H) {
    c.fillStyle = "#0b1222"; c.fillRect(0, 0, W, H);
    let g = c.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, H); g.addColorStop(0, "rgba(52,80,140,0.6)"); g.addColorStop(1, "rgba(11,18,34,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // thin gold arcs turning slowly behind the words, some one way and some the other
    c.save(); c.translate(W / 2, H * 0.46);
    for (let i = 0; i < 6; i++) {
      const r = 170 + i * 84, a0 = t * (0.1 + i * 0.028) * (i % 2 ? -1 : 1) + i * 1.3, k = io((t - i * 0.1) / 1.2);
      c.strokeStyle = `rgba(217,164,65,${i % 2 ? 0.2 : 0.34})`; c.lineWidth = i % 2 ? 1 : 2;
      c.beginPath(); c.arc(0, 0, r, a0, a0 + Math.PI * (0.5 + 0.12 * i) * k); c.stroke();
      c.beginPath(); c.arc(0, 0, r, a0 + Math.PI * 1.1, a0 + Math.PI * 1.1 + Math.PI * 0.3 * k); c.stroke();
      const dx = Math.cos(a0) * r, dy = Math.sin(a0) * r; c.fillStyle = "rgba(233,185,79,0.75)"; c.beginPath(); c.arc(dx, dy, i % 2 ? 2.5 : 4, 0, 7); c.fill();
    }
    c.restore();
    const words = setWords(c, Q, 800, T, [50, 46, 42, 38, 35], 790, 6, W / 2, H * 0.46);
    const starts = []; for (let l = 0; l < words.lines; l++) starts.push(Q.words[words.find((w) => w.line === l).i][0]);
    let f = 0; for (let l = 1; l < words.lines; l++) f += io((t - starts[l] + 0.18) / 0.45);          // the line the voice is on (it glides)
    const all = io((t - Q.t1 - 0.2) / 1.0), zoom = 1.48 - 0.36 * all, fy = words.top + words.lh * (f + 0.5), focus = fy + (H * 0.46 - fy) * all;
    c.save(); c.translate(W / 2, H * 0.46); c.scale(zoom, zoom); c.translate(-W / 2, -focus);
    c.font = words.font;
    for (const wd of words) {
      const p = inK(Q, wd.i, t); if (p <= 0) continue;
      const e = out3(p), near = 1 - clamp(Math.abs(wd.line - f)), a = Math.max(all, 0.22 + 0.78 * near);
      c.globalAlpha = e * a; c.fillStyle = isHi(Q, wd.i) ? "#f3c665" : "#f4ecda"; c.fillText(wd.text, wd.x, wd.y + (1 - e) * 16);
    }
    c.globalAlpha = 1; underline(c, t, Q, words, "#f3c665", 2.5, 0.22);
    c.restore();
    // a mark at the left that steps down with the lines, and the citation at the end
    const ek = out3((t - Q.t1 - 0.5) / 0.8);
    if (ek > 0) {
      const y = H * 0.46 + (words.bottom - words.top) / 2 * 1.12 + 62; c.globalAlpha = ek;
      const w = caps(c, Q.cite, W / 2, y, 24, "#e9b94f", "center"); c.strokeStyle = "rgba(233,185,79,0.8)"; c.lineWidth = 1.5;
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(W / 2 + d * (w / 2 + 22), y - 9); c.lineTo(W / 2 + d * (w / 2 + 22 + 150 * ek), y - 9); c.stroke(); }
      c.globalAlpha = 1;
    }
  }

  root.QuoteMotion = {
    STYLES: [
      { id: "page", name: "1. Missal page", draw: page }, { id: "candle", name: "2. Candlelight", draw: candle }, { id: "bold", name: "3. Bold", draw: bold },
      { id: "glass", name: "4. Stained glass", draw: glass }, { id: "ink", name: "5. Ink", draw: ink }, { id: "follow", name: "6. Line by line", draw: follow },
    ],
  };
})(typeof window !== "undefined" ? window : globalThis);
