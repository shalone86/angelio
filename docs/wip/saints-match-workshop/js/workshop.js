import { SIGN_CATALOG, SIGN_BY_ID, buildSign, signToScene, signStats } from "./sign-voxels.js";
import { writeVox } from "./voxwrite.js";

const THREE = window.THREE;

const state = {
  artMode: "voxel", // 'voxel' | 'emoji'
  previewStage: "apostles",
  catalogFilter: "all",
  selectedId: "peter",
  compareDesign: "glass",
  autoSpin: true,
  darkBg: false,
};

const thumbUrls = new Map(); // id -> dataURL
const CARD_STATES = [
  { key: "back", label: "Back", faceUp: false, extraClass: "" },
  { key: "front", label: "Front", faceUp: true, extraClass: "" },
  { key: "golden", label: "Feast Rush pair", faceUp: true, extraClass: "golden" },
  { key: "matched", label: "Matched", faceUp: true, extraClass: "matched" },
];

// ────────────────────── 3D VOXEL MESH BUILDER ──────────────────────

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
  renderer.setSize(220, 220, false);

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

      const dist = span * 1.92 + 4;
      cam.position.set(dist * 0.34, midY + dist * 0.3, dist * 0.9);
      cam.lookAt(0, midY, 0);
      renderer.render(scene, cam);
      thumbUrls.set(item.id, offCanvas.toDataURL("image/png"));

      scene.remove(group);
      mat.dispose();
      onEachBaked(item.id);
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

// ────────────────────── CARD HTML & TILT/SWAY ENGINE ──────────────────────

function cardArtHtml(item, artMode) {
  const url = thumbUrls.get(item.id);
  if (artMode === "voxel" && url) {
    return `<span class="sign-art"><img class="vox-img" data-sign-img="${item.id}" src="${url}" alt="${item.label}" draggable="false"></span>`;
  }
  return `<span class="sign-art"><span class="symbol-medallion" aria-hidden="true">${item.symbol}</span></span>`;
}

function buildCardHtml(item, { designKey, faceUp = true, extraClass = "", artMode = state.artMode, caption = "" }) {
  const hasLayers = designKey !== "classic";
  const layers = hasLayers ? `<span class="shine"></span><span class="glare"></span>` : "";
  const badge = extraClass === "golden" ? "✨" : "Sign";
  return `
    <figure>
      <button type="button" class="mcard ${faceUp ? "face-up" : ""} ${extraClass}" data-sign-id="${item.id}" aria-label="${item.label}">
        <span class="mcard-tilt">
          <span class="mcard-inner">
            <span class="mcard-face mcard-back">${layers}<span class="back-cross">✝</span></span>
            <span class="mcard-face mcard-front" style="--card-bg:${item.cardBg}">
              ${layers}
              ${cardArtHtml(item, artMode)}
              <span class="card-name">${item.label}</span>
              <span class="card-badge">${badge}</span>
            </span>
          </span>
        </span>
      </button>
      ${caption ? `<figcaption>${caption}</figcaption>` : ""}
    </figure>
  `;
}

const MAX_TILT = 10;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const held = new Set();
let tiltableCards = [];

function setLight(card, px, py) {
  const hyp = Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 2);
  const s = card.style;
  s.setProperty("--ry", ((px - 0.5) * 2 * MAX_TILT).toFixed(2));
  s.setProperty("--rx", ((0.5 - py) * 2 * MAX_TILT).toFixed(2));
  s.setProperty("--mx", (px * 100).toFixed(1));
  s.setProperty("--my", (py * 100).toFixed(1));
  s.setProperty("--hyp", hyp.toFixed(3));
}

function restCard(card) {
  held.delete(card);
  card.classList.add("resting");
  setLight(card, 0.5, 0.5);
}

function wireInteractiveCards(root = document) {
  for (const card of root.querySelectorAll(".mcard")) {
    if (card.dataset.wired) continue;
    card.dataset.wired = "1";
    card.addEventListener("click", () => {
      card.classList.toggle("face-up");
      card.classList.remove("sweep");
      void card.offsetWidth;
      card.classList.add("sweep");
    });
    card.addEventListener("animationend", () => card.classList.remove("sweep"));
  }

  for (const card of root.querySelectorAll(".tiltable .mcard")) {
    if (card.dataset.tiltWired) continue;
    card.dataset.tiltWired = "1";
    card.classList.add("resting");
    const follow = (e) => {
      if (reduceMotion.matches) return;
      if (e.pointerType !== "mouse" && !held.has(card)) return;
      const r = card.getBoundingClientRect();
      card.classList.remove("resting");
      setLight(
        card,
        Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
        Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
      );
    };
    card.addEventListener("pointerdown", (e) => {
      held.add(card);
      follow(e);
    });
    card.addEventListener("pointermove", follow);
    card.addEventListener("pointerup", () => restCard(card));
    card.addEventListener("pointercancel", () => restCard(card));
    card.addEventListener("pointerleave", () => restCard(card));
  }
  tiltableCards = [...document.querySelectorAll(".tiltable .mcard")];
}

