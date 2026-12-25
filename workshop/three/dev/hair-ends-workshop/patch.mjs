// The engine with the ways to try (LessonCore.ends.way: 0 today … 4). His pick goes into core.js; this file only serves the try-out page.
export function patch(src) {
  const swap = (a, b) => { if (src.split(a).length !== 2) throw new Error("core.js changed: " + a.slice(0, 70)); src = src.replace(a, () => b); };
  // 1. what hangs from the head (the two locks before the shoulders, a veil down the back) belongs to the head, whatever color is above it
  swap("  function splitHead(cells, eyes, big = 1, hair = null) {", `  const ends = { way: 0 };
  function hanging(head, body, neck, big, eyeCells, skinCols, h) {
    const low = (c) => String(c[3]).toLowerCase(), key = (x, y, z) => x + "," + y + "," + z, ex = eyeCells.map((c) => c[0]), cx = (Math.min(...ex) + Math.max(...ex)) / 2, front = Math.max(...eyeCells.map((c) => c[2]));
    const cols = new Set(head.filter((c) => c[2] <= front - 2 * big || Math.abs(c[0] - cx) > 1.6 * big || c[1] > neck + 2.6 * big).map(low).filter((c) => c !== low(eyeCells[0]) && !skinCols.has(c) && c !== "#ffd75e" && !shineOf(c)));
    const out = (c) => c[1] <= neck && c[1] > neck - 2 * big && cols.has(low(c)) && ((c[2] > front - 0.1 && c[2] < front + 0.9 * big && Math.abs(c[0] - cx) > 1.6 * big && Math.abs(c[0] - cx) < 3.6 * big) || c[2] <= front - 2.9 * big);
    const may = new Map(body.filter(out).map((c) => [key(c[0], c[1], c[2]), c])), got = new Set(), todo = head.slice();
    while (todo.length) { const c = todo.pop(); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) { if (Math.abs(a) + Math.abs(b) + Math.abs(d) > 2) continue; const n = may.get(key(c[0] + a, c[1] + b, c[2] + d)); if (n && !got.has(n)) { got.add(n); todo.push(n); } } }
    return got;
  }
  function splitHead(cells, eyes, big = 1, hair = null) {`);
  swap("    const head = cells.filter((c) => inHead.has(key(c))), body = cells.filter((c) => !inHead.has(key(c)));\n    if (!head.length || !body.length) return null;", `    let head = cells.filter((c) => inHead.has(key(c))), body = cells.filter((c) => !inHead.has(key(c)));
    if (!head.length || !body.length) return null;
    const hang = ends.way ? hanging(head, body, neck, big, eyeCells, skin, h) : new Set();
    if (hang.size) { head = [...head, ...hang]; body = body.filter((c) => !hang.has(c)); }
    const hangCols = new Set([...hang].map(low));`);
  swap("return { head, body, neck, mid, cloth,", "return { head, body, neck, mid, cloth, hangCols, front, cx,");
  // 2. a veil and the hair before it are one skin
  swap("    const headHair = hc ? split.head.filter((c) => low(c) === hc) : [], solid = split.head.filter((c) => low(c) !== hc);", `    const HC = new Set([hc, ...(split.hangCols || [])]); HC.delete(""); const isHair = (c) => HC.has(low(c));
    const headHair = split.head.filter(isHair), solid = split.head.filter((c) => !isHair(c));`);
  swap("split.head.forEach((c, j) => { if (low(c) === hc) H.set(", "split.head.forEach((c, j) => { if (isHair(c)) H.set(");
  // 3. how the ends move
  swap("    const hN = new THREE.Vector3(), hR = new THREE.Vector3();", `    const hN = new THREE.Vector3(), hR = new THREE.Vector3(), late = { x: 0, y: 0, vx: 0, vy: 0, t: null }, lateM = new THREE.Matrix4(), lateQ = new THREE.Quaternion();
    /** Never into the shoulders: a lock before the shoulder slides over it to the front, a veil down the back slides out behind, each column of it as one piece, so it keeps its thickness. */
    function clear(u) {
      const s = u.split, big = tall > 12 ? 2 : 1, x1 = 2.56 * big, zf = s.front - 0.42 * big, zb = s.front - 2.58 * big, push = {}, back = (c) => c.z < s.front - 1.5 * big, at = (c) => (back(c) ? "b" : "f") + c.x;
      const low = u.skin.corners.filter((c) => c.y < s.neck + 0.02);
      for (const c of low) { const g = at(c), x = Math.abs(c.q[0] / V - s.cx), z = c.q[2] / V, k = clamp((x1 + 0.35 * big - x) / (0.35 * big)); push[g] = Math.max(push[g] || 0, k * (back(c) ? z - zb : zf - z)); }
      for (const c of low) { const g = at(c); c.q[2] += (back(c) ? -push[g] : push[g]) * V; }
    }`);
  swap("      p.updateMatrix();\n      for (const c of k.corners) {", `      p.updateMatrix();
      if (ends.way === 3) {                                              // the ends follow on a soft spring
        const now = hs.t || 0, dt = late.t == null ? 9 : now - late.t; late.t = now;
        if (!(dt >= 0) || dt > 0.25) { late.x = p.rotation.x; late.y = p.rotation.y; late.vx = late.vy = 0; }
        else for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.008)), e = dt / n; i < n && dt; i++) { late.vy += (150 * (p.rotation.y - late.y) - 12 * late.vy) * e; late.y += late.vy * e; late.vx += (150 * (p.rotation.x - late.x) - 12 * late.vx) * e; late.x += late.vx * e; }
        lateQ.setFromEuler(new THREE.Euler(late.x, late.y, p.rotation.z)); lateM.compose(p.position, lateQ, p.scale);
      }
      for (const c of k.corners) {`);
  swap("        c.q[0] = x + (hv.x - x) * c.w; c.q[1] = y + (hv.y - y) * c.w; c.q[2] = z + (hv.z - z) * c.w;", `        c.q[0] = x + (hv.x - x) * c.w; c.q[1] = y + (hv.y - y) * c.w; c.q[2] = z + (hv.z - z) * c.w;
        if (ends.way === 3 && c.y < u.split.neck + 0.9) { const e = c.y < u.split.neck ? 1 : 0.4; hR.set(x, y - u.split.neck * V, z - u.split.mid * V).applyMatrix4(lateM); c.q[0] += (hR.x - c.q[0]) * e; c.q[1] += (hR.y - c.q[1]) * e; c.q[2] += (hR.z - c.q[2]) * e; }`);
  swap("      const P = k.geo.attributes.position, N = k.geo.attributes.normal;", "      if (ends.way >= 2) clear(u);\n      const P = k.geo.attributes.position, N = k.geo.attributes.normal;");
  swap("root.LessonCore = {", "root.LessonCore = { ends,");
  return src;
}
