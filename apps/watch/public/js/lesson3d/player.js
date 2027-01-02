// Lesson player (browser): plays a lesson.json from the Lesson Studio.
// Angelio workshop copy (three/README.md): the threejs-lessons player plus the lesson's `kicker:`, card icons from a
// lesson kit (LessonIcons or LessonCore.icons), page parts that may be missing, a `badge:` and hooks for the studio's
// video export. A child answers each ask by tapping the room, picking a card or putting pieces in; watching straight
// through (and the MP4) answers them by itself.
// The scene comes from core.js; this file adds the words and cards on screen, the sound, the clock and the export.
// The same drawOverlay() draws the screen and each MP4 frame.
{
  "use strict";
  const LESSON = JSON.parse(document.getElementById("lesson-data").textContent);
  // a party grows with the stars of its course (his choice, Dec 23, 2026): ?party=1 all lessons watched, 2 or 3: that many stars on every one
  if (LESSON.sections?.some((s) => s.loop)) { const n = Number(new URLSearchParams(location.search).get("party") || window.PARTY_STARS), S = LESSON.stage; S.stars = n >= 1 && n <= 3 ? Math.floor(n) : 3; S.cast = Object.fromEntries(Object.entries(S.cast).filter(([, c]) => (c.stars || 1) <= S.stars)); }
  const $ = (id) => document.getElementById(id);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9' ]+/g, " ").trim();
  const hashStr = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  const FONT_D = "'Baloo 2', 'Trebuchet MS', sans-serif", FONT_T = "Nunito, 'Segoe UI', sans-serif";
  const INK = "#2a1a3a", CREAM = "rgba(255,246,228,0.96)", GOLD = "#f2b84b", VIOLET = "#6a2fa3";
  const newCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // the lesson's real pictures, once loaded (a picture picked on this page goes here too); shared with the MP4 stage
  const IMAGES = {};
  for (const [name, im] of Object.entries(LESSON.images || {})) {
    if (!im.file || typeof Image === "undefined") continue;
    const img = new Image();
    img.onload = () => { if (!IMAGES[name]) IMAGES[name] = img; };
    img.src = im.file;
  }

  // ───────── the scene on screen ─────────
  const box = $("stage");
  const gl = newCanvas(1280, 720), ov = newCanvas(1280, 720);
  gl.className = "gl"; ov.className = "ov";
  box.prepend(gl, ov);
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true });
  renderer.shadowMap.enabled = true;
  const pace = LessonCore.pace(THREE, renderer, { ease: !document.body.classList.contains("poster"), changed: () => fit() });   // soft shadows, or a lighter picture where they are too much (a thumbnail is always the best one)
  const stage = LessonCore.buildStage(THREE, LESSON, { images: IMAGES, makeCanvas: newCanvas });
  const TL = stage.timeline;
  const STEPS = TL.asks.flatMap((a) => a.steps.map((s) => ({ ...s, ask: a })));
  const RECAPS = TL.asks.filter((a) => a.recapOf);
  const octx = ov.getContext("2d");
  let VW = 1280, scale = 1;
  const fit = () => {
    const w = box.clientWidth, h = Math.round(w * 9 / 16), full = Math.min(devicePixelRatio || 1, 2), dpr = pace.tv && h ? Math.min(full, Math.max(pace.ratio(h), 720 / h)) : full;   // the words stay sharp
    renderer.setPixelRatio(pace.ratio(h)); renderer.setSize(w, h, false);
    ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr);
    stage.camera.aspect = w / h; stage.camera.updateProjectionMatrix();
    VW = clamp(w, 720, 1280); scale = (w * dpr) / VW;   // small screens draw words relatively bigger
  };
  const ro = new ResizeObserver(fit); ro.observe(box); fit();

  // ───────── captions: each section's words in short lines ─────────
  const chunks = [];
  for (const s of TL.sections) {
    let cur = [];
    const push = () => { if (cur.length) chunks.push({ sec: s, words: cur, a: cur[0][0], b: cur[cur.length - 1][1] }); cur = []; };
    for (const w of s.words) {
      cur.push(w);
      const len = cur.map((x) => x[2]).join(" ").length;
      if (/[.!?]$/.test(w[2]) || len > 40 || (/[,;]$/.test(w[2]) && len > 22)) push();
    }
    push();
  }
  for (let i = 0; i < chunks.length; i++) chunks[i].until = Math.min(chunks[i].b + 0.9, chunks[i + 1] && chunks[i + 1].sec === chunks[i].sec ? chunks[i + 1].a : Infinity, chunks[i].sec.t1);
  for (const s of TL.sections) if (s.quote) {                         // the quote card: which words are the highlighted phrase
    const want = norm(s.quote.highlight || "").split(" ").filter(Boolean), got = s.words.map((w) => norm(w[2]));
    s.hl = new Set();
    for (let i = 0; want.length && i + want.length <= got.length; i++) if (want.every((w, j) => got[i + j] === w)) for (let j = 0; j < want.length; j++) s.hl.add(i + j);
  }

  // ───────── drawing helpers ─────────
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function project(cam, v, W, H) { if (!v) return { ok: false }; const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, ok: p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2 }; }
  function wrap(c, words, maxW) {
    const lines = []; let line = [], w = 0;
    const sp = c.measureText(" ").width;
    words.forEach((word, i) => {
      const ww = c.measureText(word).width;
      if (line.length && w + sp + ww > maxW) { lines.push(line); line = []; w = 0; }
      line.push({ word, i, ww }); w += (line.length > 1 ? sp : 0) + ww;
    });
    if (line.length) lines.push(line);
    return { lines, sp };
  }
  /** The biggest of `sizes` (px) at which `text` fits in `maxW` on one line (the smallest if none does); sets c.font to it. */
  const fitFont = (c, text, maxW, sizes, weight, family) => { let fs = sizes[0]; for (fs of sizes) { c.font = `${weight} ${fs}px ${family}`; if (c.measureText(text).width <= maxW) break; } return fs; };
  const wrapText = (c, text, maxW) => wrap(c, String(text).split(" "), maxW).lines.map((l) => l.map((x) => x.word).join(" "));
  function cardK(st, t, kind) {
    const c = st.card;
    if (c && c.kind === kind) return smooth((t - c.at) / 0.5);
    if (c && c.off != null && c.was && c.was.kind === kind) return 1 - smooth((t - c.off) / 0.5);
    return 0;
  }
  function sparkles(c, x, y, since, seed = "s", spread = 1) {
    for (let i = 0; i < 12; i++) {
      const r1 = hashStr(seed + i), r2 = hashStr(seed + "t" + i), k = clamp((since - r2 * 0.4) / 1.3);
      if (k <= 0 || k >= 1) continue;
      const ang = r1 * Math.PI * 2, dist = (26 + k * (50 + r2 * 50)) * spread;
      const px = x + Math.cos(ang) * dist, py = y + Math.sin(ang) * dist * 0.6 - k * 30, s = (1 - k) * (6 + r1 * 6);
      c.globalAlpha = 1 - k; c.fillStyle = i % 3 ? "#ffd66b" : "#ffffff";
      c.beginPath(); c.moveTo(px, py - s); c.lineTo(px + s * 0.3, py - s * 0.3); c.lineTo(px + s, py); c.lineTo(px + s * 0.3, py + s * 0.3);
      c.lineTo(px, py + s); c.lineTo(px - s * 0.3, py + s * 0.3); c.lineTo(px - s, py); c.lineTo(px - s * 0.3, py - s * 0.3); c.fill();
    }
    c.globalAlpha = 1;
  }
  function ring(c, x, y, R, alpha) {
    c.globalAlpha = alpha; c.strokeStyle = GOLD; c.lineWidth = 6;
    c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2; c.strokeStyle = "#fff4e0"; c.beginPath(); c.arc(x, y, R + 9, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
  }
  /** A ring that closes in on where the answer lands: shown when nobody is answering (watching, or the MP4). */
  function pretend(c, x, y, t, from, to) {
    if (t < from || t >= to) return;
    const k = clamp((t - from) / (to - from));
    ring(c, x, y, 70 - 36 * smooth(k), Math.sin(Math.min(k, 0.999) * Math.PI) ** 0.5);
  }
  // small drawn icons for cards: a candle in the wreath's colours
  const ICONS = { ...(globalThis.LessonIcons || {}), ...(globalThis.LessonKitIcons || {}), ...(LessonCore.icons || {}),
    "candle-violet": (c, x, y, s) => candle(c, x, y, s, "#7b4fc9", "#5a3596"),
    "candle-rose": (c, x, y, s) => candle(c, x, y, s, "#e58fb5", "#c0668f"),
  };
  function candle(c, x, y, s, col, shade) {
    c.fillStyle = col; rr(c, x - 8 * s, y - 10 * s, 16 * s, 34 * s, 3 * s); c.fill();
    c.fillStyle = shade; c.fillRect(x + 3 * s, y - 10 * s, 5 * s, 34 * s);
    c.fillStyle = "#3a2a2a"; c.fillRect(x - 1 * s, y - 15 * s, 2 * s, 5 * s);
    c.fillStyle = "#ff9a2a"; c.beginPath(); c.ellipse(x, y - 21 * s, 5 * s, 8 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff4c2"; c.beginPath(); c.ellipse(x, y - 19.5 * s, 2.4 * s, 4.2 * s, 0, 0, Math.PI * 2); c.fill();
  }
  // a picture drawn to fit a card, cached until a new picture arrives
  const picCache = {};
  function picCanvas(name, w, h) {
    const img = IMAGES[name] || null, key = `${name}|${w}x${h}`, e = picCache[key];
    if (e && e.img === img) return e.cv;
    const cv = newCanvas(w, h);
    LessonCore.drawPicture(cv.getContext("2d"), w, h, img, name);
    picCache[key] = { img, cv };
    return cv;
  }

  const tapOf = (a, step) => (Array.isArray(a.tap) ? a.tap[step.i] : a.tap);
  /** One card: a choice, a recap answer or a tray piece. look: idle | read | hover | right | dim. */
  function drawCard(c, r, o) {
    const { lines, font, lh, num, icon, look = "idle", alpha = 1, dx = 0, count } = o;
    const lift = look === "read" || look === "hover" ? 1.04 : 1;
    c.save();
    c.globalAlpha = alpha * (look === "dim" ? 0.38 : 1);
    c.translate(r.x + r.w / 2 + dx, r.y + r.h / 2); c.scale(lift * (o.pop ?? 1), lift * (o.pop ?? 1)); c.translate(-r.w / 2, -r.h / 2);
    c.fillStyle = "rgba(10,5,20,0.28)"; rr(c, 2, 5, r.w, r.h, 18); c.fill();
    c.fillStyle = look === "right" ? GOLD : CREAM; rr(c, 0, 0, r.w, r.h, 18); c.fill();
    if (look === "read" || look === "hover") { c.strokeStyle = look === "read" ? GOLD : "#9a6be0"; c.lineWidth = 5; rr(c, 0, 0, r.w, r.h, 18); c.stroke(); }
    let x = 16;
    if (num != null || look === "right") {                             // the number to press, or a tick once it's right
      c.fillStyle = look === "right" ? "#2a1a10" : VIOLET;
      c.beginPath(); c.arc(x + 15, r.h / 2, 15, 0, Math.PI * 2); c.fill();
      if (look === "right") {
        c.strokeStyle = GOLD; c.lineWidth = 4; c.lineCap = "round"; c.beginPath();
        c.moveTo(x + 8, r.h / 2 + 1); c.lineTo(x + 13, r.h / 2 + 6); c.lineTo(x + 22, r.h / 2 - 6); c.stroke(); c.lineCap = "butt";
      } else { c.fillStyle = "#fff"; c.font = `900 17px ${FONT_T}`; c.textAlign = "center"; c.fillText(String(num), x + 15, r.h / 2 + 6); c.textAlign = "left"; }
      x += 42;
    }
    if (icon && ICONS[icon]) { ICONS[icon](c, x + 12, r.h / 2 + 2, Math.min(1.25, r.h / 70)); x += 36; }
    c.fillStyle = look === "right" ? "#2a1a10" : INK; c.font = font;
    const top = r.h / 2 - (lines.length * lh) / 2 + lh * 0.74;
    lines.forEach((l, i) => c.fillText(l, x, top + i * lh));
    if (count != null) {                                                // how many of this piece are left
      c.font = `900 18px ${FONT_T}`;
      const s = `×${count}`, w = c.measureText(s).width + 14;
      c.fillStyle = count ? VIOLET : "rgba(42,26,58,0.3)"; rr(c, r.w - w - 10, 10, w, 26, 13); c.fill();
      c.fillStyle = "#fff"; c.fillText(s, r.w - w - 3, 29);
    }
    c.restore();
  }

  /** Where a question's cards go: a row for short answers, a column (left, or right during the recap) for sentences. */
  function layoutCards(c, items, W, H, where) {
    const short = items.length <= 4 && items.every((it) => it.text.length <= 16);
    if (where === "row" || (where === "auto" && short)) {
      let fs = 30;
      const measure = () => items.map((it) => { c.font = `800 ${fs}px ${FONT_T}`; return c.measureText(it.text).width + 16 + 42 + (it.icon ? 36 : 0) + (it.count != null ? 50 : 0) + 18; });
      let ws = measure(); const gap = 18;
      while (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1) > W - 80 && fs > 18) { fs -= 2; ws = measure(); }
      ws = ws.map((w) => Math.max(w, 150));
      const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1), h = 84;
      let x = (W - total) / 2;
      return items.map((it, i) => { const r = { x, y: H - 214, w: ws[i], h, lines: [it.text], font: `800 ${fs}px ${FONT_T}`, lh: fs * 1.2 }; x += ws[i] + gap; return r; });
    }
    const w = where === "tray" ? 270 : where === "right" ? Math.min(W * 0.4, 460) : Math.min(W * 0.44, 520), gap = 14;
    let fs = 25, rows, total;
    const build = () => {
      c.font = `800 ${fs}px ${FONT_T}`;
      rows = items.map((it) => { const lines = wrapText(c, it.text, w - 58 - 16 - (it.icon ? 36 : 0) - (it.count != null ? 50 : 0)); return { lines, h: Math.max(lines.length * fs * 1.22 + 26, it.icon ? 78 : 0) }; });
      total = rows.reduce((a, b) => a + b.h, 0) + gap * (rows.length - 1);
    };
    build();
    while (total > H - 300 && fs > 16) { fs -= 1.5; build(); }
    const x = where === "right" ? W - w - 28 : 32;
    let y = where === "right" ? Math.max(96, (H - 170 - total) / 2) : where === "low" ? Math.max(70, H - 175 - total) : Math.max(70, (H - 230 - total) / 2);
    return rows.map((row) => { const r = { x, y, w, h: row.h, lines: row.lines, font: `800 ${fs}px ${FONT_T}`, lh: fs * 1.22 }; y += row.h + gap; return r; });
  }

  /** Everything 2D, drawn in a VW-wide space: the same call for the screen and for each MP4 frame. */
  function drawOverlay(c, st, t, o) {
    const W = o.VW, H = W * 9 / 16, cam = o.camera, hits = o.hits || [];
    const live = o.live;                                               // a child is playing along (not watching, not the MP4)
    c.save(); c.setTransform(o.scale, 0, 0, o.scale, 0, 0); c.clearRect(0, 0, W, H);
    c.textBaseline = "alphabetic";
    const recapOn = TL.recapAt != null && t >= TL.recapAt;
    if (recapOn) {                                                     // a soft dim behind the recap
      c.fillStyle = `rgba(18,10,30,${0.32 * smooth((t - TL.recapAt) / 0.6) * (1 - smooth((t - TL.duration + 1.2) / 0.8))})`; c.fillRect(0, 0, W, H);
    }
    // stand-in tags above the stand-ins' heads (on screen only)
    if (o.tags && !recapOn) for (const [name, a] of Object.entries(stage.cast)) {
      if (!a.standIn || !o.stageRef.cast[name].group.visible) continue;
      const p = project(cam, o.stageRef.anchor(name), W, H);
      if (!p.ok) continue;
      const label = `Stand-in for ${a.spec?.body ?? name}-poses.vox`;
      c.font = `800 15px ${FONT_T}`;
      const tw = c.measureText(label).width + 22, x = clamp(p.x - tw / 2, 8, W - tw - 8), y = clamp(p.y - 42, 8, H - 40);
      c.fillStyle = "rgba(30,20,48,0.78)"; rr(c, x, y, tw, 28, 14); c.fill();
      c.fillStyle = "#e9dcff"; c.fillText(label, x + 11, y + 19);
    }

    // title card
    const kt = cardK(st, t, "title");
    if (kt > 0) {
      c.globalAlpha = kt;
      const g = c.createLinearGradient(0, H * 0.45, 0, H);
      g.addColorStop(0, "rgba(18,10,30,0)"); g.addColorStop(1, "rgba(18,10,30,0.85)");
      c.fillStyle = g; c.fillRect(0, H * 0.45, W, H * 0.55);
      const lift = (1 - kt) * 14;
      // (a long title or a small screen: smaller words, so they never run off the side)
      const kicker = LESSON.kicker || "A Catechism lesson for Advent";
      c.fillStyle = GOLD; fitFont(c, kicker, W - 108, [24, 21, 18, 16, 14], 800, FONT_T); c.fillText(kicker, 56, H - 128 + lift);
      c.fillStyle = "#fff4e0"; fitFont(c, LESSON.title, W - 104, [72, 64, 56, 48, 42, 36, 30, 26], 800, FONT_D); c.fillText(LESSON.title, 52, H - 62 + lift);
      c.globalAlpha = 1;
    }
    // picture card: one of the lesson's real pictures, with a caption
    const ki = cardK(st, t, "image");
    if (ki > 0) {
      const cd = st.card.kind === "image" ? st.card : st.card.was;
      // Its words fit under the picture (smaller, then on two lines), and the whole card stays above the captions' bar
      // (room for two lines of it): on a small screen the card moves up, then gets smaller (his note, Dec 18: on his
      // phone the caption ran off the card and the bar covered it). On a full-size screen nothing changes.
      const cap = cd.caption || "", room = H - 144;
      let pw = Math.round(Math.min(W * 0.28, 330)), ph, fs, lines, capH, y0 = 58;
      for (let pass = 0; pass < 3; pass++) {
        ph = Math.round(pw * 1.22);
        for (fs of [26, 23, 20, 18, 16, 14]) { c.font = `800 ${fs}px ${FONT_D}`; lines = wrapText(c, cap, pw); if (lines.length <= 1) break; }
        capH = 14 + fs + (lines.length - 1) * Math.round(fs * 1.15) + 18;
        const over = y0 + 12 + ph + capH - room;
        if (over <= 0) break;
        if (y0 > 14) { y0 = Math.max(14, y0 - over); if (y0 + 12 + ph + capH <= room) break; }
        pw = Math.max(110, Math.floor((room - y0 - 12 - capH) / 1.22));
      }
      const px = W - pw - 44, py = y0 + (1 - ki) * 14;
      c.globalAlpha = ki;
      c.fillStyle = "rgba(10,5,20,0.35)"; rr(c, px + 3, py + 7, pw + 24, ph + 12 + capH, 16); c.fill();
      c.fillStyle = "#fbf1e3"; rr(c, px, py, pw + 24, ph + 12 + capH, 16); c.fill();
      c.drawImage(picCanvas(cd.image, pw, ph), px + 12, py + 12, pw, ph);
      c.fillStyle = INK; c.font = `800 ${fs}px ${FONT_D}`; c.textAlign = "center";
      lines.forEach((l, i) => c.fillText(l, px + 12 + pw / 2, py + 12 + ph + 14 + fs + i * Math.round(fs * 1.15)));
      c.textAlign = "left";
      c.globalAlpha = 1;
    }
    // quote card: the words light up as they are read
    const kq = cardK(st, t, "quote"); let quoteBox = null;
    const qc = st.card && (st.card.kind ? st.card : st.card.was), qs = (qc && TL.sections.find((s) => s.quote && s.id === qc.from)) || TL.sections.find((s) => s.quote);
    if (kq > 0 && qs) {
      c.globalAlpha = kq;
      const words = qs.words.map((w) => w[2]);
      words[0] = "“…" + words[0]; words[words.length - 1] += "”";
      // a long quote gets smaller words, so the card stays about three lines tall and leaves the scene in view (his note)
      const pw = Math.min(Math.max(W * 0.42, 370), 500), px = W - pw - 28, py = 26 + (1 - kq) * 10;
      let fs = 26, lines, sp;
      for (fs of [26, 23, 20, 18]) { c.font = `700 ${fs}px ${FONT_T}`; ({ lines, sp } = wrap(c, words, pw - 56)); if (lines.length <= 3) break; }
      const lh = Math.round(fs * 1.28), ph = 44 + lines.length * lh + 32; quoteBox = [px, py + ph];
      c.fillStyle = "rgba(255,246,228,0.95)"; rr(c, px, py, pw, ph, 18); c.fill();
      c.fillStyle = "#e58fb5"; c.fillRect(px, py + 18, 6, ph - 36);
      lines.forEach((line, li) => {
        let x = px + 28; const y = py + 48 - Math.round((26 - fs) * 0.5) + li * lh;
        for (const { word, i, ww } of line) {
          const said = t >= qs.words[i][0] - 0.05, hl = qs.hl && qs.hl.has(i);
          c.globalAlpha = kq * (said ? 1 : 0.32);
          c.fillStyle = hl ? VIOLET : INK;
          c.font = `${hl ? 900 : 700} ${fs}px ${FONT_T}`;
          const drawW = hl ? c.measureText(word).width : ww;
          c.fillText(word, x, y);
          if (hl && said) c.fillRect(x, y + 6, drawW + (line[line.length - 1].i === i ? 0 : sp), 3);
          x += drawW + sp;
        }
      });
      c.globalAlpha = kq; c.fillStyle = VIOLET; c.textAlign = "right";
      for (const cf of [18, 16, 14, 12]) { c.font = `800 ${cf}px ${FONT_T}`; if (c.measureText(qs.quote.cite).width <= pw - 52) break; }   // a long source name shrinks to fit
      c.fillText(qs.quote.cite, px + pw - 24, py + ph - 16); c.textAlign = "left";
      c.globalAlpha = 1;
    }
    const a = st.ask;
    // ── tap and build: what to do, in words at the top (or lower down when the thing to tap is up there), for a child who missed the sound
    if (a && !a.recapOf && (a.kind === "tap" || a.kind === "build") && a.q) {
      const k = smooth((t - (a.qAt ?? a.waitAt - 0.6)) / 0.4) * (1 - smooth((t - a.autoAt) / 0.4));
      if (k > 0) {
        const fs = W < 900 ? 22 : 26, lh = Math.round(fs * 1.18), pad = 16; c.font = `800 ${fs}px ${FONT_D}`;
        const lines = wrapText(c, a.q, W < 900 ? W - 300 : Math.min(W * 0.6, 720)), w = Math.max(...lines.map((l) => c.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 1.25;
        const p = a.kind === "tap" ? project(cam, o.stageRef.anchor(tapOf(a, a.steps[0])), W, H) : null, y = p && p.ok && p.y < h + 70 && Math.abs(p.x - W / 2) < w / 2 + 50 ? H - 150 - h : 16;
        c.globalAlpha = k; c.fillStyle = "rgba(38,24,46,0.86)"; rr(c, (W - w) / 2, y, w, h, 16); c.fill(); c.fillStyle = "#fff4e0"; c.textAlign = "center";
        lines.forEach((l, i) => c.fillText(l, W / 2, y + pad * 0.62 + fs * 0.88 + i * lh)); c.textAlign = "left"; c.globalAlpha = 1;
      }
    }
    // ── tap: a ring where to tap, the tap itself, sparkles after
    if (a && a.kind === "tap") {
      // (several taps, `tap: [a, b, b]`: the one that is waiting now, else the last one done)
      const s = a.steps.find((x) => t < x.autoAt) || a.steps[a.steps.length - 1], p = project(cam, o.stageRef.anchor(tapOf(a, s)), W, H);
      if (p.ok) {
        if (live && o.waiting && o.waiting.id === s.id && o.waitedFor > (a.hint ?? 4)) ring(c, p.x, p.y, 38 + Math.sin(o.waitedFor * 5) * 5, smooth((o.waitedFor - (a.hint ?? 4)) / 0.6));
        if (!live) pretend(c, p.x, p.y, t, s.waitAt - 0.2, s.autoAt);
        const since = t - s.autoAt;
        if (since >= 0 && since < 0.7) { const k = since / 0.7; c.globalAlpha = 1 - k; c.strokeStyle = "#fff4e0"; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, 20 + k * 60, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
        if (since >= 0 && since < 1.8) sparkles(c, p.x, p.y - 50, since);
      }
    }
    // ── choose / teach (and each recap question): cards that light up as they are read; the right one turns gold
    if (a && (a.kind === "choose" || a.kind === "teach")) {
      const s = a.steps[0], done = t >= s.autoAt, since = t - s.autoAt;
      const ord = (o.order && o.order(a, a.choices.length)) || a.choices.map((_, i) => i);   // shuffled when a child plays
      const placed = layoutCards(c, ord.map((i) => a.choices[i]), W, H, a.recapOf ? "right" : a.write ? "low" : "auto");
      const rects = a.choices.map((_, i) => placed[ord.indexOf(i)]), spot = (i) => ord.indexOf(i) + 1;
      const qfs = W < 900 ? 23 : 28, qlh = Math.round(qfs * 1.15);       // the question's words: smaller on a phone
      if (a.recapOf) {                                                  // a long recap question: its cards move down so it is never cut off at the top
        c.font = `800 ${qfs}px ${FONT_D}`;
        const need = 18 + (wrapText(c, a.q, placed[0].w).length - 1) * qlh + qfs + 34, top = Math.min(...placed.map((r) => r.y));
        if (top < need) placed.forEach((r) => { r.y += need - top; });
      }
      // the first time a question is asked, its words stand over its cards too, on a dark card of their own: for a child who
      // missed the sound but can read (his note, Dec 27). Before, only the review questions and true or false showed them.
      const row = !a.recapOf && placed.length > 1 && placed[0].y === placed[1].y; let ask = null;
      if (!a.recapOf) {
        c.font = `800 ${qfs}px ${FONT_D}`;
        const pad = 16, one = c.measureText(a.q).width + pad * 2, wide = row ? Math.min(W - 300, 760) : one <= placed[0].w ? placed[0].w : Math.max(placed[0].w, W * 0.62);
        const lines = wrapText(c, a.q, wide - pad * 2), h = lines.length * qlh + pad * 1.25, w = Math.max(...lines.map((l) => c.measureText(l).width)) + pad * 2;
        if (!row) { const top = placed[0].y, low = placed[placed.length - 1], room = H - 92 - (low.y + low.h), down = Math.min(Math.max(0, h + 22 - top), Math.max(0, room)); placed.forEach((r) => { r.y += down; }); }
        // answers in a row: the question stays at the top, clear of the faces in the middle
        ask = { lines, w: row ? w : Math.max(w, placed[0].w), h, x: row ? (W - w) / 2 : placed[0].x, y: row ? 14 : Math.max(8, placed[0].y - h - 12), pad };
      }
      const base = a.recapOf ? a.t0 + 0.35 : s.waitAt - 0.6;
      const end = a.kind === "teach" ? s.autoAt + 0.5 : a.t1 - 0.45;
      const out = 1 - smooth((t - end) / 0.45);
      const wrongs = (o.wrongs && o.wrongs.get(s.id)) || new Map();
      if (a.recapOf) {                                                  // the question, over its cards
        const r0 = placed[0];
        c.globalAlpha = smooth((t - a.t0) / 0.4) * out; c.fillStyle = "#fff4e0"; c.font = `800 ${qfs}px ${FONT_D}`;
        c.save(); c.shadowColor = "rgba(0,0,0,0.75)"; c.shadowBlur = 8;
        wrapText(c, a.q, r0.w).forEach((l, i, arr) => c.fillText(l, r0.x, r0.y - 18 - (arr.length - 1 - i) * qlh));
        c.restore();
        c.globalAlpha = 1;
      } else {
        c.globalAlpha = smooth((t - (a.qAt ?? s.waitAt - 0.6)) / 0.4) * out;
        if (c.globalAlpha > 0) {
          c.fillStyle = "rgba(38,24,46,0.86)"; rr(c, ask.x, ask.y, ask.w, ask.h, 16); c.fill();
          c.fillStyle = "#fff4e0"; c.font = `800 ${qfs}px ${FONT_D}`; c.textAlign = row ? "center" : "left";
          ask.lines.forEach((l, i) => c.fillText(l, row ? W / 2 : ask.x + ask.pad, ask.y + ask.pad * 0.62 + qfs * 0.88 + i * qlh)); c.textAlign = "left";
        }
        c.globalAlpha = 1;
      }
      a.choices.forEach((ch, i) => {
        const r = rects[i], appear = (ch.at != null ? ch.at - 0.1 : base + i * 0.12), k = smooth((t - appear) / 0.25);
        if (k <= 0 || out <= 0) return;
        const next = a.choices[i + 1], readUntil = next && next.at != null ? next.at - 0.1 : (ch.at ?? 0) + 0.8;
        const hov = live && !done && o.hover && o.hover.x >= r.x && o.hover.x <= r.x + r.w && o.hover.y >= r.y && o.hover.y <= r.y + r.h;
        let look = done ? (ch.right ? "right" : "dim") : wrongs.has(i) ? "dim" : ch.at != null && t >= ch.at - 0.1 && t < readUntil ? "read" : hov ? "hover" : "idle";
        const wt = wrongs.get(i), shake = wt != null ? (o.now - wt < 0.5 ? Math.sin((o.now - wt) * 40) * 9 * (1 - (o.now - wt) / 0.5) : 0) : 0;
        let rect = r, alpha = k * out;
        if (a.kind === "teach" && done && ch.right) {                   // the chosen sentence flies to the board
          const b = project(cam, o.stageRef.anchor(`${a.write}.surface`), W, H), f = smooth(since / 0.55);
          if (b.ok) rect = { x: r.x + (b.x - r.w / 2 - r.x) * f, y: r.y + (b.y - r.h / 2 - r.y) * f, w: r.w, h: r.h };
          alpha = 1 - smooth((since - 0.3) / 0.3);
        }
        drawCard(c, rect, { lines: r.lines, font: r.font, lh: r.lh, num: spot(i), icon: ch.icon, look, alpha, dx: shake, pop: 0.85 + 0.15 * k });
        if (live && !done && k > 0.6) hits.push({ kind: "choice", step: s, ask: a, i, num: spot(i), right: ch.right, x: r.x, y: r.y, w: r.w, h: r.h });
      });
      const ri = a.choices.findIndex((ch) => ch.right), rc = rects[ri];
      if (!live) pretend(c, rc.x + rc.w / 2, rc.y + rc.h / 2, t, Math.max(s.waitAt - 0.2, s.autoAt - 1.1), s.autoAt);
      if (since >= 0 && since < 1.8 && a.kind !== "teach") sparkles(c, rc.x + rc.w / 2, rc.y + rc.h / 2, since, "c" + a.section, 1.3);
    }
    // ── build: the next slot is ringed and named; the tray holds the pieces, with how many of each are left
    if (a && a.kind === "build") {
      const cur = a.steps.find((s) => t < s.autoAt) || null, spec = cur && a.build[cur.i];
      const kin = smooth((t - (a.steps[0].waitAt - 0.8)) / 0.3) * (1 - smooth((t - a.autoAt - 0.6) / 0.4));
      if (cur && t >= cur.waitAt - 0.3) {
        const p = project(cam, o.stageRef.anchor(spec.slot), W, H);
        if (p.ok) {
          const pulse = 34 + Math.sin(o.now * 4) * 3;
          c.globalAlpha = 0.9; c.setLineDash([8, 7]); c.strokeStyle = "#fff4e0"; c.lineWidth = 3;
          c.beginPath(); c.arc(p.x, p.y, pulse, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
          c.font = `900 20px ${FONT_T}`; const lw = c.measureText(spec.label || "").width + 20;
          c.fillStyle = VIOLET; rr(c, p.x - lw / 2, p.y - pulse - 40, lw, 30, 15); c.fill();
          c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(spec.label || "", p.x, p.y - pulse - 18); c.textAlign = "left"; c.globalAlpha = 1;
        }
      }
      for (const s of a.steps) {                                       // sparkles where each piece lands
        const since = t - s.autoAt;
        if (since >= 0 && since < 1.2) { const p = project(cam, o.stageRef.anchor(a.build[s.i].slot), W, H); if (p.ok) sparkles(c, p.x, p.y - 30, since, "b" + s.i, 0.7); }
      }
      if (kin > 0) {
        const left = (id) => a.steps.filter((s) => t < s.autoAt && a.build[s.i].takes === id).length;
        const items = a.tray.map((tr) => ({ text: tr.text, icon: tr.icon, count: left(tr.id) }));
        const ord = (o.order && o.order(a, items.length)) || items.map((_, i) => i);
        const placed = layoutCards(c, ord.map((i) => items[i]), W, H, "tray");
        const rects = items.map((_, i) => placed[ord.indexOf(i)]), spot = (i) => ord.indexOf(i) + 1;
        const wrongs = (o.wrongs && cur && o.wrongs.get(cur.id)) || new Map();
        a.tray.forEach((tr, i) => {
          const r = rects[i], wt = wrongs.get(tr.id);
          const shake = wt != null && o.now - wt < 0.5 ? Math.sin((o.now - wt) * 40) * 9 * (1 - (o.now - wt) / 0.5) : 0;
          const hov = live && o.hover && o.hover.x >= r.x && o.hover.x <= r.x + r.w && o.hover.y >= r.y && o.hover.y <= r.y + r.h;
          const hint = live && cur && o.waiting && o.waiting.id === cur.id && o.waitedFor > (a.hint ?? 6) && spec.takes === tr.id;
          drawCard(c, r, { lines: r.lines, font: r.font, lh: r.lh, num: spot(i), icon: tr.icon, count: items[i].count, look: hint ? "read" : hov && cur ? "hover" : "idle", alpha: kin, dx: shake });
          if (live && cur && kin > 0.6) hits.push({ kind: "tray", step: cur, ask: a, id: tr.id, num: spot(i), x: r.x, y: r.y, w: r.w, h: r.h });
        });
        if (!live && cur) { const r = rects[a.tray.findIndex((tr) => tr.id === spec.takes)]; pretend(c, r.x + r.w / 2, r.y + r.h / 2, t, Math.max(cur.waitAt - 0.2, cur.autoAt - 0.9), cur.autoAt); }
      }
    }
    // a gentle word after a wrong piece
    if (o.note && o.now - o.note.at < 2.6) {
      const k = Math.min(smooth((o.now - o.note.at) / 0.2), 1 - smooth((o.now - o.note.at - 2.2) / 0.4));
      c.globalAlpha = k; c.font = `800 26px ${FONT_T}`;
      fitFont(c, o.note.text, W - 80, [26, 23, 20, 18, 16], 800, FONT_T);
      const w = c.measureText(o.note.text).width + 40, x = (W - w) / 2, y = H - 290;
      c.fillStyle = "#fbf1e3"; rr(c, x, y, w, 50, 25); c.fill();
      c.fillStyle = VIOLET; c.fillText(o.note.text, x + 20, y + 34); c.globalAlpha = 1;
    }
    // ── the recap: every question again, its answer filled in as it's answered
    if (recapOn && RECAPS.length) {
      const k = smooth((t - TL.recapAt) / 0.5) * (1 - smooth((t - TL.duration + 1.0) / 0.8));
      const last = RECAPS[RECAPS.length - 1], learned = t >= last.t1;
      const pw = Math.min(W * (learned ? 0.5 : 0.44), learned ? 600 : 500), py = 28;
      let fs = 22, lines, total; const small = () => fs < 14, gap = () => (small() ? 7 : 16), head = () => (small() ? 56 : 76);
      const measure = () => {
        lines = RECAPS.map((r) => {
          c.font = `800 ${fs}px ${FONT_T}`; const q = wrapText(c, r.q, pw - 124);
          c.font = `900 ${fs}px ${FONT_T}`; const ans = wrapText(c, r.choices.find((x) => x.right).text, pw - 124);
          return { r, q, ans, h: (q.length + ans.length) * fs * 1.25 + gap() };
        });
        total = head() + lines.reduce((s, l) => s + l.h, 0) + 18;
      };
      measure();
      while (total > H - 150 && fs > 14) { fs -= 1; measure(); }
      // a small screen with five questions ran past the bottom (his note): shrink the words and the gaps further. The
      // card is never widened: that covered the question and its answers on the right (his note, Dec 21).
      while (total > H - 44 && fs > 9) { fs -= 1; measure(); }
      const px = learned ? (W - pw) / 2 : 28;
      c.globalAlpha = k;
      c.fillStyle = "rgba(10,5,20,0.3)"; rr(c, px + 3, py + 6, pw, total, 20); c.fill();
      c.fillStyle = CREAM; rr(c, px, py, pw, total, 20); c.fill();
      c.fillStyle = "#e58fb5"; c.fillRect(px, py + 22, 6, total - 44);
      c.fillStyle = VIOLET; c.font = `800 ${small() ? 24 : 34}px ${FONT_D}`; c.fillText(learned ? "What we learned" : "Let's remember", px + 30, py + (small() ? 38 : 50));
      let y = py + head();
      lines.forEach((l, i) => {
        const r = l.r, s = r.steps[0], shown = t >= s.autoAt, now = st.section.id === r.section, ahead = t < r.t0;
        c.globalAlpha = k * (ahead ? 0.45 : 1);
        if (now && !shown) { c.fillStyle = "rgba(154,107,224,0.18)"; rr(c, px + 14, y - 6, pw - 28, l.h, 10); c.fill(); }
        c.fillStyle = shown ? "#3d8a4f" : VIOLET; c.beginPath(); c.arc(px + 44, y + fs * 0.55, 13, 0, Math.PI * 2); c.fill();
        const cy = y + fs * 0.55;
        if (shown) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(px + 38, cy); c.lineTo(px + 42, cy + 4); c.lineTo(px + 50, cy - 5); c.stroke(); c.lineCap = "butt"; }
        else { c.fillStyle = "#fff"; c.font = `900 15px ${FONT_T}`; c.textAlign = "center"; c.fillText(String(i + 1), px + 44, cy + 5); c.textAlign = "left"; }
        c.fillStyle = INK; c.font = `800 ${fs}px ${FONT_T}`;
        l.q.forEach((q, j) => c.fillText(q, px + 68, y + fs * 0.9 + j * fs * 1.25));
        if (shown) {
          c.globalAlpha = k * smooth((t - s.autoAt) / 0.4);
          c.fillStyle = "#8a5a00"; c.font = `900 ${fs}px ${FONT_T}`;
          l.ans.forEach((q, j) => c.fillText(q, px + 68, y + fs * 0.9 + (l.q.length + j) * fs * 1.25));
          if (o.firstTry && o.firstTry.get(s.id)) {                    // a star for a first-try answer (playing along only)
            const sx = px + pw - 34, sy = y + fs * 0.6;
            c.fillStyle = GOLD; c.beginPath();
            for (let j = 0; j < 10; j++) { const an = -Math.PI / 2 + j * Math.PI / 5, rr2 = j % 2 ? 6 : 14; c.lineTo(sx + Math.cos(an) * rr2, sy + Math.sin(an) * rr2); }
            c.fill();
          }
        }
        y += l.h;
      });
      c.globalAlpha = 1;
    }
    for (const m of o.misses || []) {                                   // gentle ring where a tap missed
      const k = (o.now - m.at) / 0.5; if (k > 1) continue;
      c.globalAlpha = 1 - k; c.strokeStyle = "#c7b8d9"; c.lineWidth = 3;
      c.beginPath(); c.arc(m.x, m.y, 12 + k * 26, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    }
    // who is talking (no mouths): a small speech bubble over his head while his words are spoken (his note, Dec 23)
    for (const [a, b, who, as] of recapOn || LESSON.stage.bubbles === false ? [] : (TL.sections.find((s) => t >= s.t0 && t < s.t1) || {}).speaks || []) {
      if (t < a - 0.1 || t > b + 0.25) continue;
      const name = o.stageRef.speaker(who, st, as), v = name && o.stageRef.anchor(name); if (!v) continue;
      v.y += 0.12; const p = project(cam, v, W, H), front = v.clone().project(cam).z < 1, up = p.y < -20; if (!front || p.x < 0 || p.x > W || p.y > H) continue;   // up: his head is above the picture (on the cross), so the tail points up to him
      const k = Math.min(smooth((t - a + 0.1) / 0.22), 1 - smooth((t - b) / 0.25)), z1 = clamp(W * 0.05, 48, 60) / 60, z = z1 * k; if (k <= 0) continue;
      const y = up ? 12 : Math.max(p.y, 62); let x = clamp(p.x, 40, W - 40);
      if (kq > 0.3 && quoteBox && x + 40 * z1 > quoteBox[0] && y - 60 * z1 < quoteBox[1]) x = quoteBox[0] - 42 * z1;   // never over the quote's words: it steps aside, its tail still reaching for him
      const lean = clamp((p.x - x) / z1, -44, 44), tail = () => { c.beginPath(); c.moveTo(-10 + lean * 0.4, -16); c.lineTo(lean, 0); c.lineTo(10 + lean * 0.4, -16); c.closePath(); };
      c.save(); c.translate(x, y); c.scale(z, up ? -z : z);
      tail(); c.lineJoin = "round"; c.strokeStyle = "#3a2a50"; c.lineWidth = 6; c.stroke();
      rr(c, -37, -58, 74, 44, 20); c.stroke(); c.fillStyle = "#ffffff"; c.fill();
      tail(); c.fill();
      c.fillStyle = "#6b3fa0"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-18 + i * 18, -36 - Math.max(0, Math.sin(t * 7 - i * 0.9)) * 6, 5.5, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
    // captions, word by word (not during the quote card: it is the text)
    if (o.cc && kq < 0.3 && !(a && a.recapOf)) {                        // (nor during a recap question: it is on screen with its cards)
      const ch = chunks.find((x) => t >= x.a - 0.15 && t < x.until), bare = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      // while a question is written on its card, the same words are not also down here (his note, Dec 27: "it should only be once")
      const twice = ch && a && a.q && !a.recapOf && t >= (a.qAt ?? a.waitAt - 0.6) - 0.15 && ` ${bare(a.q)} `.includes(` ${bare(ch.words.map((w) => w[2]).join(" "))} `);
      if (ch && !twice) {
        c.font = `800 24px ${FONT_T}`;                                    // a fifth smaller than at first (his note, Dec 19): they covered the scene
        const { lines, sp } = wrap(c, ch.words.map((w) => w[2]), W - 160), lh = 32;
        const widths = lines.map((l) => l.reduce((s, x) => s + x.ww, 0) + sp * (l.length - 1));
        const bw = Math.max(...widths) + 36, bh = lines.length * lh + 18, bx = (W - bw) / 2, by = H - bh - 22;
        c.fillStyle = "rgba(20,12,32,0.74)"; rr(c, bx, by, bw, bh, 16); c.fill();
        lines.forEach((l, li) => {
          let x = (W - widths[li]) / 2; const y = by + 33 + li * lh;
          for (const { word, i, ww } of l) {
            const [wa, wb] = ch.words[i];
            c.fillStyle = t >= wa && t < wb + 0.08 ? GOLD : t >= wa ? "#fff4e0" : "rgba(255,244,224,0.6)";
            c.fillText(word, x, y); x += ww + sp;
          }
        });
      }
    }
    // a small mark so a saved sample can't pass for the real thing (the studio sets `badge`: what's still a stand-in)
    const badge = LESSON.badge !== undefined ? LESSON.badge : "Sample · computer voice · stand-in people";
    if (badge && (!o.video || LESSON.badgeInVideo !== false)) {
      c.font = `800 15px ${FONT_T}`;
      const bw = c.measureText(badge).width + 22;
      c.fillStyle = "rgba(20,12,32,0.6)"; rr(c, W - bw - 14, 14, bw, 26, 13); c.fill();
      c.fillStyle = "#e9dcff"; c.fillText(badge, W - bw - 3, 32);
    }
    c.restore();
    return hits;
  }

  // ───────── sound: the voice files at their sections (beeps where a file is missing), chimes, chalk ─────────
  const SR = 48000;
  // The voice, chimes and chalk are made section by section, just ahead of the lesson (all at once kept "Play" waiting on his TV,
  // Dec 26, 2026), and played live: they stop at a question and start again after it. The music plays live on its own (musicLoop),
  // straight through the questions, so it never stutters. soundBuf: everything mixed, for the video (which never waits).
  let soundBuf = null, musicLoop = null;
  /** When a sound effect is over: a short one after its own length, a long one at `sfx: none` or where its section ends. */
  const sfxEnd = (c) => {
    if (!window.LessonSounds) return c.t; const s = TL.sections.find((x) => c.t >= x.t0 && c.t < x.t1), own = c.t + LessonSounds.seconds(c.sfx), off = TL.cues.find((o) => o.sfx === "none" && o.t > c.t && s && o.t < s.t1);
    return LessonSounds.long(c.sfx) ? (off ? off.t + 0.4 : s ? s.t1 : own) : off ? Math.min(own, off.t + 0.4) : own;
  };
  /** The sound of the sections from..to (all of them: the video's), starting at the first one's t0. What still rings after the last one is in it too. */
  async function makeVoice(from = 0, to = TL.sections.length - 1) {
    const mine = TL.sections.slice(from, to + 1), z = from ? mine[0].t0 : 0, z1 = to === TL.sections.length - 1 ? Infinity : TL.sections[to + 1].t0;
    const cues = TL.cues.filter((c) => c.t >= z && c.t < z1), dec = new OfflineAudioContext(1, 1, SR);
    if (window.LessonSounds) await LessonSounds.load(cues.map((c) => c.sfx), dec);   // the real recordings
    const files = await Promise.all(mine.map(async (s) => {
      if (!s.audio || !s.words.length) return null;
      try {
        // a voice saved inside the page (data:) is unpacked here: some pages (claude.ai previews) refuse fetch() of it
        if (s.audio.startsWith("data:")) { const b = atob(s.audio.slice(s.audio.indexOf(",") + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return await dec.decodeAudioData(a.buffer); }
        const r = await fetch(s.audio); if (!r.ok) return null; return await dec.decodeAudioData(await r.arrayBuffer());
      } catch (e) { return null; }
    }));
    let end = Math.min(z1, TL.duration + 0.5);
    if (z1 !== Infinity) {
      mine.forEach((s, i) => { if (files[i]) end = Math.max(end, s.t0 + files[i].duration); });
      for (const c of cues) end = Math.max(end, c.t + (c.toll ? 6.6 : c.heartbeat ? 4.2 : c.knock ? 1.6 : c.sfx ? Math.min(sfxEnd(c) - c.t, 9) : c.ring ? (c.ring === true ? 3 : c.ring) * 0.38 + 1 : c.chime ? 1.9 : c.write ? c.text.length / 22 + 0.4 : 0));
    }
    const off = new OfflineAudioContext(1, Math.ceil((Math.min(end, TL.duration + 0.5) - z) * SR), SR);
    const out = off.createGain(); out.gain.value = 0.95; out.connect(off.destination);
    const lp = off.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; lp.connect(out);
    mine.forEach((s, si) => {
      if (!s.words.length) return;
      if (files[si]) { const b = off.createBufferSource(); b.buffer = files[si]; b.connect(out); b.start(s.t0 - z); return; }
      for (const [a, b, w] of s.words) {                                // one soft blip per syllable-ish, where the voice goes
        const n = Math.max(1, Math.round(w.replace(/[^a-z]/gi, "").length / 3.2)), step = (b - a) / n;
        for (let k = 0; k < n; k++) {
          const t0 = a - z + k * step, t1 = t0 + step * 0.85, f = (s.quote ? 150 : 185) * (1 + hashStr(w + k) * 0.35);
          const o = off.createOscillator(), g = off.createGain();
          o.type = "triangle"; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 0.92, t1);
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.025); g.gain.linearRampToValueAtTime(0, t1);
          o.connect(g); g.connect(lp); o.start(t0); o.stop(t1 + 0.02);
        }
      }
    });
    for (const cue of cues) {
      if (cue.chime) [[1046.5, 0], [1568, 0.06], [2093, 0.12]].forEach(([f, d]) => {   // a little bell when an answer lands
        const o = off.createOscillator(), g = off.createGain(), t0 = cue.t - z + d;
        o.type = "sine"; o.frequency.value = f * cue.chime;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.6);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 1.7);
      });
      // a little bell shaken on its rope (`ring: true` at any words; `ring: 3` swings; his note, Dec 24): each swing strikes both sides
      if (cue.ring) for (let n = 0; n < (cue.ring === true ? 3 : cue.ring) * 2; n++) for (const [m, v, d] of [[1, 0.11, 0.9], [2.41, 0.06, 0.55], [2.76, 0.05, 0.6], [5.1, 0.03, 0.22], [7.3, 0.015, 0.1]]) {
        const o = off.createOscillator(), g = off.createGain(), t0 = cue.t - z + n * 0.19 + (n % 2) * 0.03, l = v * (n % 2 ? 0.7 : 1);
        o.type = "sine"; o.frequency.value = 1760 * m * (n % 2 ? 1.012 : 1);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(l, t0 + 0.002); g.gain.exponentialRampToValueAtTime(0.0003, t0 + d);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.05);
      }
      // a church bell (`sound: bell` on a tap; his note, Dec 24): the strike, then its own notes dying away one after another, the low hum last
      if (cue.toll) for (const [m, v, d] of [[0.5, 0.1, 5], [1, 0.15, 4], [1.19, 0.1, 3.2], [1.5, 0.06, 2.4], [2, 0.12, 2.2], [2.52, 0.05, 1.3], [2.67, 0.05, 1.1], [3.01, 0.06, 0.9], [4.1, 0.05, 0.5], [5.4, 0.03, 0.25]]) for (const beat of [0, 1.4]) {
        const o = off.createOscillator(), g = off.createGain(), t0 = cue.t - z + beat, l = v * (beat ? 0.55 : 1) * cue.toll;   // `toll: 0.6`: softer, under the words
       
        o.type = "sine"; o.frequency.value = 392 * m * (beat ? 1.001 : 1);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(l, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0003, t0 + d);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.05);
      }
      // a heartbeat (`sound: heartbeat` on a tap, or `heartbeat: true` at any words; his note on Gianna, Dec 26): lub-dub, four times, from 1 s after.
      // Each thump falls in pitch like a real one; the soft overtone lets a phone's small speaker carry it.
      if (cue.heartbeat) for (let n = 0; n < 4; n++) for (const [at, f, v, d] of [[0, 120, 0.5, 0.2], [0.3, 160, 0.34, 0.15]]) for (const [m, w] of [[1, 1], [2, 0.4], [3, 0.12]]) {
        const o = off.createOscillator(), g = off.createGain(), t0 = cue.t - z + 1 + n * 0.87 + at;
        o.type = "sine"; o.frequency.setValueAtTime(f * m, t0); o.frequency.exponentialRampToValueAtTime(f * m * 0.45, t0 + d);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v * w, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t0 + d);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.03);
      }
      // knocks on a big wooden door (`knock: true` at any words, or `knock: 4` for how many; his note on Jesus Is Risen, Dec 27): a dull thud that
      // falls in pitch, the boards ringing a moment, and the tap of the knuckles or the cross
      if (cue.knock) for (let n = 0; n < (cue.knock === true ? 3 : cue.knock); n++) {
        const t0 = Math.max(0, cue.t - z + n * 0.34), hard = [0.6, 0.52, 0.65][n % 3];   // soft enough to sit under the words
        for (const [f, v, d] of [[132, 0.62, 0.2], [218, 0.3, 0.13], [365, 0.17, 0.08], [610, 0.07, 0.045]]) {
          const o = off.createOscillator(), g = off.createGain();
          o.type = "sine"; o.frequency.setValueAtTime(f * 1.25, t0); o.frequency.exponentialRampToValueAtTime(f * 0.86, t0 + d);
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v * hard, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0004, t0 + d);
          o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.03);
        }
        const tap = off.createBuffer(1, Math.round(SR * 0.03), SR), td = tap.getChannelData(0); for (let i = 0; i < td.length; i++) td[i] = (hashStr("k" + n + i) * 2 - 1) * Math.exp(-i / (SR * 0.005));
        const b = off.createBufferSource(), bp = off.createBiquadFilter(), g = off.createGain(); b.buffer = tap; bp.type = "bandpass"; bp.frequency.value = 1500; bp.Q.value = 0.9; g.gain.value = 0.34 * hard;
        b.connect(bp); bp.connect(g); g.connect(out); b.start(t0);
      }
      // a sound effect (`sfx: splash` at any words, or `sound: organ` on a tap; three/sounds.js, his ask, Dec 28). The long ones (wind, rain, a storm,
      // a fire, a train) go on until `sfx: none` or the end of the section.
      const fx = cue.sfx && cue.sfx !== "none" && window.LessonSounds ? LessonSounds.make(cue.sfx, SR) : null;
      if (fx) {
        const b = off.createBuffer(1, fx.length, SR), len = fx.length / SR, stop = sfxEnd(cue) - z, t0 = cue.t - z; b.copyToChannel(fx, 0);
        for (let at = t0; at < stop - 0.2; at += len - Math.min(0.9, len / 4)) {
          const n = off.createBufferSource(), g = off.createGain(); n.buffer = b; n.connect(g); g.connect(out);
          g.gain.setValueAtTime(1, at); if (at + len > stop) { g.gain.setValueAtTime(1, Math.max(at, stop - 0.5)); g.gain.linearRampToValueAtTime(0, stop); }
          n.start(at); n.stop(Math.min(at + len, stop)); if (!LessonSounds.long(cue.sfx)) break;
        }
      }
      if (cue.write) {                                                  // chalk on the board, a scratch per few letters
        const dur = cue.text.length / 22, noise = off.createBuffer(1, SR * 0.08, SR), d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (hashStr("n" + i) * 2 - 1);
        const bp = off.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = 0.8; bp.connect(out);
        for (let x = 0; x < dur; x += 0.11 + hashStr("w" + x) * 0.07) {
          const b = off.createBufferSource(), g = off.createGain(), t0 = cue.t - z + 0.2 + x;
          b.buffer = noise; b.playbackRate.value = 0.8 + hashStr("r" + x) * 0.5;
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.01); g.gain.linearRampToValueAtTime(0, t0 + 0.07);
          b.connect(g); g.connect(bp); b.start(t0); b.stop(t0 + 0.08);
        }
      }
    }
    return off.startRendering();
  }
  // the pieces of the voice: made once each, the ones far behind forgotten again (a long lesson's whole sound is 100 MB)
  const pieces_ = new Map(), LASTP = TL.sections.length - 1, secAt = (x) => { let i = LASTP; while (i > 0 && TL.sections[i].t0 > x + 1e-6) i--; return i; };
  function piece(i) {
    if (!pieces_.has(i)) { const p = { buf: null }; p.done = makeVoice(i, i).catch(() => null).then((b) => { p.buf = b; p.ok = true; return p; }); pieces_.set(i, p); }
    return pieces_.get(i);
  }
  // A party (core.js `loop`): the last section goes round and round, and its song with it. `music.takes`: the song played several ways, one after
  // another ([{}, { solo: accent, take: 1 }, { song: praise-salsa }, { beat: false }]; `song`: another song of the same length), as one long loop that starts where the party starts.
  const LOOP = TL.loop;
  if (LOOP) document.body.classList.add("party");
  const intoMusic = () => { const d = musicLoop.duration; return (((t - (LOOP ? LOOP.t0 : 0)) % d) + d) % d; };
  async function renderMusic(o) {
    if (!MUSIC.takes) return window.LessonMusic.render(MUSIC.song, o);
    const parts = []; for (const k of MUSIC.takes) parts.push(await window.LessonMusic.render(k.song || MUSIC.song, { ...o, ...k }));
    const duration = parts.reduce((n, p) => n + p.duration, 0), at = [0]; for (const p of parts) at.push(at[at.length - 1] + p.duration);
    const channels = [0, 1].map((ch) => { const out = new Float32Array(Math.round(duration * o.sampleRate)); parts.forEach((p, i) => out.set(p.channels[ch].subarray(0, Math.min(p.channels[ch].length, out.length - Math.round(at[i] * o.sampleRate))), Math.round(at[i] * o.sampleRate))); return out; });
    return { sampleRate: o.sampleRate, channels, duration };
  }
  const MUSIC = LESSON.music && window.LessonMusic?.SONGS[LESSON.music.song] ? LESSON.music : null;
  const SPEECH = TL.sections.filter((s) => s.words.length).map((s) => [s.words[0][0], s.words[s.words.length - 1][1]]);
  const speaking = (x) => SPEECH.some(([a, b]) => x >= a - 0.4 && x <= b + 0.6);
  let musicMade = null;
  const makeMusic = () => musicMade ??= MUSIC
    // the acoustic sample pack (vcsl-pack.js) when it loaded, else the Boba synth; a lesson may pick one with music.engine
    ? renderMusic({ sampleRate: 24000, gentle: pace.tv, engine: MUSIC.engine ?? (window.VcslPack ? "vcsl" : "boba") })
        .then((loop) => { musicLoop = loop; if (playing && !mus) { startMusic(); duckMusic(); } return loop; })
        .catch(() => null)
    : Promise.resolve(null);
  // the first words come first, then the music (on a TV only once the lesson plays: it is a lot of work for it); a party is its music
  if (LOOP) makeMusic(); else if (!pace.tv) piece(0).done.then(makeMusic); else piece(0);
  let exportSoundPromise = null;
  function makeExportSound() {
    return (exportSoundPromise ??= (async () => {
      const voiceBuf = await makeVoice().catch(() => null), loop = await makeMusic();
      if (!voiceBuf) return null;
      if (!loop) return (soundBuf = voiceBuf);
      const off2 = new OfflineAudioContext(1, voiceBuf.length, SR), v = off2.createBufferSource();
      v.buffer = voiceBuf; v.connect(off2.destination); v.start(0);
      window.LessonMusic.mix(off2, off2.destination, loop, { duration: voiceBuf.duration, volume: MUSIC.volume ?? 0.3, spans: SPEECH });
      return (soundBuf = await off2.startRendering());
    })());
  }

  // ───────── the clock ─────────
  let t = 0, playing = false, waiting = null, waitStart = 0, mode = "play", cc = true, tags = !document.body.classList.contains("app");
  // Two ways to play: "play" (the child answers every question) and "watch" (the questions in the lesson answer
  // themselves; only the "Let's remember" quiz at the end waits for the child, and "Skip quiz" jumps past it).
  let quizSkipped = false;
  const inQuiz = () => TL.recapAt != null && t >= TL.recapAt - 0.01;
  const live = () => mode === "play" || (mode === "watch" && !quizSkipped && inQuiz());
  const waitsFor = (s) => mode === "play" || (mode === "watch" && !quizSkipped && !!s.ask.recapOf);
  let answered = new Set(), wrongs = new Map(), firstTry = new Map(), note = null, hover = null, lastHits = [];
  // Where each question's cards sit, shuffled for every play-through, so a child who plays again has to know the answer
  // and not just where it was. The MP4 keeps the script's order.
  let orders = new Map();
  const order = (a, n) => {
    if (!orders.has(a)) { const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } orders.set(a, p); }
    return orders.get(a);
  };
  let actx = null, src = null, at0 = 0, t0 = 0, perf0 = 0;
  const misses = [];
  // src: this stretch of talking: { on: its clock runs, next: the next piece to line up, on_: the pieces playing }. The clock stands still until the first piece is there.
  function startAudio(from) {
    stopAudio();
    t0 = from; perf0 = performance.now() / 1000; if (!actx) return;
    const run = (src = { on: false, next: secAt(from), nodes: new Set(), late: null }), back = pieces_.get(run.next - 1);
    piece(run.next).done.then(() => {
      if (src !== run) return;
      at0 = actx.currentTime; run.on = true; if (back?.buf) line(run, back.buf, TL.sections[run.next - 1].t0);   // what still rings from the section before
      feed(run);
    });
  }
  function line(run, buf, z) {
    const at = z - (t0 + actx.currentTime - at0); if (-at >= buf.duration) return;
    const n = actx.createBufferSource(); n.buffer = buf; n.connect(actx.destination); n.onended = () => run.nodes.delete(n); run.nodes.add(n);
    if (at > 0) n.start(actx.currentTime + at); else n.start(0, -at);
  }
  /** Lines up the pieces that start in the next seconds, and gets the ones after them ready. */
  function feed(run) {
    const now = clockNow();
    while (run.next <= LASTP) {
      const i = run.next, z = i ? TL.sections[i].t0 : 0; if (z > now + 6) break;
      const p = piece(i); if (!p.ok) { if (now >= z) { t0 = z; startAudio(z); } break; }   // not ready in time (a slow machine): everything waits for it, no word is lost
      run.next++; if (p.buf) line(run, p.buf, z);
    }
    if (run.next <= LASTP) piece(run.next);
    for (const k of pieces_.keys()) if (k < run.next - 3 || k > run.next + 3) pieces_.delete(k);
  }
  function stopAudio() { if (!src) return; const run = src; src = null; for (const n of run.nodes) { try { n.stop(); } catch (e) {} n.disconnect(); } }
  // the music, live: its own loop that keeps going through questions; only pause (or the end) stops it
  let mus = null, musGain = null, musAt = -1;
  function startMusic() {
    if (mus || !actx || !musicLoop) return;
    const buf = actx.createBuffer(2, musicLoop.channels[0].length, musicLoop.sampleRate);
    musicLoop.channels.forEach((d, ch) => buf.getChannelData(ch).set(d));
    musAt = -1; musGain = actx.createGain(); musGain.gain.setValueAtTime(0, actx.currentTime); musGain.connect(actx.destination);
    mus = actx.createBufferSource(); mus.buffer = buf; mus.loop = true; mus.connect(musGain);
    mus.start(0, intoMusic());
  }
  function stopMusic() { if (mus) { try { mus.stop(); } catch (e) {} mus.disconnect(); mus = null; musGain = null; } }
  function duckMusic() {                                                // under the voice while words are spoken, up a little between
    if (!musGain) return;
    const v = (MUSIC.volume ?? 0.3) * (speaking(t) && !waiting ? 1 : MUSIC.lift ?? 1.5);
    if (v === musAt) return; musAt = v;                                 // only when it changes: one a picture piled up by the thousand (scratchy on his iPad, Jan 2)
    musGain.gain.setTargetAtTime(v, actx.currentTime, 0.25);
  }
  // How much of the lesson was really played (in pieces of 5 seconds, up to the quiz), so Watch & Sing can tell watching from skipping to the
  // end. Kept on the device, so a lesson watched in two sittings counts too.
  const PIECE = 5, seenKey = "lesson3d-seen:" + (LESSON.slug || LESSON.id || LESSON.title || ""), pieces = Math.max(1, Math.floor((TL.recapAt ?? TL.duration) / PIECE));
  let seenSet = new Set(); try { seenSet = new Set((localStorage.getItem(seenKey) || "").split(",").filter(Boolean).map(Number)); } catch (e) {}
  const see = () => { const k = Math.floor(t / PIECE); if (LOOP || k >= pieces || seenSet.has(k)) return; seenSet.add(k); try { localStorage.setItem(seenKey, [...seenSet].join(",")); } catch (e) {} };
  const seenPart = () => Math.min(1, [...seenSet].filter((k) => k < pieces).length / pieces);
  const clockNow = () => src ? t0 + (src.on ? actx.currentTime - at0 : 0) : t0 + (performance.now() / 1000 - perf0);
  async function play() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (actx && actx.state === "suspended") actx.resume().catch(() => {});
    const again = t >= TL.duration - 0.05, p = piece(again ? 0 : secAt(t));
    if (!p.ok) { const pb = document.getElementById("play"), was = pb && pb.textContent; if (pb) pb.textContent = "Getting the sound ready…"; await p.done; if (pb) pb.textContent = was; }   // (a slow phone: say so)
    setTimeout(makeMusic, pace.tv ? 3000 : 0);
    if (again) { t = 0; quizSkipped = false; answered.clear(); wrongs.clear(); firstTry.clear(); orders = new Map(); }
    playing = true; if (!waiting) startAudio(t);
    startMusic();
    ui();
  }
  function pause() { playing = false; stopAudio(); stopMusic(); ui(); }
  function seek(nt) {
    t = clamp(nt, 0, TL.duration); waiting = null;
    for (const s of STEPS) if (s.autoAt > t) { answered.delete(s.id); wrongs.delete(s.id); firstTry.delete(s.id); }
    if (playing) startAudio(t); ui();
    if (LOOP && mus) { stopMusic(); startMusic(); }                     // the dancers and the song stay together
  }
  function answer(step, byChild) {
    if (byChild) firstTry.set(step.id, !wrongs.has(step.id));
    answered.add(step.id); waiting = null; note = null; t = step.autoAt; playing = true; startAudio(t); ui();
  }
  function boop() {                                                     // a soft "not that one"
    if (!actx) return;
    [[392, 0], [311, 0.12]].forEach(([f, d]) => {
      const o = actx.createOscillator(), g = actx.createGain(), t1 = actx.currentTime + d;
      o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t1); g.gain.linearRampToValueAtTime(0.12, t1 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t1 + 0.22);
      o.connect(g); g.connect(actx.destination); o.start(t1); o.stop(t1 + 0.25);
    });
  }
  function wrong(step, key, text) {
    const m = wrongs.get(step.id) || new Map(); m.set(key, performance.now() / 1000); wrongs.set(step.id, m);
    if (text) note = { text, at: performance.now() / 1000 };
    boop();
  }
  function pick(h) {
    if (h.kind === "choice") return h.right ? answer(h.step, true) : wrong(h.step, h.i);
    if (h.kind === "tray") {
      const spec = h.ask.build[h.step.i];
      if (h.id === spec.takes) return answer(h.step, true);
      const tr = h.ask.tray.find((x) => x.id === h.id);
      wrong(h.step, h.id, spec.wrong || (tr && tr.wrong) || "Not that one. Try another!");
    }
  }

  // a tap on the picture: a card or a piece, the thing in the room the ask wants, or play/pause
  const ray = new THREE.Raycaster();
  const toV = (e) => { const r = ov.getBoundingClientRect(); return { x: (e.clientX - r.left) * VW / r.width, y: (e.clientY - r.top) * VW / r.width, r, px: e.clientX - r.left, py: e.clientY - r.top }; };
  const hitAt = (v) => lastHits.find((h) => v.x >= h.x && v.x <= h.x + h.w && v.y >= h.y && v.y <= h.y + h.h);
  ov.addEventListener("pointermove", (e) => { hover = toV(e); ov.style.cursor = hitAt(hover) ? "pointer" : ""; });
  ov.addEventListener("pointerleave", () => { hover = null; });
  ov.addEventListener("pointerdown", (e) => {
    const v = toV(e);
    if (live()) {
      const h = hitAt(v);
      if (h) return pick(h);
      const a = stage.state(t).ask;
      if (a && t < a.autoAt && (waiting || playing)) {
        if (a.kind === "tap") {
          ray.setFromCamera({ x: v.px / v.r.width * 2 - 1, y: -(v.py / v.r.height) * 2 + 1 }, stage.camera);
          const cur = a.steps.find((x) => t < x.autoAt) || a.steps[0], what = tapOf(a, cur);
          const hitBox = stage.target(what), p = project(stage.camera, stage.anchor(what), v.r.width, v.r.height);
          const near = p.ok && Math.hypot(p.x - v.px, p.y - v.py) < Math.max(34, v.r.width * 0.045);   // generous for small fingers
          if ((hitBox && ray.intersectObject(hitBox).length) || near) return answer(cur, true);
        }
        if (waiting) { misses.push({ x: v.x, y: v.y, at: performance.now() / 1000 }); return; }
      }
    }
    playing ? pause() : play();
  });

  // ───────── controls ─────────
  const scrub = $("scrub"), timeEl = $("time"), playBtn = $("play"), bigPlay = $("bigplay"), waitBar = $("waitbar"), waitText = $("waittext");
  const KIND = { tap: "tap", choose: "quiz", build: "build", teach: "teach" };
  const WAIT = { tap: "Waiting for a tap", choose: "Waiting for a pick", teach: "Waiting for a pick", build: "Waiting for the next piece" };
  scrub.max = TL.duration.toFixed(2);
  $("marks").innerHTML = TL.sections.filter((s) => !s.recapOf).map((s) => `<i class="sec" style="left:${(s.t0 / TL.duration * 100).toFixed(2)}%"></i>`).join("")
    + TL.asks.map((a) => `<i class="ask${a.recapOf ? " recap" : ""}" title="${a.recapOf ? "recap" : KIND[a.kind]}" style="left:${(a.waitAt / TL.duration * 100).toFixed(2)}%"></i>`).join("");
  const chips = $("chips");
  chips.innerHTML = TL.sections.filter((s) => !s.recapOf).map((s) => {
    const tag = s.ask ? KIND[s.ask.kind] : s.src.recap === "all" ? "recap" : "";
    return `<button type="button" data-t="${s.t0}" data-id="${s.id}">${s.id}${tag ? ` <b>${tag}</b>` : ""}</button>`;
  }).join("");
  chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) seek(+b.dataset.t); });

  // Sources for parents: each thing the lesson teaches, with the exact words behind it and whether each quote has been
  // matched word for word to its source (check_sources.py). Lesson text only goes in through esc().
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SRC = Object.fromEntries((LESSON.sources || []).map((x) => [x.id, x]));
  const day = (d) => new Date(d + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const quotes = (LESSON.claims || []).flatMap((c) => c.quotes);
  if ($("claims")) {
  const nOk = quotes.filter((q) => q.checked).length;
  $("src-sum").textContent = !quotes.length ? "" : nOk === quotes.length ? `All ${quotes.length} quotes are matched word for word to their sources.`
    : `${nOk} of ${quotes.length} quotes are matched word for word to their sources; ${quotes.length - nOk} ${quotes.length - nOk === 1 ? "is" : "are"} not checked yet.`;
  $("claims").innerHTML = (LESSON.claims || []).map((c) => {
    const first = TL.sections.find((x) => (c.in || []).includes(x.id) && !x.recapOf);
    return `<article class="claim"><h3>${esc(c.says)}</h3>`
      + (first ? `<button class="hear" type="button" data-t="${first.t0}">Hear it in the lesson</button>` : "")
      + c.quotes.map((q) => {
        const src = SRC[q.from] || {}, link = /^https:\/\//.test(src.url || "") ? src.url : null;
        const cite = link ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(q.cite)}</a>` : esc(q.cite);
        const mark = q.checked ? `<span class="ok">✓ matched word for word, ${esc(day(q.checked))}</span>`
          : `<span class="todo">Not checked yet against the book</span>`;
        return `<blockquote><p>“${esc(q.text)}”</p><p class="by">${cite}, ${esc(src.label || "")}. ${mark}</p></blockquote>`;
      }).join("")
      + (c.note ? `<p class="note">${esc(c.note)}</p>` : "") + "</article>";
  }).join("");
  $("claims").addEventListener("click", (e) => {
    const b = e.target.closest(".hear"); if (!b) return;
    seek(+b.dataset.t); $("stage").scrollIntoView({ behavior: "smooth", block: "center" }); if (!playing) play();
  });
  }
  scrub.addEventListener("input", () => seek(+scrub.value));
  playBtn.addEventListener("click", () => (playing ? pause() : play()));
  bigPlay.addEventListener("click", play);
  $("skip").addEventListener("click", () => waiting && answer(waiting, false));
  if ($("skipquiz")) $("skipquiz").addEventListener("click", () => {    // just watching: past the quiz, to the goodbye
    const after = TL.sections.find((x) => x.t0 > TL.recapAt && !x.recapOf && x.src.recap !== "all");
    quizSkipped = true; waiting = null; seek(after ? after.t0 : TL.duration); if (!playing) play();
  });
  $("cc").addEventListener("click", (e) => { cc = !cc; e.currentTarget.setAttribute("aria-pressed", cc); });
  $("tags").addEventListener("click", (e) => { tags = !tags; e.currentTarget.setAttribute("aria-pressed", tags); });
  for (const b of document.querySelectorAll("[data-mode]")) b.addEventListener("click", () => {
    mode = b.dataset.mode; quizSkipped = false;
    try { localStorage.setItem("lesson3d-mode", mode); } catch (e) {}
    for (const x of document.querySelectorAll("[data-mode]")) x.setAttribute("aria-pressed", x === b);
    if (waiting && !waitsFor(waiting)) { waiting = null; if (playing) startAudio(t); }
    ui();
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Escape" || e.key === "GoBack" || e.keyCode === 4) && parent !== window) { try { parent.postMessage({ three: "back" }, location.origin); } catch (x) {} }   // on a TV, Watch & Sing goes back
    if (e.target.closest && e.target.closest("button, input, textarea, select, a")) return;
    if (e.key === " ") { e.preventDefault(); waiting ? answer(waiting, false) : playing ? pause() : play(); return; }
    if (/^Arrow|^Enter$/.test(e.key)) { e.preventDefault(); remote(e.key); return; }
    const n = +e.key, h = n && lastHits.find((x) => x.num === n);   // number keys pick a card
    if (h && live()) pick(h);
  });
  // A TV remote (or a keyboard): the arrows move the highlight from card to card, OK picks it. In a "tap the…" question OK does the tap (there's
  // no pointing on a TV). With no question, OK plays and pauses, left and right go back and on 10 seconds, down goes to the buttons, up comes back.
  const mid = (h) => ({ x: h.x + h.w / 2, y: h.y + h.h / 2 });
  const nextCard = (c, cards, dx, dy) => cards.map((h) => { const m = mid(h), on = (m.x - c.x) * dx + (m.y - c.y) * dy, off = Math.abs((m.x - c.x) * dy) + Math.abs((m.y - c.y) * dx); return { h, on, cost: on + off * 2 }; })
    .filter((x) => x.on > 4).sort((a, b) => a.cost - b.cost)[0]?.h;
  function remote(key) {
    const cards = live() ? [...lastHits].sort((a, b) => a.y - b.y || a.x - b.x) : [], at = hover && cards.length ? hitAt(hover) : null;
    if (key === "Enter") {
      if (at) { const n = answered.size; pick(at); if (answered.size > n) hover = null; return; }          // the next question starts with nothing picked
      if (cards.length) { hover = mid(cards[0]); return; }
      const a = live() && waiting ? stage.state(t).ask : null;
      if (a && a.kind === "tap") return answer(a.steps.find((x) => t < x.autoAt) || a.steps[0], true);
      return playing ? pause() : play();
    }
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key] || [0, 0];
    if (cards.length) {
      if (!at) { hover = mid(cards[0]); return; }
      const c = mid(at), to = dx ? cards[cards.indexOf(at) + dx] : nextCard(c, cards, dx, dy);   // left and right step through the answers in order (his note from his TV, Dec 26)
      if (to) hover = mid(to);
      if (to || waiting) return;                                         // in a question the arrows stay on the cards
    } else if (dx && !waiting) return seek(t + dx * 10);
    if (dy > 0) playBtn.focus();
  }
  const row = () => [...document.querySelectorAll("#skip, #skipquiz, #play, [data-mode], #full, #cc")].filter((b) => b.offsetParent);
  document.addEventListener("keydown", (e) => {
    const list = row(), i = list.indexOf(document.activeElement); if (i < 0 || !/^Arrow/.test(e.key)) return;
    e.preventDefault();
    if (e.key === "ArrowUp") list[i].blur(); else if (e.key === "ArrowLeft") list[Math.max(0, i - 1)].focus(); else if (e.key === "ArrowRight") list[Math.min(list.length - 1, i + 1)].focus();
  }, true);
  const pic = $("pic");                                                // try a real picture in place of the "your picture" card
  if (pic) pic.addEventListener("change", () => {
    const f = pic.files && pic.files[0], name = Object.keys(LESSON.images || {})[0];
    if (!f || !name) return;
    const img = new Image();
    img.onload = () => { IMAGES[name] = img; $("pic-msg").textContent = "Shown on the wall and in the picture card. Nothing is uploaded."; };
    img.onerror = () => { $("pic-msg").textContent = "That file isn't a picture this browser can show."; };
    img.src = URL.createObjectURL(f);
  });
  if (pace.tv) document.addEventListener("visibilitychange", () => { if (actx) document.hidden ? actx.suspend() : actx.resume(); });   // the TV's Home button: the lesson holds its breath (its clock is the sound's)
  let lastSec = null, wasQuiz = false, odd = false;                     // (odd: on a TV the words are redrawn every other picture)
  const quizEnd = TL.recapAt == null ? 0 : Math.max(...TL.sections.filter((x) => x.recapOf).map((x) => x.t1), TL.recapAt);
  const quizOn = () => mode === "watch" && !quizSkipped && inQuiz() && t < quizEnd - 0.2;
  function ui() {
    playBtn.textContent = playing ? "Pause" : t >= TL.duration - 0.05 ? "Play again" : "Play";
    playBtn.setAttribute("aria-label", playBtn.textContent);
    bigPlay.hidden = playing || !!waiting;
    const quiz = quizOn();                                              // just watching: "Skip quiz" stays up for the whole quiz
    waitBar.hidden = !waiting && !quiz;
    waitText.textContent = waiting ? WAIT[waiting.ask.kind] || "Waiting" : "Quiz time";
    $("skip").hidden = !waiting;
    if ($("skipquiz")) $("skipquiz").hidden = !quiz;
    wasQuiz = quiz;
  }

  // ───────── the loop ─────────
  function frame(nowMs) {
    requestAnimationFrame(frame);
    if (!pace.ready(nowMs, stage.scene)) return;
    const now = nowMs / 1000, w0 = performance.now(); if (src?.on) feed(src);
    if (MUSIC && mus) duckMusic();
    if (playing && !waiting) {
      let nt = clockNow();
      for (const s of STEPS) {
        if (waitsFor(s) && !answered.has(s.id) && t < s.waitAt && nt >= s.waitAt) { nt = s.waitAt; waiting = s; waitStart = now; stopAudio(); ui(); break; }
      }
      if (LOOP && nt >= LOOP.t1) { const d = LOOP.t1 - LOOP.t0, n = Math.floor((nt - LOOP.t0) / d) * d; nt -= n; t0 -= n; }   // round again: the clock and the music just go on
      if (nt >= TL.duration) {
        nt = TL.duration; playing = false; stopAudio(); if (musGain) musGain.gain.setTargetAtTime(0, actx.currentTime, 0.8); setTimeout(stopMusic, 4000); ui();
        // the end: tell the page around it (Watch & Sing) how many questions the child got right the first time
        if (parent !== window) try {                                   // (just watching: only the quiz at the end counts; skipped, none)
          const mine = STEPS.filter(waitsFor), right = mine.filter((s) => firstTry.get(s.id)).length;
          const seen = seenPart(); if (seen >= 0.8) try { seenSet.clear(); localStorage.removeItem(seenKey); } catch (e) {}
          parent.postMessage({ three: "end", total: mine.length, right, seen, mode }, location.origin);
        } catch (e) {}
      }
      t = nt; if (parent !== window) see();
    }
    if (quizOn() !== wasQuiz) ui();
    const st = stage.update(t, now), w1 = performance.now();
    renderer.render(stage.scene, stage.camera); pace.took(w1 - w0, performance.now() - w1);
    if (!pace.tv || (odd = !odd) || waiting) lastHits = drawOverlay(octx, st, t, { VW, scale, camera: stage.camera, stageRef: stage, cc, tags, live: live(),
      waiting, waitedFor: waiting ? now - waitStart : -1, misses, now: performance.now() / 1000, wrongs, firstTry, note, hover, hits: [], order: live() ? order : null });
    if (document.activeElement !== scrub) scrub.value = t.toFixed(2);
    timeEl.textContent = `${fmt(t)} / ${fmt(TL.duration)}`;
    if (st.section.id !== lastSec) {
      lastSec = st.section.id;
      const id = st.section.recapOf ? TL.sections.find((s) => s.src.recap === "all").id : lastSec;
      for (const b of chips.children) b.setAttribute("aria-current", b.dataset.id === id);
    }
  }
  // the thumbnail (page with class "poster", studio /three?poster=1): the title card, a moment in, nothing else on top
  if (document.body.classList.contains("poster")) t = Math.min(1.5, TL.duration);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(frame));
  try {                                                                 // the family's last choice (Play along / Just watch)
    const m = localStorage.getItem("lesson3d-mode"), b = m && document.querySelector(`[data-mode="${m}"]`);
    if (b && !document.body.classList.contains("export") && !document.body.classList.contains("poster")) { mode = m; for (const x of document.querySelectorAll("[data-mode]")) x.setAttribute("aria-pressed", x === b); }
  } catch (e) {}
  ui();
  window.LessonPlayer = { get t() { return t; }, get waiting() { return waiting; }, get hits() { return lastHits; }, stage, steps: STEPS, sections: TL.sections,
    // for the studio's video export (three/export.js): the same overlay and sound, drawn frame by frame
    lesson: LESSON, timeline: TL, images: IMAGES, drawOverlay, newCanvas, sampleRate: SR, pause: () => pause(),
    voice: () => makeExportSound() };

  // ───────── sizes ─────────
  const spoken = TL.sections.reduce((s, x) => s + x.spoken, 0);
  const kb = (n) => n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;
  if ($("sz-lesson")) {
  $("sz-lesson").textContent = kb(new Blob([JSON.stringify(LESSON)]).size);
  $("sz-voice").textContent = kb((LESSON.voice && LESSON.voice.bytes) || spoken * 6000);
  $("sz-video").textContent = kb(TL.duration * 2.5e6 / 8);               // the same minutes as a 720p video
  $("sz-dur").textContent = fmt(TL.duration);
  }

  // ───────── save as MP4 (WebCodecs + mp4-muxer, all in this browser) ─────────
  if ($("export")) {
  const exBtn = $("export"), exMsg = $("ex-msg"), exBar = $("ex-bar"), exSave = $("ex-save"), exCancel = $("ex-cancel"), exVideo = $("ex-video");
  let downloads = null, cancel = false, lastBlob = null;
  (async () => { try { downloads = window.claude && window.claude.use ? await window.claude.use("downloads") : null; } catch (e) { downloads = null; } })();
  const loadScript = (url) => new Promise((ok, no) => { if (window.Mp4Muxer) return ok(); const s = document.createElement("script"); s.src = url; s.onload = ok; s.onerror = () => no(new Error("The video library didn't load.")); document.head.append(s); });
  const say = (m) => { exMsg.textContent = m; };

  exBtn.addEventListener("click", async () => {
    if (!("VideoEncoder" in window) || !("VideoFrame" in window)) return say("This browser can't make video files. Chrome or Edge on a computer can, and so can the Mac route in the plan.");
    exBtn.disabled = true; exCancel.hidden = false; exSave.hidden = true; exVideo.hidden = true; cancel = false;
    const W = 1280, H = 720, FPS = 30, N = Math.ceil(TL.duration * FPS);
    let xr = null;
    try {
      say("Getting ready…");
      await loadScript("https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.js");
      await makeExportSound();
      let vcfg = null;
      for (const codec of ["avc1.42001f", "avc1.4d401f", "avc1.640028"]) {
        const cfg = { codec, width: W, height: H, bitrate: 3_000_000, framerate: FPS, avc: { format: "avc" } };
        if ((await VideoEncoder.isConfigSupported(cfg).catch(() => ({}))).supported) { vcfg = cfg; break; }
      }
      if (!vcfg) throw new Error("This browser can't make H.264 video.");
      let acfg = null;
      if ("AudioEncoder" in window && soundBuf) for (const cfg of [{ codec: "mp4a.40.2", sampleRate: SR, numberOfChannels: 1, bitrate: 96000 }, { codec: "opus", sampleRate: SR, numberOfChannels: 1, bitrate: 64000 }]) {
        if ((await AudioEncoder.isConfigSupported(cfg).catch(() => ({}))).supported) { acfg = cfg; break; }
      }
      const muxer = new Mp4Muxer.Muxer({
        target: new Mp4Muxer.ArrayBufferTarget(), fastStart: "in-memory", firstTimestampBehavior: "offset",
        video: { codec: "avc", width: W, height: H, frameRate: FPS },
        audio: acfg ? { codec: acfg.codec === "opus" ? "opus" : "aac", numberOfChannels: 1, sampleRate: SR } : undefined,
      });
      let fail = null;
      const venc = new VideoEncoder({ output: (ch, meta) => muxer.addVideoChunk(ch, meta), error: (e) => { fail = e; } });
      venc.configure(vcfg);
      // a second, hidden stage at 1280×720: the clock runs straight through, frame by frame, every ask answering itself
      const xc = newCanvas(W, H);
      xr = new THREE.WebGLRenderer({ canvas: xc, antialias: true, preserveDrawingBuffer: true });
      xr.setPixelRatio(1); xr.setSize(W, H, false); xr.shadowMap.enabled = true; xr.shadowMap.type = THREE.PCFSoftShadowMap;
      const xs = LessonCore.buildStage(THREE, LESSON, { images: IMAGES, makeCanvas: newCanvas });
      xs.camera.aspect = W / H; xs.camera.updateProjectionMatrix();
      const comp = newCanvas(W, H), cc2 = comp.getContext("2d");
      const ov = newCanvas(W, H), ov2 = ov.getContext("2d");               // drawOverlay clears its canvas first, so the words get their own
      for (let i = 0; i < N; i++) {
        if (cancel) throw new Error("cancelled");
        if (fail) throw fail;
        const ft = i / FPS, st = xs.update(ft, ft);
        xr.render(xs.scene, xs.camera);
        cc2.drawImage(xc, 0, 0);
        drawOverlay(ov2, st, ft, { VW: W, scale: 1, camera: xs.camera, stageRef: xs, cc: true, tags: false, live: false, now: ft });
        cc2.drawImage(ov, 0, 0);
        const vf = new VideoFrame(comp, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        venc.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
        while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 4));
        if (i % 6 === 0) { exBar.value = i / N * 0.95; say(`Drawing frame ${i} of ${N}`); await new Promise((r) => setTimeout(r, 0)); }
      }
      await venc.flush(); venc.close();
      if (acfg) {
        say("Adding the sound…");
        const aenc = new AudioEncoder({ output: (ch, meta) => muxer.addAudioChunk(ch, meta), error: (e) => { fail = e; } });
        aenc.configure(acfg);
        const data = soundBuf.getChannelData(0), step = 4800, end = Math.min(data.length, Math.ceil(TL.duration * SR));
        for (let i = 0; i < end; i += step) {
          const n = Math.min(step, end - i);
          const ad = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: n, numberOfChannels: 1, timestamp: Math.round(i / SR * 1e6), data: data.slice(i, i + n) });
          aenc.encode(ad); ad.close();
        }
        await aenc.flush(); aenc.close();
        if (fail) throw fail;
      }
      muxer.finalize();
      lastBlob = new Blob([muxer.target.buffer], { type: "video/mp4" });
      exBar.value = 1;
      say(`Done: ${fmt(TL.duration)} of 720p video, ${kb(lastBlob.size)}${acfg ? (acfg.codec === "opus" ? ", sound in Opus (this browser had no AAC; some TVs won't play it)" : "") : ", no sound (this browser can't encode audio)"}.`);
      try { exVideo.src = URL.createObjectURL(lastBlob); exVideo.hidden = false; exVideo.onerror = () => { exVideo.hidden = true; }; } catch (e) {}
      exSave.hidden = !downloads;
      if (!downloads) say(exMsg.textContent + " Saving files isn't available in this view.");
    } catch (e) {
      exBar.value = 0;
      say(e.message === "cancelled" ? "Stopped." : `That didn't work: ${e.message || e}`);
    } finally {
      if (xr) { xr.dispose(); xr.forceContextLoss(); }
      exBtn.disabled = false; exCancel.hidden = true;
    }
  });
  exCancel.addEventListener("click", () => { cancel = true; });
  exSave.addEventListener("click", async () => {
    if (!downloads || !lastBlob) return;
    try { await downloads.save({ filename: `${LESSON.slug}-sample.mp4`, data: lastBlob }); say("Saved."); }
    catch (e) {
      const code = e && e.code;
      if (code === "declined") say("Not saved.");
      else if (code === "rate_limited") say("A save is already waiting for you. Try again in a moment.");
      else if (code === "host_unavailable") { exSave.hidden = true; say("This app can't save files. Open the page in a browser on a computer to save it."); }
      else { exSave.hidden = true; say("Saving files isn't available in this view."); }
    }
  });
  }
}
