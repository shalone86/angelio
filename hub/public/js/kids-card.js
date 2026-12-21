// The "Kids & devices" card in the home page's parents section: shows the active kid's face on it.
import { activeKid, setFace } from "./kids.js";
export function mountKidsCard(doc = typeof document !== "undefined" ? document : null, store) {
  const card = doc?.querySelector("[data-kids-card]");
  let kid = null;
  try { kid = activeKid(store); } catch {}
  const face = card?.querySelector(".kids-card-face");
  if (!face || !kid) return null;
  setFace(face, kid.face);
  face.style.setProperty("--kc", kid.color);
  face.classList.add("on");
  if (kid.name) card.setAttribute("aria-label", `Kids & devices. Now playing: ${kid.name}`);
  return face;
}
