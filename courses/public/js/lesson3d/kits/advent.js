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

  // ───────── a church on Gaudete Sunday: the Latin church (kits/latin.js, violet for Advent), the Advent wreath on a
  // stand by the steps; part church.rose: the windows and the light turn rose ─────────
  SETS.church = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, { season: "violet", ...opts });
    const box = boxer(THREE, scene);
    box(0.08, 0.9, 0.08, "#6e4526", -2.3, 0.45, -1.25); box(0.5, 0.05, 0.5, "#6e4526", -2.3, 0.92, -1.25);
    const rose = new THREE.PointLight("#ff9ac0", 0, 7); rose.position.set(0, 2.6, -2.4); scene.add(rose);
    const white = new THREE.Color("#ffffff"), pink = new THREE.Color("#ffb0d0"), cols = base.windowLights.map((l) => l.color.clone());
    let r = 0;
    return {
      ...base,
      marks: { ...base.marks, wreath: { pos: [-2.3, 0.95, -1.25], face: -1.35 /* turned so the rose candle faces the wreath shot */ } },
      shots: { ...base.shots, wreath: { pos: [-1.5, 1.5, 0.4], look: [-2.3, 1.05, -1.25] } },
      solids: [...base.solids, [-2.3, -1.25, 0.5, 0.5, 1.0]], solidNames: [...base.solidNames, "the wreath stand"],
      parts: { ...(base.parts || {}), "church.rose": { fade: 2, set(v) { r = v; } } },
      tick(t, idle) {
        base.tick(t, idle);
        base.glass.color.copy(white).lerp(pink, r); rose.intensity = r * 1.2;
        base.windowLights.forEach((l, i) => l.color.copy(cols[i]).lerp(pink, r));
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
