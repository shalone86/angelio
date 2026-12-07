import { SAINTS, saintById, saintsForStage } from "/match/js/saints.js";
import { loadPortraits } from "/match/js/portraits.js";
import { SIGN_BY_ID } from "/match/js/sign-voxels.js";
import { attachSignThumbs } from "/match/js/card3d.js";

// ==================== THREE.JS CARD RENDERER (FIXED TIGHT CAMERA + ALL 4 EDITIONS) ====================
const CARD_W = 2.0;
const CARD_H = 2.38;
const CARD_R = 0.16;
const TW = 384;
const TH = 458;

function makeRoundedRectShape(THREE, w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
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
    uvs[i * 2] = (pos.getX(i) + w / 2) / w;
    uvs[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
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

function drawCross(ctx, cx, cy, h, w, armT, fill, stroke = null) {
  const barY = cy - h * 0.16;
  const rects = [
    [cx - armT / 2, cy - h / 2, armT, h],
    [cx - w / 2, barY - armT / 2, w, armT],
  ];
  ctx.fillStyle = fill;
  for (const [rx, ry, rw, rh] of rects) ctx.fillRect(rx, ry, rw, rh);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 6;
    ctx.strokeRect(cx - armT / 2, cy - h / 2, armT, h);
    ctx.strokeRect(cx - w / 2, barY - armT / 2, w, armT);
  }
}

function darkenColor(hex, factor, slateBlend = 0.25) {
  const clean = (hex || "#e8dec8").replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16) || 0xe8dec8;
  const r = Math.round((((n >> 16) & 255) * factor) * (1 - slateBlend) + 46 * slateBlend);
  const g = Math.round((((n >> 8) & 255) * factor) * (1 - slateBlend) + 60 * slateBlend);
  const b = Math.round(((n & 255) * factor) * (1 - slateBlend) + 90 * slateBlend);
  return `rgb(${r},${g},${b})`;
}

const VERT_3D = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const HOLO_FRAG = `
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

  vec3 spectral(float t) {
    return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.00, 0.33, 0.67)));
  }

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 rel = texture2D(uRelief, vUv);
    vec4 mask = texture2D(uMask, vUv);
    float foilArea = uIsFront > 0.5 ? (1.0 - mask.r) : 1.0;

    float eps = 1.0 / 256.0;
    float hL = texture2D(uRelief, vUv - vec2(eps, 0.0)).r;
    float hR = texture2D(uRelief, vUv + vec2(eps, 0.0)).r;
    float hD = texture2D(uRelief, vUv - vec2(0.0, eps)).r;
    float hU = texture2D(uRelief, vUv + vec2(0.0, eps)).r;

    vec3 N0 = normalize(vWorldNormal);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N0));
    if (length(cross(vec3(0.0, 1.0, 0.0), N0)) < 0.01) T = vec3(1.0, 0.0, 0.0);
    vec3 B = normalize(cross(N0, T));
    vec3 N = normalize(N0 + T * ((hL - hR) * 2.2) + B * ((hD - hU) * 2.2));

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);

    float ndv = max(dot(N, V), 0.0);
    float ndh = max(dot(N, H), 0.0);
    float ndl = max(dot(N, L), 0.0);

    float phase = dot(vUv - 0.5, vec2(3.1, 2.3)) + dot(N.xy, vec2(1.4, -1.1)) + (1.0 - ndv) * 1.9 + uTime * 0.18;
    vec3 rain = spectral(phase);
    float fresnel = pow(1.0 - ndv, 2.3);
    float spec = pow(ndh, 30.0);

    vec2 grid = floor(vUv * vec2(44.0, 52.0));
    float cellRand = fract(sin(dot(grid, vec2(127.1, 311.7))) * 43758.5453);
    float facet = pow(0.5 + 0.5 * sin(cellRand * 6.2831 + (N.x + N.y) * 9.0 + uTime * 1.8), 10.0);

    vec3 holo = mix(base.rgb * (0.90 + 0.16 * ndl), rain, (uIsFront > 0.5 ? 0.17 : 0.34) + fresnel * (uIsFront > 0.5 ? 0.13 : 0.24));
    holo += rain * spec * (uIsFront > 0.5 ? 0.30 : 0.56);
    holo += spectral(cellRand + phase * 0.5) * facet * (uIsFront > 0.5 ? 0.18 : 0.34);
    holo += vec3(1.0) * pow(ndh, 76.0) * (uIsFront > 0.5 ? 0.12 : 0.18);
    if (rel.r > 0.45 && uIsFront < 0.5) holo = mix(holo, vec3(1.0, 0.93, 0.62) * (0.76 + spec * 0.65), 0.42);

    vec3 inkCol = base.rgb * (0.95 + 0.06 * ndl) + vec3(0.03) * spec;
    gl_FragColor = vec4(mix(inkCol, holo, foilArea), 1.0);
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
    float metalMask = uIsFront > 0.5 ? (1.0 - mask.r) : 1.0;

    float eps = 1.0 / 256.0;
    float hL = texture2D(uRelief, vUv - vec2(eps, 0.0)).r;
    float hR = texture2D(uRelief, vUv + vec2(eps, 0.0)).r;
    float hD = texture2D(uRelief, vUv - vec2(0.0, eps)).r;
    float hU = texture2D(uRelief, vUv + vec2(0.0, eps)).r;

    vec3 N0 = normalize(vWorldNormal);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N0));
    if (length(cross(vec3(0.0, 1.0, 0.0), N0)) < 0.01) T = vec3(1.0, 0.0, 0.0);
    vec3 B = normalize(cross(N0, T));
    vec3 N = normalize(N0 + T * ((hL - hR) * 3.1) + B * ((hD - hU) * 3.1));

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);
    vec3 R = reflect(-V, N);

    float brush = (rel.g - 0.5) * 0.14;
    float envGrad = smoothstep(-0.35, 0.65, R.y * 0.72 + R.x * 0.5 + brush);
    vec3 envCol = mix(vec3(0.24, 0.30, 0.42), vec3(0.95, 0.97, 1.0), envGrad);
    float band = exp(-abs(dot(H, N + T * brush) - 0.88) * 14.0);
    float aniso = exp(-abs(dot(H, B)) * 12.0) * pow(max(dot(N, H), 0.0), 8.0);
    float razorSpec = pow(max(dot(N, H), 0.0), 48.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    vec3 metalTint = mix(vec3(0.76, 0.81, 0.89), base.rgb * 1.15, 0.42);
    vec3 foil = metalTint * (envCol * (0.9 + 0.18 * max(dot(N, L), 0.0)));
    foil += vec3(0.96, 0.98, 1.0) * band * (uIsFront > 0.5 ? 0.36 : 0.7);
    foil += vec3(0.92, 0.96, 1.0) * aniso * (uIsFront > 0.5 ? 0.35 : 0.65);
    foil += vec3(1.0) * razorSpec * (uIsFront > 0.5 ? 0.34 : 0.9);
    foil += vec3(0.88, 0.94, 1.0) * fresnel * (uIsFront > 0.5 ? 0.22 : 0.32);

    vec3 inkCol = base.rgb * (0.95 + 0.06 * max(dot(N, L), 0.0)) + vec3(0.025) * razorSpec;
    gl_FragColor = vec4(mix(inkCol, foil, metalMask), 1.0);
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

    float waveX = sin(vUv.x * 38.0 + vUv.y * 19.0) * 0.2 + cos(vUv.x * 74.0 - vUv.y * 51.0) * 0.1;
    float waveY = cos(vUv.y * 42.0 - vUv.x * 23.0) * 0.2 + sin(vUv.y * 68.0 + vUv.x * 46.0) * 0.1;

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
    gl_FragColor = vec4(mix(frontPaper, glassComposite, glassArea), 1.0);
  }
`;

