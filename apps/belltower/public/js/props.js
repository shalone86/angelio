// His own Bell Tower props: when he uploads a model on the Drawings page ("Bell Tower: towers and props"), the game
// shows it in place of the code-made one. bell-tower-bell (paint its band #ff00ff to take each note's color),
// bell-tower-dove, bell-tower-board and bell-tower-house. Nothing uploaded, or no network: the code-made props stay.
import { readVox } from "./vox.js";
import { PROP_SLUGS } from "./belfry.js";

const ART = typeof location !== "undefined" && /(^|\.)angelio\.org$/.test(location.hostname) ? "" : "https://angelio.org";
let pending = null;

/** { bell?, dove?, board?, house? }: each his model's first frame as { size, voxels: [[x, y, z, "#rrggbb"]] }. */
export function loadProps() {
  pending ??= (async () => {
    const out = {};
    try {
      const catalog = (await (await fetch(`${ART}/api/art`)).json())?.voxels ?? {};
      await Promise.all(Object.entries(PROP_SLUGS).map(async ([kind, slug]) => {
        const meta = catalog[slug];
        if (!meta) return;
        try {
          const r = await fetch(`${ART}/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(meta.saved ?? "")}`);
          if (!r.ok) return;
          const v = readVox(await r.arrayBuffer()), f = v.frames[0];
          if (!f?.voxels?.length || Math.max(...f.size) > 128) return;
          out[kind] = { size: f.size, voxels: f.voxels.map(([x, y, z, c]) => [x, y, z, v.palette[c] ?? "#ff00ff"]) };
        } catch { /* that one stays code-made */ }
      }));
    } catch { /* offline: all code-made */ }
    return out;
  })();
  return pending;
}
