// TRY-OUT ONLY (docs/wip/adult-look/): six ways a grown-up, tall character could look, all 1.2 high like his people
// today, so every room still fits. Code-made to choose a direction; the one he picks becomes a real model for him to redraw.
//   blocks  his own head, voxel for voxel, on a tall body in the same big blocks (20 high)
//   double  his head at double detail (the engine already takes those), a tall body with a little more to it (43 high)
//   fine    small blocks, real proportions, rounded shapes, a real face and clothes (96 high)
//   peg     a turned-wood figure, painted: no legs, dot eyes
//   glass   a flat stained-glass figure with lead lines, lit from inside
//   lowpoly smooth faceted shapes, not voxels
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const C = { skin: "#e2b085", hair: "#2e1c10", eye: "#2a1a10", sweater: "#3f6796", trousers: "#3b3b47", shoe: "#4a2c1a", collar: "#efe8d8", wood: "#b98a56" };
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mul = (hex, k) => { const n = parseInt(hex.slice(1), 16), ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255); };
  const tn = (hex, amt = 0.05) => (x, y, z) => mul(hex, 1 + (hash(x, y, z) - 0.5) * 2 * amt);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

  // a little voxel sculptor: boxes, ellipsoids and tapering tubes, measured in voxels
  function model() {
    const m = new Map(), key = (x, y, z) => x + "," + y + "," + z, col = (c, x, y, z) => (typeof c === "function" ? c(x, y, z) : c);
    const M = {
      set(x, y, z, c) { m.set(key(x, y, z), [x, y, z, col(c, x, y, z)]); },
      get: (x, y, z) => m.get(key(x, y, z)), del(x, y, z) { m.delete(key(x, y, z)); },
      box(x0, x1, y0, y1, z0, z1, c) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) M.set(x, y, z, c); },
      ell(cx, cy, cz, rx, ry, rz, c, ok) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, dz = (z + 0.5 - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1 && (!ok || ok(x + 0.5, y + 0.5, z + 0.5))) M.set(x, y, z, c);
        }
      },
      /** pts: [[cx, y, cz, rx, rz], …] going up; an ellipse at every height between */
      tube(pts, c) {
        for (let i = 0; i + 1 < pts.length; i++) {
          const [ax, ay, az, arx, arz] = pts[i], [bx, by, bz, brx, brz] = pts[i + 1];
          for (let y = Math.floor(ay); y < Math.ceil(by); y++) {
            const k = clamp((y + 0.5 - ay) / (by - ay)), cx = lerp(ax, bx, k), cz = lerp(az, bz, k), rx = lerp(arx, brx, k), rz = lerp(arz, brz, k);
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
              const dx = (x + 0.5 - cx) / rx, dz = (z + 0.5 - cz) / rz;
              if (dx * dx + dz * dz <= 1) M.set(x, y, z, c);
            }
          }
        }
      },
      /** the frontmost voxel at (x, y) */
      front(x, y) { for (let z = 40; z >= -40; z--) if (m.has(key(x, y, z))) return z; return null; },
      paint(x, y, c, out = 0) { const z = M.front(x, y); if (z != null) M.set(x, y, z + out, c); },
      cells: () => [...m.values()],
    };
    return M;
  }

  // His heads, voxel for voxel, read from his own files (man-beard-idle, man-idle, woman-idle): everything from the chin
  // up, plus the hair that hangs a row lower (the beard, her locks and the hair down her back). "x,y,z,kind": y 0 is the
  // chin row, z 1 the face; kind H hair, S skin, E eye. The crown sits half a block off-centre, as he drew it.
  const HEADS = {
    "man-beard": "-1,-1,1,H 0,-1,1,H 1,-1,1,H -2,0,1,H -1,0,1,S 0,0,1,S 1,0,1,S 2,0,1,H -2,0,0,H 2,0,0,H -1,0,-1,H 0,0,-1,H 1,0,-1,H -2,1,1,S -1,1,1,E 0,1,1,S 1,1,1,E 2,1,1,S -2,1,0,H -1,1,0,E 1,1,0,E 2,1,0,H -2,1,-1,H -1,1,-1,H 0,1,-1,H 1,1,-1,H 2,1,-1,H -2,1,-2,H -1,1,-2,H 0,1,-2,H 1,1,-2,H 2,1,-2,H -2,2,1,H -1,2,1,S 0,2,1,S 1,2,1,S 2,2,1,H -2,2,0,H 2,2,0,H -2,2,-1,H -1,2,-1,H 0,2,-1,H 1,2,-1,H 2,2,-1,H -2,2,-2,H -1,2,-2,H 0,2,-2,H 1,2,-2,H 2,2,-2,H -1,3,1,H 0,3,1,H 1,3,1,H 2,3,1,H -1,3,0,H 0,3,0,H 1,3,0,H 2,3,0,H -1,3,-1,H 0,3,-1,H 1,3,-1,H 2,3,-1,H",
    "man": "-2,0,1,H -1,0,1,S 0,0,1,S 1,0,1,S 2,0,1,H -2,0,0,H 2,0,0,H -1,0,-1,H 0,0,-1,H 1,0,-1,H -2,1,1,S -1,1,1,E 0,1,1,S 1,1,1,E 2,1,1,S -2,1,0,H -1,1,0,E 1,1,0,E 2,1,0,H -2,1,-1,H -1,1,-1,H 0,1,-1,H 1,1,-1,H 2,1,-1,H -2,1,-2,H -1,1,-2,H 0,1,-2,H 1,1,-2,H 2,1,-2,H -2,2,1,H -1,2,1,S 0,2,1,S 1,2,1,S 2,2,1,H -2,2,0,H 2,2,0,H -2,2,-1,H -1,2,-1,H 0,2,-1,H 1,2,-1,H 2,2,-1,H -2,2,-2,H -1,2,-2,H 0,2,-2,H 1,2,-2,H 2,2,-2,H -1,3,1,H 0,3,1,H 1,3,1,H 2,3,1,H -1,3,0,H 0,3,0,H 1,3,0,H 2,3,0,H -1,3,-1,H 0,3,-1,H 1,3,-1,H 2,3,-1,H",
    "woman": "-2,-1,1,H 2,-1,1,H -1,-1,-2,H 0,-1,-2,H 1,-1,-2,H -1,-1,-3,H 0,-1,-3,H 1,-1,-3,H -3,0,1,H -2,0,1,H -1,0,1,S 0,0,1,S 1,0,1,S 2,0,1,H 3,0,1,H -3,0,0,H -2,0,0,H 2,0,0,H 3,0,0,H -3,0,-1,H -2,0,-1,H -1,0,-1,H 0,0,-1,H 1,0,-1,H 2,0,-1,H 3,0,-1,H -3,0,-2,H -2,0,-2,H -1,0,-2,H 0,0,-2,H 1,0,-2,H 2,0,-2,H 3,0,-2,H -3,1,1,H -2,1,1,S -1,1,1,E 0,1,1,S 1,1,1,E 2,1,1,S 3,1,1,H -3,1,0,H -2,1,0,H -1,1,0,E 1,1,0,E 2,1,0,H 3,1,0,H -2,1,-1,H -1,1,-1,H 0,1,-1,H 1,1,-1,H 2,1,-1,H -2,1,-2,H -1,1,-2,H 0,1,-2,H 1,1,-2,H 2,1,-2,H -2,2,1,H -1,2,1,S 0,2,1,S 1,2,1,S 2,2,1,H -2,2,0,H 2,2,0,H -2,2,-1,H -1,2,-1,H 0,2,-1,H 1,2,-1,H 2,2,-1,H -2,2,-2,H -1,2,-2,H 0,2,-2,H 1,2,-2,H 2,2,-2,H -1,3,1,H 0,3,1,H 1,3,1,H 2,3,1,H -1,3,0,H 0,3,0,H 1,3,0,H 2,3,0,H -1,3,-1,H 0,3,-1,H 1,3,-1,H 2,3,-1,H",
  };
  const head = (who) => HEADS[who.head].split(" ").map((t) => { const [x, y, z, k] = t.split(","); return [+x, +y, +z, k === "H" ? who.hair : k === "S" ? who.skin : C.eye, k]; });
  // Who wears what (the same three people in both of his-head styles)
  const WHO = {
    host: { head: "man-beard", hair: C.hair, skin: C.skin, outfit: "sweater", main: C.sweater, legs: C.trousers, shoe: C.shoe },
    priest: { head: "man", hair: "#77777c", skin: C.skin, outfit: "cassock", main: "#1d1d24", stole: "#5b2a86", shoe: "#101014" },
    woman: { head: "woman", hair: "#4a2a16", skin: "#f0c69a", outfit: "dress", main: "#8a3a48", shoe: "#3a2018" },
    // a bridegroom, or any man dressed up (his note on the Marriage lesson, Dec 22, 2026: "he should be wearing a tux")
    groom: { head: "man-beard", hair: C.hair, skin: C.skin, outfit: "tux", main: "#1b1b23", legs: "#15151b", shoe: "#0c0c10" },
    // the priests vested (his note on the Marriage lesson, Dec 22, 2026: "the eastern priest should be wearing the
    // ruthenian/byzantine style vestments. The western priest should be wearing vestments as well"), after his own
    // small priests (priest-mass-orans: a chasuble with a gold column; east-priest-phelonion: a gold phelonion).
    // Latin: an alb and a chasuble, ivory with gold orphreys (`recolor:` the chasuble for the day's color).
    "priest-mass": { head: "man", hair: "#77777c", skin: C.skin, outfit: "chasuble", main: "#f1ede4", vest: "#e6d5a0", trim: "#b98a2e", shoe: "#101014" },
    // Byzantine: a white sticharion, the epitrachelion down the front, gold cuffs, and a gold phelonion: short in front, long behind.
    "priest-east": { head: "man-beard", hair: C.hair, skin: C.skin, outfit: "phelonion", main: "#f1ede4", vest: "#d2a53c", trim: "#8f2a2a", stole: "#e3c66a", shoe: "#101014" },
    // The people of the other sacraments (Dec 23, 2026; his word on making them: "Yes, make them"), after his own small
    // ones (bishop-mass-idle: a white mitre with a gold band and middle; east-bishop-liturgy-idle: a gold crown).
    // A bishop: the vested priest's alb and chasuble, and a mitre (`hat`: part of the head, so it turns with it).
    bishop: { head: "man", hair: "#77777c", skin: C.skin, outfit: "chasuble", main: "#f1ede4", vest: "#e6d5a0", trim: "#b98a2e", shoe: "#101014", hat: "mitre" },
    // An Eastern bishop: sticharion, a gold sakkos with wide sleeves, the white omophorion with its crosses, the crown.
    "bishop-east": { head: "man-beard", hair: "#77777c", skin: C.skin, outfit: "sakkos", main: "#f1ede4", vest: "#d2a53c", trim: "#8f2a2a", stole: "#f6f2e8", shoe: "#101014", hat: "crown" },
    // A deacon: an alb and a dalmatic (a tunic with sleeves, two stripes down it and bars across).
    deacon: { head: "man", hair: C.hair, skin: C.skin, outfit: "dalmatic", main: "#f1ede4", vest: "#e6d5a0", trim: "#b98a2e", shoe: "#101014" },
    // A mother (or godmother) with a baby in a long white gown in her arms (`carry`): she carries him in every pose.
    mother: { head: "woman", hair: "#4a2a16", skin: "#f0c69a", outfit: "dress", main: "#3f6a7c", shoe: "#3a2018", carry: "baby" },
    // Someone sick in bed: a long nightshirt, bare feet (the lesson lays him down: `lie: true`).
    sick: { head: "man", hair: "#77777c", skin: C.skin, outfit: "nightshirt", main: "#e9e6dc", shoe: C.skin },
  };
  const GOLD = "#c79a3e", SQUARE = "#f2eee5";          // SQUARE: the pocket square, its own white so it can be found

  // ───────── The host's poses (style 2: his pick, Dec 21, 2026) ─────────
  // The double-detail body as a little rig, measured in blocks (43 = 1.2 high). The pelvis and all above it can go down
  // (`up`); arms and legs are boxes swept along bent lines (shoulder, elbow, hand; hip, knee, ankle). Each side is made
  // as his left and mirrored for his right (x < 0), so both match. The head is kept apart, so it can turn and bow the
  // way his people's heads do in the lessons today.
  const ARM = { x: [1, 2, 3], y: [2, 1, 3], z: [2, 3, 1] }, LEG = { x: [1, 4, 4], y: [4, 1, 4], z: [4, 4, 1] }, SHIN = { x: [1, 3, 4], y: [4, 1, 3], z: [4, 3, 1] }, FOOT = { x: [1, 2, 4], y: [4, 1, 2], z: [4, 2, 1] };
  /** A limb: a box swept along a bent line. pts: its joints; base: the box for each main direction (thin along the way
   *  it goes); paint(d): the color, by how far along the limb a block is. Gives back the blocks: [x, y, z, d, main axis]. */
  function limb(M, pts, base, paint) {
    const out = new Map(); let d0 = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...v) || 1e-6;
      const ax = [0, 1, 2].sort((p, q) => Math.abs(v[q]) - Math.abs(v[p])), D = ax[0], size = base["xyz"[D]].slice();
      for (const S of ax.slice(1)) size[S] = Math.round(size[S] * Math.hypot(1, v[S] / v[D]));       // a slanted limb keeps its thickness
      const n = Math.ceil(len * 3);
      for (let s = 0; s <= n; s++) {
        const o = a.map((p, j) => Math.round(p + v[j] * (s / n) - size[j] / 2 + 1e-4));
        for (let x = o[0]; x < o[0] + size[0]; x++) for (let y = o[1]; y < o[1] + size[1]; y++) for (let z = o[2]; z < o[2] + size[2]; z++) {
          const k = x + "," + y + "," + z; if (out.has(k)) continue;
          const t = clamp(((x + 0.5 - a[0]) * v[0] + (y + 0.5 - a[1]) * v[1] + (z + 0.5 - a[2]) * v[2]) / (len * len));
          out.set(k, [x, y, z, d0 + t * len, D]);
        }
      }
      d0 += len;
    }
    for (const [x, y, z, d] of out.values()) M.set(x, y, z, paint(d, x, y, z));
    return [...out.values()];
  }
  // Arms: joints from the shoulder, [out to the side, up, forward]; `from` moves the start (a raised arm turns lower in
  // the shoulder); hand "none" = the hands are drawn apart, in `extra` (joined, or resting). Legs: `parts`, each a line
  // of [height, forward] (`shin`: a flatter piece), `out`: that many blocks further from the middle; `shoe`: { at } flat
  // on the floor (y: lifted), { heel, toe } tipped, { back } lying behind a kneeling leg.
  const PRAY_ARM = { pts: [[0, -9, 1], [-5.5, -6.5, 3.5]], hand: "none", cuff: false }, JOINED = [[-1, 0, 27, 29, 2, 4, "skin"], [-1, 0, 30, 31, 3, 4, "skin"]];
  const BOTH = (a) => ({ r: a, l: a });
  const HOST_POSES = {
    stand: {},
    idle: { up: -1 },                                                        // his idle: the same, one block lower
    // the walk, 4 frames (1 and 3 alone are his two-frame walk): a stride, the back foot coming through, the other stride, the other foot
    "walk-1": { up: -1,
      legs: { r: { parts: [[[15.5, 0], [9, 2.5], [2.5, 5]]], shoe: { at: 5 } }, l: { parts: [[[15.5, 0], [9, -1.5], [4, -5.5]]], shoe: { heel: [3, -7], toe: [1, -2.5] } } },
      arms: { l: { pts: [[0, -7, 1.5], [0, -13, 5]] }, r: { pts: [[0, -7, -1], [0, -13.5, -3.5]] } } },
    "walk-2": { legs: { l: { parts: [[[16.5, 0], [5.5, 0]]], shoe: { heel: [4.5, -2.5], toe: [3, 2.5] } } } },
    "walk-3": { mirror: "walk-1" }, "walk-4": { mirror: "walk-2" },
    kneel: { up: -8, legs: BOTH({ parts: [[[8.5, 0], [0.5, 0]], { shin: [[1.5, -2.5], [1.5, -6.5]] }], shoe: { back: -8 } }), arms: BOTH(PRAY_ARM), extra: JOINED },
    sit: { up: -5, lap: true, legs: BOTH({ out: 1, parts: [[[14, -1.5], [14, 8.5]], [[11.5, 7], [2.5, 7]]], shoe: { at: 7 } }),
      arms: BOTH({ pts: [[0, -7, 0.5], [-1, -10.5, 4.5]], hand: "none" }), extra: [[4, 5, 21, 22, 5, 7, "skin"], [-6, -5, 21, 22, 5, 7, "skin"]] },
    point: { arms: { r: { from: [0, -1.5, -1], pts: [[0, -0.5, 13]], hand: "point" } } },
    "point-up": { arms: { r: { from: [0, -1.5, -1], pts: [[0, 5, 11.5]], hand: "point" } } },
    pray: { arms: BOTH(PRAY_ARM), extra: JOINED, nod: 0.18 },
    bless: { arms: { r: { pts: [[0.5, -5.5, 3.5], [-0.5, 2, 6.5]], hand: "open" } } },   // the right hand raised, open (a blessing; absolution)
    // The other sacraments (Dec 23, 2026): both hands laid on the head of someone kneeling in front (ordination); the
    // right hand held out to anoint a forehead (`anoint-low`: of someone lying in bed); pouring the water of Baptism
    // from a shell; the Host raised in both hands; and, for someone who carries a child, holding him out over the font.
    lay: { arms: BOTH({ pts: [[0, -2.5, 6], [-4, 1.5, 11]], hand: "flat" }) },
    // holding a thing (the engine's `hold`, `hold-one`): the forearm out at the waist, a fist; both hands together for `hold`
    "hold-one": { arms: { r: { pts: [[0.5, -5.5, 3.5], [-0.5, -5, 8.5]], hand: "grip" } } },
    hold: { arms: { r: { pts: [[0.5, -5.5, 3.5], [-4.5, -5, 8.5]], hand: "grip" }, l: { pts: [[0.5, -5.5, 3.5], [-4.5, -5, 8.5]] } } },
    anoint: { arms: { r: { pts: [[0.5, -3, 6], [-2.5, 5, 11.5]] } } },
    "anoint-child": { arms: { r: { pts: [[0.5, -4.5, 5], [-1.5, -2.5, 11]] } } },      // the hand on the head of a child in someone's arms (chrismation of a baby)
    "anoint-low": { lean: 0.4, arms: { r: { pts: [[0, -4.5, 6.5], [-1.5, -7, 13]] } } },   // bent over a bed 0.55 high, the hand just over the forehead of someone lying on it
    pour: { arms: { r: { pts: [[1.5, 2, 5.5], [4, 10.5, 9]], hand: "shell" } } },   // the shell held up and out, over the bowed head of someone beside him
    bow: { lean: 0.7, dip: 0.18, arms: BOTH(PRAY_ARM), extra: JOINED },                // bowed low from the hips, hands joined (over the font; before a bishop)
    elevate: { arms: BOTH({ pts: [[1, 2, 4], [0.5, 9, 5], [-5, 11.5, 5.5]], hand: "none" }), extra: [[-2, 1, 44, 45, 4, 6, "skin"], [-1, 0, 46, 49, 5, 5, "#fbf9f2"], [-2, 1, 47, 48, 5, 5, "#fbf9f2"]] },   // the arms go up beside the head, so his face shows under the Host
    offer: { offer: [6, 3] },
  };
  // Carrying a child: the forearms across the front, the child lying on them, his head at her left elbow.
  const CRADLE = (dz = 0, dy = 0) => BOTH({ pts: [[0, -6.5 + dy, 2 + dz * 0.45], [-5.5, -8 + dy, 5.5 + dz]] }), GOWN = "#fbf8f0";
  // What an outfit changes in the rig. sx: the shoulder, blocks from the middle; sleeveK: the sleeve's shade; sleeve: how
  // far down the arm it goes (none: to the hand); shoe: [wide, back, front]; skirt: how far down the legs the robe or
  // skirt goes, in blocks from the hip (a cassock: all the way); thin: bare legs two blocks thick below the hem.
  const OUTFITS = {
    sweater: { sx: 7, sleeveK: 0.93, shoe: [4, -2, 3], sole: true },
    tux: { sx: 7, sleeveK: 1.22, shoe: [4, -2, 3], sole: true, cuff: "#f1ede4" },       // cuff: a white shirt cuff at the wrist
    cassock: { sx: 7, sleeveK: 1.25, shoe: [4, -2, 3], skirt: 99 },
    dress: { sx: 6, sleeveK: 0.93, sleeve: 5.5, shoe: [2, -1, 2], skirt: 9.5, thin: true },
    // a vestment over a long robe. vest: the row its front and its back hang down to, and how far down the sides it
    // covers the body; cape: how far down the arm it lies (to the elbow)
    chasuble: { sx: 7, sleeveK: 0.92, shoe: [4, -2, 3], skirt: 99, cape: 7.5, vest: { front: 9, back: 7, side: 26 } },
    phelonion: { sx: 7, sleeveK: 0.92, shoe: [4, -2, 3], skirt: 99, cape: 7.5, cuff: "#d2a53c", vest: { front: 23, back: 6, side: 25 } },
    // a closed tunic over the robe, a block proud of it all the way round (`tunic`): a deacon's dalmatic to the knee,
    // a bishop's sakkos to the shin; capeTrim: a band at the end of its sleeve
    dalmatic: { sx: 7, sleeveK: 0.92, shoe: [4, -2, 3], skirt: 99, cape: 10.5, capeTrim: true, tunic: true, vest: { front: 13 } },
    sakkos: { sx: 7, sleeveK: 0.92, shoe: [4, -2, 3], skirt: 99, cape: 10.5, capeTrim: true, cuff: "#d2a53c", tunic: true, vest: { front: 7 } },
    nightshirt: { sx: 7, sleeveK: 0.96, shoe: [4, -2, 3], skirt: 99 },
  };
  // What is worn on the head: blocks from the chin row up ([x, rows above the chin, z, color]); the head's top row goes
  // under it. At most 8 rows above the head (16 in all), or the engine no longer finds the eyes (core.js splitHead).
  const HATS = {
    // a Latin mitre: a gold band, two white shields (front and back) with a gold middle and gold edges, the cleft
    // between them, two short lappets behind
    mitre() {
      const T = model(), W = "#f2efe4", G = "#c79a3e", half = [5, 5, 5, 5, 4, 3, 2, 1];
      T.box(-5, 4, 8, 10, -2, 1, W); for (const x of [-5, 4]) T.box(x, x, 10, 10, -2, 1, null);
      half.forEach((h, i) => { for (const z of [2, 3, -3, -4]) for (let x = -h; x <= h - 1; x++) T.set(x, 8 + i, z, x === -1 || x === 0 || (i >= 4 && (x === -h || x === h - 1)) ? G : W); });
      T.box(-5, 4, 6, 7, -4, 3, G);
      for (const x of [-1, 0]) T.set(x, 7, 3, "#8f2a2a");
      for (const x0 of [-3, 1]) for (let y = 0; y <= 5; y++) for (const x of [x0, x0 + 1]) T.set(x, y, -5, y < 2 ? G : W);
      return T.cells().filter((c) => c[3]);
    },
    // an Eastern bishop's crown: a gold band, a rounded gold body set with stones, a little cross on top
    crown() {
      const T = model(), G = "#d2a53c", D = "#a97c26";
      T.box(-5, 4, 8, 8, -4, 3, G); T.box(-6, 5, 9, 11, -5, 4, G); T.box(-5, 4, 12, 12, -4, 3, G); T.box(-3, 2, 13, 13, -3, 2, G);
      for (const x of [-6, 5]) for (const z of [-5, 4]) for (let y = 9; y <= 11; y++) T.del(x, y, z);
      for (const x of [-3, 2]) for (const z of [-3, 2]) T.del(x, 13, z);
      T.box(-5, 4, 6, 7, -4, 3, D);
      for (const [x, z] of [[-1, 4], [0, 4], [-1, -5], [0, -5]]) T.set(x, 10, z, "#8f2a2a");            // a red stone in front and behind
      for (const [x, z] of [[-6, -1], [-6, 0], [5, -1], [5, 0]]) T.set(x, 10, z, "#2f5fae");            // a blue one on each side
      for (const [x, z] of [[-4, 4], [3, 4], [-4, -5], [3, -5], [-6, -3], [-6, 2], [5, -3], [5, 2]]) T.set(x, 10, z, "#f6f2e8");   // pearls between
      for (let x = -5; x <= 4; x += 2) for (const z of [3, -4]) T.set(x, 7, z, "#f6f2e8");
      T.box(-1, 0, 14, 15, -1, 0, "#f6f2e8");
      return T.cells();
    },
  };
  const LEG2 = { x: [1, 2, 2], y: [2, 1, 2], z: [2, 2, 1] }, FOOT2 = { x: [1, 2, 2], y: [2, 1, 2], z: [2, 2, 1] };
  function hostPose(who, name) {
    const P = HOST_POSES[name]; if (!P) throw new Error("no pose " + name);
    if (P.mirror && who.carry) {
      // someone carrying a child: only the legs change sides, the child stays in the same arm (his note, Dec 23, 2026:
      // "the baby animation switches sides as the mother walks")
      const Q = HOST_POSES[P.mirror];
      return buildPose(who, { ...Q, legs: Q.legs && { l: Q.legs.r, r: Q.legs.l }, arms: CRADLE(...(Q.offer || [])), extra: [] });
    }
    if (P.mirror) {
      const b = hostPose(who, P.mirror); b.body = b.body.map(([x, y, z, c]) => [-1 - x, y, z, c]);
      // what is on one side only stays on its side (his note, Dec 22, 2026: "when tux man is walking, his pocket square switches sides")
      const sq = b.body.filter((v) => v[3] === SQUARE);
      if (sq.length) { const at = new Map(b.body.map((v) => [v[0] + "," + v[1] + "," + v[2], v])); for (const v of sq) { const o = at.get(-1 - v[0] + "," + v[1] + "," + v[2]); v[3] = o ? o[3] : who.main; if (o) o[3] = SQUARE; } }
      b.cells = [...b.body, ...b.head.cells]; return b;
    }
    return buildPose(who, who.carry ? { ...P, arms: CRADLE(...(P.offer || [])), extra: [] } : P);
  }
  function buildPose(who, P) {
    const O = OUTFITS[who.outfit], M = model(), up = P.up || 0, m = who.main, sleeve = mul(m, O.sleeveK), shine = [], HY = 35 + up;
    const sole = O.sole ? mul(who.shoe, 0.6) : who.shoe, robe = O.skirt != null, dress = who.outfit === "dress";
    const outOf = (L) => (dress ? 0 : L?.out || 0), hips = Math.max(outOf(P.legs?.r), outOf(P.legs?.l));
    if (who.outfit === "sweater") {
      M.box(-6, 5, 27 + up, 34 + up, -2, 1, m); M.box(-5, 4, 21 + up, 26 + up, -2, 1, m); M.box(-5, 4, 21 + up, 21 + up, -2, 1, mul(m, 0.8));
      for (const x of [-6, 5]) for (let z = -2; z <= 1; z++) M.del(x, 34 + up, z);
      for (const x of [-4, 3]) { M.set(x, 34 + up, 1, C.collar); M.set(x, 34 + up, 0, C.collar); }
      M.box(-5 - hips, 4 + hips, 17 + up, 20 + up, -2, 1, who.legs);
    } else if (who.outfit === "tux") {
      // a black dinner jacket down over the hips, satin lapels round a white shirt front, a black bow tie, a white pocket square
      const SHIRT = "#f1ede4", SATIN = "#34343f", BOW = "#0c0c10";
      M.box(-6, 5, 27 + up, 34 + up, -2, 1, m); M.box(-5, 4, 21 + up, 26 + up, -2, 1, m); M.box(-5 - hips, 4 + hips, 19 + up, 20 + up, -2, 1, m);
      M.box(-5 - hips, 4 + hips, 19 + up, 19 + up, -2, 1, mul(m, 0.8)); M.box(-5 - hips, 4 + hips, 17 + up, 18 + up, -2, 1, who.legs);
      for (const x of [-6, 5]) for (let z = -2; z <= 1; z++) M.del(x, 34 + up, z);
      for (const [y, hw] of [[34, 3], [33, 3], [32, 2], [31, 2], [30, 1], [29, 1], [28, 1]]) {
        M.box(-hw, hw - 1, y + up, y + up, 1, 1, SHIRT);
        for (const x of [-hw - 1, hw]) M.set(x, y + up, 1, SATIN);
      }
      M.box(-2, 1, 33 + up, 33 + up, 1, 1, BOW);
      for (const x of [3, 4]) M.set(x, 30 + up, 1, SQUARE);
      for (const x of [-1, 0]) M.set(x, 26 + up, 1, SATIN);                                        // the button
    } else if (who.outfit === "cassock" || who.outfit === "nightshirt" || O.vest) {
      M.box(-6, 5, 27 + up, 34 + up, -2, 1, m); M.box(-5, 4, 21 + up, 26 + up, -2, 1, m); M.box(-5 - hips, 4 + hips, 17 + up, 20 + up, -2, 1, m);
      for (const x of [-6, 5]) for (let z = -2; z <= 1; z++) M.del(x, 34 + up, z);
    } else {
      M.box(-5, 4, 28 + up, 34 + up, -2, 1, m); M.box(-4, 3, 22 + up, 27 + up, -2, 1, m); M.box(-4, 3, 21 + up, 21 + up, -2, 1, mul(m, 0.7));
      for (const x of [-5, 4]) for (let z = -2; z <= 1; z++) M.del(x, 34 + up, z);
      for (const x of [-1, 0]) M.set(x, 34 + up, 1, who.skin);                                       // the neckline
      for (let y = 17 + up; y <= 20 + up; y++) { const hw = 4 + Math.round((20 + up - y) * 3 / 13); M.box(-hw, hw - 1, y, y, -2, 1, m); }
    }
    const covered = [];                                             // the leg blocks under a robe or skirt: [x, y, z, blocks from the hip]
    const side = (s, make) => { const T = model(); make(T, (x) => (s < 0 ? -1 - x : x)); for (const [x, y, z, c] of T.cells()) M.set(s < 0 ? -1 - x : x, y, z, c); };
    for (const s of [-1, 1]) side(s, (T, mx) => {                                                   // a leg and its shoe
      const L = P.legs?.[s < 0 ? "r" : "l"] || { parts: [[[16.5 + up, 0], [2.5, 0]]], shoe: { at: 0 } }, cx = 3 + outOf(L), x0 = cx - 2;
      let far = 0;
      for (const part of L.parts) {
        const pts = (part.shin || part).map(([y, z]) => [cx, y, z]);
        if (!robe) {
          const got = limb(T, pts, part.shin ? SHIN : LEG, () => who.legs), best = new Map();
          for (const [x, y, z, , D] of got) if (x === x0 + 1) { const k = D === 1 ? "y" + y : "z" + z, v = D === 1 ? z : y; if (!best.has(k) || v > best.get(k)[3]) best.set(k, [x, y, z, v]); }
          for (const [x, y, z] of best.values()) T.set(x, y, z, mul(who.legs, 1.14));               // the crease: down the front, or along the top of a thigh
          continue;
        }
        // under the cloth a leg is as thick as the host's, so it fills the skirt; below the hem it is bare and thin
        for (const [x, y, z, d] of limb(model(), pts, part.shin ? SHIN : LEG, () => m)) if (far + d <= O.skirt) { T.set(x, y, z, m); covered.push([mx(x), y, z, far + d]); }
        if (O.thin) for (const [x, y, z, d] of limb(model(), pts, LEG2, () => who.skin)) if (far + d > O.skirt) T.set(x, y, z, who.skin);
        for (let i = 0; i + 1 < pts.length; i++) far += Math.hypot(pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      }
      const sh = L.shoe, [W, zb, zf] = O.shoe, a = cx - W / 2, b = cx + W / 2 - 1;
      if (sh.heel) {                                                                                // tipped: the heel up
        const got = limb(T, [[cx, ...sh.heel], [cx, ...sh.toe]], O.thin ? FOOT2 : FOOT, () => who.shoe), low = new Map();
        for (const [x, y, z] of got) { const k = x + "," + z; if (!low.has(k) || y < low.get(k)[1]) low.set(k, [x, y, z]); }
        for (const [x, y, z] of low.values()) T.set(x, y, z, sole);
      } else if (sh.back != null) { const n = O.thin ? 3 : 4; T.box(a, b, 0, 1, sh.back - n, sh.back, who.shoe); T.box(a, b, 1, 1, sh.back - n, sh.back, sole); }   // kneeling: the foot lies behind, sole up
      else { const y = sh.y || 0; T.box(a, b, y, y + 1, sh.at + zb, sh.at + zf, who.shoe); T.box(a, b, y, y, sh.at + zb, sh.at + zf, sole); }
    });
    if (robe) {
      // the cloth: at each height, one piece round both legs (a stride swings it; kneeling, it lies over the shins)
      const rows = new Map();
      for (const [x, y, z, d] of covered) { const r = rows.get(y); if (!r) rows.set(y, { x0: x, x1: x, z0: z, z1: z, d }); else { r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); r.z0 = Math.min(r.z0, z); r.z1 = Math.max(r.z1, z); r.d = Math.min(r.d, d); } }
      for (const [y, r] of rows) {
        const hw = dress ? 4 + Math.round((4 + r.d) * 3 / 13) : r.d >= 8.5 ? 6 : 5, dz = dress && hw >= 6 ? 1 : 0;
        M.box(Math.min(-hw, r.x0), Math.max(hw - 1, r.x1), y, y, Math.min(-2 - dz, r.z0), Math.max(1 + dz, r.z1), dress && r.d > O.skirt - 1 ? mul(m, 0.82) : m);
      }
    }
    if (who.outfit === "cassock") {
      // buttons, the collar and the stole go on the front of the robe, wherever the pose puts it; seated, the stole lies along the lap
      const front = (x, y) => { for (let z = 14; z >= -14; z--) if (M.get(x, y, z)?.[3] === m) return z; return null; };
      for (let y = 31 + up; y >= (P.lap ? 21 + up : 3); y -= 3) for (const x of [-1, 0]) { const z = front(x, y); if (z != null) M.set(x, y, z, "#4a4a56"); }
      for (const x of [-1, 0]) M.set(x, 34 + up, 1, "#ffffff");
      for (const x0 of [-4, 2]) for (const x of [x0, x0 + 1]) {
        const way = [];
        for (let y = 34 + up; y >= (P.lap ? 21 + up : 0); y--) { const z = front(x, y); if (z != null) way.push([y, z]); }
        if (P.lap) { const top = 20 + up, zf = front(x, top); for (let z = 2; z <= zf; z++) way.push([top, z]); for (let y = top - 1; y >= 0; y--) { const z = front(x, y); if (z != null) way.push([y, z]); } }
        way.slice(0, 23).forEach(([y, z], i) => M.set(x, y, z, i === 18 || i === 22 ? GOLD : who.stole));
        M.box(x, x, 34 + up, 34 + up, -2, 1, who.stole);
      }
    }
    if (O.vest) {
      // A vestment over the robe: over the shoulders and down the sides, a panel in front and one behind, each a block
      // proud of the cloth wherever the pose puts it (so it swings with a stride). Kneeling or sitting it ends at the hips.
      const V = who.vest, TR = who.trim, top = 34 + up, low = up < -2 || P.lap, fz = new Map(), bz = new Map();
      for (const [x, y, z] of M.cells()) if (x >= -6 && x <= 5) { if (!(fz.get(y) >= z)) fz.set(y, z); if (!(bz.get(y) <= z)) bz.set(y, z); }
      const front = (x, y) => { for (let z = 14; z >= -14; z--) if (M.get(x, y, z)?.[3] === m) return z; return null; };
      if (O.tunic) {
        // A closed tunic, a block proud of the robe all the way round and following it at every height, so it swings
        // with a stride: straight sides, no waist. Kneeling it reaches down the thighs; seated it ends at the hips.
        const sak = who.outfit === "sakkos", y0 = P.lap ? 19 + up : Math.max(O.vest.front + up, 4), W = who.stole, mod = (n, k) => ((n % k) + k) % k;
        M.box(-5, 4, top, top, -2, 1, V);
        for (let y = top; y >= y0; y--) {
          const k = y - y0, yr = y - up, hw = Math.min(6, 5 + top - y), zf = Math.max(2, (fz.get(y) ?? 1) + 1), zb = Math.min(-3, (bz.get(y) ?? -2) - 1);
          for (let x = -hw; x <= hw - 1; x++) for (let z = zb; z <= zf; z++) {
            const face = z === zf || z === zb, wall = x === -hw || x === hw - 1; if (!face && !wall) continue;
            const a = Math.abs(x + 0.5), u = face ? x : z;
            // a sakkos: little red flowers all over, a red hem two rows deep. A dalmatic: two stripes down it, front and
            // back, with a bar across them at the chest and near the hem; a hem all round.
            const deco = k === 0 || (sak ? k === 1 || (mod(u, 4) === 1 && mod(yr, 4) === 1) || (mod(u, 4) === 3 && mod(yr, 4) === 3) : face && (a === 3.5 || ((yr === 29 || k === 3) && a < 3.5)));
            M.set(x, y, z, deco ? TR : V);
          }
        }
        if (sak && !P.lap) {
          // the omophorion: a wide white band over both shoulders, meeting in a V on the chest and hanging down the
          // middle, in front and behind, with crosses on it; it lies a block proud of the sakkos
          for (const s of [1, -1]) for (let y = top; y >= Math.max(y0 + 4, 13 + up); y--) {
            const yr = y - up, d = yr - 28, hw = Math.min(6, 5 + top - y), z = (s > 0 ? Math.max(2, (fz.get(y) ?? 1) + 1) : Math.min(-3, (bz.get(y) ?? -2) - 1)) + s;
            for (let x = -hw; x <= hw - 1; x++) {
              const a = Math.abs(x + 0.5); if (!(d >= 1 ? a >= d - 1.5 && a <= d + 0.5 : a < 2)) continue;
              const r = mod(yr, 6);
              M.set(x, y, z, d < 1 && yr > 15 && (r === 3 || (a < 1 && (r === 2 || r === 4))) ? TR : yr <= 14 ? GOLD : W);
            }
          }
          for (let x = -5; x <= 4; x++) for (let z = -2; z <= 1; z++) if (Math.abs(x + 0.5) >= 2) M.set(x, top + 1, z, W);
        }
      } else {
      if (who.outfit === "phelonion" && !low) {
        // the epitrachelion: one wide band down the middle of the front, little crosses on it, a fringe at the foot
        for (let y = O.vest.front + up; y >= 4; y--) for (let x = -2; x <= 1; x++) {
          const z = front(x, y); if (z == null) continue;
          const r = y % 6, mid = x === -1 || x === 0;
          M.set(x, y, z, y <= 5 ? TR : (r === 3 || (mid && (r === 2 || r === 4))) ? TR : who.stole);
        }
      }
      M.box(-6, 5, O.vest.side + up, top, -2, 1, V);
      for (const x of [-6, 5]) for (let z = -2; z <= 1; z++) M.del(x, top, z);
      const panel = (s, bottom, deco) => {
        const y0 = Math.max(low ? 19 + up : bottom + up, 0);
        for (let y = top; y >= y0; y--) {
          const k = y - y0, hw = Math.min(6, 4 + k, 5 + top - y);                                   // rounded at the foot, and at the shoulders
          const z = s > 0 ? Math.max(2, (fz.get(y) ?? 1) + 1) : Math.min(-3, (bz.get(y) ?? -2) - 1);
          for (let x = -hw; x <= hw - 1; x++) M.set(x, y, z, deco(Math.abs(x + 0.5), y - up, k, hw) ? TR : V);
        }
      };
      if (who.outfit === "chasuble") {
        // the orphrey: a gold column with a Y to the shoulders, front and back; a gold hem
        const orphrey = (a, yr, k) => a < 1 || k === 0 || (yr >= 29 && yr <= 33 && (a - 0.5 === yr - 28 || a - 0.5 === yr - 29));
        panel(1, O.vest.front, orphrey); panel(-1, O.vest.back, orphrey);
      } else {
        // the phelonion: short in front (a trimmed edge), long behind with a cross on the back and a trimmed hem
        panel(1, O.vest.front, (a, yr, k, hw) => k === 0 || (k === 1 && a > hw - 1));
        panel(-1, O.vest.back, (a, yr, k) => k <= 1 || (a < 1 && yr >= 21 && yr <= 31) || (a < 3 && yr >= 27 && yr <= 28));
      }
      }
    }
    for (const s of [-1, 1]) side(s, (T) => {                                                       // an arm
      const A = P.arms?.[s < 0 ? "r" : "l"] || {}, S = [O.sx, 33.5 + up, -0.5], rel = ([dx, dy, dz]) => [S[0] + dx, S[1] + dy, S[2] + dz];
      const pts = [rel(A.from || [0, 0, 0]), ...(A.pts || [[0, -7, 0], [0, -14, 0]]).map(rel)];
      let len = 0; for (let i = 0; i + 1 < pts.length; i++) len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      const cut = O.sleeve ?? len - (A.hand === "none" || A.hand === "flat" ? 0 : 2.5);                                    // where the sleeve ends
      limb(T, pts, ARM, (d) => (d > cut ? who.skin : O.cape != null && d <= O.cape ? (O.capeTrim && d > O.cape - 1.2 ? who.trim : who.vest) : d > cut - 1 && (O.sleeve || A.cuff !== false) ? O.cuff || mul(sleeve, 0.8) : sleeve));
      if (!A.from) for (let z = -2; z <= 0; z++) T.del(O.sx, 33 + up, z);                           // the rounded shoulder
      if (A.hand === "open") { const b = pts[pts.length - 1]; T.box(Math.round(b[0] - 1), Math.round(b[0]), Math.round(b[1]), Math.round(b[1]) + 1, Math.round(b[2] - 1), Math.round(b[2]), who.skin); }   // fingers: the hand two blocks taller
      if (A.hand === "shell") { const b = pts[pts.length - 1].map(Math.round); T.box(b[0] - 2, b[0], b[1] + 1, b[1] + 1, b[2] - 1, b[2] + 2, "#d9dfe6"); T.box(b[0] - 1, b[0] - 1, b[1] + 1, b[1] + 1, b[2], b[2] + 1, "#a9d3ec"); }   // a baptismal shell in the hand, water in it
      if (A.hand === "grip") { const b = pts[pts.length - 1].map(Math.round); T.set(b[0], b[1], b[2], "#00ff00"); }   // the engine's hand block: what he holds sits on it (a candle, the oil)
      if (A.hand === "flat") { const b = pts[pts.length - 1].map(Math.round); T.box(b[0] - 2, b[0], b[1] - 1, b[1] - 1, b[2], b[2] + 3, who.skin); }   // palm down, the fingers forward (laid on a head)
      if (A.hand === "point") {                                                                     // the first finger, straight on from the top of the fist
        const a = pts[pts.length - 2], b = pts[pts.length - 1], n = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = [0, 1, 2].map((j) => (b[j] - a[j]) / n);
        for (let k = 0.6; k <= 2.6; k += 0.5) T.set(Math.round(b[0] - 1 + u[0] * k), Math.round(b[1] + 0.5 + u[1] * k), Math.round(b[2] - 0.5 + u[2] * k), who.skin);
      }
    });
    const near = 7 - O.sx;                                                                          // narrower shoulders: resting hands come in as much
    for (const [x0, x1, y0, y1, z0, z1, c] of P.extra || []) { const dx = x0 > 0 ? -near : x1 < -1 ? near : 0; M.box(x0 + dx, x1 + dx, y0 + up, y1 + up, z0, z1, c === "skin" ? who.skin : c); }
    const H = [];
    for (const [x, y, z, c, k] of head(who)) {
      for (let i = 0; i < 8; i++) H.push([2 * x - 1 + (i & 1), HY + 2 * y + ((i >> 1) & 1), 2 * z + ((i >> 2) & 1), c]);
      if (k === "E" && z === 1) shine.push([2 * x - 1, HY + 2 * y, 3, 2]);
    }
    if (who.hat) { for (let i = H.length - 1; i >= 0; i--) if (H[i][1] >= HY + 6) H.splice(i, 1); for (const [x, y, z, c] of HATS[who.hat]()) H.push([x, HY + y, z, c]); }
    if (who.carry) {
      // The child: a face of her skin with closed eyes in a white bonnet, at her left elbow; a body in a long white
      // gown that hangs down past his feet. He stays below her chin row, clear of her hair, so her head turns alone.
      const [dz = 0, dy = 0] = P.offer || [], cy = 29.3 + up + dy, cz = 4.8 + dz, T = model(), lace = "#e6e0d0";
      T.ell(-0.5, cy, cz, 5.2, 2.3, 2.3, GOWN);
      T.box(-5, -2, Math.round(cy) - 8, Math.round(cy), Math.round(cz) - 1, Math.round(cz) + 1, GOWN);
      for (let x = -5; x <= -2; x++) for (let z = Math.round(cz) - 1; z <= Math.round(cz) + 1; z++) { T.set(x, Math.round(cy) - 8, z, lace); if ((x + z) % 2 === 0) T.del(x, Math.round(cy) - 8, z); else T.set(x, Math.round(cy) - 7, z, lace); }
      // a white christening bonnet round the little face (a dark head of hair read as her fist)
      T.ell(4.6, cy + 0.3, cz, 2.7, 2.7, 2.7, (x, y, z) => (z < cz + 0.4 || y >= cy + 1.9 || y < cy - 1.6 || x >= 7 || x <= 1 ? (z >= cz + 0.4 || (y >= cy + 1.9 && z >= cz - 0.6) ? lace : GOWN) : who.skin));
      for (const x of [3, 5]) { const z = T.front(x, Math.round(cy)); if (z != null) T.set(x, Math.round(cy), z, mul(who.skin, 0.6)); }
      for (const [x, y, z, c] of T.cells()) M.set(x, y, z, c);
    }
    const body = M.cells();
    // `lean`: bent forward from the hips (over a sick-bed): every row above the hips goes that much further forward a
    // row, and the head, kept whole and upright, goes with the neck. `dip`: a deep bow also comes down (that much a row).
    if (P.lean) {
      const hip = 20 + up, by = (y) => Math.round(Math.max(0, y - hip) * P.lean), dn = (y) => Math.round(Math.max(0, y - hip) * (P.dip || 0)), dh = by(HY), dd = dn(HY);
      const moved = new Map();
      for (const c of body.slice().sort((a, b) => a[1] - b[1])) { const y = c[1] - dn(c[1]), z = c[2] + by(c[1]); moved.set(`${c[0]},${y},${z}`, [c[0], y, z, ...c.slice(3)]); }
      body.length = 0; body.push(...moved.values());
      for (const c of H) { c[2] += dh; c[1] -= dd; }
      for (const c of shine) { const top = c[1] >= HY; c[2] += top ? dh : by(c[1]); c[1] -= top ? dd : dn(c[1]); }
      return { cells: [...body, ...H], body, head: { cells: H, neck: [0, HY - dd, -0.5 + dh] }, V: 1.2 / 43, shine, nod: P.nod || 0, turn: P.turn || 0, centre: [0, 0] };
    }
    return { cells: [...body, ...H], body, head: { cells: H, neck: [0, HY, -0.5] }, V: 1.2 / 43, shine, nod: P.nod || 0, turn: P.turn || 0, centre: [0, 0] };
  }

  const BUILD = {
    // 1. Tall blocks: 20 high, one block = 6 cm (today's are 15 cm)
    blocks(who = WHO.host) {
      const M = model(), HY = 16, m = who.main, shine = [];
      for (const [x, y, z, c, k] of head(who)) { M.set(x, HY + y, z, c); if (k === "E" && z === 1) shine.push([x, HY + y, 1, 1]); }
      if (who.outfit === "sweater") {
        M.box(-2, 2, 8, 15, -1, 0, m); M.box(-2, 2, 8, 8, -1, 0, mul(m, 0.82));
        for (const x of [-3, 3]) { M.box(x, x, 9, 14, -1, 0, mul(m, 0.9)); M.box(x, x, 8, 8, -1, 0, who.skin); }
        for (const x of [-2, 1]) { M.box(x, x + 1, 1, 7, -1, 0, who.legs); M.box(x, x + 1, 0, 0, -1, 1, who.shoe); }
      } else if (who.outfit === "cassock") {
        M.box(-2, 2, 1, 15, -1, 0, m);
        for (const x of [-3, 3]) { M.box(x, x, 9, 14, -1, 0, mul(m, 1.25)); M.box(x, x, 8, 8, -1, 0, who.skin); }
        for (const x of [-2, 1]) M.box(x, x + 1, 0, 0, -1, 1, who.shoe);
        M.set(0, 15, 0, "#ffffff");                                                  // the collar
        for (const x of [-1, 1]) { for (let y = 6; y <= 15; y++) M.set(x, y, 0, who.stole); M.set(x, 5, 0, GOLD); }
      } else {
        M.box(-2, 2, 6, 15, -1, 0, m); M.box(-3, 3, 3, 5, -1, 0, m); M.box(-2, 2, 9, 9, -1, 0, mul(m, 0.7));
        for (const x of [-3, 3]) { M.box(x, x, 12, 14, -1, 0, mul(m, 0.9)); M.box(x, x, 8, 11, -1, 0, who.skin); }
        for (const x of [-1, 1]) { M.box(x, x, 1, 2, -1, 0, who.skin); M.box(x, x, 0, 0, -1, 1, who.shoe); }
      }
      return { cells: M.cells(), V: 1.2 / 20, shine };
    },

    // 2. Double detail: his head with every block made 2 × 2 × 2 (his eye shine kept), on a body with a little more to it
    double(who = WHO.host, pose) { return hostPose(who, pose || "stand"); },

    // 3. Fine: small blocks (1.25 cm), 8 heads tall, rounded, with a real face and clothes
    fine() {
      const M = model(), skin = tn(C.skin, 0.025), hair = tn(C.hair, 0.12), tr = tn(C.trousers, 0.05);
      const knit = (k) => (x, y, z) => mul(C.sweater, k * (y % 2 ? 0.93 : 1) * (1 + (hash(x, y, z) - 0.5) * 0.06));
      const sw = (x, y, z) => knit(y < 47 ? 0.78 : 1)(x, y, z), arm = (x, y, z) => knit(y < 47 ? 0.78 : 0.95)(x, y, z);
      for (const s of [-1, 1]) {
        M.ell(s * 4.3, 1.2, 1.6, 3.1, 3.0, 6.4, tn(C.shoe, 0.06), (x, y) => y > 0);
        M.tube([[s * 4.1, 2, 0, 2.7, 3.0], [s * 4.3, 24, 0.3, 3.1, 3.4], [s * 4.6, 46, 0, 4.1, 4.5]], tr);
      }
      for (let x = -9; x <= 8; x++) for (let z = -6; z <= 9; z++) if (M.get(x, 0, z)) M.set(x, 0, z, mul(C.shoe, 0.55));
      M.ell(0, 45.5, 0, 8.7, 4.5, 4.9, tr);
      M.tube([[0, 44, 0, 8.7, 5.1], [0, 52, 0, 8.5, 5.0], [0, 64, 0.3, 9.9, 5.8], [0, 71, 0, 10.5, 5.1], [0, 75.5, 0, 6.0, 4.3]], sw);
      for (const s of [-1, 1]) {
        M.ell(s * 10.2, 69.3, 0, 3.2, 3.2, 3.5, arm);
        M.tube([[s * 12.9, 44, 1.7, 2.3, 2.6], [s * 12.6, 57, 0.5, 2.7, 3.0], [s * 11.3, 70.4, 0, 3.0, 3.3]], arm);
        M.ell(s * 13.0, 40.8, 2.0, 1.9, 3.7, 2.4, skin);
        M.ell(s * 11.9, 41.6, 3.6, 1.0, 1.9, 1.2, skin);                              // thumb
      }
      M.tube([[0, 74, 0, 5.0, 4.5], [0, 77.4, 0, 4.4, 4.1]], C.collar);
      M.tube([[0, 74, 0.2, 3.2, 3.2], [0, 82, 0.2, 3.3, 3.4]], skin);
      for (let y = 74; y <= 77; y++) for (let x = -2; x <= 1; x++) if (Math.abs(x + 0.5) < (y - 73.5) * 0.5) for (let z = 2; z <= 5; z++) if (M.get(x, y, z)) M.set(x, y, z, skin);   // the open collar
      const HC = 87.5, RX = 5.9, RY = 7.6, RZ = 6.5, HZ = 0.3;
      M.ell(0, HC, HZ, RX, RY, RZ, skin);
      for (const s of [-1, 1]) M.ell(s * 6.0, 86.4, 0, 0.9, 1.8, 1.2, tn(C.skin, 0.02));
      // hair: over the top and down the back, a little lower on one side of the brow; a full beard round the jaw
      M.ell(0, HC, HZ, RX + 0.9, RY + 1.0, RZ + 0.9, hair, (x, y, z) => y > 92.9 - (x < -0.5 && z > 2 ? 0.9 : 0) - clamp((2.4 - z) / 6) * 10.8);
      M.ell(0, 93.4, -0.4, 5.9, 3.2, 6.5, hair, (x, y, z) => z < 5.0);
      M.ell(0, HC, HZ, RX + 0.6, RY + 0.5, RZ + 0.7, hair, (x, y, z) => z > -1.2 && y < 83.9 + (Math.abs(x) / RX) ** 2 * 4.6);
      M.ell(0, 80.3, 2.3, 4.5, 2.7, 4.2, hair);
      for (let x = -2; x <= 1; x++) M.paint(x, 82, "#7a3f34");                       // mouth
      for (const x0 of [-4, 1]) {
        for (let i = 0; i < 3; i++) { M.paint(x0 + i, 87, i === 1 ? C.eye : "#f4ece0"); M.paint(x0 + i, 89, mul(C.hair, 1.25)); }
      }
      for (const y of [84, 85, 86]) for (const x of [-1, 0]) { const z = M.front(x, y); M.set(x, y, z + 1, mul(C.skin, y === 84 ? 0.93 : 1.0)); }
      return { cells: M.cells(), V: 1.2 / 97 };
    },

    // 4. Peg figure: turned on a lathe and painted, like a wooden saint doll but tall and slim
    peg() {
      const M = model(), HC = 80.5, HR = 8.6, skin = tn(C.skin, 0.02), hair = tn(C.hair, 0.08), sw = tn(C.sweater, 0.03);
      const r = (y) => (y < 2 ? 11.2 : y < 58 ? 10.4 - ((y - 2) / 56) * 2.0 : y < 69 ? 3.8 + 4.6 * Math.sqrt(Math.max(0, 1 - ((y - 58) / 11) ** 2)) : 3.8);
      const paint = (x, y, z) => y < 2 ? tn(C.wood, 0.04)(x, y, z)
        : y < 7 && z > 1.5 && Math.abs(x) > 1.2 && Math.abs(x) < 8.2 ? C.shoe
        : y < 30 ? (z > 0 && Math.abs(x) < 0.9 ? mul(C.trousers, 0.55) : tn(C.trousers, 0.03)(x, y, z)) : y < 33 ? mul(C.sweater, 0.78) : y < 67 ? sw(x, y, z)
        : y < 69 ? (z > 0 && Math.abs(x) < (y - 66) * 0.8 ? C.skin : C.collar) : skin(x, y, z);
      for (let y = 0; y < 72; y++) { const R = r(y + 0.5); for (let x = -12; x <= 11; x++) for (let z = -12; z <= 11; z++) if ((x + 0.5) ** 2 + (z + 0.5) ** 2 <= R * R) M.set(x, y, z, paint(x + 0.5, y, z + 0.5)); }
      for (const s of [-1, 1]) {
        M.tube([[s * 9.7, 35, 1.6, 2.3, 2.9], [s * 8.5, 62, 0.4, 2.7, 3.1]], tn(mul(C.sweater, 0.88), 0.03));
        M.ell(s * 10.0, 32.6, 2.2, 2.2, 2.9, 2.5, skin);
      }
      M.ell(0, HC, 0, HR, HR, HR, skin);
      M.ell(0, HC, 0, HR + 0.8, HR + 0.8, HR + 0.8, hair, (x, y, z) => y > HC + 5.4 - clamp((3.5 - z) / 7) * 10.5);
      M.ell(0, HC, 0, HR + 0.6, HR + 0.6, HR + 0.6, hair, (x, y, z) => z > 0.5 && y < HC - 3.7 + (Math.abs(x) / HR) ** 2 * 4.4);
      for (const x0 of [-4, 2]) for (const y of [82, 83]) for (const x of [x0, x0 + 1]) M.paint(x, y, C.eye);
      return { cells: M.cells(), V: 1.2 / 90 };
    },

    // 5. Stained glass: a flat figure three blocks thick, colored panes with dark lead between them, lit from inside
    glass() {
      const G = { skin: "#f2cfa2", hair: "#6a3a14", sweater: "#2f6fd0", trousers: "#9a6226", shoe: "#3a2416", collar: "#f6f0e0", lead: "#15100c" };
      const region = (x, y) => {
        const ax = Math.abs(x), side = x < 0 ? "l" : "r";
        const dh = Math.hypot(x, y - 78);
        if (dh <= 8.6) {
          if (y > 82.2 - (ax / 8.6) ** 3 * 5.5) return ["hair", G.hair];
          if (y < 74.4 + (ax / 8.6) ** 2 * 3.2) return ["beard", mul(G.hair, 0.8)];
          if ((y === 78.5 || y === 79.5) && ax > 2.9 && ax < 4.6) return ["face", G.lead];
          return ["face", G.skin];
        }
        if (y >= 66 && y < 70 && ax < 2.7) return ["neck", G.skin];
        if (y >= 64.5 && y < 68 && ax < 5.2 && ax >= 2.7) return ["collar" + side, G.collar];
        if (y >= 62 && y < 67.5 && ax < 13.3 - ((y - 62) / 5.5) ** 2 * 8.5) return ["yoke" + side, G.sweater];
        if (y >= 40 && y < 62) {
          const hw = lerp(8.6, 9.5, (y - 40) / 22);
          if (ax < hw) return ["torso" + Math.floor((y - 40 + ax * 0.7) / 9), G.sweater];
        }
        if (y >= 35 && y < 62) {
          const hw = lerp(8.6, 9.5, clamp((y - 40) / 22)), outer = lerp(12.9, 13.3, (y - 35) / 27);
          if (ax >= hw && ax < outer) return y < 40.5 ? ["hand" + side, G.skin] : ["arm" + side + Math.floor((y - 40.5) / 11), G.sweater];
        }
        if (y >= 4 && y < 40 && ax < lerp(7.0, 8.7, (y - 4) / 36) && ax > 0.01) return ["leg" + side + Math.floor((y - 4) / 12.5), G.trousers];
        if (y >= 0 && y < 4 && ax > 0.9 && ax < 8.2) return ["shoe" + side, G.shoe];
        return null;
      };
      const M = model(), at = (x, y) => region(x + 0.5, y + 0.5), paneK = (id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return 0.8 + ((h % 1000) / 1000) * 0.42; };
      for (let x = -16; x <= 15; x++) for (let y = 0; y < 90; y++) {
        const a = at(x, y); if (!a) continue;
        const R = at(x + 1, y), U = at(x, y + 1), L = at(x - 1, y), D = at(x, y - 1);
        const lead = !R || !U || !L || !D || R[0] !== a[0] || U[0] !== a[0];
        const c = lead || a[1] === G.lead ? G.lead : a[1] === G.skin || a[1] === G.collar ? a[1] : mul(a[1], paneK(a[0]));
        for (let z = -1; z <= 1; z++) M.set(x, y, z, c);
      }
      return { cells: M.cells(), V: 1.2 / 87, basic: true };
    },
  };

  // 6. Low-poly: smooth faceted shapes (the "higher-res 3D model" idea), in the same colors
  function lowpoly(THREE) {
    const g = new THREE.Group(), mat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
    const add = (geo, c, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); if (o.s) m.scale.set(...o.s); if (o.r) m.rotation.set(...o.r); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.05, 0.036, 0.5, 6), C.trousers, s * 0.058, 0.29, 0);
      add(new THREE.CylinderGeometry(0.036, 0.05, 0.045, 5), C.shoe, s * 0.058, 0.0225, 0.022, { s: [1, 1, 1.9] });
      add(new THREE.CylinderGeometry(0.036, 0.028, 0.36, 6), mul(C.sweater, 0.94), s * 0.158, 0.765, 0, { r: [0, 0, s * 0.1] });
      add(new THREE.IcosahedronGeometry(0.031, 0), C.skin, s * 0.178, 0.565, 0.005);
          }
    add(new THREE.CylinderGeometry(0.128, 0.098, 0.4, 8), C.sweater, 0, 0.74, 0, { s: [1, 1, 0.62] });
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 8), mul(C.sweater, 0.8), 0, 0.5575, 0, { s: [1, 1, 0.62] });
    add(new THREE.CylinderGeometry(0.046, 0.128, 0.05, 8), C.sweater, 0, 0.965, 0, { s: [1, 1, 0.62] });
    add(new THREE.CylinderGeometry(0.04, 0.046, 0.02, 8), C.collar, 0, 0.998, 0);
    add(new THREE.CylinderGeometry(0.03, 0.033, 0.05, 6), C.skin, 0, 1.012, 0);
    // the head: one faceted ball; the hair and beard are the same ball a little bigger, keeping only their faces
    const HY = 1.098, R = 0.094, ball = new THREE.IcosahedronGeometry(1, 2).toNonIndexed(), P = ball.attributes.position.array;
    const shell = (keep, k, c) => {
      const out = [];
      for (let i = 0; i < P.length; i += 9) {
        const cx = (P[i] + P[i + 3] + P[i + 6]) / 3, cy = (P[i + 1] + P[i + 4] + P[i + 7]) / 3, cz = (P[i + 2] + P[i + 5] + P[i + 8]) / 3;
        if (keep(cx, cy, cz)) for (let j = 0; j < 9; j++) out.push(P[i + j]);
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(out, 3)); geo.computeVertexNormals();
      add(geo, c, 0, HY, 0, { s: [R * 0.88 * k, R * 1.08 * k, R * 0.96 * k] });
    };
    shell(() => true, 1, C.skin);
    shell((x, y, z) => y > 0.58 - Math.max(0, Math.min(1, (0.15 - z) / 0.75)) * 1.15, 1.07, C.hair);
    shell((x, y, z) => z > 0.05 && y < -0.42 + x * x * 0.75, 1.05, C.hair);
    add(new THREE.BoxGeometry(0.017, 0.034, 0.02), mul(C.skin, 0.95), 0, HY + 0.004, 0.09, { r: [-0.2, 0, 0] });
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.016, 0.02, 0.008), C.eye, s * 0.033, HY + 0.026, 0.084);
      add(new THREE.BoxGeometry(0.026, 0.007, 0.008), C.hair, s * 0.034, HY + 0.046, 0.083, { r: [0, 0, -s * 0.12] });
    }
    return g;
  }

  /** One of the six, standing at a mark: `{ kit: tall, style: fine }`. */
  PROPS.tall = function (THREE, { spec }) {
    const group = new THREE.Group();
    if (spec.style === "lowpoly") { group.add(lowpoly(THREE)); return { group }; }
    const b = BUILD[spec.style](WHO[spec.who] || WHO.host, spec.pose), xs = b.cells.map((c) => c[0]), zs = b.cells.map((c) => c[2]);
    const vox = (cells) => { const v = new Vox(); for (const [x, y, z, c] of cells) v.set(x, y, z, c); return v.mesh(THREE, b.V, b.basic ? { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) } : {}); };
    const inner = new THREE.Group(), [cx, cz] = b.centre || [(Math.min(...xs) + Math.max(...xs) + 1) / 2, (Math.min(...zs) + Math.max(...zs) + 1) / 2];
    inner.position.set(-cx * b.V, 0, -cz * b.V);
    let top = inner;
    if (b.head) {                                                           // a posed host: the head on its own pivot at the neck (`nod` bows it, `turn` turns it)
      inner.add(vox(spec.flip ? b.body.map(([x, y, z, c]) => [-1 - x, y, z, c]) : b.body));   // flip: the other hand (his head stays as he drew it)
      const nod = spec.nod ?? b.nod, turn = spec.turn ?? b.turn, [nx, ny, nz] = b.head.neck, piv = new THREE.Group(), hold = new THREE.Group();
      piv.position.set(nx * b.V, (ny + Math.abs(nod) * 2.2) * b.V, nz * b.V); piv.rotation.set(nod, -turn, 0, "YXZ");   // a bowed head lifts a little, so the beard clears the collar (as in his lessons)
      hold.position.set(-nx * b.V, -ny * b.V, -nz * b.V); hold.add(vox(b.head.cells)); piv.add(hold); inner.add(piv); top = hold;
    } else inner.add(vox(b.cells));
    for (const [x, y, z, k] of b.shine || []) {                             // his white eye shine (k: how many blocks wide the eye is)
      const m = new THREE.Mesh(new THREE.BoxGeometry(b.V * 0.36 * k, b.V * 0.36 * k, b.V * 0.06), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
      m.position.set((x + 0.72 * k) * b.V, (y + 0.72 * k) * b.V, (z + 1.02) * b.V); top.add(m);
    }
    if (b.basic) { const l = new THREE.PointLight("#ffe9c0", 0.35, 1.6, 2); l.position.set(0, 0.7, 0.25); group.add(l); }
    group.add(inner);
    return { group };
  };
  root.TallStyles = { BUILD, C, WHO, HOST_POSES, hostPose };

  // The gallery with a row of marks (l0 … l6) to compare them, and one spot (solo) to look at each alone.
  if (SETS.gallery) SETS["gallery-lineup"] = function (THREE, scene, opts) {
    const base = SETS.gallery(THREE, scene, opts);
    const fill = new THREE.DirectionalLight("#fff0dc", 0.22); fill.position.set(0.5, 3.2, 5); fill.target.position.set(0, 0.6, -1); scene.add(fill, fill.target);
    const marks = { ...base.marks, solo: { pos: [-0.8, 0, -0.6], face: 0.12 } };
    for (let i = 0; i < 7; i++) marks["l" + i] = { pos: [-2.7 + i * 0.9, 0, -0.9], face: 0 };
    return { ...base, marks, solids: [], solidNames: [], shots: { ...base.shots,
      lineup: { pos: [0, 1.2, 4.5], look: [0, 0.66, -0.9] },
      solo: { pos: [-0.62, 0.78, 2.0], look: [-0.68, 0.64, -0.6] },
      face: { pos: [-0.66, 1.07, 0.42], look: [-0.8, 1.04, -0.6] },
      turn: { pos: [0.75, 1.0, 0.55], look: [-0.8, 0.72, -0.6] } } };
  };
  // His church as it is in the kids lessons, with the same row on the sanctuary step.
  if (SETS["latin-church"]) SETS["church-lineup"] = function (THREE, scene, opts) {
    const base = SETS["latin-church"](THREE, scene, opts), P = base.marks.priest.pos[1], marks = { ...base.marks };
    marks.c0 = { pos: [-2.75, P, -1.95], face: 0.15 };
    Object.assign(marks, { "trio-m": { pos: [-0.72, P, -1.85], face: 0.3 }, "trio-w": { pos: [0.72, P, -1.85], face: -0.3 }, "trio-p": { pos: [0, P, -2.45], face: 0 } });
    for (let i = 1; i < 7; i++) marks["c" + i] = { pos: [-2.45 + i * 0.78, P, -1.95], face: 0 };
    return { ...base, marks, shots: { ...base.shots, lineup: { pos: [-0.25, 2.5, 2.7], look: [-0.25, 0.8, -1.95] },
      trio: { pos: [0, 1.4, 0.75], look: [0, 1.02, -2.1] }, far: { pos: [0.4, 2.1, 4.6], look: [0, 1.1, -2.4] }, pair: { pos: [-0.9, 1.3, 0.5], look: [-1.2, 0.95, -1.95] } } };
  };

  // Caravaggio light (his wish, Dec 21, 2026): almost no fill, and one strong warm light from high on the left that
  // comes from one side. His blocks have flat faces, so a head seen straight on is one flat tone: turn the person a
  // little toward the light (about 0.5) and the camera sees a bright face and a dark side, which is the whole effect.
  // The soft-edged pool is aimed at heads and chests, so legs and the room fade out. A faint warm bounce from the floor
  // keeps the dark side's shape. `keep` is how much of the room's own light stays.
  function drama(THREE, scene, { keep = 0.13, from, at, power = 1.6, angle = 0.5, bounce, dark = "#0a0706" }) {
    scene.traverse((o) => { if (o.isLight) { o.intensity *= o.isPointLight ? 0.7 : keep; o.castShadow = false; } });   // only the key casts shadows: two spot shadows in one room came out mixed up
    scene.background = new THREE.Color(dark); scene.fog = new THREE.Fog(dark, 7, 18);
    const key = new THREE.SpotLight("#ffe0b4", power, 16, angle, 0.8, 1.0);
    key.position.set(...from); key.target.position.set(...at);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.012; key.shadow.radius = 2.5;
    key.shadow.camera.near = 1; key.shadow.camera.far = 14;      // a tight range, or the blocks speckle
    scene.add(key, key.target);
    if (bounce) { const b = new THREE.PointLight("#b5602c", 0.5, 4.5, 1.4); b.position.set(...bounce); scene.add(b); }
  }
  if (SETS["gallery-lineup"]) SETS["gallery-drama"] = function (THREE, scene, opts) {
    const base = SETS["gallery-lineup"](THREE, scene, opts);
    drama(THREE, scene, { keep: 0.2, from: [-3.3, 3.1, 0.8], at: [-0.75, 0.92, -0.65], power: opts.power ?? 1.7, angle: 0.4, bounce: [0.5, 0.25, 0.7] });
    base.marks["solo-d"] = { pos: [-0.8, 0, -0.6], face: -0.55 };            // turned toward the light
    return base;
  };
  if (SETS["church-lineup"]) SETS["church-drama"] = function (THREE, scene, opts) {
    const base = SETS["church-lineup"](THREE, scene, opts);
    drama(THREE, scene, { keep: 0.16, from: [-3.4, 4.2, 1.2], at: [0.1, 1.05, -2.1], power: opts.power ?? 1.85, angle: 0.4, bounce: [0.7, 0.5, -0.9] });
    return base;
  };
  // Rooms for the pose pictures: the same two rooms, but the lesson says where the light comes from
  // (`key: { from, at, power, angle, keep, bounce }`) and adds its own `marks` and `shots`.
  const posed = (room, light) => function (THREE, scene, opts) {
    const base = SETS[room](THREE, scene, opts);
    drama(THREE, scene, { ...light, ...(opts.key || {}) });
    return { ...base, marks: { ...base.marks, ...(opts.marks || {}) }, shots: { ...base.shots, ...(opts.shots || {}) } };
  };
  if (SETS["gallery-lineup"]) SETS["gallery-poses"] = posed("gallery-lineup", { keep: 0.2, from: [-3.3, 3.1, 0.8], at: [-0.75, 0.92, -0.65], power: 1.7, angle: 0.4, bounce: [0.5, 0.25, 0.7] });
  if (SETS["church-lineup"]) SETS["church-poses"] = posed("church-lineup", { keep: 0.16, from: [-3.4, 4.2, 1.2], at: [0.1, 1.05, -2.1], power: 1.85, angle: 0.4, bounce: [0.7, 0.5, -0.9] });
  // His confessional and his wedding (kits/places.js: load `places` before this kit), in the same light.
  if (SETS["latin-confession"]) {
    const lit = posed("latin-confession", { keep: 0.16, from: [0.6, 3.4, -0.6], at: [2.85, 0.8, 1.2], power: 1.8, angle: 0.5, bounce: [2.3, 0.3, 1.2] });
    SETS["confession-poses"] = function (THREE, scene, opts) {
      const base = lit(THREE, scene, opts);
      scene.traverse((o) => { if (o.isPointLight && Math.abs(o.position.x - 2.6) < 0.01 && Math.abs(o.position.z - 1.5) < 0.01) o.intensity = 0.1; });   // the confessional's own glow sits right at the priest's face: he came out white
      return base;
    };
  }
  if (SETS["latin-wedding"]) SETS["wedding-poses"] = posed("latin-wedding", { keep: 0.16, from: [-3.2, 3.6, -0.3], at: [0, 0.9, -1.2], power: 1.85, angle: 0.55, bounce: [0.4, 0.3, -0.6] });
})(typeof window !== "undefined" ? window : globalThis);
