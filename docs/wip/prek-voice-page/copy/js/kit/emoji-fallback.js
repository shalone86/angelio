// Old browsers draw newer emoji (2019 and later, like 🪁 🪙 🫏) as empty boxes. On such a browser, this swaps each
// one it can't draw for a small picture from angelio.org/emoji/ (Twemoji, CC-BY 4.0). The emoji stays in the page
// as hidden text, so read-aloud, copying and any code that reads the text still see it. On a browser that draws them
// (every recent phone, tablet and computer) it does nothing at all.
//
// The master copy is kit/emoji-fallback.js; kit/kids.js loads it, so every app and hub page gets it.
// `node tools/emoji-check.mjs` (part of npm test) fails if a page uses a newer emoji with no picture in hub/public/emoji/.

// Code points of emoji added in 2019 or later (Emoji 12+), plus the free spots after them where future emoji go.
export const NEW_RANGES = [[0x1F6D5, 0x1F6DF], [0x1F6ED, 0x1F6EF], [0x1F6FA, 0x1F6FF], [0x1F7D9, 0x1F7FF], [0x1F90C, 0x1F90F],
  [0x1F93F, 0x1F93F], [0x1F971, 0x1F972], [0x1F977, 0x1F979], [0x1F97B, 0x1F97B], [0x1F9A3, 0x1F9AF], [0x1F9BA, 0x1F9BF],
  [0x1F9C3, 0x1F9CF], [0x1FA70, 0x1FAFF]];
const hex = (n) => n.toString(16).toUpperCase();
const NEW_CLASS = NEW_RANGES.map(([a, z]) => (a === z ? `\\u{${hex(a)}}` : `\\u{${hex(a)}}-\\u{${hex(z)}}`)).join("");
const ANY = "\\u{1F000}-\\u{1FAFF}\\u2190-\\u21FF\\u2300-\\u23FF\\u2600-\\u27BF\\u2B00-\\u2BFF\\u2934\\u2935\\u3030\\u303D\\u3297\\u3299";
const PART = `[${ANY}]\\uFE0F?[\\u{1F3FB}-\\u{1F3FF}]?`;
// A joined emoji (🧑‍🌾, 🐻‍❄️: parts glued with an invisible joiner), or one newer emoji with its optional style and skin marks.
export const EMOJI_SOURCE = `(?:${PART}\\u200D)+${PART}|[${NEW_CLASS}]\\uFE0F?[\\u{1F3FB}-\\u{1F3FF}]?`;

// The picture's file name, as Twemoji names it: hex code points joined by "-", without the FE0F style mark
// unless the emoji is a joined one.
export function pictureName(s) {
  const cps = [...s].map((c) => c.codePointAt(0));
  const keep = cps.includes(0x200D) ? cps : cps.filter((c) => c !== 0xFE0F);
  return keep.map((c) => c.toString(16)).join("-");
}

const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "TITLE", "NOSCRIPT", "CANVAS"]);
const HTML_NS = "http://www.w3.org/1999/xhtml";

function start() {
  let re, has;
  try { re = new RegExp(EMOJI_SOURCE, "gu"); has = new RegExp(EMOJI_SOURCE, "u"); } catch { return; } // too old even for this: leave the page as it is

  // Can this browser draw it? Draw it on a small canvas and look for color: an empty box has none. A joined emoji
  // the browser doesn't know comes out as its parts side by side, so it is also too wide.
  const canvas = document.createElement("canvas");
  canvas.width = 72; canvas.height = 36;
  const ctx = canvas.getContext && canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textBaseline = "top";
  const one = ctx.measureText("\u{1F600}").width || 28;
  const known = new Map();
  const canDraw = (s) => {
    if (known.has(s)) return known.get(s);
    let ok = false;
    try {
      if (!(s.includes("‍") && ctx.measureText(s).width > one * 1.3)) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#000";
        ctx.fillText(s, 2, 2);
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] > 40 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 40) { ok = true; break; }
        }
      }
    } catch { ok = true; } // can't tell: leave it alone
    known.set(s, ok);
    return ok;
  };
  // The newest emoji Angelio uses is 🫏 (2022). If this browser draws it, it draws all the others too.
  if (canDraw("\u{1FACF}")) return;

  const style = document.createElement("style");
  style.textContent = ".ang-emoji{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.22em;background:no-repeat center/contain;"
    + "color:transparent!important;-webkit-text-fill-color:transparent;text-shadow:none!important;overflow:hidden;white-space:nowrap;line-height:1.2em;text-align:left}";
  document.head.appendChild(style);

  const missing = new Set(); // pictures that failed to load: show the plain emoji again
  const loaded = new Map();
  const picture = (name) => {
    if (!loaded.has(name)) {
      const img = new Image();
      img.onerror = () => {
        missing.add(name);
        document.querySelectorAll(`.ang-emoji[data-emoji="${name}"]`).forEach((el) => { el.className = ""; el.removeAttribute("style"); });
      };
      img.src = `/emoji/${name}.svg`;
      loaded.set(name, img);
    }
    return `/emoji/${name}.svg`;
  };

  const fix = (node) => {
    const parent = node.parentNode;
    if (!parent || parent.nodeType !== 1 || SKIP.has(parent.nodeName) || parent.namespaceURI !== HTML_NS
      || (parent.classList && parent.classList.contains("ang-emoji")) || parent.isContentEditable) return;
    const text = node.nodeValue;
    if (!text) return;
    re.lastIndex = 0;
    let m, at = 0, cur = node;
    while ((m = re.exec(text))) {
      const s = m[0], name = pictureName(s);
      if (canDraw(s) || missing.has(name)) continue;
      const after = cur.splitText(m.index - at); // cur now ends just before the emoji
      const rest = after.splitText(s.length);
      const span = document.createElement("span");
      span.className = "ang-emoji";
      span.setAttribute("data-emoji", name);
      span.style.backgroundImage = `url("${picture(name)}")`;
      parent.replaceChild(span, after);
      span.appendChild(after);
      cur = rest; at = m.index + s.length;
    }
  };
  const walk = (root) => {
    if (root.nodeType === 3) { if (has.test(root.nodeValue || "")) fix(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const w = document.createTreeWalker(root, 4 /* text */);
    const list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue && has.test(n.nodeValue)) list.push(n);
    list.forEach(fix);
  };

  let queued = new Set(), timer = 0;
  const flush = () => { timer = 0; const q = queued; queued = new Set(); q.forEach(walk); };
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "characterData") queued.add(r.target);
      else r.addedNodes.forEach((n) => queued.add(n));
    }
    if (!timer) timer = setTimeout(flush, 30);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  walk(document.body || document.documentElement);
}

if (typeof document !== "undefined" && typeof window !== "undefined" && !window.__angEmoji) {
  window.__angEmoji = true;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}