class WorkshopCardStage {
  constructor() {
    this.slots = new Map();
    this.imgCache = new Map();
    this.backCache = new Map();
    this.frontCache = new Map();
    this.textures = [];
    this.ready = false;

    const THREE = window.THREE;
    if (!THREE) return;
    const canvas = document.createElement("canvas");
    canvas.className = "match-card3d-overlay";
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    document.body.appendChild(canvas);
    this.THREE = THREE;
    this.canvas = canvas;
    this.renderer = renderer;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setScissorTest(true);

    const shape = makeRoundedRectShape(THREE, CARD_W, CARD_H, CARD_R);
    this.rimGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.056, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 8 });
    this.rimGeo.center();
    this.frontGeo = new THREE.ShapeGeometry(shape, 8);
    normalizeFaceUvs(THREE, this.frontGeo, CARD_W, CARD_H);
    this.backGeo = this.frontGeo.clone();
    this.backGeo.rotateY(Math.PI);

    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight("#fff9ef", "#46526a", 0.58));
    this.keyLight = new THREE.DirectionalLight("#fff5e2", 0.54);
    this.keyLight.position.set(2.8, 3.6, 5.5);
    this.scene.add(this.keyLight);
    this.rimLight = new THREE.DirectionalLight("#c8dcff", 0.26);
    this.rimLight.position.set(-3.2, -2.0, 3.5);
    this.scene.add(this.rimLight);

    this.cam = new THREE.PerspectiveCamera(31, CARD_W / CARD_H, 0.1, 30);
    this.sharedUniforms = {
      uLightDir: new THREE.Vector3(0.45, 0.55, 0.85).normalize(),
      uBackLight: new THREE.Vector3(0.25, 0.2, 1.0).normalize(),
    };
    window.addEventListener("resize", () => this.resize());
    this.resize();
    this.ready = true;
    this._startLoop();
  }

  resize() {
    if (!this.renderer) return;
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.viewW = w;
    this.viewH = h;
  }

  _trackTex(can) {
    const tex = new this.THREE.CanvasTexture(can);
    tex.minFilter = this.THREE.LinearFilter;
    tex.magFilter = this.THREE.LinearFilter;
    this.textures.push(tex);
    return tex;
  }

  _loadImage(src, cb) {
    if (!src) return null;
    let r = this.imgCache.get(src);
    if (r) {
      if (r.loaded) return r.img;
      r.cbs.add(cb);
      return null;
    }
    const img = new Image();
    r = { img, loaded: false, cbs: new Set(cb ? [cb] : []) };
    this.imgCache.set(src, r);
    img.onload = () => {
      r.loaded = true;
      for (const fn of r.cbs) fn();
      r.cbs.clear();
    };
    img.src = src;
    return img.complete && img.naturalWidth > 0 ? ((r.loaded = true), img) : null;
  }

  _getBackMaps(designKey, { golden = false, swapped = false }) {
    const key = `${designKey}:${golden ? "g" : ""}:${swapped ? "w" : ""}`;
    if (this.backCache.has(key)) return this.backCache.get(key);
    const sx = TW / 512, W = 512, H = 610;
    const baseCan = document.createElement("canvas"); baseCan.width = TW; baseCan.height = TH;
    const relCan = document.createElement("canvas"); relCan.width = TW; relCan.height = TH;
    const maskCan = document.createElement("canvas"); maskCan.width = TW; maskCan.height = TH;
    const ctx = baseCan.getContext("2d"), rctx = relCan.getContext("2d"), mctx = maskCan.getContext("2d");

    rctx.fillStyle = "rgb(40,128,0)"; rctx.fillRect(0, 0, TW, TH);
    mctx.fillStyle = "rgb(0,255,0)"; mctx.fillRect(0, 0, TW, TH);
    ctx.save(); ctx.scale(sx, sx); rctx.save(); rctx.scale(sx, sx);

    if (designKey === "classic" || designKey === "holo") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, swapped ? "#2b6f6a" : "#3a5dae");
      bg.addColorStop(1, swapped ? "#174240" : "#1d3163");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = golden ? "#ffd45c" : swapped ? "#74e4d0" : "#f7f1e3";
      ctx.lineWidth = golden ? 26 : 20;
      roundRectPath(ctx, 14, 14, W - 28, H - 28, 22); ctx.stroke();
      ctx.strokeStyle = golden ? "rgba(255,220,110,0.65)" : "rgba(255,255,255,0.22)";
      ctx.lineWidth = 4;
      roundRectPath(ctx, 36, 36, W - 72, H - 72, 16); ctx.stroke();
      drawCross(ctx, W / 2, H / 2, 184, 128, 30, "#ffd45c");
      if (designKey === "holo") {
        rctx.strokeStyle = "rgb(200,128,0)"; rctx.lineWidth = 22;
        roundRectPath(rctx, 18, 18, W - 36, H - 36, 20); rctx.stroke();
        drawCross(rctx, W / 2, H / 2, 184, 128, 30, "rgb(255,140,0)");
      }
    } else if (designKey === "silver") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#eef3fa"); bg.addColorStop(0.5, "#cfd9e6"); bg.addColorStop(1, "#a7b5c8");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 2) {
        ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.12)" : "rgba(30,45,70,0.09)";
        ctx.fillRect(0, y, W, 1);
        rctx.fillStyle = `rgb(40,${85 + ((y * 37) % 85)},0)`; rctx.fillRect(0, y, W, 1);
      }
      ctx.strokeStyle = golden ? "#ffd45c" : swapped ? "#55d2bd" : "#ffffff";
      ctx.lineWidth = golden ? 26 : 16;
      roundRectPath(ctx, 18, 18, W - 36, H - 36, 20); ctx.stroke();
      rctx.strokeStyle = "rgb(235,130,0)"; rctx.lineWidth = 18;
      roundRectPath(rctx, 20, 20, W - 40, H - 40, 20); rctx.stroke();
      ctx.strokeStyle = "#eef4fb"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 128, 0, Math.PI * 2); ctx.stroke();
      rctx.strokeStyle = "rgb(245,135,0)"; rctx.lineWidth = 14;
      rctx.beginPath(); ctx.arc(W / 2, H / 2, 128, 0, Math.PI * 2); rctx.stroke();
      drawCross(ctx, W / 2, H / 2, 200, 138, 32, "#f3f7fc", "#68778c");
      drawCross(rctx, W / 2, H / 2, 198, 136, 32, "rgb(255,140,0)");
    } else if (designKey === "glass") {
      const jewels = ["#e12244", "#2264e3", "#1cb073", "#f6a718", "#9738db", "#1498b8", "#e85422", "#31b856"];
      const cx = W / 2, cy = H / 2;
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = jewels[i % jewels.length];
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 460, (i / 16) * Math.PI * 2 - Math.PI / 2, ((i + 1) / 16) * Math.PI * 2 - Math.PI / 2);
        ctx.closePath(); ctx.fill();
      }
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = jewels[(i * 2 + 1) % jewels.length];
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 192, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2);
        ctx.closePath(); ctx.fill();
      }
      const halo = ctx.createRadialGradient(cx, cy, 18, cx, cy, 114);
      halo.addColorStop(0, "#fffdf2"); halo.addColorStop(0.55, "#ffe488"); halo.addColorStop(1, "#ff9f24");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 16; i++) {
        const gx = ((i * 197) % (W - 60)) + 30, gy = (i * 271) % H, gr = 18 + (i % 24);
        const g = rctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
        g.addColorStop(0, "rgba(0,220,0,0.22)"); g.addColorStop(1, "rgba(0,128,0,0)");
        rctx.fillStyle = g; rctx.beginPath(); rctx.arc(gx, gy, gr, 0, Math.PI * 2); rctx.fill();
      }
      const drawCames = (c, col, ws = 1) => {
        c.strokeStyle = col; c.lineCap = "round";
        c.lineWidth = (golden ? 26 : 20) * ws;
        roundRectPath(c, 11, 11, W - 22, H - 22, 24); c.stroke();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
          const ir = i % 2 === 0 ? 114 : 192;
          c.lineWidth = (i % 2 === 0 ? 9 : 7) * ws;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * ir, cy + Math.sin(a) * ir);
          c.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440); c.stroke();
        }
        c.lineWidth = 12 * ws; c.beginPath(); c.arc(cx, cy, 192, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 11 * ws; c.beginPath(); c.arc(cx, cy, 114, 0, Math.PI * 2); c.stroke();
      };
      drawCames(ctx, golden ? "#ffd45c" : "#181920", 1);
      drawCames(rctx, "rgb(255,128,0)", 1.15);
      drawCross(ctx, cx, cy, 166, 114, 24, "#1e1c24");
      drawCross(ctx, cx, cy, 156, 104, 12, "#ffe88e");
      drawCross(rctx, cx, cy, 168, 116, 26, "rgb(255,128,0)");
    }
    ctx.restore(); rctx.restore();
    const maps = { baseTex: this._trackTex(baseCan), relTex: this._trackTex(relCan), maskTex: this._trackTex(maskCan) };
    this.backCache.set(key, maps);
    return maps;
  }

  _getFrontMaps(card, s, { designKey, artImg, artKey }) {
    const stateKey = card.matched ? "matched" : card.golden ? "golden" : "";
    const key = `${s.id}:${card.kind}:${designKey}:${stateKey}:${artKey}`;
    if (this.frontCache.has(key)) return this.frontCache.get(key);

    const sx = TW / 512, W = 512, H = 610;
    const baseCan = document.createElement("canvas"); baseCan.width = TW; baseCan.height = TH;
    const relCan = document.createElement("canvas"); relCan.width = TW; relCan.height = TH;
    const maskCan = document.createElement("canvas"); maskCan.width = TW; maskCan.height = TH;
    const ctx = baseCan.getContext("2d"), rctx = relCan.getContext("2d"), mctx = maskCan.getContext("2d");

    rctx.fillStyle = "rgb(40,128,0)"; rctx.fillRect(0, 0, TW, TH);
    mctx.fillStyle = "rgb(0,255,0)"; mctx.fillRect(0, 0, TW, TH);
    ctx.save(); ctx.scale(sx, sx); rctx.save(); rctx.scale(sx, sx); mctx.save(); mctx.scale(sx, sx);

    if (designKey === "silver") {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#cad4e0"); bg.addColorStop(0.5, "#aebbd0"); bg.addColorStop(1, "#8e9eb3");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 2) {
        ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.08)" : "rgba(28,40,58,0.06)";
        ctx.fillRect(0, y, W, 1);
        rctx.fillStyle = `rgb(30,${96 + ((y * 31) % 60)},0)`; rctx.fillRect(0, y, W, 1);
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
      rctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); rctx.stroke();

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

    if (card.kind !== "saint") {
      const medCy = 304, medR = 196;
      const isLightPaper = designKey === "classic" || designKey === "glass";
      const medColor = isLightPaper ? darkenColor(s.cardBg || "#e6dec8", 0.80, 0.14) : darkenColor(s.cardBg || "#e6dec8", 0.54, 0.36);
      const medEdge = isLightPaper ? darkenColor(s.cardBg || "#e6dec8", 0.90, 0.08) : darkenColor(s.cardBg || "#e6dec8", 0.72, 0.24);
      const mg = ctx.createRadialGradient(W / 2, medCy, medR * 0.15, W / 2, medCy, medR);
      mg.addColorStop(0, medColor); mg.addColorStop(0.66, medEdge); mg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(W / 2, medCy, medR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isLightPaper ? "rgba(54, 52, 68, 0.14)" : "rgba(38, 46, 70, 0.26)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, medCy, medR * 0.78, 0, Math.PI * 2); ctx.stroke();
    }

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
      actx.textAlign = "center"; actx.textBaseline = "middle";
      actx.fillText(s.symbol, W / 2, card.kind === "saint" ? 246 : 308);
    }

    if (card.kind === "saint") {
      actx.fillStyle = "#1f1810";
      actx.font = '800 50px system-ui, -apple-system, "Segoe UI", sans-serif';
      actx.textAlign = "center"; actx.textBaseline = "alphabetic";
      actx.fillText(s.short, W / 2, H - 46);
    }
    if (card.golden) {
      actx.fillStyle = "rgba(30,24,18,0.78)";
      actx.font = '800 32px system-ui, -apple-system, "Segoe UI", sans-serif';
      actx.textAlign = "right";
      actx.fillText("✨", W - (designKey === "glass" ? 54 : 36), designKey === "glass" ? 78 : 56);
    }
    actx.restore();
    ctx.restore(); rctx.restore(); mctx.restore();

    ctx.save();
    ctx.shadowColor = "rgba(18, 14, 10, 0.34)";
    ctx.shadowBlur = 12;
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

    mctx.drawImage(silCan, 0, 0);
    if (card.kind !== "saint") {
      const rx = 200 * sx, ry = 128 * sx;
      const halo = mctx.createRadialGradient(TW / 2, Math.round(304 * sx), rx * 0.2, TW / 2, Math.round(304 * sx), rx);
      halo.addColorStop(0, "rgba(255,0,0,0.44)");
      halo.addColorStop(1, "rgba(255,0,0,0)");
      mctx.fillStyle = halo;
      mctx.beginPath(); mctx.ellipse(TW / 2, Math.round(304 * sx), rx, ry, 0, 0, Math.PI * 2); mctx.fill();
    }

    const maps = { baseTex: this._trackTex(baseCan), relTex: this._trackTex(relCan), maskTex: this._trackTex(maskCan) };
    this.frontCache.set(key, maps);
    return maps;
  }

  _makeFaceMat(designKey, maps, isFront) {
    const THREE = this.THREE;
    if (designKey === "classic") {
      return new THREE.MeshStandardMaterial({ map: maps.baseTex, roughness: 0.45, metalness: 0.04 });
    }
    return new THREE.ShaderMaterial({
      vertexShader: VERT_3D,
      fragmentShader: designKey === "holo" ? HOLO_FRAG : designKey === "silver" ? SILVER_FRAG : GLASS_FRAG,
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

  _makeRimMat(designKey, card) {
    const THREE = this.THREE;
    const color = card.golden ? "#ffd45c"
      : card.matched ? "#2fa866"
      : designKey === "silver" ? "#d5dfec"
      : designKey === "glass" ? "#262834"
      : designKey === "holo" ? "#e5dafc"
      : "#d8cdb8";
    const metal = designKey === "silver" ? 0.85 : designKey === "glass" ? 0.42 : designKey === "holo" ? 0.52 : 0.08;
    return new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: designKey === "classic" ? 0.48 : 0.24 });
  }

  setCards(list, portraits, designKey) {
    if (!this.ready) return;
    const THREE = this.THREE;
    const keep = new Set(list.map((c) => c.slotId));
    for (const [k, entry] of this.slots) {
      if (!keep.has(k)) {
        entry.rimMesh.material.dispose();
        entry.frontMesh.material.dispose();
        entry.backMesh.material.dispose();
        this.slots.delete(k);
      }
    }
    list.forEach((item, idx) => {
      const s = saintById(item.saintId);
      const p = portraits.get(s.id);
      let entry = this.slots.get(item.slotId);
      if (!entry) {
        const group = new THREE.Group();
        const rimMesh = new THREE.Mesh(this.rimGeo, new THREE.MeshBasicMaterial());
        const frontMesh = new THREE.Mesh(this.frontGeo, new THREE.MeshBasicMaterial());
        frontMesh.position.z = 0.044;
        const backMesh = new THREE.Mesh(this.backGeo, new THREE.MeshBasicMaterial());
        backMesh.position.z = -0.044;
        group.add(rimMesh, frontMesh, backMesh);
        entry = {
          id: item.slotId, el: item.el, card: item, saint: s, designKey, group, rimMesh, frontMesh, backMesh,
          faceUp: item.faceUp, flipAngle: item.faceUp ? 0 : Math.PI, targetFlip: item.faceUp ? 0 : Math.PI,
          rx: 0, ry: 0, targetRx: 0, targetRy: 0, hovering: false, phase: idx * 0.65,
          frontSpec: "", backSpec: "", rimSpec: "",
        };
        this.slots.set(item.slotId, entry);
      } else {
        entry.el = item.el;
        entry.card = item;
        entry.saint = s;
        entry.designKey = designKey;
        if (entry.faceUp !== item.faceUp) {
          entry.faceUp = item.faceUp;
          entry.targetFlip = item.faceUp ? 0 : Math.PI;
        }
      }
      this._refresh(entry, p);
    });
  }

  _refresh(entry, p) {
    const c = entry.card, s = entry.saint, d = entry.designKey;
    const rimSpec = `${d}:${c.golden}:${c.matched}`;
    if (entry.rimSpec !== rimSpec) {
      entry.rimSpec = rimSpec;
      entry.rimMesh.material.dispose();
      entry.rimMesh.material = this._makeRimMat(d, c);
    }
    const backSpec = `${d}:${c.golden}`;
    if (entry.backSpec !== backSpec) {
      entry.backSpec = backSpec;
      const bm = this._getBackMaps(d, { golden: c.golden });
      entry.backMesh.material.dispose();
      entry.backMesh.material = this._makeFaceMat(d, bm, false);
    }
    const src = c.kind === "saint" ? p?.frames?.[0] : p?.signUrl;
    const img = this._loadImage(src, () => {
      if (this.ready && this.slots.has(entry.id)) {
        entry.frontSpec = "";
        this._refresh(entry, p);
      }
    });
    const frontSpec = `${s.id}:${d}:${c.golden}:${c.matched}:${c.kind}:${img ? 1 : 0}`;
    if (entry.frontSpec !== frontSpec) {
      entry.frontSpec = frontSpec;
      const fm = this._getFrontMaps(c, s, { designKey: d, artImg: img, artKey: img ? "1" : "0" });
      entry.frontMesh.material.dispose();
      entry.frontMesh.material = this._makeFaceMat(d, fm, true);
    }
  }

  _startLoop() {
    let prev = performance.now();
    const t0 = prev;
    const tanHalf = Math.tan((31 * Math.PI) / 360);
    const tick = (now) => {
      if (!this.ready) return;
      if (window.innerWidth !== this.viewW || window.innerHeight !== this.viewH) this.resize();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - t0) / 1000;

      this.sharedUniforms.uLightDir.set(Math.sin(t * 0.95) * 0.65, 0.42 + Math.cos(t * 0.7) * 0.25, 0.95).normalize();
      this.sharedUniforms.uBackLight.set(Math.sin(t * 0.8) * 0.45, Math.cos(t * 0.6) * 0.35, 0.85).normalize();
      this.keyLight.position.copy(this.sharedUniforms.uLightDir).multiplyScalar(6);

      this.renderer.setScissorTest(false);
      this.renderer.clear();
      this.renderer.setScissorTest(true);

      const lerpF = 1 - Math.exp(-13 * dt);
      for (const entry of this.slots.values()) {
        const el = entry.el;
        if (!el || !el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 12 || rect.height < 12) continue;
        if (rect.bottom < 0 || rect.top > this.viewH || rect.right < 0 || rect.left > this.viewW) continue;

        if (entry.designKey !== "classic") {
          entry.targetRy = Math.sin(t * 0.9 + entry.phase) * 0.14;
          entry.targetRx = Math.cos(t * 0.7 + entry.phase * 0.8) * 0.08;
        } else {
          entry.targetRx = 0;
          entry.targetRy = 0;
        }
        entry.flipAngle += (entry.targetFlip - entry.flipAngle) * lerpF;
        entry.rx += (entry.targetRx - entry.rx) * lerpF;
        entry.ry += (entry.targetRy - entry.ry) * lerpF;
        entry.group.rotation.set(entry.rx, entry.ry + entry.flipAngle, 0);

        for (const face of [entry.frontMesh, entry.backMesh]) {
          if (face.material.uniforms?.uTime) face.material.uniforms.uTime.value = t;
        }

        const vx = Math.floor(rect.left);
        const vy = Math.floor(this.viewH - rect.bottom);
        const vw = Math.floor(rect.width);
        const vh = Math.floor(rect.height);
        const sx = Math.max(0, vx), sy = Math.max(0, vy);
        const sw = Math.min(this.viewW, vx + vw) - sx, sh = Math.min(this.viewH, vy + vh) - sy;
        if (sw > 1 && sh > 1) {
          const aspect = vw / vh;
          // Fit tightly (~92% fill) regardless of narrow/wide viewport aspect ratio
          const fitH = CARD_H / (2 * tanHalf);
          const fitW = (CARD_W / aspect) / (2 * tanHalf);
          this.cam.position.set(0, 0, Math.max(fitH, fitW) * 1.07);
          this.cam.lookAt(0, 0, 0);
          this.cam.aspect = aspect;
          this.cam.updateProjectionMatrix();
          this.renderer.setViewport(vx, vy, vw, vh);
          this.renderer.setScissor(sx, sy, sw, sh);
          this.renderer.clearDepth();
          this.scene.add(entry.group);
          this.renderer.render(this.scene, this.cam);
          this.scene.remove(entry.group);
        }
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}

// ==================== 4 WORKSHOP LAYOUT OPTIONS + UX DEMOS ====================
const OPTIONS = {
  1: {
    name: "1. Sunlit Parchment (Fixed Original)",
    desc: "Restores the exact warm parchment backdrop directly on the game surface (never collapsing to dark black), fixes vertical card compression so all 8/12/16 cards fit comfortably on phones, and zooms Three.js cards tightly to fill ~92% of each slot.",
    tags: ["Fixes #000 void", "Height-locked rows", "92% 3D card fill"],
  },
  2: {
    name: "2. Cathedral Felt Table",
    desc: "Places the cards inside an arched royal-indigo sanctuary felt table framed by warm gold trim and cream parchment HUD. Holographic rainbow, Silver Foil glare, and Stained Glass backlights pop vividly.",
    tags: ["High foil contrast", "Zero mobile scroll", "Clear card-back separation"],
  },
  3: {
    name: "3. Stained-Glass Split (Desktop Side Rail)",
    desc: "On Desktop/Landscape, moves the Clock, Score, Hint, and Mascot Bubble into a sleek 268px right rail so the 3D card board takes the full screen height. On Phones, collapses cleanly to a zero-scroll stack.",
    tags: ["Full-height desktop board", "No top/bottom pinch", "Same controls on phone"],
  },
  4: {
    name: "4. Adaptive Light & Starlight",
    desc: "Honors the device's Light/Dark setting intentionally: airy Sunlit Parchment in Light OS and rich Midnight Cathedral Starlight (#2c3563 → #11152b, never dead #000) in Dark OS, paired with maximum card size.",
    tags: ["Respects Dark/Light OS", "Largest 3D cards", "Soft nocturnal glow"],
  },
};

const state = {
  option: "1",
  view: "both",
  design: "holo",
  pairs: 4,
  theme: "dark",
  meetActive: false,
  fingerPinned: false,
  peekAll: false,
  flipped: new Set(["c0", "c1", "c5"]),
};

const stageEl = document.getElementById("stage");
const statusBadge = document.getElementById("bake-status");
const threeStage = new WorkshopCardStage();
let portraits = new Map();
let fingerTimer = 0;
let meetTimer = 0;
const deckCache = new Map();

function buildDeck(pairs) {
  if (deckCache.has(pairs)) return deckCache.get(pairs);
  const basePool = pairs === 4
    ? saintsForStage("apostles")
    : pairs === 6
      ? saintsForStage("early")
      : saintsForStage("patrons").concat(saintsForStage("apostles"));
  const pool = basePool.slice(0, pairs);
  const cards = [];
  pool.forEach((s, i) => {
    cards.push({ idx: i * 2, saintId: s.id, kind: "saint", golden: i === 1, matched: i === 0 });
    cards.push({ idx: i * 2 + 1, saintId: s.id, kind: "symbol", golden: i === 1, matched: i === 0 });
  });
  // Interleave deterministically so matched pairs sit naturally across the board
  const order = cards.map((_, i) => cards[(i * 5 + 1) % cards.length]);
  deckCache.set(pairs, order);
  return order;
}

function wireTabs(id, key, onChange) {
  const el = document.getElementById(id);
  el.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    el.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === btn));
    state[key] = btn.dataset[Object.keys(btn.dataset)[0]];
    if (key === "pairs") state[key] = Number(state[key]);
    onChange();
  });
}

