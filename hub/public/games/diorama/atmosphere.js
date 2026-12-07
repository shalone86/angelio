// Dynamic Sky Dome, 24-Hour Sun/Moon Cycle, 3D Voxel Weather Particles, Cinema Moods,
// and 5 Live Render Styles (Studio, Comic Ink, Clay Maquette, Retro Pixel, Blueprint).

const THREE = globalThis.THREE;

export const MOOD_PRESETS = [
  { id: "default", label: "World Default" },
  { id: "golden", label: "Golden Hour", time: 17.6, fog: 0.0045 },
  { id: "vespers", label: "Candlelit Vespers", time: 21.3, fog: 0.0055 },
  { id: "dawn", label: "Misty Dawn", time: 6.2, fog: 0.007 },
  { id: "moonlit", label: "Moonlit Night", time: 23.0, fog: 0.004 },
  { id: "bright", label: "Storybook Bright", time: 11.5, fog: 0.0018 },
];

export const WEATHER_MODES = [
  { id: "clear", label: "☀️ Clear" },
  { id: "snow", label: "❄️ Snow" },
  { id: "rain", label: "🌧️ Rain" },
  { id: "fireflies", label: "✨ Fireflies" },
  { id: "leaves", label: "🍂 Leaves" },
];

export const RENDER_STYLES = [
  { id: "studio", label: "Studio" },
  { id: "comic", label: "Comic" },
  { id: "clay", label: "Clay" },
  { id: "pixel", label: "Pixel" },
  { id: "blueprint", label: "Blueprint" },
];

const SKY_STOPS = [
  { h: 0, top: "#070c1e", bot: "#141f42", sun: "#8ab4f8", sunI: 0.32, hemiSky: "#394d80", hemiGnd: "#101524", hemiI: 0.55, stars: 1.0, dusk: 1.0 },
  { h: 5.5, top: "#1e2952", bot: "#a85f70", sun: "#ffa372", sunI: 0.65, hemiSky: "#8f6b8a", hemiGnd: "#2e2438", hemiI: 0.68, stars: 0.4, dusk: 0.65 },
  { h: 7.5, top: "#3b88d4", bot: "#fad19b", sun: "#ffd89b", sunI: 0.92, hemiSky: "#ffe8c7", hemiGnd: "#756a5b", hemiI: 0.85, stars: 0.0, dusk: 0.1 },
  { h: 12.0, top: "#388ee6", bot: "#d8eeff", sun: "#fff5dc", sunI: 1.05, hemiSky: "#f2f9ff", hemiGnd: "#78716c", hemiI: 0.95, stars: 0.0, dusk: 0.0 },
  { h: 17.6, top: "#2b3869", bot: "#f29b57", sun: "#ffaf4f", sunI: 1.02, hemiSky: "#ffd5a3", hemiGnd: "#4b3c4f", hemiI: 0.78, stars: 0.18, dusk: 0.6 },
  { h: 19.8, top: "#101938", bot: "#5e3659", sun: "#87ace8", sunI: 0.45, hemiSky: "#443d6e", hemiGnd: "#1a1629", hemiI: 0.58, stars: 0.85, dusk: 0.95 },
  { h: 24.0, top: "#070c1e", bot: "#141f42", sun: "#8ab4f8", sunI: 0.32, hemiSky: "#394d80", hemiGnd: "#101524", hemiI: 0.55, stars: 1.0, dusk: 1.0 },
];

