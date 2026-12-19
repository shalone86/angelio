// Real Three.js 3D Card Engine for Saints Match (apps/match).
// Renders beveled 3D card slabs with custom GLSL shaders (Holographic, Embossed Brushed Silver Foil,
// Backlit Leaded Stained Glass, plus clean Classic) over one shared transparent scissor-clipped WebGLRenderer.
// Gracefully sets `ready = false` if WebGL is unavailable so DOM cards continue to work normally.
import { saintById } from "./saints.js";
import { SIGN_BY_ID, buildSign, signToScene } from "./sign-voxels.js";
import { BACKS, BACK_FX_FRAG, drawBack } from "./card-backs.js";

const signUrlCache = new Map();

/** Bake missing 3D voxel sign thumbnails once using one offscreen WebGLRenderer and attach `signUrl` onto `portraits`. */
export function attachSignThumbs(portraits, saints) {
  const THREE = typeof window !== "undefined" ? window.THREE : null;
  if (!THREE || !saints?.length) return;
  for (const s of saints) {
    const p = portraits.get(s.id);
    if (p && !p.signUrl && signUrlCache.has(s.id)) p.signUrl = signUrlCache.get(s.id);
  }
  const need = saints.filter((s) => !signUrlCache.has(s.id) && SIGN_BY_ID[s.id]);
  if (!need.length) return;

  const canvas = document.createElement("canvas");
  canvas.width = 220;
  canvas.height = 220;
  let R;
  try {
    R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  } catch {
    return;
  }
  R.setPixelRatio(1);
  R.setSize(220, 220, false);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#fff9ee", "#6d5d4b", 0.98));
  const key = new THREE.DirectionalLight("#ffe8c2", 0.72);
  key.position.set(10, 18, 16);
  scene.add(key);
  const fill = new THREE.DirectionalLight("#d6e8ff", 0.34);
  fill.position.set(-10, 10, 8);
  scene.add(fill);

  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 120);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (const s of need) {
    const item = SIGN_BY_ID[s.id];
    const cells = signToScene(buildSign(s.id));
    const root = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial();
    const im = new THREE.InstancedMesh(boxGeo, mat, cells.length);
    let minY = Infinity, maxY = -Infinity, maxRadius = 1;
    cells.forEach(([x, y, z, hex], i) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, col.set(hex));
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      maxRadius = Math.max(maxRadius, Math.hypot(x, z));
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    root.add(im);

    const midY = (minY + maxY) * 0.5;
    const span = Math.max(4, maxY - minY + 1, maxRadius * 2 + 1);
    const dist = span * 1.9 + 3.5;
    const yaw = item.camYaw ?? 0.36;
    const elev = 0.28;
    cam.position.set(dist * Math.sin(yaw) * Math.cos(elev), midY + dist * Math.sin(elev), dist * Math.cos(yaw) * Math.cos(elev));
    cam.lookAt(0, midY, 0);

    scene.add(root);
    R.render(scene, cam);
    const url = canvas.toDataURL("image/png");
    signUrlCache.set(s.id, url);
    const p = portraits.get(s.id);
    if (p) p.signUrl = url;
    scene.remove(root);
    mat.dispose();
  }

  boxGeo.dispose();
  R.dispose();
  R.forceContextLoss?.();
}

const CARD_W = 2.0;
const CARD_H = 2.38;
const CARD_R = 0.16;
const TW = 384;
const TH = 458;

function makeRoundedRectShape(THREE, w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function normalizeFaceUvs(THREE, geo, w, h) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) / w + 0.5;
    uvs[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCross(ctx, cx, cy, armH, armW, thick, fill, stroke = null) {
  ctx.fillStyle = fill;
  const r = thick / 2;
  ctx.fillRect(cx - r, cy - armH * 0.48, thick, armH);
  ctx.fillRect(cx - armW / 2, cy - armH * 0.18, armW, thick);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - r, cy - armH * 0.48, thick, armH);
    ctx.strokeRect(cx - armW / 2, cy - armH * 0.18, armW, thick);
  }
}

function darkenColor(hex, factor, slateBlend = 0.25) {
  const clean = (hex || "#e8dec8").replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16) || 0xe8dec8;
  const r = Math.round(((n >> 16) & 255) * factor * (1 - slateBlend) + 46 * slateBlend);
  const g = Math.round(((n >> 8) & 255) * factor * (1 - slateBlend) + 60 * slateBlend);
  const b = Math.round((n & 255) * factor * (1 - slateBlend) + 90 * slateBlend);
  return `rgb(${r},${g},${b})`;
}

// ────────────────────── CUSTOM GLSL SHADERS (WebGL1 COMPATIBLE) ──────────────────────

