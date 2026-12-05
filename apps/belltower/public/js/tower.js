// What you see while you ring: the town and belfry up top (windows light up, doves fly, families walk to church),
// the lanes in the middle (ropes with lights sliding down, the staff with notes sliding in, the wooden board), and the
// row of bells at the bottom, big and low on the left, small and high on the right. Plain DOM, SVG and one canvas.
// Every prop here (bells, ropes, board, belfry, town) is made in code; people are only small stand-in silhouettes.
import { colorOf, nameOf, staffPos, ledgers } from "./notes.js";
import { BOARD } from "./floors.js";

const BRONZE = "#b9863a", INK = "#1f1a2e";
/** Two hex colors mixed (t of the first), as a plain hex color: older tablets don't know color-mix() in SVG or canvas. */
export function mix(a, b, t) {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `#${x.map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, "0")).join("")}`;
}
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="];
const svgBell = (fill, rim) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6c5 0 8 3 8 7v3c13 3 20 15 21 32 1 17 4 26 12 32v6H9v-6c8-6 11-15 12-32 1-17 8-29 21-32v-3c0-4 3-7 8-7z" fill="${fill}" stroke="${rim}" stroke-width="3"/><path d="M14 80h72" stroke="rgb(255 255 255 / .45)" stroke-width="4"/><path d="M34 30c-4 8-5 22-5 34" stroke="rgb(255 255 255 / .4)" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="50" cy="91" r="7" fill="${rim}"/></svg>`;

/** The town at the top: a belfry with the season's banner, houses whose windows light up, room for doves. */
function townSvg(hex) {
  const houses = [[4, 52, 26, 30], [32, 58, 22, 24], [124, 54, 26, 28], [154, 60, 20, 22], [176, 50, 22, 32]];
  let wins = "";
  let k = 0;
  for (const [x, y, w, h] of houses) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) wins += `<rect class="win" data-win="${k++}" x="${x + 4 + i * (w / 2 - 2)}" y="${y + 5 + j * 10}" width="${w / 2 - 6}" height="6" rx="1"/>`;
  return `<svg viewBox="0 0 200 84" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    ${houses.map(([x, y, w, h]) => `<path d="M${x} ${y}h${w}v${h}H${x}z" class="house"/><path d="M${x - 2} ${y}l${w / 2 + 2} -9 ${w / 2 + 2} 9z" class="roof"/>`).join("")}
    <path d="M78 84V34h44v50z" class="tower"/><path d="M84 34V16h32v18z" class="belfry"/><path d="M82 16l18-14 18 14z" class="roof"/>
    <path d="M90 32v-11a10 10 0 0 1 20 0v11z" class="arch"/><path d="M100 2v-2" stroke="#3a2a14"/>
    <path d="M118 22h10l-3 4 3 4h-10z" fill="${hex}" class="banner"/>
    <circle cx="100" cy="48" r="7" class="clockface"/><path d="M100 48v-5M100 48h3" stroke="#3a2a14" stroke-width="1.2"/>
    <path d="M93 84v-14a7 7 0 0 1 14 0v14z" class="door"/>
    ${wins}
  </svg>`;
}