export function formatClock(h) {
  const w = ((h % 24) + 24) % 24;
  const hh = Math.floor(w);
  const mm = Math.floor((w - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function createAtmosphereSystem(scene, { hemi, sun, rim }) {
  scene.fog = new THREE.FogExp2(0xd8eeff, 0.0018);

  // Gradient Sky Dome
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext("2d");
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.encoding = THREE.sRGBEncoding;

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(320, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  skyDome.userData.skipStyle = true;
  scene.add(skyDome);

  // Starfield
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    const r = 275;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfef9c3, size: 1.8, transparent: true, opacity: 0, fog: false });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Voxel Sun & Moon
  const sunOrb = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe484, fog: false }));
  const moonOrb = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 7), new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false }));
  sunOrb.userData.skipStyle = true;
  moonOrb.userData.skipStyle = true;
  scene.add(sunOrb, moonOrb);

  // Drifting Voxel Clouds positioned in the camera's visible sky on outdoor stages
  const OUTDOOR_WORLDS = new Set(["garden", "courtyard", "meadow", "snow", "hilltop", "clouds", "cabin", "suburb", "fuji", "islands"]);
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, fog: false });
  for (let c = 0; c < 7; c++) {
    const cg = new THREE.Group();
    for (let b = 0; b < 4; b++) {
      const puff = new THREE.Mesh(new THREE.BoxGeometry(6.5 + (b % 2) * 3.5, 2.5, 4.5 + ((b + 1) % 2) * 2.5), cloudMat);
      puff.position.set((b - 1.5) * 3.8, (b % 2) * 1.2, ((b * 3) % 3 - 1) * 1.8);
      puff.userData.skipStyle = true;
      cg.add(puff);
    }
    cg.position.set(-85 + c * 28, 22 + (c % 3) * 6, -66 + (c % 2) * 24);
    cg.userData.speed = 1.6 + (c % 3) * 0.55;
    cloudsGroup.add(cg);
  }
  scene.add(cloudsGroup);

  // 3D Voxel Weather Particle InstancedMesh (180 cubes)
  const P_COUNT = 180;
  const pGeo = new THREE.BoxGeometry(0.65, 0.65, 0.65);
  const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const weatherInst = new THREE.InstancedMesh(pGeo, pMat, P_COUNT);
  weatherInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  weatherInst.frustumCulled = false;
  weatherInst.visible = false;
  weatherInst.userData.skipStyle = true;
  scene.add(weatherInst);

  const particles = Array.from({ length: P_COUNT }, () => ({
    x: (Math.random() - 0.5) * 84,
    y: Math.random() * 44,
    z: (Math.random() - 0.5) * 84,
    phase: Math.random() * Math.PI * 2,
    cIdx: Math.floor(Math.random() * 4),
  }));
  const leafPalette = [
    new THREE.Color("#d94e28"),
    new THREE.Color("#e89c27"),
    new THREE.Color("#b83524"),
    new THREE.Color("#f0c243"),
  ];

  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const dummy = new THREE.Object3D();

  let state = { time: 11.2, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false };
  let duskFactor = 0;

  function applySky(baseId) {
    if (state.style === "blueprint") {
      skyDome.visible = false;
      starField.visible = false;
      cloudsGroup.visible = false;
      sunOrb.visible = false;
      moonOrb.visible = false;
      scene.background = new THREE.Color("#0a1e3d");
      scene.fog.color.set("#0a1e3d");
      scene.fog.density = 0.0012;
      return;
    }

    skyDome.visible = true;
    cloudsGroup.visible = OUTDOOR_WORLDS.has(baseId);

    const h = ((state.time % 24) + 24) % 24;
    let s0 = SKY_STOPS[0];
    let s1 = SKY_STOPS[SKY_STOPS.length - 1];
    for (let i = 0; i < SKY_STOPS.length - 1; i++) {
      if (h >= SKY_STOPS[i].h && h <= SKY_STOPS[i + 1].h) {
        s0 = SKY_STOPS[i];
        s1 = SKY_STOPS[i + 1];
        break;
      }
    }
    const t = (h - s0.h) / Math.max(0.001, s1.h - s0.h);
    const topHex = "#" + cA.set(s0.top).lerp(cB.set(s1.top), t).getHexString();
    const botHex = "#" + cA.set(s0.bot).lerp(cB.set(s1.bot), t).getHexString();

    if (skyCtx && typeof skyCtx.createLinearGradient === "function") {
      const grad = skyCtx.createLinearGradient(0, 0, 0, 256);
      if (grad && typeof grad.addColorStop === "function") {
        grad.addColorStop(0, topHex);
        grad.addColorStop(0.6, botHex);
        grad.addColorStop(1, botHex);
        skyCtx.fillStyle = grad;
      } else {
        skyCtx.fillStyle = botHex;
      }
      skyCtx.fillRect(0, 0, 16, 256);
      skyTex.needsUpdate = true;
    }

    scene.background = new THREE.Color(botHex);
    scene.fog.color.set(botHex);
    const moodSpec = MOOD_PRESETS.find((m) => m.id === state.mood);
    scene.fog.density = moodSpec?.fog ?? 0.002;

    sun.color.copy(cA.set(s0.sun).lerp(cB.set(s1.sun), t));
    sun.intensity = s0.sunI + (s1.sunI - s0.sunI) * t;
    hemi.color.copy(cA.set(s0.hemiSky).lerp(cB.set(s1.hemiSky), t));
    hemi.groundColor.copy(cA.set(s0.hemiGnd).lerp(cB.set(s1.hemiGnd), t));
    hemi.intensity = s0.hemiI + (s1.hemiI - s0.hemiI) * t;
    if (rim) rim.intensity = 0.25 + (1 - (s0.dusk + (s1.dusk - s0.dusk) * t)) * 0.2;

    const starOp = baseId === "moon" ? 0.95 : s0.stars + (s1.stars - s0.stars) * t;
    starMat.opacity = starOp;
    starField.visible = starOp > 0.04;
    duskFactor = s0.dusk + (s1.dusk - s0.dusk) * t;

    cloudMat.color.copy(cA.set(botHex).lerp(cB.set("#ffffff"), h > 6 && h < 18.5 ? 0.85 : 0.28));

    const sunAngle = ((h - 6) / 24) * Math.PI * 2;
    const R = 210;
    const sx = Math.cos(sunAngle) * Math.cos(0.65) * R;
    const sy = Math.sin(sunAngle) * R;
    const sz = Math.cos(sunAngle) * Math.sin(0.65) * R;
    sunOrb.position.set(sx, sy, sz);
    sunOrb.visible = sy > -12 && baseId !== "moon" && baseId !== "theater";
    moonOrb.position.set(-sx, -sy, -sz);
    moonOrb.visible = -sy > -12 && baseId !== "moon" && baseId !== "theater";

    if (sy >= 8) sun.position.set(sx * 0.45, sy * 0.45, sz * 0.45);
    else sun.position.set(-sx * 0.45, Math.max(26, -sy * 0.45), -sz * 0.45);
  }

  function applyWeatherColors() {
    const mode = state.weather;
    weatherInst.visible = mode !== "clear";
    if (mode === "clear") return;
    const col = new THREE.Color();
    for (let i = 0; i < P_COUNT; i++) {
      if (mode === "snow") col.set("#ffffff");
      else if (mode === "rain") col.set("#93c5fd");
      else if (mode === "fireflies") col.set(i % 2 === 0 ? "#fde047" : "#bef264");
      else col.copy(leafPalette[particles[i].cIdx]);
      weatherInst.setColorAt(i, col);
    }
    if (weatherInst.instanceColor) weatherInst.instanceColor.needsUpdate = true;
  }

  return {
    setConfig(next, baseId) {
      state = { ...state, ...(next ?? {}) };
      applySky(baseId);
      applyWeatherColors();
    },
    getConfig: () => ({ ...state }),
    getDuskFactor: () => duskFactor,
    update(dt, nowSec, baseId) {
      if (state.cycle) {
        state.time = (state.time + dt * 1.45) % 24;
        applySky(baseId);
      }
      if (cloudsGroup.visible) {
        for (const cg of cloudsGroup.children) {
          cg.position.x += cg.userData.speed * dt;
          if (cg.position.x > 125) cg.position.x = -125;
        }
      }
      const mode = state.weather;
      if (mode === "clear") return;
      for (let i = 0; i < P_COUNT; i++) {
        const p = particles[i];
        if (mode === "snow") {
          p.y -= dt * 5.2;
          p.x += Math.sin(nowSec * 1.3 + p.phase) * dt * 2.0;
          if (p.y < 0.2) p.y = 44;
          dummy.scale.set(0.95, 0.95, 0.95);
          dummy.rotation.set(nowSec + p.phase, nowSec * 0.7, 0);
        } else if (mode === "rain") {
          p.y -= dt * 36;
          p.x -= dt * 4.5;
          if (p.y < 0.2) {
            p.y = 44;
            p.x = (Math.random() - 0.5) * 84;
          }
          dummy.scale.set(0.32, 3.2, 0.32);
          dummy.rotation.set(0, 0, -0.13);
        } else if (mode === "fireflies") {
          p.x += Math.sin(nowSec * 0.9 + p.phase) * dt * 2.1;
          p.y = 2.0 + (Math.sin(nowSec * 1.3 + p.phase * 2) * 0.5 + 0.5) * 14.0;
          p.z += Math.cos(nowSec * 0.8 + p.phase) * dt * 2.1;
          const s = i < 75 ? 0.72 + 0.42 * Math.sin(nowSec * 5.5 + p.phase) : 0.001;
          dummy.scale.setScalar(Math.max(0.001, s));
          dummy.rotation.set(0, 0, 0);
        } else if (mode === "leaves") {
          p.y -= dt * 4.4;
          p.x += Math.sin(nowSec * 1.7 + p.phase) * dt * 3.4;
          p.z += Math.cos(nowSec * 1.4 + p.phase) * dt * 2.4;
          if (p.y < 0.2) p.y = 44;
          dummy.scale.set(1.4, 0.35, 1.0);
          dummy.rotation.set(nowSec * 2 + p.phase, nowSec * 1.7, p.phase);
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.updateMatrix();
        weatherInst.setMatrixAt(i, dummy.matrix);
      }
      weatherInst.instanceMatrix.needsUpdate = true;
    },
  };
}