// ────────────────────── RENDERING & SYNC ──────────────────────

function renderDesignRows() {
  const stageItems = SIGN_CATALOG.filter((s) => s.stage === state.previewStage);
  const picks = [stageItems[0], stageItems[0], stageItems[4] || stageItems[1], stageItems[1]];

  for (const row of document.querySelectorAll("[data-design-row]")) {
    const designKey = row.dataset.designRow;
    row.innerHTML = CARD_STATES.map((st, idx) =>
      buildCardHtml(picks[idx], {
        designKey,
        faceUp: st.faceUp,
        extraClass: st.extraClass,
        artMode: state.artMode,
        caption: st.label,
      }),
    ).join("");
    wireInteractiveCards(row);
  }
}

function renderCompareCards() {
  const item = SIGN_BY_ID[state.selectedId];
  const el = document.getElementById("compare-cards");
  const designClass = state.compareDesign === "classic" ? "design-classic" : `design-${state.compareDesign} tiltable`;
  el.innerHTML = `
    <div class="${designClass}">
      ${buildCardHtml(item, { designKey: state.compareDesign, faceUp: true, artMode: "voxel", caption: "3D Voxel Card" })}
    </div>
    <div class="${designClass}">
      ${buildCardHtml(item, { designKey: state.compareDesign, faceUp: true, artMode: "emoji", caption: "Emoji Card" })}
    </div>
  `;
  wireInteractiveCards(el);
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
}

function renderCatalogGrid() {
  const grid = document.getElementById("catalog-grid");
  const list =
    state.catalogFilter === "all"
      ? SIGN_CATALOG
      : SIGN_CATALOG.filter((s) => s.stage === state.catalogFilter);

  grid.innerHTML = list
    .map((item) => {
      const url = thumbUrls.get(item.id);
      const selected = item.id === state.selectedId ? "selected" : "";
      const thumbHtml = url
        ? `<img data-grid-img="${item.id}" src="${url}" alt="${item.label}">`
        : `<span style="font-size:2rem">${item.symbol}</span>`;
      return `
        <button type="button" class="sign-tile ${selected}" data-pick-id="${item.id}">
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
    renderDesignRows();
  });
});

document.querySelectorAll("[data-preview-stage]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.previewStage = btn.dataset.previewStage;
    document.querySelectorAll("[data-preview-stage]").forEach((b) => b.classList.toggle("active", b === btn));
    renderDesignRows();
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

// Gentle sway animation loop
const swayBox = document.querySelector("[data-sway]");
let t0 = performance.now();
function swayLoop(now) {
  if (swayBox.checked && !reduceMotion.matches && !document.hidden) {
    const t = (now - t0) / 1000;
    tiltableCards.forEach((card, i) => {
      if (held.has(card) || card.matches(":hover")) return;
      card.classList.remove("resting");
      setLight(
        card,
        0.5 + 0.32 * Math.sin(t * 0.72 + i * 1.25),
        0.5 + 0.22 * Math.cos(t * 0.56 + i * 0.9),
      );
    });
  }
  requestAnimationFrame(swayLoop);
}
swayBox.addEventListener("change", () => {
  if (!swayBox.checked) tiltableCards.forEach(restCard);
});
requestAnimationFrame(swayLoop);

// Initial boot
initInspectorCanvas();
renderDesignRows();
renderCatalogGrid();
renderInspectorInfo();

let bakedCount = 0;
initThumbnailBaker(
  (id) => {
    bakedCount++;
    const status = document.getElementById("bake-status");
    if (status) status.textContent = `Baked ${bakedCount} / ${SIGN_CATALOG.length} 3D previews`;
    const tile = document.querySelector(`[data-pick-id="${id}"] .tile-thumb`);
    if (tile) tile.innerHTML = `<img data-grid-img="${id}" src="${thumbUrls.get(id)}" alt="">`;
    if (SIGN_BY_ID[id]?.stage === state.previewStage && state.artMode === "voxel") {
      renderDesignRows();
    }
    if (id === state.selectedId) renderCompareCards();
  },
  () => {
    const status = document.getElementById("bake-status");
    if (status) status.textContent = `All ${SIGN_CATALOG.length} voxel signs ready (.vox export enabled)`;
    renderDesignRows();
    renderCatalogGrid();
    renderCompareCards();
  },
);