wireTabs("opt-tabs", "option", render);
wireTabs("view-tabs", "view", render);
wireTabs("design-tabs", "design", render);
wireTabs("pairs-tabs", "pairs", render);
wireTabs("theme-tabs", "theme", render);

document.getElementById("btn-meet").addEventListener("click", () => {
  state.meetActive = !state.meetActive;
  render();
});
document.getElementById("btn-finger").addEventListener("click", () => {
  state.meetActive = false;
  state.fingerPinned = true;
  render();
  showFingers();
});
document.getElementById("btn-flip-all").addEventListener("click", (e) => {
  state.peekAll = !state.peekAll;
  e.target.classList.toggle("on", state.peekAll);
  render();
});

function clearTimers() {
  clearTimeout(fingerTimer);
  clearInterval(meetTimer);
}

function showFingers() {
  document.querySelectorAll(".viewport").forEach((vp) => {
    const f = vp.querySelector(".ws-finger");
    const target = vp.querySelector(".mp-card[data-faceup='0']");
    if (!f || !target) return;
    const vr = vp.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    f.style.left = `${Math.round(tr.left - vr.left + tr.width * 0.5)}px`;
    f.style.top = `${Math.round(tr.top - vr.top + tr.height * 0.56)}px`;
    f.hidden = false;
  });
}

