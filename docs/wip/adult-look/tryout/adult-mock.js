// TRY-OUT ONLY (docs/wip/adult-look/): the first mock's extras (the confessional in evening light, a finer host).
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;

  // (The gallery and its painting are real now: workshop/three/kits/gallery.js. Load `gallery` before this kit.)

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
