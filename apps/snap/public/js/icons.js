// Plain icons on the buttons in place of emoji, in the style of the front pages (kit/front-look.js ICON). The shared kit
// writes its buttons with emoji ("🔊 Listen again"), so this swaps them as they appear, before the screen is painted:
// PreK Math gets the look without changing the kit for the other apps. Pictures of things are in things.js, not here.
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
};
const FIND = new RegExp(`(${Object.keys(ICONS).join("|")})\\ufe0f?`, "u");

/** The icons for the emoji in a piece of text, as a list of strings (words) and svg strings. */
export const parts = (text) => text.split(FIND).filter(Boolean);

function swap(node) {
  if (node.nodeType === 3) {
    if (!node.parentElement || !FIND.test(node.data) || node.parentElement.closest("script,style,textarea,title,.sticker,.pt-hand")) return;
    const t = document.createElement("template");
    for (const p of parts(node.data)) t.content.append(ICONS[p] ? Object.assign(document.createElement("template"), { innerHTML: ICONS[p] }).content : p);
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
