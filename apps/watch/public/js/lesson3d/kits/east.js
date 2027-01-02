// Eastern (Byzantine) church pieces for the season's lessons (Dec 2026), added to the shared kit in ../core.js. Loaded
// after core.js. Code-made scenery (his rule allows that); the people are his own characters (`figure:`).
//   byzantine-church: inside a Byzantine church: the iconostasis with its royal doors, a candle stand, a hanging
//   chandelier (horos), warm gold light. Part church.candles: the candle stand fills with lit candles.
//   PROPS.tetrapod: the little table before the icon screen, with the feast's icon (the lesson's `image:`) and two
//   candles. On his Drawings checklist as lesson-tetrapod; his upload (voxels/lesson-tetrapod.vox) wins.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
  };

  // An icon panel, drawn as voxels: gold ground, a halo, a robed figure (colors vary by `k`). Its gold is real gold foil
  // (his wish, Dec 16): shiny metal that catches the candlelight, and the painted parts under a high-gloss varnish.
  const GOLDS = new Set(["#d8a840", "#c99a38", "#f2d070"]);
  const iconPanel = (THREE, k, w = 9, h = 13) => {
    const foil = new Vox(), paint = new Vox(), robes = [["#8a1c24", "#2f4f9a"], ["#2f4f9a", "#8a1c24"], ["#3a6a3a", "#c9a640"], ["#6a2a6a", "#2f4f9a"]][k % 4];
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      const cx = x - (w - 1) / 2, top = h - 4;
      let c = hash(x, y, k) < 0.5 ? "#d8a840" : "#c99a38";                       // gold leaf
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) c = "#7a4b28";          // the frame
      else if (Math.hypot(cx, y - top) <= 2.4) c = Math.hypot(cx, y - top) <= 1.3 ? "#e8b890" : "#f2d070";  // face, halo
      else if (y >= 1 && y <= top - 2 && Math.abs(cx) <= 1 + (top - 2 - y) * 0.35) c = y < 4 ? robes[1] : robes[0];
      (GOLDS.has(c) ? foil : paint).set(x - Math.floor(w / 2), y, 0, c);
    }
    const g = new THREE.Group(), env = candleEnv(THREE);
    const gold = foil.mesh(THREE, 0.05, { material: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.18, envMap: env, envMapIntensity: 1.25, emissive: new THREE.Color("#1a1004") }) });
    // gold leaf is laid in little sheets that never lie quite flat: tilt each one a little, so they glint one by one
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < gold.count; i++) {
      gold.getMatrixAt(i, m4); p.setFromMatrixPosition(m4);
      e.set((hash(i, 1, k) - 0.5) * 0.14, (hash(i, 2, k) - 0.5) * 0.14, 0); q.setFromEuler(e);
      gold.setMatrixAt(i, m4.compose(p, q, one));
    }
    const varnish = paint.mesh(THREE, 0.05, { material: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06, envMap: env, envMapIntensity: 0.35, emissive: new THREE.Color("#1a1006") }) });
    gold.userData.foil = varnish.userData.foil = true;
    g.add(gold, varnish); return g;
  };
  // What the gold reflects: a warm church lit by candles (a small picture all around, so no renderer is needed; three.js
  // blurs it for rough metal). Made once.
  let envTex = null;
  const candleEnv = (THREE) => {
    if (envTex || typeof document === "undefined") return envTex;          // (no page: the tests)
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const c = cv.getContext("2d"), gr = c.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#5a4430"); gr.addColorStop(0.3, "#8a6e50"); gr.addColorStop(0.47, "#fff0d0"); gr.addColorStop(0.53, "#e0ccaa"); gr.addColorStop(0.7, "#7a6048"); gr.addColorStop(1, "#6a5240");
    c.fillStyle = gr; c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 24; i++) {                                          // candle flames and windows: bright spots to glint
      const x = (i * 53) % 256, y = 40 + ((i * 29) % 30), r = 3 + (i % 4) * 2, sp = c.createRadialGradient(x, y, 0, x, y, r * 2);
      sp.addColorStop(0, "#fff6d8"); sp.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = sp; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    }
    envTex = new THREE.CanvasTexture(cv); envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.encoding = THREE.sRGBEncoding;
    return envTex;
  };

  const chairVox = (bishop) => {
    const v = new Vox(), back = bishop ? 26 : 18, w = bishop ? 6 : 5;
    const WOOD = "#7a4e2c", WOOD2 = "#5e3a1e", GOLD = "#d8a840";
    v.box(-w, 0, -w, w - 1, 0, w - 1, WOOD2);
    for (const x of [-w + 1, w - 2]) for (const z of [-w + 1, w - 2]) v.box(x, 1, z, x, 8, z, WOOD);
    v.box(-w + 1, 9, -w + 1, w - 2, 9, w - 2, WOOD);
    v.box(-w + 2, 10, -w + 2, w - 3, 10, w - 2, "#a3222c");
    v.box(-w + 1, 10, -w + 1, w - 2, back, -w + 1, WOOD);
    v.box(-w + 2, 12, -w + 2, w - 3, back - 2, -w + 2, "#a3222c");
    for (const x of [-w + 1, w - 2]) v.box(x, 10, -w + 1, x, 14, w - 2, WOOD);
    if (bishop) {
      for (let y = back + 1; y <= back + 3; y++) { const r = back + 3 - y; v.box(-r - 1, y, -w + 1, r, y, -w + 1, GOLD); }
      v.box(-1, 16, -w + 2, 0, 22, -w + 2, GOLD);
      v.box(-3, 19, -w + 2, 2, 20, -w + 2, GOLD);
    }
    return v;
  };

  const MYSTICAL_SUPPER = {
    w: 80, h: 45,
    pal: ["#c69347", "#b67c3e", "#b88848", "#d29e4c", "#daa857", "#e8b65f", "#c19a5f", "#c2a57d", "#e9c584", "#f1daac", "#ac6831", "#9b6a38", "#a87b47", "#723f18", "#742d14", "#84552a", "#a9885e", "#b8905b", "#896034", "#78532d", "#4a150a", "#701d0f", "#452d1f", "#997448", "#9a7e58", "#8f693e", "#8d441d", "#9a5425", "#d0b58c", "#4e3e2c", "#882f19", "#5c5240"],
    gold: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    grid: "kkqddqarq1akkkellleqlkleluueuqqqaqdrrqdqqeqrrdrrdqqulqeleeleqlkllflllr1qqrukddkekkqdrqdda1dkkklllllikklllueluellruuqqqqrruqqqqquleeleuelllllpkkleekklu1reuquqqkldeedaelq12elkkllkkjsnkleluelluelrlluullquleueluqluuffuelulkjspkkllkkeecaulereeddeq1qeklr1aeekljoono97jdlkulllullqlluleerqeuuuluuluuuluukldigsnngnjkkuubaqlkedrelaaqeleda0qedpgg777o9g77nllkkeullulluueeqqduulleuluulllldg77g9pg77ggpquq1rulleqafaeeuraa07dqqggggggosggh7ggpdjelkulluulluuluuelllklefjng7s77gsnoh6gggbre71rqullerderaa136ieaigg76gggsog67gs7777gjiedffekelluqqediig7s77s777gosoogggggnaui72aaruleddr166bddqdogg7ss99997h6g77777s7s7ss77g7gg7ss77s7sss77s777s9999s77ggofqlebbaareedq02aqllddo7s9s7s99hs99s77h77777s7ssssss7ssss77s7ss76777s99sh999ssss7odqelqueruddrc2jmmddqc2g9s1a79b7999999ss7777ssss7s77ss7777777ss9999996b992a1999sbabcruulleddrmtvtvf0fi79sc29sr199hrrs9999999ssss7ss7ssss99999999crg992r99ss9sg7ntmtbc1rulqdabtvooojeedjgga1sscg9surqr97c999sss9999999999s999669arrqs9hr27sssgradttmueiaqlqfdmvgvppirfdkdbogsss6acn11696r996a1199s1as9600q999119cb11sss6a1sotmdrfvvtruuhalqfmepgtqdq2fdjjcemtvog1089ss9hassssssss901ss72179ssc174698267gnbattttaafvvmjrc1ljfmjajmbqqrrdndjemmmmmtvpoacss96a1ss7a3sggs0a7ssaa79sh12goia1rerrtvvjrqqfvtvaralfimvovvfqaefbfjeemvvvtmmtvuuejpnng7776h61a6hh7g7gpngarqemmmtb3qarqtvb1qabivvcb1libtooooduartjpedamvvvpfttdrlllldqrrdlmmv1ammmmmedrraaulkijmtt1qiaatvdvv1rqoopb1enbivghqdu1pvtpemitvvmtcjvrblurrdrcakklkmtdmkktmffprr1ulejpbttiatt1jvvvtbaqvaaaef2pcnj1onqropjjdmmmvntmvtjarluqeaaqqlqqlmvmjrvvmu2jur3uluffrfttavvbajvovirqddauighcc21fgn2rfoimfvvmvnvvttqrceuaelfrqedqbjtv01tmtqiiaraum1fbddvti7oi0fthqdf2fdd3cggn201jbb03bogbtvijdoonmj1ivjlrqlerfjuudakmgtmmtrjv1h1ltrurgntvto2qaqaikd33bbe26ggg201nhn23bbi4ntjadvhrmr1ooqlrarddbplaqfekvtmm02r0aaqvvqruibitmiciqb3jbb40bbkc4gg2220poo3111i04bff12iefabhadrqi2dfcpkaruukttmt111irueonquqijijc3nn242e1a13ded46hh26h200400gbp42abj33dbb4aaon0ibfk13imraqrkmtmtb2di0jbader3cpi331iaa53mjdc40133h6hhngcb2nc00234bifd41l2i05cnb363dab5pdtea2rmmm4dkk02d4bdb44baj04cpcr330fb42n2ncgo6hto2fni2ij2623pj044jdf44ina251k2i0cdftj1fmti64b05nf4dca24nnt044cn02b452n2pbfcothhtohinihjki6nc446o640463cpo034dkd5ndb5jkkm4bbh56ppf5ddd15hi24c6533nphikjhibf2ot6hng2ini6iki6bnppohg676h64345c25654pj24dark40bgciinf35b25h555hhghoncn6ikj6inj2hn027s2ioi6iki6bnnncgggohgcc22nnpnhcnpj31dccd10nghpioib254ccgogggggnngb6ikj7pnjh762cccijgihikj7pnnpncnoggggggccbniipcpj30kh1k23cg2pfoiboogggggggoonpnni6fkj6pnjngccpnociop6jkj7innn033666444454pcpppppd25ikkf50ggcnjobb3444440h6h66nnni6jkj6pnjoonnhhhfjnphpkp7innn333454455554iniiiipdb551a55cggnpdnfp455543330033nnni7iki6pnjp66h430djnjchnhhinbi00341nccc056pfifffidjb6443cpgoibjifn0501bbb10300ibni6gphginjd530440djpfb066hidfb132iinnpfi24ippfbddjfjinnccngpfnfbii31pjppiji132bfjih666cfnjd455540djdinccccfdjg01jjpggonifbfg6h6jdjdjffbbbpocn6g6gfrfinooopdj10gjdiccggnidjd458540djjhgbncpddi6beioongnnnpfdghhhjmddffbbaabpnnhhhndjpoocnbnnjdb6idjnc2cggjjj355432dddocjjffdejgjic23333436njponhimedqfbbbbbbfpcnopdph0344330gpjojmdfbbbngjdd054433dmdnpkdqqdejci03303335554cpnb2nmdddfibbbbbdb1ppjc45554400430pcjkdqrafpnjdf434300ikdpgkedddkph34301003555543452hjemdddfffbfjc256455533443030332pkedqrdcndeb4343001ekj6jkdekdg244003335555555554ccmeddddjffdnc388855555554440032gdkddejhjle344530201kli6jddjgh044344455855855458hccmkmdddddnc24585555555555533302ojedjhple14343300001defcggh203433455555588854588h2gijdddicc2555885455555554433302hgggiej23003330001101ab10330443345555588885558886222ccccc4888555555555555444330002cbb133000303112111112334303445555555888888888998866664888858888847765855553300330300000000301111211112033034455554675858585888899998888888558884777645555543303000000000033",
  };
  const voxelMural = (THREE, scene, width, height, yBottom, z) => {
    const { w, h, pal, gold, grid } = MYSTICAL_SUPPER;
    const vx = width / w, vy = height / h, vz = vx * 0.9, env = candleEnv(THREE);
    const box = boxer(THREE, scene);
    box(width + 0.16, height + 0.16, 0.05, "#5a341c", 0, yBottom + height / 2, z - 0.02, { cast: false });
    box(width + 0.08, height + 0.08, 0.06, "#b88a2e", 0, yBottom + height / 2, z, { cast: false, emissive: new THREE.Color("#2a1c06") });
    const gCells = [], pCells = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const idx = parseInt(grid[y * w + x], 36), isG = gold[idx];
      const depth = y <= 13 ? 3 : (y <= 31 && !(y > 25 && isG)) ? 2 : (y > 26 && isG) ? 0 : 1;
      (isG ? gCells : pCells).push([x, y, depth, pal[idx]]);
    }
    const geo = new THREE.BoxGeometry(vx * 0.98, vy * 0.98, vz);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
    const emit = (list, material, tiltAmt = 0) => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(geo, material, list.length);
      list.forEach(([cx, cy, depth, hex], i) => {
        p.set((cx - (w - 1) / 2) * vx, yBottom + (cy + 0.5) * vy, z + 0.04 + depth * vz * 0.45);
        e.set(tiltAmt ? (hash(cx, cy, 1) - 0.5) * tiltAmt : 0, tiltAmt ? (hash(cx, cy, 2) - 0.5) * tiltAmt : 0, 0);
        q.setFromEuler(e); im.setMatrixAt(i, m4.compose(p, q, one)); im.setColorAt(i, col.set(hex));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = false; im.receiveShadow = true; scene.add(im);
    };
    emit(gCells, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.92, roughness: 0.22, envMap: env, envMapIntensity: 1.2, emissive: new THREE.Color("#2b1e08") }), 0.08);
    emit(pCells, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.52, clearcoat: 0.85, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.35, emissive: new THREE.Color("#281d10") }), 0);
  };
  let dBeamTex = null;
  const domeBeam = (THREE, scene, src, tgt) => {
    const at = new THREE.Vector3(...src), to = new THREE.Vector3(...tgt);
    const spot = new THREE.SpotLight("#ffe1a0", 0.75, 11, 0.55, 0.75, 1.15);
    spot.position.copy(at); spot.target.position.copy(to); scene.add(spot, spot.target);
    if (typeof document === "undefined") return;
    if (!dBeamTex) {
      const c = document.createElement("canvas"); c.width = 4; c.height = 64; const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.15, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 4, 64); dBeamTex = new THREE.CanvasTexture(c);
    }
    const dir = to.clone().sub(at);
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.75, dir.length(), 16, 1, true),
      new THREE.MeshBasicMaterial({ map: dBeamTex, color: "#ffe1a0", transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    m.userData.noHit = true; m.position.copy(at).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
    scene.add(m);
  };

  // ───────── the painted walls: a hanging cloth painted along the foot, plaster, and above it saints under arches on a blue sky with gold
  // stars; behind the altar the same, and carved panels on the back of the icon screen (his wish, Dec 27: no bare walls) ─────────
  const paintWalls = (THREE, scene, H) => {
    const { fineLayer, pick, mix } = root.LessonCore.voxels, D = 0.05, top = Math.round((H - 0.02) / D), md = (a, b) => ((a % b) + b) % b;
    const SKY = ["#2c4a7c", "#294676", "#305082"], GOLD = "#d2a23c", RED = "#8e2f2c", PLASTER = ["#dcc7a0", "#d6c098", "#e1cda8"];
    const ROBES = [["#a8463a", "#d8b45a"], ["#4c7a5a", "#e6d8b8"], ["#e4dcc6", "#9a3a34"], ["#6a4a7e", "#d8b45a"], ["#b8803a", "#3c5a86"], ["#3f6f8a", "#e2cfa0"]], SKIN = ["#c89468", "#a87048", "#d8a878", "#8a5a3c", "#b9825a"], HAIR = ["#4a2e1c", "#d8d0c4", "#2e1e16", "#7a4a2a", "#8f8a84"];
    // one saint on the wall, 20 blocks wide and 44 high: arch, halo, face, robe, a cross or a book in the hand
    const saint = (n, a, b) => {
      const [robe, over] = ROBES[n % 6], hx = a + 0.5, hy = b - 32.5, halo = Math.hypot(hx, hy), w = b < 24 ? 5.5 + (24 - b) * 0.05 : 4.6 - (b - 24) * 0.5;
      if (Math.abs(hx) < 3 && Math.abs(hy) < 4) { if ((a === -2 || a === 1) && b === 32) return "#241812"; if (hy > 2.4 || (Math.abs(hx) > 2 && hy > -2)) return HAIR[n % 5]; if (n % 3 !== 1 && hy < -1.4) return HAIR[n % 5]; return SKIN[n % 5]; }
      if (halo < 6.2) return halo > 5.3 ? "#a8782a" : "#e2b64c";
      if (b >= 2 && b < 30 && Math.abs(hx) < w) { if (n % 2 && a > 1 && a < 6 && b > 15 && b < 22) return a === 2 || b === 16 ? "#7a2a24" : GOLD; if (!(n % 2) && ((a === 3 && b > 13 && b < 26) || (b === 22 && a > 0 && a < 6))) return GOLD; if (b > 12 && b < 15 && Math.abs(hx) < 4) return SKIN[n % 5]; return Math.abs(hx) < 1.6 && b < 12 ? over : a < -2 || (a > 3 && b < 20) ? over : md(a + (b >> 3), 4) === 0 ? mix(robe, 0.0)(0, 0, 0) : robe; }
      if (b < 3) return "#5f7a48"; return null;
    };
    const wall = (u0, u1, k0, step) => {
      const L = fineLayer(D);
      for (let u = u0; u < u1; u++) for (let y = 0; y < top; y++) {
        let c; const q = md(u, 12);
        if (y < 17) c = y < 2 ? "#6a4a36" : y === 16 ? GOLD : y > 13 ? RED : y < 14 - Math.round(Math.sin((q / 12) * 3.14) * 3) + 0 && y > 2 ? (q === 0 || q === 11 ? "#c9b48c" : q === 1 || q === 10 ? "#dccba6" : (q === 5 || q === 6) && y > 5 && y < 11 ? RED : y === 8 && q > 3 && q < 8 ? RED : "#ece0c4") : "#d9c7a0";   // the painted cloth, hung from a red band
        else if (y < 57) c = pick(PLASTER, Math.floor((u + (Math.floor(y / 9) % 2) * 8) / 16), Math.floor(y / 9));
        else if (y < 61) c = y === 57 || y === 60 ? GOLD : md(u, 6) < 3 ? RED : "#e4d2a8";
        else if (y < 110) {
          const m = Math.floor((u - k0) / step), a = Math.floor(u - k0 - m * step - step / 2), b = y - 61, R = step / 2 - 2, r = b > 34 ? Math.hypot(a + 0.5, b - 34) : Math.abs(a + 0.5);
          c = r > R + 1 ? (r < R + 2 ? GOLD : pick(["#d9c49c", "#cfb98f"], u >> 2, y >> 2)) : r > R ? RED : saint(md(m * 5 + (u0 < 0 ? 2 : 0), 30), a, b) ?? (md(a * 3 + b * 5, 23) === 0 && b > 22 ? "#e6c868" : pick(SKY, u >> 3, y >> 3));
        } else c = y === 110 || y > 121 ? GOLD : md(u + y, 8) < 4 ? RED : "#d8b45a";
        L.set(u, y, 0, c);
      }
      return L.mesh(THREE, { cast: false });
    };
    const S = 0.012, put = (m, x, z, ry) => { const g = new THREE.Group(); m.position.z = S - D; g.add(m); g.position.set(x, 0.001, z); g.rotation.y = ry; scene.add(g); };   // only a hair of the paint stands out of the wall
    put(wall(-116, 116, -116, 29), -3.9, -0.1, Math.PI / 2); put(wall(-116, 116, -116, 29), 3.9, -0.1, -Math.PI / 2); put(wall(-78, 78, -78, 26), 0, -5.9, 0);
    const B = fineLayer(0.03), OAK = ["#7a4e2e", "#704628", "#835634"];                                       // the back of the screen: carved panels between the posts, a small gold cross in each
    for (const [x0, x1] of [[-3.6, -2.45], [-2.25, -1.1], [1.1, 2.25], [2.45, 3.6]]) for (const [y0, y1] of [[0.14, 0.98], [1.04, 1.94]]) { const a0 = B.r(x0), a1 = B.r(x1), b0 = B.r(y0), b1 = B.r(y1), mx = (a0 + a1) >> 1, my = (b0 + b1) >> 1; for (let a = a0; a < a1; a++) for (let b = b0; b < b1; b++) { const e = Math.min(a - a0, a1 - 1 - a, b - b0, b1 - 1 - b), cr = (Math.abs(a - mx) < 1 && Math.abs(b - my) < 8) || (b === my + 2 && Math.abs(a - mx) < 5); B.set(a, b, 0, cr ? GOLD : e < 2 ? "#5e3a20" : pick(OAK, a >> 3, b >> 4)); if (cr || e < 2 || e === 4) B.set(a, b, -1, cr ? GOLD : e === 4 ? "#94643c" : "#6a4426"); } }
    const back = B.mesh(THREE, { cast: false }); back.position.z = -3.05; scene.add(back);
  };

  SETS["byzantine-church"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#1a1018");
    const box = boxer(THREE, scene);
    // Floor extending through the full church (z: -6.0 .. +6.0)
    for (let x = -8; x < 8; x++) for (let z = -12; z < 12; z++) box(0.5, 0.04, 0.5, (x + z) & 1 ? "#8a5a4a" : "#c8b498", x * 0.5 + 0.25, -0.02, z * 0.5 + 0.25, { cast: false });
    // Side walls, back apse wall, and front entrance wall with wooden double doors (360-degree enclosure)
    const H = 6.2, dz = 5.8, DW = 2.2, DH = 2.6;
    box(0.2, H, 12.0, "#d8c4a0", -4, H / 2, -0.1);
    box(0.2, H, 12.0, "#d8c4a0", 4, H / 2, -0.1, { cast: false });
    box(8.0, H, 0.2, "#c8b090", 0, H / 2, -6.0);
    // Front wall around the central double doors
    box((8 - DW) / 2, H, 0.2, "#d8c4a0", -(DW / 2 + (8 - DW) / 4), H / 2, dz, { cast: false });
    box((8 - DW) / 2, H, 0.2, "#d8c4a0", DW / 2 + (8 - DW) / 4, H / 2, dz, { cast: false });
    box(DW, H - DH, 0.2, "#d8c4a0", 0, DH + (H - DH) / 2, dz, { cast: false });
    for (const sx of [-1, 1]) {
      const cx = sx * DW / 4;
      box(DW / 2 - 0.02, DH, 0.08, "#6a3e20", cx, DH / 2, dz, { cast: false });
      for (const py of [0.65, 1.75]) for (const s2 of [-1, 1]) box(DW / 4 - 0.14, py < 1 ? 0.75 : 1.1, 0.03, "#7e4c28", cx + s2 * DW / 8, py, dz - 0.055, { cast: false });
      box(0.06, 0.06, 0.04, "#2a2420", cx - sx * (DW / 4 - 0.1), 1.25, dz - 0.08, { cast: false });
    }
    box(DW + 0.3, 0.18, 0.28, "#c9a640", 0, DH + 0.09, dz, { cast: false });
    for (const sx of [-1, 1]) box(0.14, DH, 0.28, "#c9a640", sx * (DW / 2 + 0.063), DH / 2, dz, { cast: false });
    paintWalls(THREE, scene, H);
    // Exterior step, path, lawn, gabled roof & sunlit dome drum + cupola (looks complete from outside too)
    box(DW + 1.2, 0.12, 0.8, "#c8bca4", 0, 0.06, dz + 0.45, { cast: false });
    box(DW + 0.4, 0.03, 4.5, "#b8ab92", 0, -0.035, dz + 3.0, { cast: false });
    box(24, 0.02, 24, "#6f8f4a", 0, -0.06, 0, { cast: false });
    // Ceiling around central 4.2x4.2 dome opening centered at (0, 6.2, -0.6)
    const dcx = 0, dcz = -0.6, dHalf = 2.1;
    box(8.4, 0.16, 3.4, "#8a6a48", 0, H + 0.08, -4.4, { cast: false });
    box(8.4, 0.16, 4.4, "#8a6a48", 0, H + 0.08, 3.7, { cast: false });
    box(2.1, 0.16, 4.2, "#8a6a48", -3.15, H + 0.08, dcz, { cast: false });
    box(2.1, 0.16, 4.2, "#8a6a48", 3.15, H + 0.08, dcz, { cast: false });
    for (const bz of [-4.6, -3.2, 2.2, 4.0]) box(8.0, 0.16, 0.16, "#5e3a1e", 0, H - 0.08, bz, { cast: false });
    for (const s of [-1, 1]) {
      box(4.4, 0.14, 0.18, "#c9a640", dcx, H - 0.04, dcz + s * dHalf, { cast: false });
      box(0.19, 0.15, 4.4, "#c9a640", dcx + s * dHalf, H - 0.04, dcz, { cast: false });   // a hair bigger: no flicker at the corners
    }
    // Sunlit Byzantine dome drum (y: 6.2..7.8) with 8 glowing arched clerestory windows + golden cupola + 3-bar cross
    const drumH = 1.6, drumTop = H + drumH;
    for (const s of [-1, 1]) {
      // Z faces (north/south of drum)
      box(4.4, 0.45, 0.18, "#c8b090", 0, H + 0.225, dcz + s * dHalf, { cast: false });
      box(4.4, 0.35, 0.18, "#c8b090", 0, drumTop - 0.175, dcz + s * dHalf, { cast: false });
      for (const bx of [-1.8, 0, 1.8]) box(0.7, drumH, 0.18, "#c8b090", bx, H + drumH / 2, dcz + s * dHalf, { cast: false });
      // X faces (west/east of drum)
      box(0.18, 0.45, 4.4, "#c8b090", dcx + s * dHalf, H + 0.225, dcz, { cast: false });
      box(0.18, 0.35, 4.4, "#c8b090", dcx + s * dHalf, drumTop - 0.175, dcz, { cast: false });
      for (const bz of [-1.8, 0, 1.8]) box(0.18, drumH, 0.7, "#c8b090", dcx + s * dHalf, H + drumH / 2, dcz + bz, { cast: false });
      // 2 glowing amber dome windows on each of the 4 drum walls
      for (const u of [-0.9, 0.9]) {
        const wZ = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.85), new THREE.MeshBasicMaterial({ color: "#ffe6a8", side: THREE.DoubleSide }));
        wZ.position.set(u, H + 0.86, dcz + s * (dHalf - 0.02)); scene.add(wZ);
        const wX = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.85), new THREE.MeshBasicMaterial({ color: "#ffe6a8", side: THREE.DoubleSide }));
        wX.rotation.y = Math.PI / 2; wX.position.set(dcx + s * (dHalf - 0.02), H + 0.86, dcz + u); scene.add(wX);
      }
    }
    box(4.6, 0.22, 4.6, "#c9a640", dcx, drumTop + 0.11, dcz, { cast: false });
    box(3.8, 0.45, 3.8, "#b87432", dcx, drumTop + 0.44, dcz, { cast: false });
    box(2.4, 0.45, 2.4, "#d8a840", dcx, drumTop + 0.88, dcz, { cast: false });
    // 3-bar Byzantine cross on roof dome
    box(0.1, 0.9, 0.1, "#d8a840", dcx, drumTop + 1.55, dcz, { cast: false });
    box(0.24, 0.07, 0.07, "#d8a840", dcx, drumTop + 1.82, dcz, { cast: false });
    box(0.5, 0.07, 0.07, "#d8a840", dcx, drumTop + 1.62, dcz, { cast: false });
    const fBar = box(0.28, 0.07, 0.07, "#d8a840", dcx, drumTop + 1.32, dcz, { cast: false }); fBar.rotation.z = -0.3;

    // the iconostasis: wall-to-wall wooden screen, two rows of icons, the royal doors in the middle, a cross on top
    const ix = -2.9;
    box(7.8, 0.12, 0.25, "#6e4526", 0, 0.06, -2.9);
    box(7.8, 0.14, 0.25, "#c9a640", 0, 2.02, -2.9); box(7.8, 0.14, 0.25, "#c9a640", 0, 2.98, -2.9);
    // the columns stand 1 cm proud of the beams: with the same front face the two flickered where they cross (his note, Dec 18)
    for (const x of [-3.7, -2.35, -1.0, 1.0, 2.35, 3.7]) box(0.14, 3.0, 0.27, "#c9a640", x, 1.5, -2.9);
    const own = !root.LessonCore.iconScreen; if (!own) root.LessonCore.iconScreen(THREE, scene);   // every icon painted in full (icon-screen.js, his wish, Dec 23); the simple panels only without that kit
    if (own) [-3.0, -1.65, 1.65, 3.0].forEach((x, i) => {
      const m = iconPanel(THREE, i); m.scale.setScalar(2.2); m.position.set(x, 0.28, ix); scene.add(m);
    });
    if (own) for (let i = 0; i < 7; i++) {
      const m = iconPanel(THREE, i + 1, 7, 9); m.scale.setScalar(1.7); m.position.set(-3.15 + i * 1.05, 2.13, ix); scene.add(m);
    }
    // the royal doors: gold, slightly open toward the altar
    for (const sx of [-1, 1]) {
      const hinge = new THREE.Group(); hinge.position.set(sx * 0.96, 0.95, -2.86); hinge.rotation.y = -sx * 1.3; scene.add(hinge);
      const d = box(0.92, 1.7, 0.06, "#d8a840", 0, 0, 0, { emissive: new THREE.Color("#3a2a08") }); hinge.add(d); d.position.x = -sx * 0.46;
    }
    // Sanctuary behind the iconostasis: Holy Table centered, Bishop & Priest chairs off to the RIGHT of the altar, and 3D Voxel Relief Mystical Supper mural
    const az = -4.25;
    box(0.95, 0.8, 0.72, "#f2ead6", 0, 0.4, az); box(0.98, 0.06, 0.76, "#d8a840", 0, 0.82, az);
    box(0.24, 0.06, 0.32, "#d8a840", 0, 0.88, az + 0.05, { emissive: new THREE.Color("#3a2a08") });
    // the altar cross stands on the Holy Table on its own foot, with its three bars (it floated 20 cm above it: his note, Jan 1, 2027)
    { const L = root.LessonCore.voxels.fineLayer(0.0125), G = ["#d8a840", "#cc9a34", "#e4b850"], g = (x, y, z) => G[(x * 5 + y * 3 + z + 600) % 3]; for (const [x0, y0, z0, x1, y1, z1] of [[-6, 0, -4, 6, 2, 4], [-4, 2, -3, 4, 4, 3], [-2, 4, -2, 2, 56, 2], [-5, 48, -1, 5, 51, 1], [-10, 39, -1, 10, 42, 1]]) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) for (let z = z0; z < z1; z++) L.set(x, y, z, g(x, y, z)); for (let x = -6; x < 6; x++) for (let y = 0; y < 3; y++) for (let z = -1; z < 1; z++) L.set(x, 20 - Math.round(x * 0.45) + y, z, g(x, y, z)); const m = L.mesh(THREE, { under: true, mat: { emissive: new THREE.Color("#3a2a08") } }); m.position.set(0, 0.85, az - 0.25); scene.add(m); }
    const altarFlames = [];
    for (const x of [-0.32, 0.32]) {
      box(0.04, 0.22, 0.04, "#f2e2b0", x, 0.96, az - 0.2);
      altarFlames.push(box(0.03, 0.05, 0.03, "#ffb347", x, 1.1, az - 0.2, { cast: false, emissive: new THREE.Color("#ff9a2a") }));
    }
    const addChair = (bishop, x, z, ry) => {
      const m = chairVox(bishop).mesh(THREE, 0.048, { mat: { emissive: new THREE.Color("#141008") } });
      const cg = new THREE.Group(); cg.add(m); cg.position.set(x, 0, z); cg.rotation.y = ry; scene.add(cg);
    };
    addChair(true, 1.85, -4.85, -0.55);
    addChair(false, 1.15, -5.20, -0.28);
    voxelMural(THREE, scene, 7.6, 3.15, 1.65, -5.88);
    // Icons on ALL walls (side walls: 2 tiers along nave + sanctuary; front wall: flanking & above entrance doors)
    const painted = root.LessonCore.paintedIcon, SAINT = ["michael", "peter", "catherine", "moses", "basil", "michael", "paul", "olga", "george", "basil"].map((n) => `icon-saint-${n}`), FEAST = ["annunciation", "nativity", "theophany", "crucifixion", "meeting", "transfiguration", "resurrection", "pentecost"].map((n) => `icon-${n}`);
    const addWallIcon = (icon, x, y, z, ry, k, w = 0.8, h = 1.15, sc = 1.45, withCandle = true) => {
      const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; scene.add(wg);
      const wb = boxer(THREE, wg); wb(w, h, 0.06, "#5a341c", 0, 0.55, 0); wb(w * 0.88, h * 0.91, 0.07, "#c9a640", 0, 0.55, 0.01);
      if (painted) { const p = painted(THREE, icon, w * 0.84); p.position.set(0, 0.55 - w * 0.84 * 0.65, 0.052); wg.add(p); }                     // painted in full, like the icon screen (his wish, Dec 23)
      else { const m = iconPanel(THREE, k, 9, 13, 0.05); m.scale.setScalar(sc); m.position.set(0, 0.08, 0.05); wg.add(m); }
      if (withCandle) { wb(0.08, 0.05, 0.08, "#c9a640", 0, -0.1, 0.08); wb(0.03, 0.12, 0.03, "#f2e2b0", 0, -0.02, 0.08, { cast: false }); }
    };
    for (const side of [-1, 1]) {
      const ry = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      [-4.5, -1.6, 0.2, 2.0, 3.8].forEach((z, idx) => addWallIcon(SAINT[idx + (side > 0 ? 5 : 0)], side * 3.88, 1.15, z, ry, idx + (side > 0 ? 0 : 2), 0.8, 1.15, 1.45, true));
      [-1.6, 0.2, 2.0, 3.8].forEach((z, idx) => addWallIcon(FEAST[idx + (side > 0 ? 4 : 0)], side * 3.88, 3.35, z, ry, idx + (side > 0 ? 1 : 3), 0.8, 1.15, 1.45, false));
    }
    [-2.55, 2.55].forEach((x, idx) => addWallIcon(["theotokos-icon", "icon-christ-teacher"][idx], x, 1.15, dz - 0.12, Math.PI, idx + 1, 0.9, 1.25, 1.55, true));
    [-2.2, 0, 2.2].forEach((x, idx) => addWallIcon(["icon-nativity", "icon-resurrection", "icon-pentecost"][idx], x, 3.35, dz - 0.12, Math.PI, idx + 2, 0.8, 1.15, 1.45, false));

    box(2.0, 0.35, 0.1, "#d8a840", 0, 1.95, -2.84, { emissive: new THREE.Color("#3a2a08") });
    box(0.08, 0.86, 0.08, "#d8a840", 0, 3.47, -2.9); box(0.42, 0.08, 0.08, "#d8a840", 0, 3.68, -2.9);
    // behind the doors: the altar's warm glow + overhead dome light shafts pouring from the dome opening
    const altarL = new THREE.PointLight("#ffcc80", 1.05, 5); altarL.position.set(0, 1.4, -4.1); scene.add(altarL);
    domeBeam(THREE, scene, [-1.4, 6.8, -1.5], [-0.8, 0.1, -1.2]);
    domeBeam(THREE, scene, [0, 7.2, -1.6], [0, 0.1, -1.4]);
    domeBeam(THREE, scene, [1.4, 6.8, -1.5], [0.8, 0.1, -1.2]);
    // Built-in tetrapod in the nave before the iconostasis (skipped automatically if lesson mounts PROPS.tetrapod)
    const hasPropTetrapod = Object.values(opts?.props ?? {}).some((p) => p?.kit === "tetrapod" || p?.mark === "tetrapod");
    const tetraFlames = [];
    if (!hasPropTetrapod) {
      const tg = new THREE.Group(), V = 0.04;
      tg.position.set(0, 0, -1.3); scene.add(tg);
      tg.add(tetrapodVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#1a0806") } }));
      for (const x of [-5, 5]) {
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.025), new THREE.MeshBasicMaterial({ color: "#ffb347" }));
        f.position.set((x + 0.5) * V, 20 * V + 0.025, 4.5 * V); tg.add(f); tetraFlames.push(f);
      }
      const icStand = new THREE.Group(); icStand.position.set(0.01, 16 * V + 0.16, 0); icStand.rotation.x = -0.3; tg.add(icStand);
      if (painted) {
        // the painted icon that fits the scene: `feast: icon-…` in the lesson, or the water blessing's, or Saint Nicholas'; the Resurrection on any Sunday
        const has = (o, re) => re.test(JSON.stringify(o ?? {})), name = opts?.feast ?? (has(opts?.props, /blessing/) ? "icon-theophany" : has(opts?.cast, /nicholas/) ? "icon-saint-nicholas" : has(opts?.cast, /basil/) ? "icon-saint-basil" : "icon-resurrection");
        const wood = boxer(THREE, icStand); wood(0.3, 0.38, 0.03, "#c9a640", 0, 0.012, 0); wood(0.29, 0.37, 0.012, "#6e4526", 0, 0.012, -0.02); wood(0.05, 0.33, 0.01, "#5a341c", 0, 0.012, -0.03); const p = painted(THREE, name, 0.265); p.position.set(0, -0.162, 0.018); icStand.add(p);
      } else { const ic = iconPanel(THREE, 0, 7, 9, 0.036); ic.position.set(0, -0.16, 0); icStand.add(ic); }
      const tl = new THREE.PointLight("#ffc27a", 0.45, 2.2, 1.6); tl.position.set(0, 1.1, 0.25); tg.add(tl);
    }
    // a candle stand (a brass tray on a stand) with thin candles, before the icon of Christ
    // a round brass stand with a tray of sand, low enough that the icon behind it shows (it was one bare yellow slab across Christ's icon)
    { const L = root.LessonCore.voxels.fineLayer(0.025), BR = ["#8a6a26", "#9a7830", "#7c5e20"]; for (let x = -15; x <= 15; x++) for (let z = -10; z <= 10; z++) { const d = Math.hypot(x / 15, z / 10); if (d > 1) continue; L.set(x, 20, z, BR[(x + z + 60) % 3]); if (d > 0.88) { L.set(x, 21, z, "#a8843a"); L.set(x, 22, z, (x + z) & 1 ? "#c09a48" : "#a8843a"); } else L.set(x, 21, z, ["#c8b088", "#b89e74", "#d2bc96"][(x * 7 + z * 3 + 210) % 3]); }
      for (let y = 0; y < 20; y++) { const r = y < 2 ? 6 - y : y === 9 || y === 10 ? 2.6 : y > 17 ? y - 15 : 1.5; for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) <= r) L.set(x, y, z, BR[(y + (x > 0 ? 1 : 0)) % 3]); }
      const m = L.mesh(THREE); m.position.set(1.65, 0, -1.9); scene.add(m); }
    const tapers = [];
    for (let i = 0; i < 12; i++) {
      const x = 1.4 + (i % 6) * 0.1, z = -2.02 + Math.floor(i / 6) * 0.22;
      const c = box(0.025, 0.22, 0.025, "#f2e2b0", x, 0.65, z, { cast: false });
      const f = box(0.022, 0.05, 0.022, "#ffb347", x, 0.79, z, { cast: false, emissive: new THREE.Color("#ff9a2a") });
      tapers.push([c, f]);
    }
    const standL = new THREE.PointLight("#ffb060", 0, 3); standL.position.set(1.65, 0.95, -1.8); scene.add(standL);
    // the horos: a ring chandelier suspended from the Byzantine dome
    const horos = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 6, 24), new THREE.MeshLambertMaterial({ color: "#c9a640" }));
    horos.rotation.x = Math.PI / 2; horos.position.set(0, 2.7, -0.6); scene.add(horos);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; box(0.012, 5.2, 0.012, "#8a7a50", Math.cos(a) * 0.37, 5.3, -0.6 + Math.sin(a) * 0.37, { cast: false }).rotation.z = Math.cos(a) * 0.14; }
    const hflames = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; hflames.push(box(0.03, 0.06, 0.03, "#ffc860", Math.cos(a) * 0.75, 2.78, -0.6 + Math.sin(a) * 0.75, { cast: false, emissive: new THREE.Color("#ffa030") })); }
    const horosL = new THREE.PointLight("#ffd08a", 1.1, 6); horosL.position.set(0, 2.5, -0.6); scene.add(horosL);
    scene.add(new THREE.HemisphereLight("#ffe8c8", "#4a3020", 0.55));
    const key = new THREE.DirectionalLight("#ffe8c8", 0.35); key.position.set(1, 5, 4); key.castShadow = true; scene.add(key);
    let lit = 0;
    return {
      marks: {
        priest: { pos: [-0.3, 0, -2.2], face: 0.2 },
        stand: { pos: [1.2, 0, -1.4], face: -2.6 },
        // one family praying: in the rows like everyone (his note, Dec 19: always neat rows, never scattered)
        "kid-pray": { pos: [1.4, 0, 1.4], face: Math.PI }, "mom-pray": { pos: [2.6, 0, 0.2], face: Math.PI }, "dad-pray": { pos: [1.4, 0, 0.2], face: Math.PI },
        "holy-table": { pos: [0, 0, -4.95], face: 0 },
        "bishop-chair": { pos: [1.85, 0, -4.55], face: -0.55 },
        "priest-chair": { pos: [1.15, 0, -4.85], face: -0.28 },
        // the Divine Liturgy: the tetrapod in the middle, two servers with candles by the priest, and more of the parish
        // standing in rows facing the icon screen (an aisle down the middle)
        tetrapod: { pos: [0, 0, -1.3] },
        "priest-cense": { pos: [-0.75, 0, -1.45], face: 1.2 },             // beside the tetrapod, censing its icon
        "server-l": { pos: [-1.5, 0, -2.1], face: 0.4 }, "server-r": { pos: [0.85, 0, -2.25], face: -0.4 },
        // the parish in neat rows (his note), all facing the icon screen, an aisle down the middle: row 1 nearest the front
        "row1-a": { pos: [-2.6, 0, 0.2], face: Math.PI }, "row1-b": { pos: [-1.4, 0, 0.2], face: Math.PI },
        "row1-c": { pos: [1.4, 0, 0.2], face: Math.PI }, "row1-d": { pos: [2.6, 0, 0.2], face: Math.PI },
        "row2-a": { pos: [-2.6, 0, 1.4], face: Math.PI }, "row2-b": { pos: [-1.4, 0, 1.4], face: Math.PI },
        "row2-c": { pos: [1.4, 0, 1.4], face: Math.PI }, "row2-d": { pos: [2.6, 0, 1.4], face: Math.PI },
        // Theophany: the water blessing before the icon screen
        "blessing-table": { pos: [-0.95, 0, -1.2] }, "blessing-top": { pos: [-0.95, 0.726, -1.2], face: 0.3 },
        "priest-blessing": { pos: [-0.95, 0, -1.95], face: 0 },
      },
      solids: [
        [1.65, -1.9, 0.7, 0.45, 0.85], [0, -2.9, 7.6, 0.25, 3.0], [0, -4.25, 1.0, 0.8, 1.1],
        ...(!hasPropTetrapod ? [[0, -1.3, 0.55, 0.55, 0.85]] : []),
      ],
      solidNames: [
        "the candle stand", "the icon screen", "the holy table",
        ...(!hasPropTetrapod ? ["the tetrapod"] : []),
      ],
      shots: {
        wide: { pos: [0.4, 1.7, 4.4], look: [0, 1.6, -3.2] },
        liturgy: { pos: [0.3, 3.5, 5.2], look: [-0.05, 0.9, -1.3] },        // from up high at the back, over the people's heads
        icons: { pos: [0.2, 1.5, 0.9], look: [0, 1.6, -2.9] },
        icon: { pos: [0.3, 1.75, 0.35], look: [0, 0.95, -1.3] },             // close on the feast's icon on the tetrapod (his note, Dec 19: a zoom is on something)
        celebrant: { pos: [-0.95, 1.7, 0.75], look: [-0.3, 0.85, -2.2] },      // close on whoever stands at mark `priest` (Saint Nicholas the bishop)
        "icon-close": { pos: [0.3, 1.2, -0.42], look: [0.24, 0.86, -1.3] },     // the icon itself, big in the picture (his note, Dec 22)
        tetrapod: { pos: [0.5, 3.0, 2.2], look: [-0.3, 1.2, -1.5] },  // over the people: the feast's icon on the tetrapod, and the priest censing it
        stand: { pos: [0.6, 1.3, -0.4], look: [1.6, 0.95, -2.0] },
        sanctuary: { pos: [-1.6, 1.65, -3.4], look: [0.7, 1.3, -5.0] },
        entrance: { pos: [0.2, 1.85, -0.4], look: [0, 2.0, 5.7] },
        dome: { pos: [0.2, 1.5, 2.8], look: [0, 6.8, -0.6] },
        mural: { pos: [0.2, 2.3, 0.6], look: [0, 3.1, -5.8] },
        outside: { pos: [6.8, 3.6, 13.5], look: [0, 3.0, 1.5] },
        blessing: { pos: [-0.4, 1.7, 0.3], look: [-0.95, 0.85, -1.4] },
        "blessing-wide": { pos: [0.2, 1.9, 1.0], look: [-0.9, 0.9, -1.5] },
      },
      parts: { "church.candles": { fade: 2.5, set(v) { lit = v; } } },
      tick(t, idle) {
        tapers.forEach(([c, f], i) => { const on = lit * tapers.length > i; c.visible = f.visible = on; f.scale.y = 1 + Math.sin(idle * 11 + i) * 0.2; });
        standL.intensity = lit * 1.1;
        hflames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 1.7) * 0.15; });
        altarFlames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 2.1) * 0.16; });
        tetraFlames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 11 + i * 1.4) * 0.18; });
      },
    };
  };

  // The tetrapod: a small four-legged table in the middle of the church, covered with a red cloth, with the icon of the
  // day's feast on a slanted stand and a candle at each front corner. Voxels are 0.04 (his can be any size: they are
  // fitted to 0.78 m high, the top of the stand). spec.cells (his own drawing, from three.mjs) takes the place of these voxels.
  const tetrapodVox = () => {
    const t = new Vox(), wood = (x, y, z) => (hash(x, y, z) < 0.5 ? "#5a3820" : "#6a4428");
    const cloth = (x, y, z) => (hash(x, y, z) < 0.5 ? "#9a1c28" : "#8a1822"), gold = "#d8a840";
    for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) t.box(x, 0, z, x, 8, z, wood);   // (2 of his voxels lower, his note)
    t.box(-6, 9, -6, 6, 14, 6, cloth);                                   // the cloth over the top, hanging down
    for (let i = -6; i <= 6; i++) { t.set(i, 9, -6, gold); t.set(i, 9, 6, gold); t.set(-6, 9, i, gold); t.set(6, 9, i, gold); }  // gold hem
    t.box(-1, 10, 6, 1, 12, 6, gold); t.set(0, 13, 6, gold); t.set(0, 11, 6, "#9a1c28");                       // a gold cross on the front
    t.box(-4, 15, -3, 4, 15, 2, wood);                                    // the icon stand's foot
    for (const x of [-5, 5]) { t.box(x, 15, 3, x, 15, 4, gold); t.box(x, 16, 4, x, 19, 4, "#f2e2b0"); }   // two beeswax candles
    return t;
  };
  PROPS.tetrapod = function (THREE, { makeCanvas, spec, glow }) {
    const V = 0.04, group = new THREE.Group();
    const own = spec.cells?.length ? spec.cells : null;
    let base = 15 * V + 0.04;                                           // where the icon stands: on the stand's foot
    if (own) {                                                           // his drawing: his voxels, fitted to 0.78 m high,
      const v = new Vox(), lo = Math.min(...own.map((c) => c[1])), top = Math.max(...own.map((c) => c[1])) - lo + 1, k = 0.78 / top;
      own.forEach(([x, y, z, c]) => v.set(x - 0.5, y - lo, z - 0.5, c));
      group.add(v.mesh(THREE, k));
      const mid = own.filter(([x, , z]) => Math.abs(x) <= 1.5 && Math.abs(z) <= 1.5);   // the icon goes on its top, in the middle
      base = ((mid.length ? Math.max(...mid.map((c) => c[1])) : top - 1) - lo + 1) * k;
    } else {
      group.add(tetrapodVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#1a0806") } }));
      for (const x of [-5, 5]) {                                          // the two candle flames
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.025), new THREE.MeshBasicMaterial({ color: "#ffc860" }));
        f.position.set((x + 0.5) * V, 20 * V + 0.025, 4.5 * V); group.add(f);
        const g = glow("#ffcf7a", 0.25); g.position.copy(f.position); group.add(g);
      }
    }
    // the feast's icon on a stand leaning back, a real picture in a gold frame (also on his own drawing)
    const w = 0.3, h = 0.38, stand = new THREE.Group(); stand.position.set(0.02, base + h / 2 * Math.cos(0.3), 0); stand.rotation.x = -0.3; group.add(stand);
    const goldM = new THREE.MeshLambertMaterial({ color: "#d8a840", emissive: new THREE.Color("#3a2808") });
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.03), goldM); back.castShadow = true; stand.add(back);
    const cv = makeCanvas(300, Math.round(300 * h / w)), tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#262626"), emissiveMap: tex }));
    surf.position.z = 0.017; stand.add(surf);
    const l = new THREE.PointLight("#ffc27a", 0.5, 2.2, 1.6); l.position.set(0, 1.25, 0.3); group.add(l);
    let last;
    return { group, picture(img, name) { if (img === last) return; last = img; root.LessonCore.drawPicture(cv.getContext("2d"), cv.width, cv.height, img, name); tex.needsUpdate = true; }, hits: { picture: surf } };
  };
  PROPS.tetrapod.vox = tetrapodVox;                                       // for tools/lesson3d-props.mjs (the .vox on his checklist)
})(typeof window !== "undefined" ? window : globalThis);
