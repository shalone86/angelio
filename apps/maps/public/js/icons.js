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
  "⚡": svg('<path d="M13 3L5.500 13.500H12L11 21l7.500-10.500H12z" fill="currentColor"/>'),
};
const bare = (e) => e.replace(/\ufe0f/g, "");
const PICS = Object.fromEntries(Object.entries(THING_PICS).map(([e, file]) => [bare(e), thing(file)]));
const FIND = new RegExp(`(${[...new Set([...Object.keys(PICS), ...Object.keys(ICONS)])].join("|")})\\ufe0f?`, "u");

const BUTTONS = "button,.btn,.icon-btn,.lesson-example-label,.watch-title,.title", CHOICE = ".key-item,.map-cell,.choice";
/** The icons for the emoji in a piece of text, as a list of strings (words) and svg strings. */
export const parts = (text) => text.split(FIND).filter(Boolean);

function swap(node) {
  if (node.nodeType === 3) {
    if (!node.parentElement || !FIND.test(node.data) || node.parentElement.closest("script,style,textarea,title,svg,.sticker,.pt-hand")) return;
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
