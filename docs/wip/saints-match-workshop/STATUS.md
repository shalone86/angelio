# Saints Match 3D Card Designs & 36 Voxel Signs Workshop

- **Status:** Upgraded all 4 card designs to a real Three.js 3D beveled-card & custom GLSL shader engine (`js/card3d.js`: thin-film diffraction Holographic, embossed anisotropic brushed Silver Foil, and raised-lead backlit Stained Glass) with a large Hero 3D Card Lab + 4×4 3D card grid. Redesigned the 5 flagged voxel models (`peter` Keys, `agnes` Lamb using Shalone's `sheep-a`, `francis` Songbird with no branch, `catherine` Quill, `george` Dragon).
- **Verify:** `node --test test-voxels.mjs` and `node server.mjs` (`http://127.0.0.1:4188/`).
- **Next step:** Shalone inspects Silver Foil & Stained Glass in the real Three.js Hero Card Lab and the 5 reworked voxel signs on `http://127.0.0.1:4188/`, and gives feedback or greenlight to integrate into `apps/match/`.
