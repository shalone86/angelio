// TRY-OUT ONLY (docs/wip/adult-look/): a dim gallery for the grown-up Catechism look. One big real painting on the
// back wall under a picture light, dark walls, a bench. The host is his own voxel man.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;

  SETS.gallery = function (THREE, scene) {
    scene.background = new THREE.Color("#14110f");
    scene.fog = new THREE.Fog("#14110f", 8, 16);
    const box = (w, h, d, color, x, y, z, o = {}) => {
      const { cast, ...mo } = o;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
      m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
    };
    for (let i = 0; i < 26; i++) box(0.26, 0.04, 7, ["#4a3222", "#523828", "#44301f", "#5a3e2b"][i % 4], -3.4 + i * 0.27, -0.02, 0, { cast: false });
    box(7.2, 3.6, 0.12, "#4d2930", 0, 1.8, -2.56, { cast: false });                    // oxblood back wall
    box(0.12, 3.6, 6, "#33191e", -3.5, 1.8, 0, { cast: false }); box(0.12, 3.6, 6, "#33191e", 3.5, 1.8, 0, { cast: false });
    box(7.2, 0.5, 0.05, "#2a1a14", 0, 0.25, -2.49, { cast: false });                   // dark wood wainscot
    box(7.2, 0.05, 0.07, "#6b4a2a", 0, 0.52, -2.48, { cast: false });
    // a bench to sit and look, and a rope post each side of the painting
    box(1.3, 0.06, 0.36, "#3a261a", 0.55, 0.3, 1.1); for (const x of [0.0, 1.1]) box(0.07, 0.28, 0.3, "#2a1a12", x, 0.14, 1.1);
    // the picture light over the frame
    box(0.9, 0.05, 0.12, "#b08a3a", 0.55, 2.52, -2.38, { cast: false, emissive: new THREE.Color("#5a4010") });
    scene.add(new THREE.HemisphereLight("#ffe8c8", "#4a3020", 0.55));
    const fill = new THREE.DirectionalLight("#ffe6c0", 0.3); fill.position.set(-2, 3.5, 3); scene.add(fill);
    const spot = new THREE.SpotLight("#ffe2b0", 1.0, 9, 0.5, 0.6, 1.1); spot.position.set(0.55, 3.3, 0.6); spot.target.position.set(0.55, 1.6, -2.5); scene.add(spot, spot.target);
    const key = new THREE.SpotLight("#fff0d8", 0.9, 9, 0.6, 0.7, 1.0); key.position.set(-2.6, 3.0, 2.6); key.target.position.set(-1.3, 0.6, -0.7);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.002; key.shadow.normalBias = 0.02; scene.add(key, key.target);
    return {
      marks: {
        host: { pos: [-1.35, 0, -0.75], face: 0.25 },
        "host-look": { pos: [-1.0, 0, -0.9], face: 2.2 },
        painting: { pos: [0.55, 1.42, -2.49] },
        "host-b": { pos: [-1.35, 0, -0.75], face: 0.25 },
        bench: { pos: [0.55, 0, 0.9], face: Math.PI },
      },
      shots: {
        wide: { pos: [-0.5, 1.15, 3.3], look: [-0.25, 0.95, -2.0] },
        host: { pos: [-0.75, 0.8, 1.9], look: [-0.45, 0.78, -1.6] },
        painting: { pos: [0.55, 1.42, -0.05], look: [0.55, 1.42, -2.49] },
        detail: { pos: [0.33, 1.6, -1.45], look: [0.33, 1.6, -2.49] },
      },
      solids: [[0.55, 1.1, 1.3, 0.36, 0.33]], solidNames: ["the bench"], parts: {},
    };
  };

  // A big framed painting, sharp enough to fill the screen.
  PROPS.painting = function (THREE, { makeCanvas, spec }) {
    const group = new THREE.Group(), w = spec.w ?? 1.25, h = spec.h ?? 1.63, b = 0.08;
    const gold = new THREE.MeshLambertMaterial({ color: "#b98f3a", emissive: new THREE.Color("#2e2008") });
    const add = (x, y, sx, sy, z = 0.03, d = 0.06) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, d), gold); m.position.set(x, y, z); group.add(m); };
    add(0, h / 2 + b / 2, w + 2 * b, b); add(0, -h / 2 - b / 2, w + 2 * b, b); add(-w / 2 - b / 2, 0, b, h); add(w / 2 + b / 2, 0, b, h);
    const cv = makeCanvas(1200, Math.round(1200 * h / w)), tex = new THREE.CanvasTexture(cv);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(spec.dim ?? 1) }));
    surf.position.z = 0.015; group.add(surf);
    let last;
    function picture(img) {
      if (img === last || !img) return; last = img;
      const c = cv.getContext("2d"), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(cv.width / iw, cv.height / ih);
      c.drawImage(img, (cv.width - iw * s) / 2, (cv.height - ih * s) / 2, iw * s, ih * s); tex.needsUpdate = true;
    }
    return { group, picture, hits: { picture: surf } };
  };

  // The confessional, seen from the side so the penitent is in profile, with the church lights turned down and warmed.
  SETS["confession-evening"] = function (THREE, scene, opts = {}) {
    const base = SETS["latin-confession"](THREE, scene, opts);
    scene.traverse((o) => { if (o.isLight) { o.intensity *= o.isHemisphereLight ? 0.6 : 0.75; if (o.isDirectionalLight) o.color.set("#ffd9a8"); } });
    return { ...base, shots: { ...base.shots, side: { pos: [0.6, 2.3, 4.3], look: [3.0, 0.8, 1.7] }, close: { pos: [1.3, 1.8, 3.6], look: [3.1, 0.8, 1.8] } } };
  };

  // A try at a "higher-res" host: the same man in voxels a third the size, with grown-up proportions (head about 1/6
  // of his height, not 1/3). Code-made here only to see the idea; a real one would be his to draw.
  PROPS["host-fine"] = function (THREE) {
    const v = new Vox(), SKIN = "#dca97e", HAIR = "#2e1c10", SHIRT = "#3a3f4a", PANTS = "#2b2a30", SHOE = "#1e1410";
    const fill = (x0, x1, y0, y1, z0, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) v.set(x, y, z, c); };
    fill(-5, -1, 0, 1, -2, 3, SHOE); fill(1, 5, 0, 1, -2, 3, SHOE);
    fill(-5, -1, 2, 20, -2, 2, PANTS); fill(1, 5, 2, 20, -2, 2, PANTS); fill(-5, 5, 18, 21, -2, 2, PANTS);
    fill(-6, 6, 22, 36, -3, 2, SHIRT); fill(-7, 7, 33, 36, -3, 2, SHIRT);
    fill(-9, -7, 20, 35, -2, 1, SHIRT); fill(7, 9, 20, 35, -2, 1, SHIRT);
    fill(-9, -7, 17, 19, -2, 1, SKIN); fill(7, 9, 17, 19, -2, 1, SKIN);
    fill(-2, 2, 37, 38, -2, 1, SKIN);
    fill(-4, 4, 39, 47, -4, 3, SKIN);
    fill(-4, 4, 46, 48, -4, 3, HAIR); fill(-4, 4, 39, 47, -4, -3, HAIR); fill(-4, -4, 42, 47, -4, 1, HAIR); fill(4, 4, 42, 47, -4, 1, HAIR);
    fill(-4, 4, 39, 41, 3, 3, HAIR); fill(-4, -3, 39, 42, 0, 3, HAIR); fill(3, 4, 39, 42, 0, 3, HAIR); fill(-1, 1, 41, 41, 3, 3, SKIN);
    fill(-2, -2, 44, 44, 3, 3, "#2a1a10"); fill(2, 2, 44, 44, 3, 3, "#2a1a10"); fill(0, 0, 42, 43, 4, 4, SKIN);
    const m = v.mesh(THREE, 0.0235); const group = new THREE.Group(); group.add(m);
    return { group };
  };
})(typeof window !== "undefined" ? window : globalThis);