function hideFingers() {
  document.querySelectorAll(".ws-finger").forEach((f) => { f.hidden = true; });
}

function scheduleIdleFinger() {
  clearTimeout(fingerTimer);
  hideFingers();
  if (state.meetActive) return;
  if (state.fingerPinned) {
    requestAnimationFrame(showFingers);
    return;
  }
  fingerTimer = setTimeout(showFingers, 3500);
}

function mountMeetDemo(vp, optId) {
  const saints = saintsForStage("apostles");
  const play = vp.querySelector(".mp-play");
  const boardWrap = vp.querySelector(".mp-board-wrap");
  boardWrap.style.display = "none";

  const meet = document.createElement("div");
  meet.className = "mp-meet";
  meet.innerHTML = `
    <h2 class="mp-meet-title">👋 Meet the six!</h2>
    <div class="mp-meet-grid">
      ${saints.map((s, i) => {
        const p = portraits.get(s.id);
        const pic = p?.frames?.[0];
        return `<button type="button" class="mp-meet-tile" data-idx="${i}" style="--card-bg:${s.cardBg}">
          ${pic ? `<img class="saint" src="${pic}" alt="">` : ""}
          <b>${s.short}</b>
          <span class="sign">${p?.signUrl ? `<img src="${p.signUrl}" alt="">` : s.symbol} ${s.symbolLabel}</span>
        </button>`;
      }).join("")}
    </div>
    <div class="mp-meet-go">
      <button type="button" class="mp-meet-btn"><span class="mp-meet-btn-fill"></span><span class="mp-meet-label">▶ Let's play! (starting in 5s)</span></button>
      <button type="button" class="mp-meet-skip">Skip</button>
    </div>`;
  boardWrap.after(meet);
  vp.querySelector("[data-status]").textContent = "👋 Introducing saints… auto-starts in 5s";

  let step = 0;
  let countdown = 5000;
  const tiles = [...meet.querySelectorAll(".mp-meet-tile")];
  const fill = meet.querySelector(".mp-meet-btn-fill");
  const lbl = meet.querySelector(".mp-meet-label");

  const tick = () => {
    if (!meet.isConnected) return;
    if (step < saints.length) {
      tiles.forEach((t, i) => t.classList.toggle("speaking", i === step));
      vp.querySelector(".mp-bubble p").innerHTML = `<b>${saints[step].name}:</b> the ${saints[step].symbolLabel.toLowerCase()}!`;
      step++;
      return;
    }
    tiles.forEach((t) => t.classList.remove("speaking"));
    countdown -= 250;
    const pct = Math.min(100, Math.max(0, ((5000 - countdown) / 5000) * 100));
    fill.style.width = `${pct}%`;
    const secs = Math.max(1, Math.ceil(countdown / 1000));
    lbl.textContent = `▶ Let's play! (${secs}s)`;
    vp.querySelector(".mp-bubble p").textContent = `Starting game in ${secs}s unless you tap a saint…`;
    if (countdown <= 0) {
      state.meetActive = false;
      render();
    }
  };

  tiles.forEach((t, i) => t.addEventListener("click", () => {
    countdown = 5000;
    fill.style.width = "0%";
    step = saints.length;
    tiles.forEach((x, k) => x.classList.toggle("speaking", k === i));
    vp.querySelector(".mp-bubble p").innerHTML = `<b>${saints[i].name}:</b> ${saints[i].clue}!`;
  }));
  meet.querySelector(".mp-meet-btn").addEventListener("click", () => { state.meetActive = false; render(); });
  meet.querySelector(".mp-meet-skip").addEventListener("click", () => { state.meetActive = false; render(); });
  meetTimer = setInterval(tick, 450);
  tick();
}

