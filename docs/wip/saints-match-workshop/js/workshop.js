import { SIGN_CATALOG, SIGN_BY_ID, buildSign, signToScene, signStats } from "./sign-voxels.js";
import { writeVox } from "./voxwrite.js";
import { CardStage3D } from "./card3d.js";

const THREE = window.THREE;
const UPDATED_IDS = new Set(["peter", "agnes", "francis", "catherine", "george"]);

const HERO_DESCS = {
  classic: "Flat navy cardstock with warm cream border and classic gold cross.",
  holo: "Thin-film diffraction rainbow spectrum with grazing-angle holographic micro-facets.",
  silver: "Anisotropic brushed pewter/chrome foil with 3D embossed filigree border & medallion.",
  glass: "Raised hammered dark-lead cames + wavy translucent cathedral glass lit from behind.",
};

const state = {
  artMode: "voxel", // 'voxel' | 'emoji'
  showLabels: true,
  previewStage: "apostles",
  heroDesign: "silver",
  catalogFilter: "all",
  selectedId: "james",
  compareDesign: "silver",
  autoSpin: true,
  darkBg: false,
};

const thumbUrls = new Map(); // id -> dataURL
const cardStage = new CardStage3D();

const CARD_STATES = [
  { key: "back", label: "Back", faceUp: false, stateKey: "" },
  { key: "front", label: "Front", faceUp: true, stateKey: "" },
  { key: "golden", label: "Feast Rush pair", faceUp: true, stateKey: "golden" },
  { key: "matched", label: "Matched", faceUp: true, stateKey: "matched" },
];

// ────────────────────── 3D VOXEL INSPECTOR MESH BUILDER ──────────────────────

const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

function buildVoxelGroup(model) {
  const sceneVoxels = signToScene(model);
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial();
  const mesh = new THREE.InstancedMesh(unitBoxGeo, mat, sceneVoxels.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  let minY = Infinity, maxY = -Infinity;
  let maxRadius = 1;
  for (let i = 0; i < sceneVoxels.length; i++) {
    const [x, y, z, hex] = sceneVoxels[i];
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, col.set(hex));
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    maxRadius = Math.max(maxRadius, Math.hypot(x, z));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);

  const midY = (minY + maxY) * 0.5;
  const spanY = Math.max(4, maxY - minY + 1);
  const spanR = Math.max(4, maxRadius * 2 + 1);
  return { group, midY, span: Math.max(spanY, spanR), mat };
}

function makeLightRig(scene) {
  scene.add(new THREE.HemisphereLight("#fff9ee", "#6d5d4b", 0.98));
  const key = new THREE.DirectionalLight("#ffe8c2", 0.72);
  key.position.set(10, 18, 16);
  scene.add(key);
  const fill = new THREE.DirectionalLight("#d6e8ff", 0.34);
  fill.position.set(-10, 10, 8);
  scene.add(fill);
}

// ────────────────────── SHARED THUMBNAIL BAKER ──────────────────────

function initThumbnailBaker(onEachBaked, onDone) {
  const offCanvas = document.createElement("canvas");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: offCanvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  } catch {
    onDone();
    return;
  }
  renderer.setPixelRatio(1);
  renderer.setSize(256, 256, false);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 120);
  makeLightRig(scene);

  const queue = [...SIGN_CATALOG];
  const step = () => {
    const batch = queue.splice(0, 6);
    for (const item of batch) {
      const model = buildSign(item.id);
      const { group, midY, span, mat } = buildVoxelGroup(model);
      scene.add(group);

      const dist = span * 1.9 + 3.5;
      const itemYaw = item.camYaw ?? 0.36;
      const elev = 0.28;
      cam.position.set(
        dist * Math.sin(itemYaw) * Math.cos(elev),
        midY + dist * Math.sin(elev),
        dist * Math.cos(itemYaw) * Math.cos(elev),
      );
      cam.lookAt(0, midY, 0);
      renderer.render(scene, cam);
      const url = offCanvas.toDataURL("image/png");
      thumbUrls.set(item.id, url);

      scene.remove(group);
      mat.dispose();

      cardStage.registerImage(item.id, url, () => onEachBaked(item.id));
    }
    if (queue.length) {
      requestAnimationFrame(step);
    } else {
      renderer.dispose();
      onDone();
    }
  };
  requestAnimationFrame(step);
}

