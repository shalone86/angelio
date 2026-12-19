// A shape of its own for each rack style, so the racks are easy to tell apart on a phone (a style used to be only a color).
// church.js draws the rack's low body (buildRackBase) and then calls `rackShape`, which adds what makes this style
// itself: end finials, garlands, rosettes, crosses, rays… and, for the ten newer styles, the whole body.
// Rules (his): low enough that a server shows above the rack from the chest up (nothing wide above y 6.5), and nothing hides
// a candle (the two rows sit at y 1.8 and 3.2, 3.2 apart across, and burn up to y 6.4) or its tap ring: tall bits are thin and
// stand at the two ends (x ±6.2 and out), the rest hangs on the front face or lies on the ledge.
// Pure drawing: `h` brings church.js's own `block(w, h, d, x, y, z, material, parent)`, `mat(hex)` and `glow(hex)`.

/** Glass colors and wax for the ten newer styles (the older ones are in church.js). */
export const NEW_GLASS = {
  advent: ["#6b3fa0", "#e58fb3", "#f4efe2"], candlemas: ["#f4efe4", "#7aa0e8", "#e3b341"], may: ["#3d7fe0", "#f4a6c0", "#ffffff"],
  lent: ["#7a4ab8", "#9a8aa8", "#6b3fa0"], palm: ["#3f9a48", "#e3b341", "#c8262f"], corpus: ["#ffffff", "#e3b341", "#ffe9a0"],
  harvest: ["#e8832a", "#e3b341", "#b8782a"], lourdes: ["#6aa8e8", "#ffffff", "#a8d0f4"], souls: ["#4a4458", "#e3b341", "#e8e2d2"],
  rosary: ["#d83b5c", "#f4a6c0", "#f4efe4"],
};
export const NEW_WAX = {
  advent: "#f4efe4", candlemas: "#fff9ea", may: "#fdf7ee", lent: "#e8dcc0", palm: "#f6edd0", corpus: "#fffaf0", harvest: "#f2e2b8",
  lourdes: "#f6f9ff", souls: "#f4efe4", rosary: "#fbf2ee",
};
export const NEW_RACKS = new Set(Object.keys(NEW_GLASS));

const BODY = { // the body of each newer rack: front, back, trim
  advent: ["#4a2c70", "#3a2058", "#e58fb3"], candlemas: ["#f1ede2", "#dcd7c8", "#3d6fc4"], may: ["#bcd0f0", "#a8c0e8", "#ffffff"],
  lent: ["#3a2a4a", "#2e2040", "#9a8aa8"], palm: ["#8a6a3a", "#6e5230", "#d4a63a"], corpus: ["#f4efe4", "#e0d8c4", "#d4a63a"],
  harvest: ["#8a5a2a", "#6e4520", "#e8c85a"], lourdes: ["#8a8d88", "#7a7d78", "#6aa8e8"], souls: ["#26232b", "#1c1a20", "#d4a63a"],
  rosary: ["#8a2a3a", "#6e1f2c", "#f6f1e6"],
};

