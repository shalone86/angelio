# Cuts the owner's screenshots (docs/wip/usher-*.png) into phone-sized pieces next to this file. Run: python3 docs/wip/usher-review/crops.py
from PIL import Image
import os
W = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(W, "..")
def op(n): return Image.open(os.path.join(S, n)).convert("RGB")
# entrance check: 2 columns (1 player | 2 players) x 4 rows of 630x320 cells (3 frames each); rows 1,3 = main, rows 2,4 = this branch
e = op("usher-entrance-check.png")
for ci, cn in enumerate(["1p", "2p"]):
    for pi, (rb, ra) in enumerate([(0, 1), (2, 3)]):
        def cell(r): return e.crop((630 * ci, 320 * r + 50, 630 * ci + 630, 320 * r + 320))
        im = Image.new("RGB", (630, 270 * 2 + 6), "#ffffff"); im.paste(cell(rb), (0, 0)); im.paste(cell(ra), (0, 276))
        im.save(os.path.join(W, f"ent-{cn}-{pi + 1}.png"), optimize=True)
# feast dressing: 3 columns (Christmas, Pascha, Adoration) x 2 rows (before on top, after below), 420x620 each
f = op("usher-after-feasts.png")
for ci, cn in enumerate(["christmas", "pascha", "adoration"]):
    for ri, rn in enumerate(["before", "after"]):
        f.crop((420 * ci, 620 * ri + 55, 420 * ci + 420, 620 * ri + 620)).save(os.path.join(W, f"feast-{cn}-{rn}.png"), optimize=True)
# the menu: before home, and the five panels of the after sheet (home, usher card, outfit card, church card)
op("usher-before-home.png").crop((0, 0, 420, 1219)).save(os.path.join(W, "menu-before.png"), optimize=True)
m = op("usher-after-menu.png")
for i, n in enumerate(["home", "ushers", "outfits", "churches"]):
    m.crop((426 * i, 0, 426 * i + 426, 800)).save(os.path.join(W, f"menu-after-{n}.png"), optimize=True)
# play together: the two-player church (blue on the left, red on the right)
op("usher-after-ushers.png").crop((450, 270, 830, 690)).save(os.path.join(W, "together-after.png"), optimize=True)