export function mountTower(app, { title, cy, ringer, portrait, onTap, onRelease, onSkip }) {
  app.innerHTML = `
    <section class="bt-play" style="--season:${cy.hex}">
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="bt-label"><b data-title>${title}</b><span data-part></span></div>
        <div class="score"><div class="score-row"><b data-score>0</b><span data-mult class="streak"></span></div><span class="combo-bar"><i data-streakbar></i></span></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="town" data-town>${townSvg(cy.hex)}<div class="doves" data-doves></div><span class="people" data-people>⛪ 0</span></div>
      <div class="lanes" data-lanes><canvas></canvas><div class="row-strip" data-row></div><div class="cue" data-cue></div></div>
      <div class="bells" data-bells></div>
      <div class="bubble bt-bubble" aria-live="polite">${portrait ? `<img class="ringer-face" src="${portrait}" alt="">` : `<span class="mascot" aria-hidden="true">${ringer.icon}</span>`}<p class="say"></p></div>
      <div class="pops" aria-hidden="true"></div>
      <div class="turn-hint" data-turn hidden>↻ Turn your phone sideways for bigger bells</div>
    </section>`;
  const $ = (s) => app.querySelector(s);
  const root = $(".bt-play"), lanes = $("[data-lanes]"), canvas = lanes.querySelector("canvas"), g = canvas.getContext("2d");
  const bellsEl = $("[data-bells]"), popsEl = $(".pops"), say = $(".say");
  let bells = [], els = new Map(), look = { names: false, color: true, pads: false }, revealed = new Set();
  let W = 0, H = 0, dpr = 1;

  const fit = () => {
    const r = lanes.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    $("[data-turn]").hidden = !(bells.length > 8 && innerWidth < innerHeight && innerWidth < 600);
  };
  const ro = new ResizeObserver(fit); ro.observe(lanes);

  // ── the bells ──
  function hang(list, opts = {}) {
    bells = list.slice().sort((a, b) => a - b);
    look = { names: !!opts.names, reveal: opts.names === "reveal", color: opts.color !== false, soft: !!opts.soft, pads: !!opts.pads };
    if (!look.reveal) revealed = new Set();
    root.dataset.n = bells.length;
    const lo = bells[0], board = bells[0] === BOARD;
    bellsEl.innerHTML = bells.map((d, i) => {
      if (board) return `<button type="button" class="board-btn" data-d="${d}" aria-label="The wooden board"><span class="plank"></span><span class="bell-name">tap</span></button>`;
      const color = look.color ? colorOf(d) : look.soft ? mix(colorOf(d), BRONZE, 0.4) : BRONZE;
      const size = Math.max(0.55, 1 - (d - lo) * 0.045);
      const name = !look.names ? "" : look.reveal && !revealed.has(d) ? "?" : nameOf(d);
      if (look.pads) return `<button type="button" class="pad" data-d="${d}" style="--c:${colorOf(d)}" aria-label="${nameOf(d)}"><i></i><span class="bell-name">${nameOf(d)}</span><kbd>${KEYS[i] ?? ""}</kbd></button>`;
      return `<button type="button" class="bell" data-d="${d}" style="--size:${size};--c:${color}" aria-label="${nameOf(d)} bell"><span class="bell-svg">${svgBell(color, look.color ? "rgb(0 0 0 / .28)" : "#6b4a1d")}</span><span class="bell-name">${name}</span><kbd>${KEYS[i] ?? ""}</kbd></button>`;
    }).join("");
    els = new Map([...bellsEl.querySelectorAll("[data-d]")].map((b) => [Number(b.dataset.d), b]));
    for (const [d, b] of els) {
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); onTap(d, e); });
      const up = (e) => onRelease?.(d, e);
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
    }
    fit();
  }
  const reveal = (d) => {
    if (!look.reveal || revealed.has(d)) return false;
    revealed.add(d);
    const n = els.get(d)?.querySelector(".bell-name");
    if (n) { n.textContent = nameOf(d); n.classList.add("new-name"); }
    return true;
  };
  const swing = (d, cls = "swing") => {
    const b = els.get(d); if (!b) return;
    b.classList.remove("swing", "swing-soft"); void b.offsetWidth; b.classList.add(cls);
  };
  const glow = (d, on, cls = "lit") => els.get(d)?.classList.toggle(cls, on);
  const clearGlow = (cls = "lit") => els.forEach((b) => b.classList.remove(cls));
  const held = (d, on) => els.get(d)?.classList.toggle("held", on);
  const bellAt = (x) => { const i = Math.floor((x / W) * bells.length); return bells[Math.max(0, Math.min(bells.length - 1, i))]; };

  // taps anywhere in a bell's column (ropes, board, pads) ring it too
  lanes.addEventListener("pointerdown", (e) => {
    if (!lanes.dataset.cols) return;
    e.preventDefault();
    const r = lanes.getBoundingClientRect(), d = bellAt(e.clientX - r.left);
    lanes.setPointerCapture?.(e.pointerId); lanes.dataset.held = d;
    onTap(d, e);
  });
  const laneUp = (e) => { if (lanes.dataset.held !== undefined) { onRelease?.(Number(lanes.dataset.held), e); delete lanes.dataset.held; } };
  lanes.addEventListener("pointerup", laneUp); lanes.addEventListener("pointercancel", laneUp);
  const down = new Set();
  const onKey = (e) => {
    const i = KEYS.indexOf(e.key);
    if (i < 0 || i >= bells.length || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (e.type === "keydown") { if (down.has(i)) return; down.add(i); onTap(bells[i], e); }
    else { down.delete(i); onRelease?.(bells[i], e); }
  };
  addEventListener("keydown", onKey); addEventListener("keyup", onKey);
  $(".bt-bubble").addEventListener("click", () => onSkip?.());

  // ── words, pops, the town ──
  const setPart = (t) => { $("[data-part]").textContent = t ? ` · ${t}` : ""; };
  const speakLine = (t) => { say.textContent = t; };
  const setScore = (st, mult, feast) => {
    $("[data-score]").textContent = st.score;
    $("[data-mult]").textContent = mult > 1 ? `×${mult}` : "";
    $("[data-streakbar]").style.width = `${((st.streak % 4) / 4) * 100}%`;
    root.classList.toggle("feast", !!feast);
    $("[data-people]").textContent = `⛪ ${st.people}`;
    const lit = Math.min(20, Math.floor(st.people / 3));
    app.querySelectorAll("[data-win]").forEach((w) => w.classList.toggle("on", Number(w.dataset.win) < lit));
  };
  const pop = (text, d = null, cls = "") => {
    const anchor = d !== null && els.get(d) ? els.get(d) : lanes;
    const r = anchor.getBoundingClientRect(), el = document.createElement("div");
    el.className = `pop ${cls}`; el.textContent = text;
    el.style.left = `${r.left + r.width / 2}px`; el.style.top = `${r.top + (d !== null ? 0 : r.height * 0.45)}px`;
    popsEl.append(el); setTimeout(() => el.remove(), 1100);
  };
  const dove = () => {
    const el = document.createElement("span");
    el.className = "dove"; el.textContent = "🕊️"; el.style.setProperty("--dy", `${-10 - Math.random() * 30}px`);
    el.style.left = `${48 + Math.random() * 4}%`;
    $("[data-doves]").append(el); setTimeout(() => el.remove(), 2600);
  };
  const storm = (on) => root.classList.toggle("storm", on);
  const cue = (t, cls = "") => { const c = $("[data-cue]"); c.textContent = t ?? ""; c.className = `cue ${cls}`; };
  const row = (html) => { $("[data-row]").innerHTML = html ?? ""; };

  // ── the lanes: one drawing per frame ──
  function draw(f) {
    g.clearRect(0, 0, W, H);
    lanes.dataset.cols = f && ["ropes", "board", "hold"].includes(f.style) ? "1" : "";
    if (!f) return;
    if (f.style === "staff" || f.style === "color" || f.style === "ink") return drawStaff(f);
    const n = bells.length, cw = W / n, hitY = H - 10;
    const look = Math.max(1.3, f.look);
    // ropes (or the board's lane, or the pads' lanes)
    for (let i = 0; i < n; i++) {
      const x = cw * (i + 0.5);
      if (f.style === "board") { g.fillStyle = "rgb(120 80 40 / .12)"; g.fillRect(x - cw * 0.3, 0, cw * 0.6, H); continue; }
      if (f.style === "hold") { g.fillStyle = "rgb(255 255 255 / .06)"; g.fillRect(i * cw + 3, 0, cw - 6, H); continue; }
      g.strokeStyle = "rgb(214 190 150 / .8)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, hitY); g.stroke();
      const sally = hitY - 46; // the striped grip ("sally") near the bottom of each rope
      for (let k = 0; k < 6; k++) { g.fillStyle = ["#c0392b", "#f4efe2", "#2a5fb0"][k % 3]; g.fillRect(x - 5, sally + k * 6, 10, 6); }
    }
    if (f.staff === "faint") drawFaintStaff();
    g.strokeStyle = "rgb(255 255 255 / .55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, hitY); g.lineTo(W, hitY); g.stroke();
    for (const nt of f.notes) {
      if (nt.state === "hit" && !(f.style === "hold" && nt.holding)) continue;
      const dt = nt.t - f.time;
      const i = bells.indexOf(nt.d);
      if (i < 0 || dt > look || dt + nt.dur < -0.4) continue;
      const x = cw * (i + 0.5), y = hitY - (dt / look) * hitY;
      if (f.style === "hold") {
        const len = Math.max(14, (nt.dur / look) * hitY), top = y - len;
        g.globalAlpha = nt.state === "miss" ? 0.25 : 1;
        g.fillStyle = colorOf(nt.d); roundRect(i * cw + 8, top, cw - 16, len, 10); g.fill();
        if (nt.holding) { g.fillStyle = "rgb(255 255 255 / .45)"; roundRect(i * cw + 8, Math.max(top, hitY - 6) , cw - 16, Math.min(len, hitY - top), 10); g.fill(); }
        g.globalAlpha = 1; continue;
      }
      g.globalAlpha = nt.state === "miss" ? 0.25 : nt.hidden ? (f.showHidden ? 0.28 : 0) : 1;
      if (nt.hidden && !f.showHidden && dt < look) { g.globalAlpha = 0.9; g.fillStyle = "#fff"; g.font = "800 20px system-ui"; g.textAlign = "center"; g.fillText("?", W / 2, Math.min(y, hitY - 20)); g.globalAlpha = 1; continue; }
      if (nt.grace) drawStar(x, y, 13); else if (f.style === "board") drawKnock(x, y, cw); else drawBall(x, y, colorOf(nt.d), nt.beats >= 2 ? 17 : 14);
      g.globalAlpha = 1;
    }
    if (f.glowAhead) clearGlow("ahead");
    if (f.glowAhead) for (const nt of f.notes) if (!nt.state && !nt.grace && nt.t - f.time < f.beat * 1.2 && nt.t - f.time > 0) glow(nt.d, true, "ahead");
  }
  function drawFaintStaff() {
    g.strokeStyle = "rgb(60 40 20 / .14)"; g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const y = H * 0.18 + k * 12; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  }
  function drawBall(x, y, c, r) {
    const grd = g.createRadialGradient(x - r / 3, y - r / 3, 2, x, y, r * 1.6);
    grd.addColorStop(0, "#fff"); grd.addColorStop(0.35, c); grd.addColorStop(1, "rgb(0 0 0 / 0)");
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill();
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  function drawStar(x, y, r) {
    g.fillStyle = "#ffd24c"; g.strokeStyle = "#b88200"; g.lineWidth = 2; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke();
  }
  function drawKnock(x, y, cw) { g.fillStyle = "#8a5a2b"; roundRect(x - cw * 0.22, y - 8, cw * 0.44, 16, 8); g.fill(); g.fillStyle = "#c48a4a"; roundRect(x - cw * 0.18, y - 6, cw * 0.36, 5, 3); g.fill(); }
  function roundRect(x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

  // the staff: five lines, a "do" tag, notes sliding in from the right to the reading line
  function drawStaff(f) {
    const ink = f.style === "ink";
    const ds = f.notes.map((n) => n.d).filter((d) => d !== null);
    const topPos = Math.max(8, ...ds.map(staffPos)) + 2, botPos = Math.min(-2, ...ds.map(staffPos)) - 2;
    const s = Math.min(26, (H - 8) / ((topPos - botPos) / 2)); // s = the gap between two staff lines
    const bottom = 4 + topPos * (s / 2); // y of the bottom line (staffPos 0)
    const yOf = (d) => bottom - staffPos(d) * (s / 2);
    const hi = Math.max(...ds), lo = Math.min(...ds);
    const playX = 74, look = Math.max(2, f.look * 1.25), right = W - 12;
    g.fillStyle = ink ? "rgb(255 250 238 / .96)" : "rgb(255 250 238 / .9)"; roundRect(6, 2, W - 12, H - 4, 14); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) { const y = bottom - k * s; g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
    // the "do" tag: where do sits on this staff
    g.fillStyle = ink ? INK : colorOf(0); g.font = `800 ${Math.round(s * 0.62)}px system-ui`; g.textAlign = "left"; g.fillText("do", 18, yOf(0) + s * 0.22);
    g.strokeStyle = INK; g.beginPath(); g.moveTo(44, yOf(0)); g.lineTo(58, yOf(0)); g.stroke();
    // the reading line
    g.fillStyle = "rgb(255 196 40 / .35)"; g.fillRect(playX - s * 0.7, Math.min(yOf(hi), bottom - 4 * s) - s, s * 1.4, Math.max(yOf(lo), bottom) - Math.min(yOf(hi), bottom - 4 * s) + 2 * s);
    for (const nt of f.notes) {
      if (nt.state === "hit") continue;
      const dt = nt.t - f.time;
      if (dt > look || dt < -0.35) continue;
      const x = playX + (dt / look) * (right - playX), y = yOf(nt.d);
      if (nt.grace) { drawStar(x, y, s * 0.5); continue; }
      g.globalAlpha = nt.state === "miss" ? 0.25 : nt.hidden ? (f.showHidden ? 0.3 : 0) : 1;
      if (nt.hidden && !f.showHidden) { g.globalAlpha = 1; g.fillStyle = INK; g.font = `800 ${Math.round(s)}px system-ui`; g.textAlign = "center"; g.fillText("?", x, bottom - s * 1.5); continue; }
      g.strokeStyle = INK; g.lineWidth = 1.4;
      for (const ly of ledgers(nt.d)) { const yy = bottom - ly * (s / 2); g.beginPath(); g.moveTo(x - s * 0.85, yy); g.lineTo(x + s * 0.85, yy); g.stroke(); }
      const c = ink ? (f.soft ? mix(colorOf(nt.d), INK, 0.45) : INK) : colorOf(nt.d);
      const open = nt.beats >= 2;
      g.save(); g.translate(x, y); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.44, 0, 0, 7);
      if (open) { g.lineWidth = s * 0.22; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); }
      g.restore();
      if (nt.beats < 4) { // a stem: up for low notes, down for high ones
        const up = staffPos(nt.d) < 4; g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath();
        g.moveTo(x + (up ? s * 0.56 : -s * 0.56), y); g.lineTo(x + (up ? s * 0.56 : -s * 0.56), y + (up ? -3.2 * s : 3.2 * s)); g.stroke();
      }
      g.globalAlpha = 1;
    }
  }

  return {
    hang, reveal, swing, glow, clearGlow, held, setPart, speakLine, setScore, pop, dove, storm, cue, row, draw,
    get bells() { return bells; }, el: root,
    destroy() { ro.disconnect(); removeEventListener("keydown", onKey); removeEventListener("keyup", onKey); },
  };
}