export function rackShape(h, rg, id, { W = 14, y0 = 1.8, y1 = 3.2, z0 = 1.1, z1 = -1.1, byz = false } = {}) {
  const b = (w, hh, d, x, y, z, hex) => h.block(w, hh, d, x, y, z, h.mat(hex), rg);
  const bl = (w, hh, d, x, y, z, hex) => h.block(w, hh, d, x, y, z, h.glow(hex), rg);
  const E = W / 2 - 0.5; // the posts at the two ends
  const ends = (f) => { f(-1); f(1); };
  const front = z0 + 1.25, zm = (z0 + z1) / 2;

  if (NEW_RACKS.has(id)) { // the whole body of a newer style
    const [c0, c1, tr] = BODY[id];
    b(W, y0, 2.4, 0, 0, z0, c0); b(W, y1, 2.4, 0, 0, z1, c1);
    b(W + 0.25, 0.24, 2.5, 0, y0 - 0.24, z0, tr); b(W + 0.25, 0.24, 2.5, 0, y1 - 0.24, z1, tr);
    if (byz) for (let row = 0; row < 2; row++) { b(W + 0.15, 0.28, 2.35, 0, [y0, y1][row] - 0.05, [z0, z1][row], tr); b(W - 0.4, 0.25, 2.0, 0, [y0, y1][row], [z0, z1][row], "#d9c79a"); }
  }
  const post = (sx, hh, w = 0.7, hex = "#5a3a24") => b(w, hh, w, sx * E, 0, zm, hex);

  if (id === "classic") ends((s) => { post(s, 5.4, 0.8); b(1.2, 1.2, 1.2, s * E, 5.4, zm, "#7a4e30"); b(0.6, 0.6, 0.6, s * E, 6.6, zm, "#d8a248"); });
  else if (id === "wrought") ends((s) => { // scrolled spear finials on the iron posts
    b(0.3, 3.2, 0.3, s * E, y1 + 0.8, zm, "#2b2f38"); b(0.7, 0.7, 0.7, s * E, y1 + 4, zm, "#c99a3c"); b(0.3, 0.9, 0.3, s * E, y1 + 4.7, zm, "#c99a3c");
    b(1.4, 0.3, 0.3, s * (E - 0.8), y1 + 2.4, zm, "#2b2f38"); b(0.3, 0.9, 0.3, s * (E - 1.5), y1 + 2.4, zm, "#2b2f38"); b(1.4, 0.3, 0.3, s * (E + 0.8), y1 + 1.6, zm, "#2b2f38");
  });
  else if (id === "brass") ends((s) => { // a little brass dome on each end
    b(1.1, 3.6, 1.1, s * E, 0, zm, "#c49532"); b(1.5, 0.45, 1.5, s * E, y1 + 0.4, zm, "#f0cd68"); b(1.0, 0.7, 1.0, s * E, y1 + 0.85, zm, "#c49532"); b(0.5, 0.5, 0.5, s * E, y1 + 1.55, zm, "#f0cd68");
  });
  else if (id === "ruby") ends((s) => { // gold-capped pillars with a ruby on top, a gold fringe on the front
    b(0.9, y1 + 1.4, 0.9, s * E, 0, zm, "#4e171d"); b(1.2, 0.35, 1.2, s * E, y1 + 1.4, zm, "#e3b341"); bl(0.7, 0.7, 0.7, s * E, y1 + 1.75, zm, "#e8283c");
  });
  else if (id === "marble") ends((s) => { // a fluted pilaster and an urn
    b(1.1, y1 + 2.4, 1.1, s * E, 0, zm, "#f3efe6"); b(1.5, 0.4, 1.5, s * E, y1 + 2.4, zm, "#d4a63a"); b(0.9, 0.7, 0.9, s * E, y1 + 2.8, zm, "#dfd9cc"); b(1.2, 0.8, 1.2, s * E, y1 + 3.5, zm, "#f3efe6"); b(0.6, 0.4, 0.6, s * E, y1 + 4.3, zm, "#3d75d4");
  });
  else if (id === "byzantine") ends((s) => { // a gilded onion dome with a cross on each end
    b(0.9, y1 + 1.6, 0.9, s * E, 0, zm, "#e3b546"); b(1.6, 0.7, 1.6, s * E, y1 + 1.6, zm, "#e3b546"); b(1.2, 0.6, 1.2, s * E, y1 + 2.3, zm, "#e3b546"); b(0.6, 0.6, 0.6, s * E, y1 + 2.9, zm, "#e3b546");
    b(0.22, 1.5, 0.22, s * E, y1 + 3.5, zm, "#8c1d28"); b(0.8, 0.22, 0.22, s * E, y1 + 4.3, zm, "#8c1d28");
  });
  else if (id === "emerald") ends((s) => { // a carved oak post with a ring (a little Celtic knot) on top
    b(0.9, y1 + 2.2, 0.9, s * E, 0, zm, "#6d4522"); for (const [dx, dy] of [[-0.8, 0], [0.8, 0]]) b(0.3, 1.9, 0.3, s * E + dx, y1 + 2.5, zm, "#d4a63a");
    b(1.9, 0.3, 0.3, s * E, y1 + 2.5, zm, "#d4a63a"); b(1.9, 0.3, 0.3, s * E, y1 + 4.1, zm, "#d4a63a"); bl(0.5, 0.5, 0.3, s * E, y1 + 3.2, zm + 0.1, "#3fc060");
  });
  else if (id === "christmas") { // a garland along the front of the back row, a red bow and a gold star at each end
    for (let i = -5; i <= 5; i++) { b(1.25, 0.7, 0.8, i * 1.2, y1 - 0.5 - (Math.abs(i) % 2) * 0.25, z1 + 1.3, i % 2 ? "#1f5e2c" : "#2f7a3c"); if (i % 2 === 0) b(0.4, 0.4, 0.4, i * 1.2, y1 - 0.7, z1 + 1.65, "#d62828"); else bl(0.3, 0.3, 0.3, i * 1.2, y1 - 0.35, z1 + 1.7, "#ffd75e"); }
    ends((s) => { post(s, 5.2, 0.7, "#5e2c1c"); b(1.5, 1.0, 0.5, s * E, 3.8, zm + 0.8, "#d62828"); bl(1.1, 1.1, 0.4, s * E, 5.2, zm, "#ffd75e"); bl(0.4, 1.9, 0.35, s * E, 4.85, zm, "#ffd75e"); bl(1.9, 0.4, 0.35, s * E, 5.55, zm, "#ffd75e"); });
  } else if (id === "pascha") ends((s) => { // a gold Paschal cross on each end, a red ribbon
    b(0.9, y1 + 1.6, 0.9, s * E, 0, zm, "#d9a934"); b(0.45, 3.4, 0.45, s * E, y1 + 1.6, zm, "#f4d062"); b(1.8, 0.45, 0.45, s * E, y1 + 3.3, zm, "#f4d062"); b(1.1, 0.4, 0.45, s * E, y1 + 2.5, zm, "#f4d062"); bl(0.4, 0.4, 0.2, s * E, y1 + 3.35, zm + 0.3, "#fff2b0");
  });
  else if (id === "vigil") ends((s) => { // a silver post with a golden star over it
    b(0.7, y1 + 1.8, 0.7, s * E, 0, zm, "#ccd6eb"); bl(0.9, 0.9, 0.4, s * E, y1 + 2.1, zm, "#ffd45c"); bl(0.3, 2.4, 0.3, s * E, y1 + 1.35, zm, "#ffd45c"); bl(2.4, 0.3, 0.3, s * E, y1 + 2.4, zm, "#ffd45c");
  });
  // ── the newer ones ──
  else if (id === "advent") { // evergreen fringe with red berries, a candle at each end
    for (let i = -5; i <= 5; i++) { b(1.2, 0.8, 0.5, i * 1.2, y0 - 1.0 - (Math.abs(i) % 2) * 0.3, front, i % 2 ? "#1f5e2c" : "#2f7a3c"); if (i % 3 === 0) b(0.35, 0.35, 0.3, i * 1.2, y0 - 0.9, front + 0.3, "#d62828"); }
    ends((s) => { post(s, 3.6, 0.8, "#3a2058"); b(0.8, 2.6, 0.8, s * E, y1 + 0.2, zm, "#6b3fa0"); b(0.55, 0.9, 0.55, s * E, y1 + 2.8, zm, "#f4efe4"); bl(0.4, 0.7, 0.4, s * E, y1 + 3.7, zm, "#ffb02e"); });
  } else if (id === "candlemas") { // a blue sash across the front and a tall white candle at each end
    b(W - 0.6, 0.55, 0.2, 0, y0 - 1.2, front, "#3d6fc4"); b(1.1, 1.3, 0.25, 0, 0.15, front + 0.05, "#d4a63a");
    ends((s) => { post(s, 3.6, 0.9, "#f1ede2"); b(0.8, 3.8, 0.8, s * E, y1 + 0.4, zm, "#fff9ea"); b(1.1, 0.3, 1.1, s * E, y1 + 0.4, zm, "#d4a63a"); bl(0.4, 0.8, 0.4, s * E, y1 + 4.3, zm, "#ffb02e"); });
  } else if (id === "may") { // a garland of pink and white flowers along the front, a rose cluster at each end
    for (let i = -6; i <= 6; i++) { b(0.95, 0.75, 0.5, i * 1.05, y0 - 0.95 - (Math.abs(i) % 2) * 0.25, front, i % 2 ? "#e87a9a" : i % 4 ? "#ffffff" : "#f6d44a"); b(0.5, 0.35, 0.35, i * 1.05 + 0.3, y0 - 0.6, front - 0.05, "#4c9a55"); }
    ends((s) => { post(s, 3.8, 0.8, "#ffffff"); b(1.3, 1.1, 1.1, s * E, y1 + 0.2, zm, "#4c9a55"); for (const [dx, dy, c] of [[-0.4, 0.9, "#f4a6c0"], [0.4, 1.1, "#ffffff"], [0, 1.5, "#e87a9a"]]) b(0.6, 0.6, 0.6, s * E + dx, y1 + dy, zm + 0.2, c); });
  } else if (id === "lent") { // a plain wooden cross on the front and a violet veil draped over the ledge
    b(0.55, 1.5, 0.25, 0, 0.15, front + 0.05, "#7a5a3a"); b(1.1, 0.4, 0.25, 0, 0.9, front + 0.05, "#7a5a3a");
    for (let i = -5; i <= 5; i++) b(1.15, 1.0 - (Math.abs(i) % 3) * 0.25, 0.25, i * 1.2, y0 - 1.2, front, i % 2 ? "#6b3fa0" : "#59338a");
    ends((s) => { post(s, 3.6, 0.8, "#2e2040"); b(0.35, 2.2, 0.35, s * E, y1 + 0.3, zm, "#7a5a3a"); b(1.3, 0.35, 0.35, s * E, y1 + 1.6, zm, "#7a5a3a"); });
  } else if (id === "palm") { // palm fronds arching from each end, gold weave on the front
    for (let i = -6; i <= 6; i++) b(0.75, 0.5, 0.2, i * 1.05, 0.25 + (i % 2) * 0.55, front, i % 2 ? "#d4a63a" : "#a8832e");
    ends((s) => { post(s, 3.8, 0.7, "#6e5230"); for (const a of [-1, 0, 1]) for (let i = 1; i <= 4; i++) b(0.5, 0.35, 0.5, s * (E + i * 0.3), y1 + 0.5 + Math.sin(i * 0.8) * 1.5, zm + a * i * 0.5, i % 2 ? "#3f9a48" : "#2f7a3c"); });
  } else if (id === "corpus") { // a golden sunburst on the front, gold rays on each end
    bl(1.3, 1.3, 0.2, 0, 0.3, front + 0.02, "#fff2b0"); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; bl(0.35, 0.35, 0.2, Math.cos(a) * 1.15, 0.95 + Math.sin(a) * 1.15 - 0.15, front + 0.02, "#e0a826"); }
    ends((s) => { post(s, 3.8, 0.9, "#f4efe4"); b(1.3, 0.3, 1.3, s * E, y1 + 0.6, zm, "#d4a63a"); for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 2.4; bl(0.25, 1.6, 0.25, s * E + Math.sin(a) * 0.5, y1 + 1.2 + Math.cos(a) * 0.1, zm, "#e0a826"); } });
  } else if (id === "harvest") { // wheat sheaves at the ends, gourds on the ledge
    for (const [x, c] of [[-4.6, "#e8832a"], [-1.6, "#b8782a"], [1.6, "#e8832a"], [4.6, "#d86a1a"]]) { b(1.0, 0.7, 0.8, x, y0 - 1.15, front, c); b(0.2, 0.3, 0.2, x, y0 - 0.5, front, "#4a6a2a"); }
    ends((s) => { post(s, 3.6, 0.9, "#6e4520"); for (let i = -2; i <= 2; i++) b(0.22, 3.4, 0.22, s * E + i * 0.3, y1 + 0.4 + (2 - Math.abs(i)) * 0.15, zm + (i % 2) * 0.2, i % 2 ? "#e8c24a" : "#c9a23a"); b(1.3, 0.4, 0.9, s * E, y1 + 1.4, zm, "#8a2a1a"); });
  } else if (id === "lourdes") { // stone pillars with ivy and a blue-and-white ribbon
    b(W - 0.6, 0.45, 0.2, 0, y0 - 1.15, front, "#6aa8e8"); b(W - 0.6, 0.2, 0.2, 0, y0 - 1.5, front, "#ffffff");
    for (let i = -5; i <= 5; i += 2) b(0.7, 0.5, 0.3, i * 1.2, 0.2, front, "#4c9a55");
    ends((s) => { post(s, 3.6, 1.1, "#8a8d88"); b(1.3, 1.1, 1.1, s * E, y1 + 0.4, zm, "#9a9d96"); b(0.8, 0.9, 0.8, s * E, y1 + 1.4, zm, "#7a7d78"); b(0.5, 0.5, 0.35, s * E, y1 + 0.5, zm + 0.5, "#4c9a55"); bl(0.3, 0.6, 0.3, s * E, y1 + 2.3, zm, "#9fd4ff"); });
  } else if (id === "souls") { // black with gold crosses and a silver-tasselled skirt; black urns at the ends
    for (const x of [-4.2, 0, 4.2]) { b(0.35, 1.2, 0.2, x, 0.2, front, "#d4a63a"); b(0.8, 0.3, 0.2, x, 0.75, front, "#d4a63a"); }
    for (let i = -6; i <= 6; i++) b(0.2, 0.5, 0.2, i * 1.05, y0 - 1.1, front + 0.05, "#cdd6e8");
    ends((s) => { post(s, 3.4, 0.9, "#1c1a20"); b(1.4, 1.0, 1.4, s * E, y1 + 0.3, zm, "#26232b"); b(0.9, 0.6, 0.9, s * E, y1 + 1.3, zm, "#1c1a20"); b(0.5, 0.35, 0.5, s * E, y1 + 1.9, zm, "#d4a63a"); });
  } else if (id === "rosary") { // red and pink roses with leaves along the front, a rose bush at each end
    for (let i = -6; i <= 6; i++) { b(0.9, 0.7, 0.5, i * 1.05, y0 - 0.95 - (Math.abs(i) % 2) * 0.25, front, i % 3 === 0 ? "#f4a6c0" : i % 3 === 1 ? "#d83b5c" : "#a81c2c"); b(0.4, 0.35, 0.3, i * 1.05 + 0.4, y0 - 0.7, front - 0.05, "#2f7a3c"); }
    ends((s) => { post(s, 3.6, 0.8, "#fdf7ee"); b(1.6, 1.2, 1.2, s * E, y1 + 0.3, zm, "#2f7a3c"); for (const [dx, dy, c] of [[-0.5, 1.2, "#d83b5c"], [0.5, 1.3, "#f4a6c0"], [0, 1.7, "#a81c2c"]]) b(0.6, 0.6, 0.6, s * E + dx, y1 + dy, zm + 0.2, c); });
  }
}