// ── 5 Live Render Styles (safe with both Mesh and InstancedMesh) ──
let toonGrad = null;
function getToonGrad() {
  if (toonGrad) return toonGrad;
  const data = new Uint8Array([92, 92, 92, 255, 185, 185, 185, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  toonGrad = tex;
  return tex;
}

let styleMats = null;
function getStyleMats() {
  if (styleMats) return styleMats;
  styleMats = {
    clay: new THREE.MeshStandardMaterial({ color: "#f0eae0", roughness: 0.92, metalness: 0.0 }),
    bpMesh: new THREE.MeshBasicMaterial({
      color: 0x0b2545,
      transparent: true,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    bpInst: new THREE.MeshBasicMaterial({ color: 0x164a8a }),
    toonInst: new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: getToonGrad() }),
    inkEdge: new THREE.LineBasicMaterial({ color: 0x141926, transparent: true, opacity: 0.85 }),
    bpEdge: new THREE.LineBasicMaterial({ color: 0x4ee6ff, transparent: true, opacity: 0.9 }),
  };
  return styleMats;
}

const toonCache = new Map();
function getToonMatFor(origMat) {
  const hex = origMat?.color ? "#" + origMat.color.getHexString() : "#ffffff";
  const key = `${hex}:${origMat?.emissive ? origMat.emissive.getHexString() : "0"}`;
  if (!toonCache.has(key)) {
    toonCache.set(key, new THREE.MeshToonMaterial({
      color: hex,
      gradientMap: getToonGrad(),
      emissive: origMat?.emissive ? origMat.emissive.clone() : new THREE.Color(0),
      emissiveIntensity: origMat?.emissiveIntensity ?? 0,
    }));
  }
  return toonCache.get(key);
}

export function applyRenderStyle(roots, style) {
  const sm = getStyleMats();
  const showInk = style === "comic";
  const showBp = style === "blueprint";
  const white = new THREE.Color(1, 1, 1);
  const cyan = new THREE.Color("#52e5ff");

  for (const root of roots) {
    root.traverse((obj) => {
      if (!obj.isMesh || obj.userData.skipStyle) return;

      if (obj.isInstancedMesh) {
        if (!obj.userData._origMat) obj.userData._origMat = obj.material;
        if (obj.instanceColor && !obj.userData._origInstColors) {
          obj.userData._origInstColors = new Float32Array(obj.instanceColor.array);
        }

        if (style === "clay") {
          obj.material = sm.clay;
          if (obj.instanceColor) {
            for (let i = 0; i < obj.count; i++) obj.setColorAt(i, white);
            obj.instanceColor.needsUpdate = true;
          }
        } else if (style === "blueprint") {
          obj.material = sm.bpInst;
          if (obj.instanceColor) {
            for (let i = 0; i < obj.count; i++) obj.setColorAt(i, cyan);
            obj.instanceColor.needsUpdate = true;
          }
        } else if (style === "comic") {
          obj.material = sm.toonInst;
          if (obj.instanceColor && obj.userData._origInstColors) {
            obj.instanceColor.array.set(obj.userData._origInstColors);
            obj.instanceColor.needsUpdate = true;
          }
        } else {
          obj.material = obj.userData._origMat;
          if (obj.instanceColor && obj.userData._origInstColors) {
            obj.instanceColor.array.set(obj.userData._origInstColors);
            obj.instanceColor.needsUpdate = true;
          }
        }
        return;
      }

      // Skip shadows & sprites
      if (!obj.geometry || obj.material?.depthWrite === false) return;
      if (!obj.userData._origMat) obj.userData._origMat = obj.material;

      if (style === "clay") {
        obj.material = sm.clay;
      } else if (style === "blueprint") {
        obj.material = sm.bpMesh;
      } else if (style === "comic") {
        obj.material = getToonMatFor(obj.userData._origMat);
      } else {
        obj.material = obj.userData._origMat;
      }

      // EdgesGeometry outline for Comic & Blueprint (only on non-tile meshes or larger pieces)
      let edges = obj.children.find((ch) => ch.userData?.isEdgeOutline);
      if ((showInk || showBp) && !obj.userData.isFloorTile) {
        if (!edges) {
          const eGeo = obj.geometry.userData._edgesGeo || new THREE.EdgesGeometry(obj.geometry, 35);
          obj.geometry.userData._edgesGeo = eGeo;
          edges = new THREE.LineSegments(eGeo, showBp ? sm.bpEdge : sm.inkEdge);
          edges.userData.isEdgeOutline = true;
          edges.userData.skipStyle = true;
          edges.scale.setScalar(1.004);
          obj.add(edges);
        }
        edges.material = showBp ? sm.bpEdge : sm.inkEdge;
        edges.visible = true;
      } else if (edges) {
        edges.visible = false;
      }
    });
  }
}