// ────────────────────── LIVE 3D INSPECTOR TURNTABLE ──────────────────────

let inspRenderer = null;
let inspScene = null;
let inspCam = null;
let inspTarget = null;
let inspMidY = 5;
let inspDist = 26;
let yaw = 0.38;
let pitch = 0.28;
let dragging = false;
let lastX = 0;
let lastY = 0;

function updateInspectorCamera() {
  if (!inspCam) return;
  const cp = Math.cos(pitch);
  inspCam.position.set(
    inspDist * cp * Math.sin(yaw),
    inspMidY + inspDist * Math.sin(pitch),
    inspDist * cp * Math.cos(yaw),
  );
  inspCam.lookAt(0, inspMidY, 0);
}

function showInspectorSign(id) {
  if (!inspScene) return;
  if (inspTarget) {
    inspScene.remove(inspTarget.group);
    inspTarget.mat.dispose();
    inspTarget = null;
  }
  const model = buildSign(id);
  inspTarget = buildVoxelGroup(model);
  inspScene.add(inspTarget.group);
  inspMidY = inspTarget.midY;
  inspDist = inspTarget.span * 1.9 + 5;
  yaw = SIGN_BY_ID[id]?.camYaw ?? 0.38;
  updateInspectorCamera();
}

function initInspectorCanvas() {
  const canvas = document.getElementById("inspector-canvas");
  try {
    inspRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  inspRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  inspRenderer.setSize(420, 360, false);

  inspScene = new THREE.Scene();
  inspCam = new THREE.PerspectiveCamera(35, 420 / 360, 0.5, 160);
  makeLightRig(inspScene);

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    yaw -= (e.clientX - lastX) * 0.012;
    pitch = Math.max(-0.5, Math.min(1.15, pitch + (e.clientY - lastY) * 0.01));
    lastX = e.clientX;
    lastY = e.clientY;
    updateInspectorCamera();
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  let prev = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (state.autoSpin && !dragging && !document.hidden) {
      yaw += dt * 0.55;
      updateInspectorCamera();
    }
    inspRenderer.render(inspScene, inspCam);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ────────────────────── 3D CARD RENDERING & SYNC ──────────────────────

function syncHeroCards() {
  const stageItems = SIGN_CATALOG.filter((s) => s.stage === state.previewStage);
  const heroItem = SIGN_BY_ID[state.selectedId] || stageItems[0];
  document.getElementById("hero-design-desc").textContent = HERO_DESCS[state.heroDesign];

  const backSlot = document.getElementById("hero-back-slot");
  const frontSlot = document.getElementById("hero-front-slot");

  cardStage.mountCard("hero-back", backSlot, heroItem, {
    designKey: state.heroDesign,
    artMode: state.artMode,
    showLabels: state.showLabels,
    faceUp: false,
    maxTilt: 22,
  });
  cardStage.mountCard("hero-front", frontSlot, heroItem, {
    designKey: state.heroDesign,
    artMode: state.artMode,
    showLabels: state.showLabels,
    faceUp: true,
    maxTilt: 22,
  });
}

function renderDesignRows() {
  const stageItems = SIGN_CATALOG.filter((s) => s.stage === state.previewStage);
  const picks = [stageItems[0], stageItems[0], stageItems[4] || stageItems[1], stageItems[1]];

  for (const row of document.querySelectorAll("[data-design-row]")) {
    const designKey = row.dataset.designRow;
    if (!row.children.length) {
      row.innerHTML = CARD_STATES.map((st) => `
        <figure>
          <button type="button" class="card3d-slot" data-slot-key="grid:${designKey}:${st.key}" aria-label="${designKey} ${st.label}"></button>
          <figcaption>${st.label}</figcaption>
        </figure>
      `).join("");
    }
    CARD_STATES.forEach((st, idx) => {
      const slotKey = `grid:${designKey}:${st.key}`;
      const el = row.querySelector(`[data-slot-key="${slotKey}"]`);
      cardStage.mountCard(slotKey, el, picks[idx], {
        designKey,
        artMode: state.artMode,
        showLabels: state.showLabels,
        faceUp: st.faceUp,
        stateKey: st.stateKey,
        maxTilt: designKey === "classic" ? 0 : 14,
      });
    });
  }
}

function renderCompareCards() {
  const item = SIGN_BY_ID[state.selectedId];
  const el = document.getElementById("compare-cards");
  if (!el.children.length) {
    el.innerHTML = `
      <figure>
        <button type="button" class="card3d-slot" id="cmp-voxel-slot" aria-label="3D Voxel Card"></button>
        <figcaption>3D Voxel Card</figcaption>
      </figure>
      <figure>
        <button type="button" class="card3d-slot" id="cmp-emoji-slot" aria-label="Emoji Card"></button>
        <figcaption>Emoji Card</figcaption>
      </figure>
    `;
  }
  cardStage.mountCard("cmp:voxel", document.getElementById("cmp-voxel-slot"), item, {
    designKey: state.compareDesign,
    artMode: "voxel",
    showLabels: state.showLabels,
    faceUp: true,
    maxTilt: 15,
  });
  cardStage.mountCard("cmp:emoji", document.getElementById("cmp-emoji-slot"), item, {
    designKey: state.compareDesign,
    artMode: "emoji",
    showLabels: state.showLabels,
    faceUp: true,
    maxTilt: 15,
  });
}

function renderInspectorInfo() {
  const item = SIGN_BY_ID[state.selectedId];
  const model = buildSign(item.id);
  const stats = signStats(model);

  document.getElementById("insp-emoji").textContent = item.symbol;
  document.getElementById("insp-title").textContent = item.label;
  document.getElementById("insp-sub").textContent = `${item.saint} · ${item.clue}`;
  document.getElementById("insp-note").textContent = item.note;
  document.getElementById("insp-stats").innerHTML = `
    <span class="stat-chip">${stats.size.join(" × ")} voxels</span>
    <span class="stat-chip">${stats.count} blocks</span>
    <span class="stat-chip">${stats.colors} colors</span>
  `;
  showInspectorSign(item.id);
  renderCompareCards();
  syncHeroCards();
}

function renderCatalogGrid() {
  const grid = document.getElementById("catalog-grid");
  const list =
    state.catalogFilter === "all"
      ? SIGN_CATALOG
      : state.catalogFilter === "updated"
        ? SIGN_CATALOG.filter((s) => UPDATED_IDS.has(s.id))
        : SIGN_CATALOG.filter((s) => s.stage === state.catalogFilter);

  grid.innerHTML = list
    .map((item) => {
      const url = thumbUrls.get(item.id);
      const selected = item.id === state.selectedId ? "selected" : "";
      const updBadge = UPDATED_IDS.has(item.id) ? `<span class="tile-badge-upd">Updated</span>` : "";
      const thumbHtml = url
        ? `<img data-grid-img="${item.id}" src="${url}" alt="${item.label}">`
        : `<span style="font-size:2rem">${item.symbol}</span>`;
      return `
        <button type="button" class="sign-tile ${selected}" data-pick-id="${item.id}">
          ${updBadge}
          <span class="tile-emoji" aria-hidden="true">${item.symbol}</span>
          <span class="tile-thumb" style="--tile-bg:${item.cardBg}">${thumbHtml}</span>
          <span class="tile-label">${item.label}</span>
          <span class="tile-saint">${item.saint}</span>
        </button>
      `;
    })
    .join("");
}

function selectSign(id) {
  state.selectedId = id;
  for (const tile of document.querySelectorAll(".sign-tile")) {
    tile.classList.toggle("selected", tile.dataset.pickId === id);
  }
  renderInspectorInfo();
}

// ────────────────────── EVENTS & BOOT ──────────────────────

document.querySelectorAll("[data-art]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.artMode = btn.dataset.art;
    document.querySelectorAll("[data-art]").forEach((b) => b.classList.toggle("active", b === btn));
    syncHeroCards();
    renderDesignRows();
  });
});

