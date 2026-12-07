# Saints Match 3D Card Designs & 36 Voxel Signs Workshop

- **Status:** Set 3/4 camera views (`camYaw: 0.96` on Lamb `agnes`, `camYaw: 1.05` on Dragon `george`) so full body silhouettes read clearly. Shipped all 4 Three.js card editions (`Classic`, `Holographic`, `Silver Foil`, `Stained Glass`) and all 36 procedural voxel signs into `apps/match/` on `main` (commit `1d67813`).
- **Verify:** `node --test test-voxels.mjs`, `node server.mjs` (`http://127.0.0.1:4188/`), and `npm test` in `angelio` root (24/24 passed).
- **Next step:** Ready on `main`; open workshop anytime to tweak signs or export `.vox` files.
