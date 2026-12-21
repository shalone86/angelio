// "Move to another device" (angelio.org/kids/): a kid's progress goes up for a few minutes under a 6-letter code,
// and the other device takes it. One use, then it's gone; if nobody takes it, KV deletes it by itself after 10 minutes.
//   POST /api/move        { kid: {name, face, color, grade}, data: { "<kid key>": "<string>" } } → { code, expires, ttl }
//   GET  /api/move/<CODE> → { kid, data }, and the code is deleted right then (second try: 404)
// Stored in the CODES KV as "move:<CODE>" (expirationTtl 600). The data is never logged. A per-address counter
// ("movehit:<ip>", 10 minutes) stops guessing: more than 20 lookups or 10 creates → 429.
import { isKidKey } from "../public/js/kids.js";

export const MOVE_TTL = 600;
export const MOVE_MAX_BYTES = 1024 * 1024;
const MAX_KEYS = 200, MAX_CREATES = 10, MAX_LOOKUPS = 20;
export const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ"; // no I, O, L (and no digits: 0 and 1 look like letters)
const NOT_FOUND = "That code didn't work. Codes last 10 minutes.";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export const normalizeMoveCode = (raw) => String(raw ?? "").toUpperCase().replace(/[^A-Z]/g, "");
export function newMoveCode() {
  const out = [], limit = 256 - (256 % ALPHABET.length); // no bias
  while (out.length < 6) for (const b of crypto.getRandomValues(new Uint8Array(12))) if (b < limit && out.length < 6) out.push(ALPHABET[b % ALPHABET.length]);
  return out.join("");
}

/** Check a payload; returns { ok: true, value } or { ok: false, error } (a kind message). */
export function checkPayload(p) {
  const bad = (error) => ({ ok: false, error });
  if (!p || typeof p !== "object" || !p.data || typeof p.data !== "object" || Array.isArray(p.data)) return bad("Hmm, that didn't look right. Let's try again.");
  const keys = Object.keys(p.data);
  if (keys.length > MAX_KEYS) return bad("That's more than we can move at once.");
  let bytes = 0;
  const data = {};
  for (const k of keys) {
    if (!isKidKey(k)) return bad("Hmm, that didn't look right. Let's try again.");
    if (typeof p.data[k] !== "string") return bad("Hmm, that didn't look right. Let's try again.");
    bytes += k.length + p.data[k].length;
    data[k] = p.data[k];
  }
  if (bytes > MOVE_MAX_BYTES) return bad("That's too much to move at once. Try again after clearing some saves.");
  const k = p.kid && typeof p.kid === "object" ? p.kid : {};
  const kid = {
    name: String(k.name ?? "").replace(/\s+/g, " ").trim().slice(0, 20),
    face: String(k.face ?? "").slice(0, 8),
    color: /^#[0-9a-f]{6}$/i.test(k.color) ? k.color : "",
    grade: ["PreK", "K", "1", "2", "3", "4", "5"].includes(k.grade) ? k.grade : "",
    mathGrade: ["PreK", "K", "1", "2", "3", "4", "5"].includes(k.mathGrade) ? k.mathGrade : "",
  };
  return { ok: true, value: { kid, data } };
}

// Counts per address in this 10-minute window (KV isn't atomic: this is a speed bump, not a vault).
async function tooMany(env, request, field, max) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const key = `movehit:${ip}`;
  let c = { creates: 0, lookups: 0 };
  try { c = { ...c, ...(JSON.parse((await env.CODES.get(key)) || "{}")) }; } catch { /* start fresh */ }
  if (c[field] >= max) return true;
  c[field] += 1;
  await env.CODES.put(key, JSON.stringify(c), { expirationTtl: MOVE_TTL });
  return false;
}

export async function moveApi(request, url, env) {
  if (!env.CODES) return json({ error: "Moving isn't set up yet." }, 503);
  const slow = () => json({ error: "That's a lot of tries. Please wait a few minutes and try again." }, 429);
  if (url.pathname === "/api/move" && request.method === "POST") {
    if (await tooMany(env, request, "creates", MAX_CREATES)) return slow();
    const text = await request.text();
    if (text.length > MOVE_MAX_BYTES * 1.2) return json({ error: "That's too much to move at once." }, 400);
    let body = null;
    try { body = JSON.parse(text); } catch { /* checked below */ }
    const r = checkPayload(body);
    if (!r.ok) return json({ error: r.error }, 400);
    let code = "";
    for (let i = 0; i < 5; i++) { const c = newMoveCode(); if (!(await env.CODES.get(`move:${c}`))) { code = c; break; } }
    if (!code) return json({ error: "Please try again." }, 503);
    await env.CODES.put(`move:${code}`, JSON.stringify(r.value), { expirationTtl: MOVE_TTL });
    return json({ code, ttl: MOVE_TTL, expires: Date.now() + MOVE_TTL * 1000 });
  }
  const m = url.pathname.match(/^\/api\/move\/([^/]+)$/);
  if (m && request.method === "GET") {
    if (await tooMany(env, request, "lookups", MAX_LOOKUPS)) return slow();
    let rawCode;
    try { rawCode = decodeURIComponent(m[1]); } catch { return json({ error: NOT_FOUND }, 400); }
    const code = normalizeMoveCode(rawCode);
    if (code.length !== 6) return json({ error: NOT_FOUND }, 404);
    const raw = await env.CODES.get(`move:${code}`);
    if (!raw) return json({ error: NOT_FOUND }, 404);
    await env.CODES.delete(`move:${code}`); // one use
    return new Response(raw, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
  return json({ error: "not found" }, 404);
}