const VERT_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const HOLO_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uMask;
  uniform vec3 uLightDir;
  uniform float uTime;
  uniform float uIsFront;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  vec3 rainbow(float t) {
    return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 mask = texture2D(uMask, vUv);
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);

    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 2.5);
    float tiltBias = N.x * 1.45 + N.y * 1.15;

    float phase = vUv.x * 1.55 + vUv.y * 1.15 + tiltBias + uTime * 0.08;
    vec3 prism = rainbow(phase);

    vec2 cell = floor(vUv * 84.0);
    float rnd = hash21(cell);
    float glint = pow(max(0.0, sin(rnd * 24.0 + tiltBias * 6.5 + uTime * 1.2)), 14.0) * step(0.62, rnd);

    float spec = pow(max(dot(N, H), 0.0), 28.0);
    float sil = smoothstep(0.08, 0.45, mask.r);
    float artProtect = uIsFront > 0.5 ? (1.0 - sil) : 1.0;

    float holoAmt = (uIsFront > 0.5 ? (0.18 + 0.20 * fresnel + 0.10 * spec) : (0.28 + 0.30 * fresnel + 0.26 * spec)) * artProtect;
    vec3 frontTint = base.rgb * (0.82 + prism * 0.50) + prism * 0.10;
    vec3 backTint = base.rgb * (0.76 + prism * 0.96) + prism * 0.16;
    vec3 col = mix(base.rgb, uIsFront > 0.5 ? frontTint : backTint, holoAmt);
    col += prism * glint * (uIsFront > 0.5 ? 0.26 : 0.44) * artProtect;
    col += vec3(1.0, 0.99, 0.96) * spec * (uIsFront > 0.5 ? (0.02 + 0.12 * artProtect) : 0.38);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SILVER_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uRelief;
  uniform sampler2D uMask;
  uniform vec3 uLightDir;
  uniform float uTime;
  uniform float uIsFront;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 rel = texture2D(uRelief, vUv);
    vec4 mask = texture2D(uMask, vUv);

    float eps = 1.0 / 192.0;
    float hL = texture2D(uRelief, vUv - vec2(eps, 0.0)).r;
    float hR = texture2D(uRelief, vUv + vec2(eps, 0.0)).r;
    float hD = texture2D(uRelief, vUv - vec2(0.0, eps)).r;
    float hU = texture2D(uRelief, vUv + vec2(0.0, eps)).r;

    float brush = (rel.g - 0.5) * 0.22;
    vec3 N0 = normalize(vWorldNormal);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N0));
    if (length(cross(vec3(0.0, 1.0, 0.0), N0)) < 0.01) T = vec3(1.0, 0.0, 0.0);
    vec3 B = normalize(cross(N0, T));

    float reliefScale = uIsFront > 0.5 ? 2.4 : 3.2;
    vec3 N = normalize(N0 + T * ((hL - hR) * reliefScale) + B * ((hD - hU) * reliefScale + brush));

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 R = reflect(-V, N);

    float envCoord = R.x * 2.1 + R.y * 1.15 + vUv.y * 0.14;
    float band1 = smoothstep(0.05, 0.92, cos(envCoord * 3.14159));
    float band2 = pow(max(0.0, cos(envCoord * 5.2 + 0.9)), 8.0);
    vec3 envCol = mix(vec3(0.36, 0.42, 0.50), vec3(0.95, 0.97, 1.0), band1);
    envCol += vec3(1.0) * band2 * (uIsFront > 0.5 ? 0.48 : 0.95);

    vec3 H = normalize(L + V);
    float aniso = pow(max(0.0, 1.0 - abs(dot(T, H)) * 0.72) * max(dot(N, H), 0.0), 18.0);
    float razorSpec = pow(max(dot(N, H), 0.0), 48.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    float sil = smoothstep(0.08, 0.45, mask.r);
    float metalMask = uIsFront > 0.5 ? (1.0 - sil) : 1.0;
    vec3 foil = mix(base.rgb * 0.58 + envCol * 0.50, envCol, uIsFront > 0.5 ? 0.26 : 0.38);
    foil += vec3(0.92, 0.96, 1.0) * aniso * (uIsFront > 0.5 ? 0.35 : 0.65);
    foil += vec3(1.0) * razorSpec * (uIsFront > 0.5 ? 0.34 : 0.9);
    foil += vec3(0.88, 0.94, 1.0) * fresnel * (uIsFront > 0.5 ? 0.22 : 0.32);

    vec3 inkCol = base.rgb * (0.95 + 0.06 * max(dot(N, L), 0.0)) + vec3(0.025) * razorSpec;
    vec3 col = mix(inkCol, foil, metalMask);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const GLASS_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uRelief;
  uniform sampler2D uMask;
  uniform vec3 uLightDir;
  uniform vec3 uBackLight;
  uniform float uTime;
  uniform float uIsFront;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 rel = texture2D(uRelief, vUv);
    vec4 mask = texture2D(uMask, vUv);

    float glassArea = uIsFront > 0.5 ? mask.g : 1.0;
    float lead = rel.r;

    float eps = 1.0 / 192.0;
    float lL = texture2D(uRelief, vUv - vec2(eps, 0.0)).r;
    float lR = texture2D(uRelief, vUv + vec2(eps, 0.0)).r;
    float lD = texture2D(uRelief, vUv - vec2(0.0, eps)).r;
    float lU = texture2D(uRelief, vUv + vec2(0.0, eps)).r;

    float waveX = sin(vUv.x * 46.0 + vUv.y * 19.0) * 0.12 + (rel.g - 0.5) * 0.45;
    float waveY = cos(vUv.y * 42.0 - vUv.x * 23.0) * 0.12 + (rel.g - 0.5) * 0.45;

    vec3 N0 = normalize(vWorldNormal);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N0));
    if (length(cross(vec3(0.0, 1.0, 0.0), N0)) < 0.01) T = vec3(1.0, 0.0, 0.0);
    vec3 B = normalize(cross(N0, T));

    vec3 leadN = normalize(N0 + T * ((lL - lR) * 3.8) + B * ((lD - lU) * 3.8));
    vec3 glassN = normalize(N0 + T * waveX + B * waveY);

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);

    vec2 lightSpot = vec2(0.5 + uBackLight.x * 0.42, 0.5 + uBackLight.y * 0.42);
    float dLight = length(vUv - lightSpot + vec2(waveX, waveY) * 0.08);
    float sunGlow = exp(-dLight * 2.55);

    vec3 refracted = normalize(V + glassN * 0.48);
    float transmit = pow(max(dot(refracted, normalize(uBackLight)), 0.0), 2.4);

    vec3 richJewel = pow(max(base.rgb, vec3(0.01)), vec3(0.84)) * (0.68 + sunGlow * 1.15 + transmit * 0.72);
    richJewel += base.rgb * vec3(1.05, 0.94, 0.65) * pow(sunGlow, 2.2) * 0.85;
    float glassSpec = pow(max(dot(glassN, H), 0.0), 72.0);
    float glassFresnel = pow(1.0 - max(dot(glassN, V), 0.0), 3.4);
    richJewel += vec3(1.0, 0.98, 0.94) * (glassSpec * 0.85 + glassFresnel * 0.34);

    float leadSpec = pow(max(dot(leadN, H), 0.0), 22.0);
    vec3 leadCol = vec3(0.09, 0.095, 0.12) * (0.75 + 0.55 * max(dot(leadN, L), 0.0)) + vec3(0.52, 0.54, 0.62) * leadSpec;

    vec3 glassComposite = mix(richJewel, leadCol, smoothstep(0.32, 0.68, lead));
    vec3 frontPaper = base.rgb * (0.94 + 0.1 * max(dot(N0, L), 0.0));
    vec3 col = mix(frontPaper, glassComposite, glassArea);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export class CardStage3D {
  /** `canvas`: draw into this canvas instead of the board's overlay and don't run the board loop (the card-back preview, `previewCardBack`). */
  constructor({ canvas: given = null } = {}) {
    this.ready = false;
    this.slots = new Map();
    this.imgCache = new Map();
    this.backCache = new Map();
    this.frontCache = new Map();
    this.textures = [];
    this.raf = 0;

    const THREE = window.THREE;
    if (!THREE) return;

    const canvas = given ?? document.createElement("canvas");
    if (!given) canvas.className = "match-card3d-overlay";
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    if (!given) (document.querySelector(".match-play") ?? document.body).appendChild(canvas);
    this.THREE = THREE;
    this.canvas = canvas;
    this.renderer = renderer;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setScissorTest(true);

    const shape = makeRoundedRectShape(THREE, CARD_W, CARD_H, CARD_R);
    this.rimGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 8,
    });
    this.rimGeo.center();
    this.frontGeo = new THREE.ShapeGeometry(shape, 8);
    normalizeFaceUvs(THREE, this.frontGeo, CARD_W, CARD_H);
    this.backGeo = this.frontGeo.clone();
    this.backGeo.rotateY(Math.PI);

    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight("#fff9ef", "#46526a", 0.56));
    this.keyLight = new THREE.DirectionalLight("#fff5e2", 0.54);
    this.keyLight.position.set(2.8, 3.6, 5.5);
    this.scene.add(this.keyLight);
    this.rimLight = new THREE.DirectionalLight("#c8dcff", 0.26);
    this.rimLight.position.set(-3.2, -2.0, 3.5);
    this.scene.add(this.rimLight);

    this.cam = new THREE.PerspectiveCamera(31, CARD_W / CARD_H, 0.1, 30);
    this.cam.position.set(0, 0, 5.25);
    this.cam.lookAt(0, 0, 0);

    this.sharedUniforms = {
      uLightDir: new THREE.Vector3(0.45, 0.55, 0.85).normalize(),
      uBackLight: new THREE.Vector3(0.25, 0.2, 1.0).normalize(),
    };
    this.reduceMotion = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize);
    window.visualViewport?.addEventListener("resize", this._onResize);
    this.resize();
    this.ready = true;
    if (!given) this._startLoop();
  }

  resize() {
    if (!this.renderer || !this.canvas) return;
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width || window.innerWidth));
    const h = Math.max(1, Math.round(r.height || window.innerHeight));
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.viewW = w;
    this.viewH = h;
    this.offsetX = r.left || 0;
    this.offsetY = r.top || 0;
  }

  _loadImage(src, onReady) {
    if (!src) return null;
    let rec = this.imgCache.get(src);
    if (rec) {
      if (rec.loaded) return rec.img;
      rec.cbs.add(onReady);
      return null;
    }
    const img = new Image();
    rec = { img, loaded: false, cbs: new Set(onReady ? [onReady] : []) };
    this.imgCache.set(src, rec);
    img.onload = () => {
      rec.loaded = true;
      for (const cb of rec.cbs) cb();
      rec.cbs.clear();
    };
    img.src = src;
    return img.complete && img.naturalWidth > 0 ? ((rec.loaded = true), img) : null;
  }

  _trackTex(canvas) {
    const tex = new this.THREE.CanvasTexture(canvas);
    tex.minFilter = this.THREE.LinearFilter;
    tex.magFilter = this.THREE.LinearFilter;
    this.textures.push(tex);
    return tex;
  }

  _getBackMaps(designKey, { golden = false, swapped = false, hinted = false }) {
    const key = `${designKey}:${golden ? "g" : ""}:${swapped ? "w" : ""}:${hinted ? "h" : ""}`;
    if (this.backCache.has(key)) return this.backCache.get(key);

    const sx = TW / 512;
    const baseCan = document.createElement("canvas");
    baseCan.width = TW;
    baseCan.height = TH;
    const ctx = baseCan.getContext("2d");

    const relCan = document.createElement("canvas");
    relCan.width = TW;
    relCan.height = TH;
    const rctx = relCan.getContext("2d");

    const maskCan = document.createElement("canvas");
    maskCan.width = TW;
    maskCan.height = TH;
    const mctx = maskCan.getContext("2d");

    rctx.fillStyle = "rgb(128,128,0)";
    rctx.fillRect(0, 0, TW, TH);
    mctx.fillStyle = "rgb(0,255,0)";
    mctx.fillRect(0, 0, TW, TH);

    ctx.save();
    ctx.scale(sx, sx);
    rctx.save();
    rctx.scale(sx, sx);

    const W = 512, H = 610;
    if (designKey === "classic" || designKey === "holo") {
      const g = ctx.createLinearGradient(0, 0, W, H);
      if (designKey === "holo") {
        g.addColorStop(0, "#2f4e9c");
        g.addColorStop(0.5, "#3b3f91");
        g.addColorStop(1, "#1e3268");
      } else {
        g.addColorStop(0, "#35549e");
        g.addColorStop(1, "#213668");
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = golden ? "#ffd45c" : swapped ? "#45c4b0" : "#f7f1e3";
      ctx.lineWidth = golden || swapped ? 24 : 20;
      roundRectPath(ctx, 11, 11, W - 22, H - 22, 28);
      ctx.stroke();
      drawCross(ctx, W / 2, H / 2, 210, 142, 34, "#ffd45c");
    } else if (designKey === "silver") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#b8c5d4");
      bg.addColorStop(0.35, "#7c8b9e");
      bg.addColorStop(0.65, "#aebbc9");
      bg.addColorStop(1, "#5d6b7d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      rctx.fillStyle = "rgb(30,128,0)";
      rctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 2) {
        const a = 0.04 + ((y * 37) % 11) * 0.008;
        ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(22,32,48,${a})`;
        ctx.fillRect(0, y, W, 1);
        rctx.fillStyle = `rgb(30,${90 + ((y * 53) % 75)},0)`;
        rctx.fillRect(0, y, W, 1);
      }

      ctx.strokeStyle = golden ? "#ffd45c" : swapped ? "#45c4b0" : "#e8eff7";
      ctx.lineWidth = 20;
      roundRectPath(ctx, 16, 16, W - 32, H - 32, 26);
      ctx.stroke();

      ctx.strokeStyle = "#5c6a7d";
      ctx.lineWidth = 5;
      roundRectPath(ctx, 44, 44, W - 88, H - 88, 18);
      ctx.stroke();

      rctx.strokeStyle = "rgb(235,130,0)";
      rctx.lineWidth = 16;
      roundRectPath(rctx, 22, 22, W - 44, H - 44, 24);
      rctx.stroke();

      ctx.strokeStyle = "#eef4fb";
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 128, 0, Math.PI * 2); ctx.stroke();
      rctx.strokeStyle = "rgb(245,135,0)";
      rctx.lineWidth = 14;
      rctx.beginPath(); rctx.arc(W / 2, H / 2, 128, 0, Math.PI * 2); rctx.stroke();

      drawCross(ctx, W / 2, H / 2, 200, 138, 32, "#f3f7fc", "#68778c");
      drawCross(rctx, W / 2, H / 2, 198, 136, 32, "rgb(255,140,0)");
    } else if (BACKS[designKey]) {
      drawBack(ctx, designKey);
      drawBack(rctx, designKey, true);
      if (golden || swapped) {
        ctx.strokeStyle = golden ? "#ffd45c" : "#45c4b0";
        ctx.lineWidth = 24;
        roundRectPath(ctx, 12, 12, W - 24, H - 24, 26);
        ctx.stroke();
      }
    } else if (designKey === "glass") {
      const cx = W / 2, cy = H / 2;
      const jewels = ["#d4223e", "#1b55c4", "#eba31c", "#198c58", "#8732b5", "#e26820"];
      const wedges = 16;
      for (let i = 0; i < wedges; i++) {
        const a0 = (i / wedges) * Math.PI * 2 - Math.PI / 2;
        const a1 = ((i + 1) / wedges) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = jewels[i % jewels.length];
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 460, a0, a1); ctx.closePath(); ctx.fill();
      }
      for (let i = 0; i < 8; i++) {
        const a0 = (i / 8) * Math.PI * 2;
        const a1 = ((i + 1) / 8) * Math.PI * 2;
        ctx.fillStyle = jewels[(i * 2 + 1) % jewels.length];
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 192, a0, a1); ctx.closePath(); ctx.fill();
      }
      const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 114);
      rad.addColorStop(0, "#fff8cf");
      rad.addColorStop(0.55, "#ffcf4d");
      rad.addColorStop(1, "#e89216");
      ctx.fillStyle = rad;
      ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2); ctx.fill();

      rctx.fillStyle = "rgb(0,128,0)";
      rctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 140; i++) {
        const gx = (i * 197) % W, gy = (i * 271) % H, gr = 18 + (i % 24);
        const g = rctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
        g.addColorStop(0, "rgba(0,220,0,0.22)");
        g.addColorStop(1, "rgba(0,128,0,0)");
        rctx.fillStyle = g;
        rctx.beginPath(); rctx.arc(gx, gy, gr, 0, Math.PI * 2); rctx.fill();
      }

      const drawCames = (c, col, ws = 1) => {
        c.strokeStyle = col;
        c.lineCap = "round";
        c.lineWidth = 22 * ws;
        roundRectPath(c, 11, 11, W - 22, H - 22, 26);
        c.stroke();
        c.lineWidth = 10 * ws;
        roundRectPath(c, 42, 42, W - 84, H - 84, 18);
        c.stroke();
        for (let i = 0; i < wedges; i++) {
          const a = (i / wedges) * Math.PI * 2 - Math.PI / 2;
          const ir = i % 2 === 0 ? 114 : 192;
          c.lineWidth = (i % 2 === 0 ? 9 : 7) * ws;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * ir, cy + Math.sin(a) * ir);
          c.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440); c.stroke();
        }
        c.lineWidth = 12 * ws; c.beginPath(); c.arc(cx, cy, 192, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 11 * ws; c.beginPath(); c.arc(cx, cy, 114, 0, Math.PI * 2); c.stroke();
      };
      drawCames(ctx, golden ? "#ffd45c" : swapped ? "#45c4b0" : "#181920", 1);
      drawCames(rctx, "rgb(255,128,0)", 1.15);
      drawCross(ctx, cx, cy, 166, 114, 24, "#1e1c24");
      drawCross(ctx, cx, cy, 156, 104, 12, "#ffe88e");
      drawCross(rctx, cx, cy, 168, 116, 26, "rgb(255,128,0)");
    }

    if (hinted) {
      ctx.strokeStyle = "#ffd45c";
      ctx.lineWidth = 24;
      roundRectPath(ctx, 12, 12, W - 24, H - 24, 26);
      ctx.stroke();
    }
    if (swapped) {
      ctx.font = '56px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("💨", W - 26, 22);
    }

    ctx.restore();
    rctx.restore();

    const maps = { baseTex: this._trackTex(baseCan), relTex: this._trackTex(relCan), maskTex: this._trackTex(maskCan) };
    this.backCache.set(key, maps);
    return maps;
  }

  _getFrontMaps(card, s, { designKey, artImg, artKey }) {
    const stateKey = card.matched ? "matched" : card.golden ? "golden" : "";
    const key = `${s.id}:${card.kind}:${designKey}:${stateKey}:${artKey}`;
    if (this.frontCache.has(key)) return this.frontCache.get(key);

    const sx = TW / 512;
    const W = 512, H = 610;
    const baseCan = document.createElement("canvas");
    baseCan.width = TW; baseCan.height = TH;
    const ctx = baseCan.getContext("2d");

    const relCan = document.createElement("canvas");
    relCan.width = TW; relCan.height = TH;
    const rctx = relCan.getContext("2d");

    const maskCan = document.createElement("canvas");
    maskCan.width = TW; maskCan.height = TH;
    const mctx = maskCan.getContext("2d");

    rctx.fillStyle = "rgb(40,128,0)"; rctx.fillRect(0, 0, TW, TH);
    mctx.fillStyle = "rgb(0,255,0)"; mctx.fillRect(0, 0, TW, TH);

    ctx.save(); ctx.scale(sx, sx);
    rctx.save(); rctx.scale(sx, sx);
    mctx.save(); mctx.scale(sx, sx);

    if (designKey === "silver") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#cad4e0");
      bg.addColorStop(0.5, "#aebbd0");
      bg.addColorStop(1, "#8e9eb3");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 2) {
        ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.08)" : "rgba(28,40,58,0.06)";
        ctx.fillRect(0, y, W, 1);
        rctx.fillStyle = `rgb(30,${96 + ((y * 31) % 60)},0)`;
        rctx.fillRect(0, y, W, 1);
      }
      ctx.strokeStyle = "#e2ebf4"; ctx.lineWidth = 22;
      roundRectPath(ctx, 11, 11, W - 22, H - 22, 24); ctx.stroke();
      rctx.strokeStyle = "rgb(230,130,0)"; rctx.lineWidth = 20;
      roundRectPath(rctx, 14, 14, W - 28, H - 28, 22); rctx.stroke();
    } else if (designKey === "glass") {
      const segs = [
        [0, 0, W / 2, H / 2, "#cf2440"], [W / 2, 0, W, H / 2, "#1f54bc"],
        [0, H / 2, W / 2, H, "#1b8958"], [W / 2, H / 2, W, H, "#e49d1a"],
      ];
      for (const [x0, y0, x1, y1, col] of segs) { ctx.fillStyle = col; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
      ctx.fillStyle = "#8a32b6"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(0, 160); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#eba31c"; ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 150, 0); ctx.lineTo(W, 160); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1f54bc"; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(150, H); ctx.lineTo(0, H - 160); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#cf2440"; ctx.beginPath(); ctx.moveTo(W, H); ctx.lineTo(W - 150, H); ctx.lineTo(W, H - 160); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#191a22"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      rctx.strokeStyle = "rgb(255,128,0)"; rctx.lineWidth = 14;
      rctx.beginPath(); rctx.moveTo(W / 2, 0); rctx.lineTo(W / 2, H); rctx.moveTo(0, H / 2); rctx.lineTo(W, H / 2); rctx.stroke();

      const pad = 34;
      const wg = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.5, 340);
      wg.addColorStop(0, "#ffffff"); wg.addColorStop(1, s.cardBg || "#fff7e2");
      ctx.fillStyle = wg; roundRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 20); ctx.fill();
      ctx.strokeStyle = "#1c1c24"; ctx.lineWidth = 10;
      roundRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 20); ctx.stroke();
      mctx.fillStyle = "rgb(0,0,0)";
      roundRectPath(mctx, pad + 4, pad + 4, W - (pad + 4) * 2, H - (pad + 4) * 2, 18); mctx.fill();
      rctx.strokeStyle = "rgb(255,128,0)"; rctx.lineWidth = 12;
      roundRectPath(rctx, pad, pad, W - pad * 2, H - pad * 2, 20); rctx.stroke();
    } else {
      ctx.fillStyle = s.cardBg || "#fff7e2";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 18;
      roundRectPath(ctx, 9, 9, W - 18, H - 18, 24); ctx.stroke();
    }

    if (card.golden) {
      ctx.strokeStyle = "#ffd45c"; ctx.lineWidth = 22;
      roundRectPath(ctx, 11, 11, W - 22, H - 22, 24); ctx.stroke();
    } else if (card.matched) {
      ctx.strokeStyle = "#2fa866"; ctx.lineWidth = 22;
      roundRectPath(ctx, 11, 11, W - 22, H - 22, 24); ctx.stroke();
    }

    // Harmonious contrast medallion behind sign art (saint portraits already have their own 3D glow halo)
    if (card.kind !== "saint") {
      const medCy = 304, medR = 196;
      const isLightPaper = designKey === "classic" || designKey === "glass" || Boolean(BACKS[designKey]);
      const medColor = isLightPaper
        ? darkenColor(s.cardBg || "#e6dec8", 0.80, 0.14)
        : darkenColor(s.cardBg || "#e6dec8", 0.54, 0.36);
      const medEdge = isLightPaper
        ? darkenColor(s.cardBg || "#e6dec8", 0.90, 0.08)
        : darkenColor(s.cardBg || "#e6dec8", 0.72, 0.24);
      const mg = ctx.createRadialGradient(W / 2, medCy, medR * 0.15, W / 2, medCy, medR);
      mg.addColorStop(0, medColor);
      mg.addColorStop(0.66, medEdge);
      mg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(W / 2, medCy, medR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isLightPaper ? "rgba(54, 52, 68, 0.14)" : "rgba(38, 46, 70, 0.26)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, medCy, medR * 0.78, 0, Math.PI * 2); ctx.stroke();
    }

    // Draw art (+ saint name on Saint cards; Sign cards are symbol-only) into transparent scratch canvas for exact silhouette mask
    const artCan = document.createElement("canvas");
    artCan.width = TW; artCan.height = TH;
    const actx = artCan.getContext("2d");
    actx.save(); actx.scale(sx, sx);

    if (artImg) {
      const size = card.kind === "saint" ? 528 : 416;
      const ax = (W - size) / 2;
      const ay = card.kind === "saint" ? -6 : 96;
      actx.drawImage(artImg, ax, ay, size, size);
    } else {
      actx.font = `${card.kind === "saint" ? 196 : 238}px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif`;
      actx.textAlign = "center";
      actx.textBaseline = "middle";
      actx.fillText(s.symbol, W / 2, card.kind === "saint" ? 246 : 308);
    }

    if (card.kind === "saint") {
      actx.fillStyle = "#1f1810";
      actx.font = '800 50px system-ui, -apple-system, "Segoe UI", sans-serif';
      actx.textAlign = "center";
      actx.textBaseline = "alphabetic";
      actx.fillText(s.short, W / 2, H - 46);
    }

    const badge = card.golden ? "✨" : "";
    if (badge) {
      actx.fillStyle = "rgba(30,24,18,0.78)";
      actx.font = '800 32px system-ui, -apple-system, "Segoe UI", sans-serif';
      actx.textAlign = "right";
      actx.fillText(badge, W - (designKey === "glass" ? 54 : 36), designKey === "glass" ? 78 : 56);
    }
    actx.restore();

    // Stamp onto baseCan in 1:1 TWxTH coordinates with crisp contact drop-shadow
    ctx.restore();
    rctx.restore();
    mctx.restore();

    ctx.save();
    ctx.shadowColor = "rgba(18, 14, 10, 0.34)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 5;
    ctx.drawImage(artCan, 0, 0);
    ctx.restore();

    const silCan = document.createElement("canvas");
    silCan.width = TW; silCan.height = TH;
    const sctx = silCan.getContext("2d");
    sctx.drawImage(artCan, 0, 0);
    sctx.globalCompositeOperation = "source-in";
    sctx.fillStyle = "#ff0000";
    sctx.fillRect(0, 0, TW, TH);

    mctx.save();
    mctx.globalCompositeOperation = "lighter";
    mctx.shadowColor = "#ff0000";
    mctx.shadowBlur = 5;
    mctx.drawImage(silCan, 0, 0);
    mctx.restore();

    const out = { baseTex: this._trackTex(baseCan), relTex: this._trackTex(relCan), maskTex: this._trackTex(maskCan) };
    this.frontCache.set(key, out);
    return out;
  }

  _makeRimMaterial(designKey, card) {
    let color = 0xf0e8d4;
    let metalness = 0.18;
    let roughness = 0.55;
    let emissive = 0x000000;
    if (card.hinted) {
      color = 0xffd45c; metalness = 0.85; roughness = 0.2; emissive = 0x705000;
    } else if (card.golden) {
      color = 0xffd252; metalness = 0.85; roughness = 0.22; emissive = 0x3b2600;
    } else if (card.matched) {
      color = 0x2fa866; metalness = 0.45; roughness = 0.32;
    } else if (card.swapped && !card.faceUp) {
      color = 0x45c4b0; metalness = 0.45; roughness = 0.32;
    } else if (designKey === "silver") {
      color = 0xdbe5f0; metalness = 0.92; roughness = 0.18;
    } else if (designKey === "glass") {
      color = 0x282a34; metalness = 0.65; roughness = 0.38;
    } else if (designKey === "holo") {
      color = 0xbecbf2; metalness = 0.72; roughness = 0.25;
    } else if (BACKS[designKey]) {
      color = BACKS[designKey].rim; metalness = 0.55; roughness = 0.34;
    }
    return new this.THREE.MeshStandardMaterial({ color, metalness, roughness, emissive });
  }

  _makeFaceMaterial(designKey, maps, isFront) {
    const THREE = this.THREE;
    if (designKey === "classic") {
      return new THREE.MeshStandardMaterial({
        map: maps.baseTex,
        roughness: isFront ? 0.84 : 0.58,
        metalness: isFront ? 0.02 : 0.05,
      });
    }
    if (BACKS[designKey]) {
      // the newer backs: a plain paper front, and a back with the one shared shader (card-backs.js)
      if (isFront) return new THREE.MeshStandardMaterial({ map: maps.baseTex, roughness: 0.84, metalness: 0.02 });
      return new THREE.ShaderMaterial({
        vertexShader: VERT_SHADER,
        fragmentShader: BACK_FX_FRAG,
        uniforms: {
          uBase: { value: maps.baseTex },
          uRelief: { value: maps.relTex },
          uLightDir: { value: this.sharedUniforms.uLightDir },
          uTime: { value: 0 },
          uFx: { value: BACKS[designKey].fx },
        },
      });
    }
    const frag = designKey === "holo" ? HOLO_FRAG : designKey === "silver" ? SILVER_FRAG : GLASS_FRAG;
    return new THREE.ShaderMaterial({
      vertexShader: VERT_SHADER,
      fragmentShader: frag,
      uniforms: {
        uBase: { value: maps.baseTex },
        uRelief: { value: maps.relTex },
        uMask: { value: maps.maskTex },
        uLightDir: { value: this.sharedUniforms.uLightDir },
        uBackLight: { value: this.sharedUniforms.uBackLight },
        uTime: { value: 0 },
        uIsFront: { value: isFront ? 1.0 : 0.0 },
      },
    });
  }

  mountBoard(g, cardEls, portraits, { designKey = "classic", maxTilt = 10, keyPrefix = "", reset = true } = {}) {
    if (!this.ready) return;
    if (reset) {
      for (const entry of this.slots.values()) {
        entry.rimMesh.material.dispose();
        entry.frontMesh.material.dispose();
        entry.backMesh.material.dispose();
      }
      this.slots.clear();
    }
    this._syncEntries(g, cardEls, portraits, designKey, maxTilt, keyPrefix);
  }

  syncBoard(g, cardEls, portraits, { designKey = "classic", maxTilt = 10, keyPrefix = "" } = {}) {
    if (!this.ready) return;
    this._syncEntries(g, cardEls, portraits, designKey, maxTilt, keyPrefix);
  }

  _syncEntries(g, cardEls, portraits, designKey, maxTilt, keyPrefix = "") {
    const THREE = this.THREE;
    for (let idx = 0; idx < g.cards.length; idx++) {
      const c = g.cards[idx];
      const el = cardEls.get(c.id);
      if (!el) continue;
      const s = saintById(c.saintId);
      const p = portraits.get(s.id);
      const faceUp = Boolean(c.faceUp || c.matched);
      const slotKey = keyPrefix ? `${keyPrefix}:${c.id}` : c.id;

      let entry = this.slots.get(slotKey);
      if (!entry) {
        const group = new THREE.Group();
        const rimMesh = new THREE.Mesh(this.rimGeo, new THREE.MeshBasicMaterial());
        const frontMesh = new THREE.Mesh(this.frontGeo, new THREE.MeshBasicMaterial());
        frontMesh.position.z = 0.044;
        const backMesh = new THREE.Mesh(this.backGeo, new THREE.MeshBasicMaterial());
        backMesh.position.z = -0.044;
        group.add(rimMesh, frontMesh, backMesh);

        entry = {
          id: slotKey,
          card: c,
          saint: s,
          el,
          designKey,
          group,
          rimMesh,
          frontMesh,
          backMesh,
          faceUp,
          flipAngle: faceUp ? 0 : Math.PI,
          targetFlip: faceUp ? 0 : Math.PI,
          rx: 0,
          ry: 0,
          targetRx: 0,
          targetRy: 0,
          maxTilt,
          shakeTime: 0,
          hovering: false,
          phase: idx * 0.72,
          frameIdx: 0,
          frontSpec: "",
          backSpec: "",
          rimSpec: "",
        };
        this.slots.set(slotKey, entry);
        this._wireDom(entry);
      } else {
        entry.el = el;
        entry.card = c;
        entry.saint = s;
        entry.designKey = designKey;
        entry.maxTilt = maxTilt;
        if (entry.faceUp !== faceUp) {
          entry.faceUp = faceUp;
          entry.targetFlip = faceUp ? 0 : Math.PI;
        }
      }

      this._refreshCardVisuals(entry, p);
    }
  }

  _refreshCardVisuals(entry, p) {
    const c = entry.card;
    const s = entry.saint;
    const designKey = entry.designKey;
    const swapped = Boolean(c.swapped && !c.matched);
    const rimSpec = `${designKey}:${c.golden}:${c.matched}:${c.hinted}:${swapped && !entry.faceUp}`;
    if (entry.rimSpec !== rimSpec) {
      entry.rimSpec = rimSpec;
      entry.rimMesh.material.dispose();
      entry.rimMesh.material = this._makeRimMaterial(designKey, { ...c, faceUp: entry.faceUp, swapped });
    }

    const backSpec = `${designKey}:${c.golden}:${swapped}:${c.hinted}`;
    if (entry.backSpec !== backSpec) {
      entry.backSpec = backSpec;
      const bMaps = this._getBackMaps(designKey, { golden: c.golden, swapped, hinted: c.hinted });
      entry.backMesh.material.dispose();
      entry.backMesh.material = this._makeFaceMaterial(designKey, bMaps, false);
    }

    const artSrc = c.kind === "saint" ? p?.frames?.[entry.frameIdx] : p?.signUrl;
    const artImg = this._loadImage(artSrc, () => {
      if (this.ready && this.slots.has(entry.id)) {
        entry.frontSpec = "";
        this._refreshCardVisuals(entry, p);
      }
    });
    const artKey = artImg ? `${c.kind}:${entry.frameIdx}:1` : `${c.kind}:emoji`;
    const frontSpec = `${s.id}:${designKey}:${c.golden}:${c.matched}:${artKey}`;
    if (entry.frontSpec !== frontSpec) {
      entry.frontSpec = frontSpec;
      const fMaps = this._getFrontMaps(c, s, { designKey, artImg, artKey });
      entry.frontMesh.material.dispose();
      entry.frontMesh.material = this._makeFaceMaterial(designKey, fMaps, true);
    }
  }

  animatePortraits(g, portraits, sec, keyPrefix = "") {
    if (!this.ready || this.reduceMotion.matches) return;
    for (const c of g.cards) {
      if ((!c.faceUp && !c.matched) || c.kind !== "saint") continue;
      const p = portraits.get(c.saintId);
      if (!p || p.frames.length < 2) continue;
      const k = Math.floor(sec * p.fps) % p.frames.length;
      const slotKey = keyPrefix ? `${keyPrefix}:${c.id}` : c.id;
      const entry = this.slots.get(slotKey);
      if (entry && entry.frameIdx !== k) {
        entry.frameIdx = k;
        this._refreshCardVisuals(entry, p);
      }
    }
  }

  triggerMismatch(cardId, keyPrefix = "") {
    const slotKey = keyPrefix ? `${keyPrefix}:${cardId}` : cardId;
    const entry = this.slots.get(slotKey);
    if (entry) entry.shakeTime = 0.36;
  }

  _wireDom(entry) {
    const el = entry.el;
    if (!el || el.dataset.card3dWired) return;
    el.dataset.card3dWired = "1";

    const updateTilt = (e) => {
      if (this.reduceMotion.matches || entry.designKey === "classic") return;
      const r = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
      const rad = (entry.maxTilt * Math.PI) / 180;
      entry.targetRy = (px - 0.5) * 2 * rad;
      entry.targetRx = (py - 0.5) * 2 * rad;
    };
    const resetTilt = () => {
      entry.hovering = false;
      entry.targetRx = 0;
      entry.targetRy = 0;
    };
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      entry.hovering = true;
      updateTilt(e);
    });
    el.addEventListener("pointerleave", resetTilt);
    el.addEventListener("pointercancel", resetTilt);
  }

  _startLoop() {
    let prev = performance.now();
    const t0 = prev;
    const tanHalf = Math.tan((31 * Math.PI) / 360);
    const tick = (now) => {
      if (!this.ready) return;
      const cr = this.canvas.getBoundingClientRect();
      if (Math.round(cr.width) !== this.viewW || Math.round(cr.height) !== this.viewH || Math.round(cr.left) !== Math.round(this.offsetX) || Math.round(cr.top) !== Math.round(this.offsetY)) {
        this.resize();
      }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - t0) / 1000;
      const reduce = this.reduceMotion.matches;

      if (!reduce) {
        this.sharedUniforms.uLightDir.set(Math.sin(t * 0.95) * 0.65, 0.42 + Math.cos(t * 0.7) * 0.25, 0.95).normalize();
        this.sharedUniforms.uBackLight.set(Math.sin(t * 0.8) * 0.45, Math.cos(t * 0.6) * 0.35, 0.85).normalize();
        this.keyLight.position.copy(this.sharedUniforms.uLightDir).multiplyScalar(6);
      } else {
        this.sharedUniforms.uLightDir.set(0.45, 0.55, 0.85).normalize();
        this.sharedUniforms.uBackLight.set(0, 0.08, 1.0).normalize();
        this.keyLight.position.set(2.8, 3.6, 5.5);
      }

      this.renderer.setScissorTest(false);
      this.renderer.clear();
      this.renderer.setScissorTest(true);

      const lerpF = reduce ? 1 : 1 - Math.exp(-13 * dt);

      for (const entry of this.slots.values()) {
        const el = entry.el;
        if (!el || !el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 12 || rect.height < 12) continue;
        const left = rect.left - this.offsetX;
        const top = rect.top - this.offsetY;
        const bottom = rect.bottom - this.offsetY;
        const right = rect.right - this.offsetX;
        if (bottom < 0 || top > this.viewH || right < 0 || left > this.viewW) continue;

        if (!entry.hovering && !reduce && entry.designKey !== "classic") {
          const amp = (entry.maxTilt * 0.48 * Math.PI) / 180;
          entry.targetRy = Math.sin(t * 0.85 + entry.phase) * amp;
          entry.targetRx = Math.cos(t * 0.64 + entry.phase * 0.8) * amp * 0.6;
        } else if (reduce || entry.designKey === "classic") {
          entry.targetRx = 0;
          entry.targetRy = 0;
        }

        if (entry.shakeTime > 0 && !reduce) {
          entry.shakeTime = Math.max(0, entry.shakeTime - dt);
          entry.group.position.x = Math.sin((0.36 - entry.shakeTime) * 44) * 0.14 * (entry.shakeTime / 0.36);
        } else {
          entry.group.position.x = 0;
        }

        entry.flipAngle += (entry.targetFlip - entry.flipAngle) * lerpF;
        entry.rx += (entry.targetRx - entry.rx) * lerpF;
        entry.ry += (entry.targetRy - entry.ry) * lerpF;
        entry.group.rotation.set(entry.rx, entry.ry + entry.flipAngle, 0);

        for (const face of [entry.frontMesh, entry.backMesh]) {
          if (face.material.uniforms?.uTime) face.material.uniforms.uTime.value = reduce ? 0 : t;
        }

        this.scene.add(entry.group);
        const vx = Math.floor(rect.left - this.offsetX);
        const vy = Math.floor(this.viewH - (rect.bottom - this.offsetY));
        const vw = Math.floor(rect.width);
        const vh = Math.floor(rect.height);
        const sx = Math.max(0, vx);
        const sy = Math.max(0, vy);
        const sw = Math.min(this.viewW, vx + vw) - sx;
        const sh = Math.min(this.viewH, vy + vh) - sy;

        if (sw > 1 && sh > 1) {
          const aspect = vw / vh;
          const fitH = CARD_H / (2 * tanHalf);
          const fitW = (CARD_W / aspect) / (2 * tanHalf);
          this.cam.position.set(0, 0, Math.max(fitH, fitW) * 1.07);
          this.cam.lookAt(0, 0, 0);
          this.cam.aspect = aspect;
          this.cam.updateProjectionMatrix();
          this.renderer.setViewport(vx, vy, vw, vh);
          this.renderer.setScissor(sx, sy, sw, sh);
          this.renderer.clearDepth();
          this.renderer.render(this.scene, this.cam);
        }
        this.scene.remove(entry.group);
      }

      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    this.ready = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this._onResize);
    window.visualViewport?.removeEventListener("resize", this._onResize);
    for (const entry of this.slots.values()) {
      entry.rimMesh.material.dispose();
      entry.frontMesh.material.dispose();
      entry.backMesh.material.dispose();
    }
    this.slots.clear();
    for (const tex of this.textures) tex.dispose();
    this.textures = [];
    this.backCache.clear();
    this.frontCache.clear();
    this.rimGeo?.dispose();
    this.frontGeo?.dispose();
    this.backGeo?.dispose();
    this.renderer?.dispose();
    this.renderer?.forceContextLoss?.();
    this.canvas?.remove();
  }
}

/**
 * One real card slab with the back `designKey`, in the given canvas (the card-back pop-up, kit `preview`): it tilts gently,
 * turns over to show a saint's face, and turns back. Same textures and shaders as the board. Returns a stop function (or null
 * if WebGL isn't there). With reduced motion it just shows the back, still. `art`: a saint picture URL (optional; else his emoji).
 */
export function previewCardBack(canvas, { designKey = "classic", saintId = "peter", art = "" } = {}) {
  const stage = new CardStage3D({ canvas });
  if (!stage.ready) return null;
  const THREE = stage.THREE;
  const s = saintById(saintId) ?? saintById("peter");
  const card = { id: "preview", saintId: s.id, kind: "saint", faceUp: false, golden: false, matched: false, hinted: false, swapped: false };
  const group = new THREE.Group();
  const rimMesh = new THREE.Mesh(stage.rimGeo, new THREE.MeshBasicMaterial());
  const frontMesh = new THREE.Mesh(stage.frontGeo, new THREE.MeshBasicMaterial());
  frontMesh.position.z = 0.044;
  const backMesh = new THREE.Mesh(stage.backGeo, new THREE.MeshBasicMaterial());
  backMesh.position.z = -0.044;
  group.add(rimMesh, frontMesh, backMesh);
  const entry = { id: "preview", card, saint: s, designKey, group, rimMesh, frontMesh, backMesh, faceUp: false, frameIdx: 0, frontSpec: "", backSpec: "", rimSpec: "" };
  stage.slots.set(entry.id, entry);
  const pic = { frames: art ? [art] : [] };
  stage._refreshCardVisuals(entry, pic);
  stage.scene.add(group);

  const reduce = stage.reduceMotion.matches;
  const size = () => {
    const w = Math.max(40, canvas.clientWidth || canvas.parentElement?.clientWidth || 240), h = Math.max(40, canvas.clientHeight || canvas.parentElement?.clientHeight || 200);
    stage.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    stage.renderer.setSize(w, h, false);
    stage.renderer.setScissorTest(false);
    const tanHalf = Math.tan((31 * Math.PI) / 360), aspect = w / h;
    stage.cam.aspect = aspect;
    stage.cam.position.set(0, 0, Math.max(CARD_H / 0.8 / (2 * tanHalf), CARD_W / 0.8 / aspect / (2 * tanHalf)));
    stage.cam.lookAt(0, 0, 0);
    stage.cam.updateProjectionMatrix();
  };
  size();

  // 0 to 6 s: the back (2.4 s), turning over (.6), the face (1.8), turning back (.6), a pause (.6)
  const ease = (x) => x * x * (3 - 2 * x);
  const flipAt = (t) => { const u = t % 6; return u < 2.4 ? Math.PI : u < 3 ? Math.PI * (1 - ease((u - 2.4) / 0.6)) : u < 4.8 ? 0 : u < 5.4 ? Math.PI * ease((u - 4.8) / 0.6) : Math.PI; };
  let raf = 0, stopped = false;
  const t0 = performance.now();
  const frame = (now) => {
    if (stopped) return;
    const t = reduce ? 0 : (now - t0) / 1000;
    stage.sharedUniforms.uLightDir.set(reduce ? 0.45 : Math.sin(t * 0.95) * 0.65, reduce ? 0.55 : 0.42 + Math.cos(t * 0.7) * 0.25, reduce ? 0.85 : 0.95).normalize();
    const f = reduce ? Math.PI : flipAt(t);
    group.rotation.set(reduce ? 0 : Math.cos(t * 0.64) * 0.09, (reduce ? 0 : Math.sin(t * 0.85) * 0.2) + f, 0);
    entry.faceUp = f < Math.PI / 2;
    for (const face of [frontMesh, backMesh]) if (face.material.uniforms?.uTime) face.material.uniforms.uTime.value = t;
    stage.renderer.render(stage.scene, stage.cam);
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  // the saint's picture may load a moment after the first frame: repaint the face then (the loop repaints every frame; a still one needs a nudge)
  if (reduce) { frame(performance.now()); const again = setInterval(() => { if (stopped) clearInterval(again); else frame(performance.now()); }, 800); stage._reduceTimer = again; }
  else raf = requestAnimationFrame(frame);
  return () => { stopped = true; cancelAnimationFrame(raf); clearInterval(stage._reduceTimer); stage.scene.remove(group); stage.destroy(); };
}