document.querySelectorAll("[data-labels]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.showLabels = btn.dataset.labels === "on";
    document.querySelectorAll("[data-labels]").forEach((b) => b.classList.toggle("active", b === btn));
    syncHeroCards();
    renderDesignRows();
    renderCompareCards();
  });
});

document.querySelectorAll("[data-preview-stage]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.previewStage = btn.dataset.previewStage;
    document.querySelectorAll("[data-preview-stage]").forEach((b) => b.classList.toggle("active", b === btn));
    const stageItems = SIGN_CATALOG.filter((s) => s.stage === state.previewStage);
    if (stageItems[0]) selectSign(stageItems[0].id);
    renderDesignRows();
  });
});

document.querySelectorAll("[data-hero-design]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.heroDesign = btn.dataset.heroDesign;
    document.querySelectorAll("[data-hero-design]").forEach((b) => b.classList.toggle("active", b === btn));
    syncHeroCards();
  });
});

document.querySelectorAll("[data-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.catalogFilter = btn.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
    renderCatalogGrid();
  });
});

document.getElementById("catalog-grid").addEventListener("click", (e) => {
  const tile = e.target.closest("[data-pick-id]");
  if (!tile) return;
  selectSign(tile.dataset.pickId);
});

document.getElementById("compare-design").addEventListener("change", (e) => {
  state.compareDesign = e.target.value;
  renderCompareCards();
});

