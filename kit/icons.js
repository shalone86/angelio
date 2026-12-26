// Copied to js/icons.js in the learning apps listed in tools/kit-sync.mjs (PICTURE_APPS): change kit/icons.js, then npm run kit-sync.
// Our own pictures and plain icons in place of emoji, swapped as they appear, before the screen is painted (PreK Math's
// js/icons.js, plus the pictures). In a question or a card an emoji becomes its voxel picture (things.js); on a button it
// becomes a plain icon in the style of the front pages (kit/front-look.js ICON).
import { THING_PICS, thing } from "./things.js";

const svg = (d) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PLAY = '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', SAY = '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>';
const HAND = '<path d="M9 13V4.700a1.800 1.800 0 0 1 3.600 0V11l5.200 1.100a2.600 2.600 0 0 1 2 3l-.6 3.400a3.600 3.600 0 0 1-3.500 3h-3.400a4 4 0 0 1-3.100-1.500l-4.400-5.400a1.700 1.700 0 0 1 2.500-2.300z" fill="currentColor" fill-opacity=".18"/>';
export const ICONS = {
  "🔊": svg(`${SAY}<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>`),
  "🔇": svg(`${SAY}<path d="M16 9.500l5 5M21 9.500l-5 5"/>`),
  "🔁": svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.800 3.200v4.300h-4.300"/>'),
  "📖": svg('<path d="M12 6.500C10 5 7 4.500 3 4.800v13.400c4-.3 7 .2 9 1.700 2-1.500 5-2 9-1.700V4.800c-4-.3-7 .2-9 1.700zM12 6.500v13"/>'),
  "⏭": svg('<path d="M5 5v14l9-7z" fill="currentColor"/><path d="M18.500 5v14"/>'),
  "✨": svg('<path d="M12 3l2.300 6.700L21 12l-6.700 2.300L12 21l-2.300-6.700L3 12l6.700-2.300z" fill="currentColor"/>'),
  "▶": svg(PLAY),
  "🏠": svg('<path d="M3.500 11.500L12 4l8.500 7.500M6 10v9.500h4.300V14.500h3.400v5H18V10"/>'),
  "🏁": svg('<path d="M4.500 12.500l5 5L20 7"/>'),
  "👆": svg(HAND),
  "✋": svg(HAND),
  "✕": svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  "⚙": svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>'),
  "🧱": svg('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>'),
  "🌍": svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.600 4 5.600 4 9s-1 6.400-4 9c-3-2.600-4-5.600-4-9s1-6.400 4-9z"/>'),
  "💬": svg('<path d="M4 5.500h16v10.500h-9l-4.500 4v-4H4z"/>'),
  "💡": svg('<path d="M9 17.500h6M10 20.500h4M8.800 14.500a6 6 0 1 1 6.400 0c-.5.500-.7 1.200-.7 2.500h-5c0-1.300-.2-2-.7-2.500z"/>'),
  "🎬": svg('<rect x="3.500" y="5.500" width="17" height="13" rx="2.500"/><path d="M10 9v6l5-3z" fill="currentColor"/>'),
  "🔄": svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.800 3.200v4.300h-4.300"/>'),
  "⏹": svg('<rect x="6" y="6" width="12" height="12" rx="1.500" fill="currentColor"/>'),
  "👀": svg('<path d="M2.500 12c2.500-4.300 5.700-6.500 9.500-6.500s7 2.200 9.500 6.500c-2.500 4.300-5.700 6.500-9.500 6.500S5 16.300 2.500 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  "👍": svg('<path d="M7.500 11v9M4 11h3.500l4-7.500c1.500 0 2.500 1 2.500 2.500v3.500h4.500a2 2 0 0 1 2 2.400l-1.300 6.500a2 2 0 0 1-2 1.600H7.500"/>'),
  "👎": svg('<path d="M7.500 13V4M4 13h3.500l4 7.500c1.500 0 2.500-1 2.500-2.500v-3.500h4.500a2 2 0 0 0 2-2.400l-1.300-6.500a2 2 0 0 0-2-1.600H7.500"/>'),
  "⬆": svg('<path d="M12 20V4.500M5.500 11L12 4.500l6.500 6.500"/>'),
  "⬇": svg('<path d="M12 4v15.500M5.500 13l6.500 6.500 6.500-6.500"/>'),
  "⬅": svg('<path d="M20 12H4.500M11 5.500L4.500 12l6.500 6.500"/>'),
  "➡": svg('<path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500"/>'),
  "➕": svg('<path d="M12 5v14M5 12h14"/>'),
  "➖": svg('<path d="M5 12h14"/>'),
  "📐": svg('<path d="M5 4v15.500h15.500zM9 13.500v2.500h2.500"/>'),
  "🌀": svg('<circle cx="12" cy="12" r="8.500"/><path d="M12 12l4-5"/>'),
  "⏸": svg('<path d="M8 5v14M16 5v14" stroke-width="4"/>'),
  "↻": svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.800 3.200v4.300h-4.300"/>'),
  "↺": svg('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.200 3.200v4.300h4.300"/>'),
  "↩": svg('<path d="M9 5L4 10l5 5M4.500 10H15a5 5 0 0 1 0 10h-3"/>'),
  "🗑": svg('<path d="M4.500 6.500h15M9.500 6V4h5v2M6.500 6.500l1 13.500h9l1-13.500M10.300 10.500v6M13.700 10.500v6"/>'),
  "❓": svg('<path d="M8.500 9a3.600 3.600 0 1 1 5.300 3.200c-1.300.7-1.800 1.400-1.800 2.800M12 19v.2"/>'),
  "🤔": svg('<path d="M8.500 9a3.600 3.600 0 1 1 5.300 3.200c-1.300.7-1.800 1.400-1.800 2.800M12 19v.2"/>'),
  "✏": svg('<path d="M4 20l1.200-5L16 4.200l3.800 3.800L9 18.800zM13.500 6.700l3.800 3.800"/>'),
  "🎮": svg('<rect x="3" y="7.500" width="18" height="10.500" rx="5"/><path d="M8 10.500v4M6 12.500h4M15.500 11.500v.1M17.500 14v.1"/>'),
  "🔗": svg('<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>'),
  "🧽": svg('<path d="M4.500 15.500l8-9.500a2 2 0 0 1 2.900-.200l4 3.500a2 2 0 0 1 .200 2.900L13 19.500H8zM9 10.500l6.500 5.700M4 20.500h16"/>'),
  "📌": svg('<path d="M9 4h6l-1 6 3 3.500H7L10 10zM12 13.500V20"/>'),
  "✂": svg('<circle cx="6.500" cy="7" r="2.500"/><circle cx="6.500" cy="17" r="2.500"/><path d="M8.700 8.300L20 16M8.700 15.700L20 8"/>'),
  "✅": '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#3fa35a"/><path d="M7.200 12.500l3.300 3.300L16.800 9" stroke="#fff" stroke-width="2.800"/></svg>',
  "❌": '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#d8453a"/><path d="M8.300 8.300l7.400 7.400M15.700 8.300l-7.400 7.400" stroke="#fff" stroke-width="2.800"/></svg>',
  "🧹": svg('<path d="M4.500 15.500l8-9.500a2 2 0 0 1 2.900-.200l4 3.500a2 2 0 0 1 .200 2.900L13 19.500H8zM9 10.500l6.500 5.700M4 20.500h16"/>'),
  "🤲": svg('<path d="M2.500 12H9M6 8.500L9.500 12 6 15.500M21.500 12H15M18 8.500L14.500 12l3.500 3.500"/>'),
  "📋": svg('<rect x="8" y="8" width="11.500" height="12.500" rx="2"/><path d="M5 16V5.500a2 2 0 0 1 2-2h8.500"/>'),
  "💾": svg('<path d="M4.500 4.500h12l3 3v12h-15zM8 4.500v5h7v-5M7.500 19.500v-6.500h9v6.500"/>'),
  "⚡": svg('<path d="M13 3L5.500 13.500H12L11 21l7.500-10.500H12z" fill="currentColor"/>'),
};
const bare = (e) => e.replace(/\ufe0f/g, "");
const PICS = Object.fromEntries(Object.entries(THING_PICS).map(([e, file]) => [bare(e), thing(file)]));
const FIND = new RegExp(`(${[...new Set([...Object.keys(PICS), ...Object.keys(ICONS)])].sort((a, b) => b.length - a.length).join("|")})\\ufe0f?`, "u");

const flat = (text) => text.replace(/([0-9])\ufe0f\u20e3/g, "$1\u20e3"); // a boxed number carries its mark in the middle
const BUTTONS = "button,.btn,.icon-btn,.lesson-example-label,.watch-title,.title", CHOICE = ".key-item,.map-cell,.choice,.choice-card,.pic,[data-pics]";
/** The icons for the emoji in a piece of text, as a list of strings (words) and svg strings. */
export const parts = (text) => flat(text).split(FIND).filter(Boolean);

/** A picture drawn inside a chart or a scale: an svg <text> that is only emoji becomes the pictures, in the same place and size. */
const ONLY = new RegExp(`^(?:\\s*(?:${Object.keys(PICS).join("|")})\\ufe0f?)+\\s*$`, "u");
const FIRST = new RegExp(`^\\s*(${Object.keys(PICS).join("|")})\\ufe0f?\\s+(?=\\S)`, "u");
function swapSvg(text) {
  const lead = text.textContent.match(FIRST);
  if (lead && !ONLY.test(text.textContent) && !text.children.length) { // a picture, then words: the words move over for it
    text.textContent = text.textContent.slice(lead[0].length);
    const size = parseFloat(text.getAttribute("font-size") ?? 16) * 1.3, gap = size * 1.15, x = parseFloat(text.getAttribute("x") ?? 0), y = parseFloat(text.getAttribute("y") ?? 0), mid = text.getAttribute("text-anchor") === "middle";
    const left = mid ? x - (text.getComputedTextLength() + gap) / 2 : x;
    text.setAttribute("x", mid ? x + gap / 2 : x + gap);
    const im = document.createElementNS("http://www.w3.org/2000/svg", "image");
    for (const [k, v] of Object.entries({ href: PICS[lead[1]].match(/src="([^"]+)"/)[1], x: left, y: y - size * 0.8, width: size, height: size })) im.setAttribute(k, v);
    return text.before(im);
  }
  if (!ONLY.test(text.textContent)) return;
  const files = parts(text.textContent).filter((p) => PICS[p]).map((p) => PICS[p].match(/src="([^"]+)"/)[1]), n = (a, d) => parseFloat(text.getAttribute(a) ?? d);
  const size = n("font-size", 16) * 1.25, step = size * 1.08, wide = step * files.length, x = n("x", 0) - (text.getAttribute("text-anchor") === "middle" ? wide / 2 : 0), y = n("y", 0) - size * 0.84;
  text.replaceWith(...files.map((f, i) => { const im = document.createElementNS("http://www.w3.org/2000/svg", "image"); for (const [k, v] of Object.entries({ href: f, x: x + i * step + (step - size) / 2, y, width: size, height: size })) im.setAttribute(k, v); return im; }));
}
function swap(node) {
  if (node.nodeType === 3) {
    if (node.parentElement?.localName === "text") return swapSvg(node.parentElement);
    if (!node.parentElement || !FIND.test(flat(node.data)) || node.parentElement.closest("script,style,textarea,title,svg,.sticker,.pt-hand")) return;
    const up = node.parentElement, button = up.closest(BUTTONS) && !up.closest(CHOICE), art = (p) => (button ? ICONS[p] ?? PICS[p] : PICS[p] ?? ICONS[p]);
    const t = document.createElement("template");
    for (const p of parts(node.data)) t.content.append(art(p) ? Object.assign(document.createElement("template"), { innerHTML: art(p) }).content : p);
    node.replaceWith(t.content);
  } else if (node.nodeType === 1) {
    const w = document.createTreeWalker(node, 4), all = [];
    while (w.nextNode()) all.push(w.currentNode);
    all.forEach(swap);
  }
}
/** Swap what's on the page now, and whatever is added later. */
export function plainIcons(root = document.body) {
  swap(root);
  new MutationObserver((list) => { for (const m of list) m.type === "characterData" ? swap(m.target) : m.addedNodes.forEach(swap); }).observe(root, { childList: true, subtree: true, characterData: true });
}
