// The "Is Christmas Really Jesus' Birthday?" lesson's own kit: one prop, added to the shared ones in ../core.js.
// Loaded after core.js. Code-made (a prop: his rule allows that).
//   PROPS["desk-calendar"]  a standing calendar on the table. Its part `count` turns the pages from March 25 to
//                           December 25, one month at a time, with a dot for each month counted (nine in all).
(function (root) {
  "use strict";
  const { PROPS } = root.LessonCore;
  const MONTHS = ["March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  PROPS["desk-calendar"] = function (THREE, { makeCanvas }) {
    const group = new THREE.Group(), w = 0.34, h = 0.4;
    const wood = new THREE.MeshLambertMaterial({ color: "#7a4b28" });
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.03), wood);
    back.position.set(0, h / 2 + 0.02, -0.02); back.rotation.x = -0.18; back.castShadow = true; group.add(back);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.03, 0.16), wood); foot.position.set(0, 0.015, 0.02); group.add(foot);
    const cv = makeCanvas(340, 400), tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const page = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#666666"), emissiveMap: tex }));
    page.position.set(0, h / 2 + 0.02, 0.0); page.rotation.x = -0.18; group.add(page);
    const spot = new THREE.Object3D(); spot.position.set(0, h + 0.05, 0.03); group.add(spot);

    let shown = -1;
    function draw(i) {
      if (i === shown) return;
      shown = i;
      const c = cv.getContext("2d");
      if (!c || !c.fillRect) return;
      c.fillStyle = "#fbf7ee"; c.fillRect(0, 0, 340, 400);
      c.fillStyle = i === 9 ? "#2f8a4a" : "#c0262d"; c.fillRect(0, 0, 340, 92);
      for (let x = 40; x < 320; x += 52) { c.fillStyle = "#5a5a5a"; c.fillRect(x, 6, 10, 22); }
      c.fillStyle = "#ffffff"; c.font = "bold 46px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(MONTHS[i], 170, 58);
      c.fillStyle = "#2a2030"; c.font = "bold 170px sans-serif"; c.fillText("25", 170, 215);
      for (let k = 0; k < 9; k++) {                                     // one dot for each month counted
        c.beginPath(); c.arc(42 + k * 32, 350, 11, 0, Math.PI * 2);
        c.fillStyle = k < i ? "#e8b923" : "#e0d8c8"; c.fill();
      }
      tex.needsUpdate = true;
    }
    draw(0);
    return {
      group, hits: { page }, spots: { page: spot },
      parts: { count: { fade: 5.4, set(k) { draw(Math.max(0, Math.min(9, Math.floor(k * 9.999)))); } } },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