function buildViewport(optId, kind, slotList) {
  const vp = document.createElement("div");
  vp.className = "viewport";
  const deck = buildDeck(state.pairs);
  const stageName = state.pairs === 4 ? "Apostles" : state.pairs === 6 ? "Early Church" : "Patrons";

  vp.innerHTML = `
    <div class="mp-play opt-${optId} theme-${state.theme}">
      <div class="mp-rail">
        <div class="mp-hud">
          <button type="button" class="mp-icon-btn" aria-label="Close">✕</button>
          <div class="mp-clock"><small>🔑 Wave ${state.pairs === 4 ? 1 : state.pairs === 6 ? 2 : 3}</small> <b>1:18</b></div>
          <div class="mp-score"><div class="mp-score-top"><b>420</b><i>×2</i></div><span class="mp-combo"><span></span></span></div>
          <button type="button" class="mp-icon-btn" aria-label="Sound">🔊</button>
        </div>
        <div class="mp-status-row">
          <span class="mp-status" data-status>Match saints &amp; signs — tap a card!</span>
          <button type="button" class="mp-hint">🔍 Find Pair</button>
        </div>
        <div class="mp-bubble">
          <span class="mascot">🕊️</span>
          <p>St. James! Pilgrims carry St. James's scallop shell! (${stageName})</p>
        </div>
      </div>
      <div class="mp-board-wrap">
        <div class="mp-board" data-pairs="${state.pairs}"></div>
      </div>
      <div class="ws-finger" hidden aria-hidden="true"><span class="ws-finger-ripple"></span><span class="ws-finger-glyph">👆</span></div>
    </div>`;

  const board = vp.querySelector(".mp-board");
  deck.forEach((c, i) => {
    const cid = `c${i}`;
    const isUp = state.peekAll || c.matched || state.flipped.has(cid);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mp-card";
    btn.dataset.cid = cid;
    btn.dataset.faceup = isUp ? "1" : "0";
    btn.innerHTML = `<span class="mp-card-fallback"></span>`;
    btn.addEventListener("click", () => {
      state.fingerPinned = false;
      if (state.flipped.has(cid)) state.flipped.delete(cid);
      else state.flipped.add(cid);
      render();
    });
    board.append(btn);
    slotList.push({
      slotId: `${optId}:${kind}:${cid}`,
      el: btn,
      saintId: c.saintId,
      kind: c.kind,
      golden: c.golden,
      matched: c.matched,
      faceUp: isUp,
    });
  });

  if (state.meetActive && kind === "phone") mountMeetDemo(vp, optId);
  return vp;
}

