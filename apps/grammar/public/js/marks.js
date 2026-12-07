// Commas lessons: the answer choices differ only by where the commas go, so every comma gets its own
// color and a soft chip (the chip shows where it sits without relying on color), in every choice and
// in the answer shown afterwards. Kids can see at a glance what changes from one choice to the next.

/** The marks a lesson colors, by level mode (grades 2 and 3) or by bank (grades 4 and 5). */
export const LESSON_MARKS = {
  "commas-series": ",",
  "commas-dates": ",",
  "commas-address": ",",
  "commas-intro": ",",
  commas: ",",
};

/** The marks a Grammar! level colors, or undefined for a level that colors none. */
export const marksFor = (stage) => LESSON_MARKS[stage?.mode === "upper" ? stage.bank : stage?.mode];

const ENTITIES = { "&#39;": "'", "&apos;": "'", "&quot;": '"', "&amp;": "&", "&lt;": "<", "&gt;": ">" };

/**
 * Wraps each of `marks` in already-escaped HTML in `<span class="pmark">`. Tags are left alone, and
 * an escaped mark (&#39; or &quot;) is wrapped whole, so it also works for apostrophes and quotes.
 */
export function markPunct(html, marks) {
  const text = String(html ?? "");
  if (!marks) return text;
  return text.replace(/<[^>]*>|&[#\w]+;|[^<&]/g, (tok) => {
    if (tok[0] === "<") return tok;
    const ch = tok[0] === "&" ? ENTITIES[tok] : tok;
    return ch && marks.includes(ch) ? `<span class="pmark">${tok}</span>` : tok;
  });
}