document.querySelector("[data-light]").addEventListener("change", (e) => {
  cardStage.studioOrbit = e.target.checked;
});

document.querySelector("[data-sway]").addEventListener("change", (e) => {
  cardStage.swayEnabled = e.target.checked;
});

document.getElementById("btn-spin").addEventListener("click", (e) => {
  state.autoSpin = !state.autoSpin;
  e.currentTarget.classList.toggle("active", state.autoSpin);
  e.currentTarget.textContent = `Spin: ${state.autoSpin ? "On" : "Off"}`;
});

document.getElementById("btn-bg").addEventListener("click", (e) => {
  state.darkBg = !state.darkBg;
  document.getElementById("inspector-canvas").classList.toggle("dark", state.darkBg);
  e.currentTarget.textContent = `Backdrop: ${state.darkBg ? "Night" : "Cream"}`;
});

document.getElementById("btn-reset").addEventListener("click", () => {
  yaw = 0.38;
  pitch = 0.28;
  updateInspectorCamera();
});

document.getElementById("btn-download-vox").addEventListener("click", () => {
  const item = SIGN_BY_ID[state.selectedId];
  const model = buildSign(item.id);
  const bytes = writeVox(model.size, model.voxels);
  const blob = new Blob([bytes], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sign-${item.id}.vox`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// Initial boot
initInspectorCanvas();
syncHeroCards();
renderDesignRows();
renderCatalogGrid();
renderInspectorInfo();

let bakedCount = 0;
initThumbnailBaker(
  (id) => {
    bakedCount++;
    const status = document.getElementById("bake-status");
    if (status) {
      status.textContent = bakedCount >= SIGN_CATALOG.length
        ? `All ${SIGN_CATALOG.length} voxel signs ready (.vox export enabled)`
        : `Baked ${bakedCount} / ${SIGN_CATALOG.length} 3D previews`;
    }
    const tile = document.querySelector(`[data-pick-id="${id}"] .tile-thumb`);
    if (tile) tile.innerHTML = `<img data-grid-img="${id}" src="${thumbUrls.get(id)}" alt="">`;
    if (SIGN_BY_ID[id]?.stage === state.previewStage && state.artMode === "voxel") {
      renderDesignRows();
    }
    if (id === state.selectedId) {
      renderCompareCards();
      syncHeroCards();
    }
  },
  () => {
    renderDesignRows();
    renderCatalogGrid();
    renderCompareCards();
  },
);