function render() {
  clearTimers();
  stageEl.replaceChildren();
  const slots = [];
  document.getElementById("btn-meet").classList.toggle("on", state.meetActive);

  if (state.option === "all") {
    const grid = document.createElement("div");
    grid.className = "all4-grid";
    for (const id of ["1", "2", "3", "4"]) {
      const opt = OPTIONS[id];
      const box = document.createElement("section");
      box.className = "all4-item";
      box.innerHTML = `
        <div class="all4-head">
          <h3>${opt.name}</h3>
          <button type="button" data-pick-opt="${id}">Inspect Full Size →</button>
        </div>
        <div class="all4-pair">
          <div class="phone-bezel"></div>
          <div class="desktop-bezel"></div>
        </div>`;
      box.querySelector(".phone-bezel").append(buildViewport(id, "phone", slots));
      box.querySelector(".desktop-bezel").append(buildViewport(id, "desktop", slots));
      box.querySelector("[data-pick-opt]").addEventListener("click", () => {
        state.option = id;
        document.querySelectorAll("#opt-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.opt === id));
        render();
      });
      grid.append(box);
    }
    stageEl.append(grid);
  } else {
    const opt = OPTIONS[state.option];
    const sum = document.createElement("section");
    sum.className = "ws-summary";
    sum.innerHTML = `
      <div><h2>${opt.name}</h2><p>${opt.desc}</p></div>
      <div class="ws-tags">${opt.tags.map((t) => `<span class="ws-tag">${t}</span>`).join("")}</div>`;
    stageEl.append(sum);

    const frames = document.createElement("div");
    frames.className = "ws-frames";

    if (state.view === "both" || state.view === "phone") {
      const wrap = document.createElement("div");
      wrap.className = "ws-device";
      wrap.innerHTML = `<span class="ws-device-label">Mobile Portrait (390 × 700)</span><div class="phone-bezel"></div>`;
      wrap.querySelector(".phone-bezel").append(buildViewport(state.option, "phone", slots));
      frames.append(wrap);
    }
    if (state.view === "both" || state.view === "desktop") {
      const wrap = document.createElement("div");
      wrap.className = "ws-device desktop-wrap";
      wrap.innerHTML = `<span class="ws-device-label">Desktop Viewport</span><div class="desktop-bezel"></div>`;
      wrap.querySelector(".desktop-bezel").append(buildViewport(state.option, "desktop", slots));
      frames.append(wrap);
    }
    stageEl.append(frames);
  }

  threeStage.setCards(slots, portraits, state.design);
  fitBoards();
  scheduleIdleFinger();
}

function fitBoards() {
  const aspect = CARD_W / CARD_H;
  document.querySelectorAll(".mp-board").forEach((board) => {
    const wrap = board.closest(".mp-board-wrap");
    const vp = board.closest(".viewport");
    if (!wrap || !vp) return;
    const cs = getComputedStyle(wrap);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(80, wrap.clientWidth - padX);
    const availH = Math.max(80, wrap.clientHeight - padY);
    const pairs = Number(board.dataset.pairs) || 4;
    const wide = vp.clientWidth >= 520;
    const cols = wide ? 4 : pairs === 4 ? 2 : pairs === 6 ? 3 : 4;
    const rows = wide ? (pairs === 4 ? 2 : pairs === 6 ? 3 : 4) : 4;
    const compact = !!board.closest(".all4-pair");
    const gap = wide
      ? (compact ? 6 : pairs === 8 ? 10 : 14)
      : (compact ? 4 : pairs === 8 ? 6 : 10);
    const maxCardW = (availW - gap * (cols - 1)) / cols;
    const maxCardH = (availH - gap * (rows - 1)) / rows;
    const cardW = Math.max(24, Math.floor(Math.min(maxCardW, maxCardH * aspect)));
    const cardH = Math.max(28, Math.floor(cardW / aspect));
    board.style.gap = `${gap}px`;
    board.style.width = `${cardW * cols + gap * (cols - 1)}px`;
    board.style.height = `${cardH * rows + gap * (rows - 1)}px`;
  });
  document.querySelectorAll(".ws-finger").forEach((f) => {
    if (!f.hidden) showFingers();
  });
}

window.addEventListener("resize", fitBoards);

(async () => {
  portraits = await loadPortraits(SAINTS);
  attachSignThumbs(portraits, SAINTS);
  statusBadge.textContent = "All 3D portraits & voxel signs ready — click cards to flip";
  statusBadge.classList.add("ok");
  render();
})();
