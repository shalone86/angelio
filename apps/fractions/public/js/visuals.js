// Pictures for the Grade 4 and 5 questions and lesson cards (a question's q.visual). Pure strings, no DOM.

import { shapeSvg, barSvg, fracHtml } from "./draw.js";

const eqCuts = (n) => Array(n).fill(1 / n);
const rowHtml = (label, svg) => `<div class="bar-row"><span class="bar-label">${label}</span>${svg}</div>`;

/** 10 × 10 grid with the first k squares shaded (percent, hundredths). */
export function gridSvg(k) {
  let out = "";
  for (let i = 0; i < 100; i++) {
    const x = 2 + (i % 10) * 11, y = 2 + Math.floor(i / 10) * 11;
    out += `<rect class="cell${i < k ? " on" : ""}" x="${x}" y="${y}" width="10" height="10" rx="1.5"/>`;
  }
  return `<svg class="grid100" viewBox="0 0 114 114" role="img" aria-label="${k} of 100 squares shaded">${out}</svg>`;
}

/** Area model for fraction × fraction: a across (orange), b down (blue), where they cross is darker. */
export function areaSvg(a, b) {
  const W = 240, H = 150, cw = W / a[1], ch = H / b[1];
  let out = "";
  for (let r = 0; r < b[1]; r++) for (let c = 0; c < a[1]; c++) {
    const inA = c < a[0], inB = r < b[0];
    out += `<rect class="ac ${inA && inB ? "both" : inA ? "ona" : inB ? "onb" : ""}" x="${(4 + c * cw).toFixed(2)}" y="${(4 + r * ch).toFixed(2)}" width="${cw.toFixed(2)}" height="${ch.toFixed(2)}"/>`;
  }
  return `<svg class="area" viewBox="0 0 248 158" role="img" aria-label="${a[0]} of ${a[1]} across and ${b[0]} of ${b[1]} down">${out}</svg>`;
}

/** `total` dots in `groups` equal groups, the first `shaded` groups colored. */
export function dotsSvg(total, groups, shaded) {
  const per = total / groups;
  let out = "";
  for (let g = 0; g < groups; g++) for (let j = 0; j < per; j++) {
    out += `<circle class="dot${g < shaded ? " on" : ""}" cx="${14 + g * 26}" cy="${14 + j * 22}" r="8"/>`;
  }
  return `<svg class="dots" viewBox="0 0 ${groups * 26 + 4} ${per * 22 + 6}" role="img" aria-label="${total} dots in ${groups} groups">${out}</svg>`;
}

/** A bar of n parts with the first k shaded, every part cut again into m pieces (the "×m" picture). */
export function cutBarSvg(k, n, m, withCuts = true) {
  const N = n * m, w = 292 / n, sw = 292 / N;
  let paths = "";
  for (let i = 0; i < N; i++) paths += `<path class="part${i < k * m ? " on" : ""}" d="M ${(4 + i * sw).toFixed(2)} 4 h ${sw.toFixed(2)} v 36 h ${(-sw).toFixed(2)} Z"/>`;
  let lines = "";
  if (withCuts) for (let i = 0; i < n; i++) for (let j = 1; j < m; j++) { const x = 4 + i * w + (j * w) / m; lines += `<line class="cut" x1="${x.toFixed(2)}" y1="0" x2="${x.toFixed(2)}" y2="44"/>`; }
  return `<svg class="fbar cutbar" viewBox="0 0 300 44" role="img" aria-label="${k} of ${n} parts, each cut into ${m}">${paths}${lines}</svg>`;
}

/** What a question's picture (q.visual) looks like. */
export function visualHtml(v) {
  if (!v) return "";
  switch (v.kind) {
    case "bars": return `<div class="bars visual">${v.rows.map((r) => rowHtml(fracHtml(r.k, r.n), barSvg(r.k, r.n, r.tone))).join("")}</div>`;
    case "mixed": return `<div class="visual mixed-bars">${Array.from({ length: v.w }, () => barSvg(v.n, v.n)).join("")}${barSvg(v.k, v.n, "b")}</div>`;
    case "groups": return `<div class="visual group-bars">${Array.from({ length: v.times }, () => barSvg(v.k, v.n)).join("")}</div>`;
    case "grid": return `<div class="visual">${gridSvg(v.k)}</div>`;
    case "area": return `<div class="visual">${areaSvg(v.a, v.b)}</div>`;
    case "dots": return `<div class="visual">${dotsSvg(v.total, v.groups, v.shaded)}</div>`;
    case "share": return `<div class="visual share-pies">${Array.from({ length: v.pizzas }, () => shapeSvg({ shape: "circle", cuts: eqCuts(v.kids) }, new Set([0]))).join("")}</div>`;
    case "split": return `<div class="bars visual">${rowHtml(fracHtml(1, v.n), barSvg(1, v.n))}${rowHtml(fracHtml(1, v.n * v.by), barSvg(1, v.n * v.by, "b"))}</div>`;
    case "pack": return `<div class="visual mixed-bars">${Array.from({ length: v.whole }, () => barSvg(v.den, v.den)).join("")}</div>`;
    case "shape": return `<div class="shape-wrap">${shapeSvg({ shape: v.shape, cuts: eqCuts(v.n) }, new Set(v.shaded ?? [...Array(v.k).keys()]))}</div>`;
    default: return "";
  }
}
