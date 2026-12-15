// The Advent lessons' kit (Dec 2026): two places the Advent lesson cuts away to, added to the shared ones in ../core.js.
// Loaded after core.js. Code-made scenery (his rule allows that); the people are his own characters (`figure:`).
//   second-coming: the sky at dawn above the clouds, where Jesus comes again in glory (parts sky.open, sky.angels)
//   church: inside a church on Gaudete Sunday: the altar, the Advent wreath and pews (part church.rose: rose light)
(function (root) {
  "use strict";
  const { SETS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
  };
  const puff = (THREE, r, color, emissive, V = 0.2) => {            // a voxel cloud: a squashed ball of blocks
    const c = new Vox();
    for (let x = -r; x <= r; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++)
      if (x * x / (r * r) + (y * y) / 4 + (z * z) / 5 <= 1 + hash(x, y, z) * 0.15) c.set(x, y, z, color);
    return c.mesh(THREE, V, { shadow: false, mat: { emissive: new THREE.Color(emissive) } });
  };

  // ───────── the second coming: dawn above the clouds; Jesus stands on a bright cloud, angels on either side ─────────
  SETS["second-coming"] = function (THREE, scene) {
    scene.background = new THREE.Color("#f6c98a");
    // the sky: a big dome, gold at the horizon, rose then blue above
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { open: { value: 0 } },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float open; varying vec3 vP; void main(){ float h = normalize(vP).y;
        vec3 low = vec3(1.0,0.82,0.52), mid = vec3(0.98,0.66,0.62), top = vec3(0.42,0.6,0.92);
        vec3 c = mix(low, mid, smoothstep(0.0,0.25,h)); c = mix(c, top, smoothstep(0.25,0.8,h));
        float sun = pow(max(0.0, dot(normalize(vP), normalize(vec3(0.0,0.35,-1.0)))), 40.0);
        c += vec3(1.0,0.92,0.7) * sun * (0.15 + 0.2 * open); gl_FragColor = vec4(c,1.0); }`,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), skyMat));
    // a sea of clouds below, drifting
    const sea = [];
    for (let i = 0; i < 26; i++) {
      const m = puff(THREE, 6 + (i % 4), i % 3 ? "#ffffff" : "#fbe9dc", "#8a7a70");
      m.userData.home = [-12 + (i % 7) * 4 + hash(i, 1, 1) * 2, -0.9 - hash(i, 2, 2) * 0.6, -14 + Math.floor(i / 7) * 4.5 + hash(i, 3, 3) * 2];
      m.position.set(...m.userData.home); scene.add(m); sea.push(m);
    }
    // the bright cloud he stands on
    const throne = puff(THREE, 7, "#ffffff", "#c8b490", 0.17); throne.position.set(0, -0.3, -2.5); scene.add(throne);
    // rays of light behind him, turning slowly
    const rays = new THREE.Group(); rays.position.set(0, 1.0, -3.2); scene.add(rays);
    const rayMat = new THREE.MeshBasicMaterial({ color: "#fff2c0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 4.5), rayMat); r.position.y = 0; r.geometry.translate(0, 2.25, 0); r.rotation.z = (i / 12) * Math.PI * 2; rays.add(r); }
    const halo = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.position.set(0, 1.05, -3.1); scene.add(halo);
    const glowL = new THREE.PointLight("#fff1c8", 0, 4); glowL.position.set(0, 1.4, -1.6); scene.add(glowL);
    scene.add(new THREE.HemisphereLight("#fff4e0", "#b08870", 0.6));
    const sun = new THREE.DirectionalLight("#fff1d6", 0.55); sun.position.set(2, 5, 4); scene.add(sun);
    let open = 0, angels = 0;
    return {
      marks: {
        jesus: { pos: [0, 0.1, -2.5], face: 0 },
        "angel-l": { pos: [-1.55, 0.55, -3.1], face: 0.5 },
        "angel-r": { pos: [1.55, 0.55, -3.1], face: -0.5 },
      },
      shots: {
        wide: { pos: [0, 1.6, 4.2], look: [0, 1.1, -2.5] },
        close: { pos: [0.3, 1.25, 0.6], look: [0, 1.0, -2.5] },
        sky: { pos: [0, 0.6, 2.5], look: [0, 3.0, -4] },
      },
      parts: { "sky.open": { fade: 2.5, set(v) { open = v; } }, "sky.angels": { fade: 1.5, set(v) { angels = v; } } },
      tick(t, idle) {
        skyMat.uniforms.open.value = open;
        rayMat.opacity = open * 0.1; halo.material.opacity = open * 0.35; glowL.intensity = open * 0.6;
        rays.rotation.z = idle * 0.05;
        sea.forEach((m, i) => { const [x, y, z] = m.userData.home; m.position.set(x + Math.sin(idle * 0.05 + i) * 0.6, y, z); });
        throne.position.y = -0.3 + Math.sin(idle * 0.8) * 0.03;
      },
    };
  };

  // ───────── a church on Gaudete Sunday: altar on a step, the Advent wreath on a stand, pews; part church.rose ─────────
  SETS.church = function (THREE, scene) {
    scene.background = new THREE.Color("#1e1828");
    const box = boxer(THREE, scene);
    for (let x = -8; x < 8; x++) for (let z = -8; z < 6; z++) box(0.5, 0.04, 0.5, (x + z) & 1 ? "#cfc4b0" : "#b2a690", x * 0.5 + 0.25, -0.02, z * 0.5 + 0.25, { cast: false });
    box(8, 5, 0.2, "#e9dfcc", 0, 2.5, -3.6); box(0.2, 5, 9, "#e2d6c0", -4, 2.5, 0); box(0.2, 5, 9, "#e2d6c0", 4, 2.5, 0, { cast: false });
    // the sanctuary: a step, the altar with its white cloth, two candles, a crucifix on the wall
    box(4.2, 0.18, 2.0, "#b8a888", 0, 0.09, -2.5);
    box(1.6, 0.3, 0.7, "#efe8da", 0, 0.33, -2.6); box(1.7, 0.03, 0.78, "#ffffff", 0, 0.5, -2.6, { cast: false });
    box(1.72, 0.15, 0.8, "#ffffff", 0, 0.42, -2.6, { cast: false });
    for (const x of [-0.6, 0.6]) { box(0.05, 0.22, 0.05, "#fbf6ea", x, 0.64, -2.75); box(0.1, 0.04, 0.1, "#c9a640", x, 0.53, -2.75); }
    const flames = [-0.6, 0.6].map((x) => box(0.03, 0.06, 0.03, "#ffb347", x, 0.78, -2.75, { cast: false, emissive: new THREE.Color("#ff9a2a") }));
    box(0.1, 1.2, 0.06, "#7a4b28", 0, 2.8, -3.48); box(0.6, 0.1, 0.06, "#7a4b28", 0, 3.05, -3.48);
    box(0.08, 0.36, 0.05, "#e2b085", 0, 2.88, -3.44); box(0.42, 0.06, 0.05, "#e2b085", 0, 3.05, -3.44);
    // two tall windows; their glass glows rose on Gaudete Sunday
    const glassMat = new THREE.MeshLambertMaterial({ color: "#d8d0f0", emissive: new THREE.Color("#6a6080") });
    for (const x of [-2.2, 2.2]) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.0, 0.05), glassMat); g.position.set(x, 2.6, -3.48); scene.add(g); box(0.9, 0.08, 0.08, "#8a7a68", x, 1.58, -3.45); }
    // the wreath's stand, beside the altar
    box(0.08, 0.9, 0.08, "#6e4526", -1.6, 0.45, -1.9); box(0.5, 0.05, 0.5, "#6e4526", -1.6, 0.92, -1.9);
    // pews
    for (const z of [0.2, 1.3, 2.4]) for (const sx of [-1, 1]) { box(1.9, 0.08, 0.45, "#8a5a32", sx * 1.35, 0.45, z); box(1.9, 0.5, 0.07, "#7a4e2c", sx * 1.35, 0.72, z + 0.22); }
    const rose = new THREE.PointLight("#ff9ac0", 0, 7); rose.position.set(0, 2.6, -2.4); scene.add(rose);
    scene.add(new THREE.HemisphereLight("#fff2dc", "#5a4a40", 0.75));
    const key = new THREE.DirectionalLight("#fff1d6", 0.5); key.position.set(1, 5, 4); key.castShadow = true; scene.add(key);
    let r = 0;
    return {
      marks: {
        priest: { pos: [0.95, 0.18, -2.0], face: -0.35 },                  // beside the altar, so his rose vestment shows
        wreath: { pos: [-1.6, 0.95, -1.9], face: 0.4 },
        "kid-pew": { pos: [-0.9, 0, 0.75], face: Math.PI },
        "mom-pew": { pos: [-1.6, 0, 0.75], face: Math.PI },
      },
      shots: {
        wide: { pos: [0.4, 1.9, 5.2], look: [0, 1.0, -2.2] },
        priest: { pos: [0.2, 1.2, 0.4], look: [0.75, 0.75, -2.0] },
        wreath: { pos: [-0.9, 1.5, -0.4], look: [-1.6, 1.05, -1.9] },
      },
      parts: { "church.rose": { fade: 2, set(v) { r = v; } } },
      tick(t, idle) {
        flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 11 + i) * 0.15; });
        glassMat.emissive.set("#6a6080").lerp(new THREE.Color("#d0608c"), r); rose.intensity = r * 1.2;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
