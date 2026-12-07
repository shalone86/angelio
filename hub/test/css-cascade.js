// A small CSS cascade, for measuring layouts in tests without a browser: which value a property gets on an element
// at a given screen size. It reads plain stylesheets (rules, @media, @supports), matches simple selectors (tags,
// #ids, .classes, descendant and child), and picks the winner by !important, specificity and order. Selectors with
// [attributes] or :pseudo-classes are left out (they don't size the top bar), and so are other at-rules.

/** Parse CSS text into rules: { media: [query…], sel: [selector…], decls: { prop: { value, important } }, order }. */
export function parseCss(text) {
  const src = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  let i = 0;
  const block = (media) => {
    while (i < src.length) {
      const open = src.indexOf("{", i), close = src.indexOf("}", i);
      if (close !== -1 && (open === -1 || close < open)) { i = close + 1; return; }
      if (open === -1) { i = src.length; return; }
      const prelude = src.slice(i, open).trim();
      i = open + 1;
      if (/^@media\b/i.test(prelude)) block([...media, prelude.replace(/^@media\s*/i, "")]);
      else if (/^@supports\b/i.test(prelude)) block(media);
      else if (prelude.startsWith("@")) skip();
      else {
        const end = src.indexOf("}", i);
        const body = src.slice(i, end);
        i = end + 1;
        const decls = {};
        for (const d of body.split(";")) {
          const c = d.indexOf(":");
          if (c === -1) continue;
          const prop = d.slice(0, c).trim().toLowerCase();
          let value = d.slice(c + 1).trim();
          const important = /!important\s*$/i.test(value);
          value = value.replace(/!important\s*$/i, "").trim();
          if (prop) decls[prop] = { value, important };
        }
        rules.push({ media, sel: prelude.split(",").map((s) => s.trim()).filter(Boolean), decls, order: rules.length });
      }
    }
  };
  const skip = () => {
    let depth = 1;
    while (i < src.length && depth) { if (src[i] === "{") depth++; else if (src[i] === "}") depth--; i++; }
  };
  block([]);
  return rules;
}

/** Does one media query list match a phone of w × h (CSS px)? Unknown features throw, so a test never guesses. */
export function mediaMatches(query, w, h) {
  return query.split(",").some((part) => {
    let p = part.trim().toLowerCase();
    let not = false;
    if (p.startsWith("not ")) { not = true; p = p.slice(4); }
    const ok = p.split(/\s+and\s+/).every((c) => {
      c = c.trim();
      if (c === "screen" || c === "all" || c === "only screen") return true;
      if (c === "print") return false;
      const m = c.match(/^\(\s*([a-z-]+)\s*(?::\s*([^)]+))?\)$/);
      if (!m) throw new Error(`can't read media "${c}"`);
      const [, feat, rawVal = ""] = m;
      const val = rawVal.trim();
      const px = (v) => { const n = parseFloat(v); return /em$/.test(v) ? n * 16 : n; };
      switch (feat) {
        case "max-width": return w <= px(val);
        case "min-width": return w >= px(val);
        case "max-height": return h <= px(val);
        case "min-height": return h >= px(val);
        case "orientation": return val === (w > h ? "landscape" : "portrait");
        case "prefers-reduced-motion": return val === "no-preference";
        case "prefers-color-scheme": return val === "light";
        case "hover": case "any-hover": return val === "none";
        case "pointer": case "any-pointer": return val === "coarse";
        case "display-mode": return val === "browser";
        default: throw new Error(`can't read media feature "${feat}"`);
      }
    });
    return not ? !ok : ok;
  });
}

const compound = (s) => {
  if (/[[:]/.test(s) || s === "*") return null; // attributes and pseudo-classes: not modelled
  const tag = s.match(/^[a-z][a-z0-9-]*/i)?.[0]?.toLowerCase() ?? null;
  const ids = [...s.matchAll(/#([\w-]+)/g)].map((m) => m[1]);
  const classes = [...s.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
  return { tag, ids, classes };
};

/** Specificity of a simple selector as one number (ids, classes, tags), or null when it can't be modelled. */
export function parseSelector(sel) {
  const parts = sel.replace(/\s*>\s*/g, " ").split(/\s+/).map(compound);
  if (parts.some((p) => p === null)) return null;
  const spec = parts.reduce((n, p) => n + p.ids.length * 10000 + p.classes.length * 100 + (p.tag ? 1 : 0), 0);
  return { parts, spec };
}

const fits = (p, el) => (!p.tag || p.tag === el.tag) && p.ids.every((x) => el.id === x) && p.classes.every((c) => el.classes.includes(c));

/** Does a parsed selector match the last element of chain (an array of { tag, id, classes }, root first)? */
function matchesChain({ parts }, chain) {
  let k = chain.length - 1;
  if (!fits(parts[parts.length - 1], chain[k])) return false;
  k--;
  for (let j = parts.length - 2; j >= 0; j--) {
    while (k >= 0 && !fits(parts[j], chain[k])) k--;
    if (k < 0) return false;
    k--;
  }
  return true;
}

/** A styler over stylesheets (texts, in page order): get(chain, prop, w, h) is the winning value or undefined. */
export function styler(sheets) {
  const rules = sheets.flatMap((t) => parseCss(t));
  rules.forEach((r, n) => { r.order = n; r.parsed = r.sel.map(parseSelector); });
  const detail = (chain, prop, w, h) => {
    let best = null;
    for (const r of rules) {
      const d = r.decls[prop];
      if (!d || !r.media.every((q) => mediaMatches(q, w, h))) continue;
      for (const ps of r.parsed) {
        if (!ps || !matchesChain(ps, chain)) continue;
        const key = [d.important ? 1 : 0, ps.spec, r.order];
        if (!best || key[0] > best.key[0] || (key[0] === best.key[0] && (key[1] > best.key[1] || (key[1] === best.key[1] && key[2] >= best.key[2])))) best = { key, value: d.value };
      }
    }
    return best;
  };
  const get = (chain, prop, w, h) => detail(chain, prop, w, h)?.value;
  get.detail = detail;
  return get;
}

const later = (a, b) => !!a && (!b || (a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2]) > 0);

/** px of a length ("34px", "2.5rem", "0"); em counts against fontPx. NaN when it isn't a plain length. */
export function px(v, fontPx = 16) {
  if (v === undefined) return NaN;
  v = String(v).trim();
  if (v === "0") return 0;
  if (/^env\(/.test(v)) return 0;
  const mx = v.match(/^max\((.+)\)$/); // max(10px, env(safe-area-inset-left)): the plain length (no notch here)
  if (mx) return Math.max(...mx[1].split(/,(?![^(]*\))/).map((a) => px(a, fontPx)).filter((n) => !Number.isNaN(n)));
  const m = v.match(/^(-?[\d.]+)(px|rem|em)$/);
  if (!m) return NaN;
  return Number(m[1]) * (m[2] === "px" ? 1 : m[2] === "rem" ? 16 : fontPx);
}

/** The left and right of a padding shorthand plus any padding-left/right that wins after it. */
export function sidePadding(get, chain, w, h) {
  const short = get.detail(chain, "padding", w, h);
  const all = (short?.value ?? "0").split(/\s+(?![^(]*\))/);
  const [, right = all[0], , left = right] = all;
  const l = get.detail(chain, "padding-left", w, h), r = get.detail(chain, "padding-right", w, h);
  return { left: px(later(l, short) ? l.value : left), right: px(later(r, short) ? r.value : right) };
}
