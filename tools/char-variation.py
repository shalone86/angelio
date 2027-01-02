#!/usr/bin/env python3
"""Make a character variation from his originals: copy one of his .vox files (keeping his palette, materials, camera and
animation) and swap only the voxels. Rules: docs/character-rules.md.

  python3 tools/char-variation.py old-man-idle    → hub/public/studio/variations/old-man-idle.vox (his Drawings checklist offers them)
  python3 tools/char-variation.py                 → all of them
"""
import struct, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOX = os.path.join(ROOT, "art", "vox")
INSIDE = "#3399cc"  # the color inside his heads: a mistake (his note), left out of variations


def chunks(b, i, end):
    out = []
    while i < end:
        cid = b[i:i + 4].decode("latin1"); n, m = struct.unpack("<II", b[i + 4:i + 12])
        out.append([cid, b[i + 12:i + 12 + n], b[i + 12 + n:i + 12 + n + m]]); i += 12 + n + m
    return out


KNEEL_FROM_POSES = False  # on while a Candle Rack person is made: "<body>-kneel" then means frame 5 (index 4) of his "<body>-poses"


def read(name):
    global KNEEL_FROM_POSES
    if KNEEL_FROM_POSES and name.endswith("-kneel"):  # his full animation set, not the old one-pose kneel (Dec 19, 2026)
        base = name[:-len("-kneel")]
        fs = (man_beard_poses() if base == "man-beard" else read(base + "-poses"))[3]
        KNEEL_FROM_POSES = False
        try: h, k, p, _ = read(name)  # (his old one-frame kneel file is only the template: one model, his palette)
        finally: KNEEL_FROM_POSES = True
        return h, k, p, [fs[4]] * len(_)  # (frame 5 of his poses; the old file has two frames, so it is repeated)
    b = open(os.path.join(VOX, name + ".vox"), "rb").read()
    kids = chunks(b, 20, len(b))
    pal = None
    for c in kids:
        if c[0] == "RGBA": pal = ["#%02x%02x%02x" % tuple(c[1][k * 4:k * 4 + 3]) for k in range(256)]
    frames = []
    for c in kids:
        if c[0] == "XYZI":
            n = struct.unpack("<I", c[1][:4])[0]
            frames.append([(c[1][4 + k * 4], c[1][5 + k * 4], c[1][6 + k * 4], pal[c[1][7 + k * 4] - 1]) for k in range(n)])
    return b[:8], kids, pal, frames


def write(path, head, kids, pal, frames):
    used = {c for f in frames for *_, c in f}
    pal = pal[:]
    taken = {pal.index(c) for c in used if c in pal}
    for c in sorted(used - set(pal)):  # a color his file lacks goes into a palette slot no voxel uses
        slot = next(k for k in range(254, 0, -1) if k not in taken)
        pal[slot] = c; taken.add(slot)
    fit = [max(v[i] for f in frames for v in f) + 1 for i in range(3)]  # hats may stand above the 8 × 8 × 8 box
    fi = 0
    for c in kids:
        if c[0] == "SIZE":
            c[1] = struct.pack("<III", *(max(a, b) for a, b in zip(struct.unpack("<III", c[1]), fit)))
        if c[0] == "XYZI":
            vs = frames[fi]; fi += 1
            c[1] = struct.pack("<I", len(vs)) + b"".join(bytes([x, y, z, pal.index(col) + 1]) for x, y, z, col in vs)
        if c[0] == "RGBA":
            c[1] = b"".join(bytes([int(p[1:3], 16), int(p[3:5], 16), int(p[5:7], 16), 255]) for p in pal)
    body = b"".join(c[0].encode("latin1") + struct.pack("<II", len(c[1]), len(c[2])) + c[1] + c[2] for c in kids)
    open(path, "wb").write(head + b"MAIN" + struct.pack("<II", 0, len(body)) + body)


def old_man_idle(pose="idle"):
    """His man standing idle, with his grandfather's balding gray head (from frame 1 of grandfather-idle, without the
    praying hands in front). Each frame's head drops the way the man's does. pose kneel: his man-kneel body (his praying
    hands in front kept); pose walk: his own grandfather-walk, without the cane."""
    if pose == "walk":
        head_b, kids, pal, gw = read("grandfather-walk")
        return head_b, kids, pal, [[v for v in f if v[3] not in (INSIDE, "#663300")] for f in gw]
    head_b, kids, pal, man = read(f"man-{pose}")
    _, _, _, gp = read("grandfather-idle")
    head = [(x, y, z, c) for x, y, z, c in gp[0] if z >= 4 and y >= 2 and c != INSIDE]
    out = []
    for f in man:
        dz = 7 - max(z for _, _, z, _ in f)  # frame 2: the head is one lower
        body = [v for v in f if (v[2] < 4 - dz or v[1] < 2) and v[3] != INSIDE]
        out.append(body + [(x, y, z - dz, c) for x, y, z, c in head])
    return head_b, kids, pal, out


HAIR, DRESS, BELT, SHOES = "#255359", "#ff9966", "#ff9999", "#ffcccc"


def old_woman_idle(body="woman-idle"):
    """His woman standing idle (plain hands), with his grandmother's gray head and hair (her file is her praying: its
    hands are in front, so only her head and hair are taken). Each frame's head drops the way the woman's does."""
    head_b, kids, pal, woman = read(body)
    _, _, _, gm = read("grandmother-idle")
    g1 = max(gm, key=lambda f: max(z for _, _, z, _ in f))
    head = [(x, y, z, c) for x, y, z, c in g1 if y >= 2 and (z >= 4 or c in ("#aaaaaa", "#777777")) and c != INSIDE]
    out = []
    for f in woman:
        dz = 7 - max(z for _, _, z, _ in f)
        body = [v for v in f if v[2] < 4 - dz and v[3] not in (HAIR, INSIDE)]
        out.append(body + [(x, y, z - dz, c) for x, y, z, c in head])
    return head_b, kids, pal, out


NUNS = {  # coif (around the face), veil, habit, cord
    "nun-idle": ("#eeeeee", "#111111", "#1c1c22", "#111111"),            # black and white (Benedictine)
    "nun-orthodox-idle": ("#111111", "#111111", "#1c1c22", "#111111"),   # all black
    "nun-brown-idle": ("#eeeeee", "#111111", "#5a3b26", "#d8c7a0"),      # brown habit, rope cord (Franciscan, Poor Clare)
    "nun-white-idle": ("#eeeeee", "#111111", "#efefea", "#111111"),      # white habit, black veil (Dominican)
}


def nun(COIF, VEIL, HABIT, CORD, pose="idle"):
    """His woman standing idle, recolored: the hair right around the face (on the face's own layer) becomes the coif,
    the rest of the hair the veil, the dress the habit. Skin and eyes stay his markers, so each
    game still picks her skin. Fixed colors (not markers), so the games don't repaint her habit. pose: idle or walk."""
    head_b, kids, pal, woman = read(f"woman-{pose}")
    out = []
    for f in woman:
        face_y = min(y for x, y, z, c in f if c == "#0066ff")  # the eyes are on the face's layer
        face = {(x, z) for x, y, z, c in f if y == face_y and c in ("#cccc99", "#0066ff")}
        # the coif: hair on the face's layer right beside or above the face (a band around it); the rest is veil
        coif = lambda x, y, z: y == face_y and any((x + dx, z + dz) in face for dx, dz in ((1, 0), (-1, 0), (0, -1), (1, -1), (-1, -1)))
        recolor = lambda x, y, z, c: (COIF if coif(x, y, z) else VEIL) if c == HAIR else HABIT if c == DRESS else CORD if c == BELT else HABIT if c == SHOES else c
        out.append([(x, y, z, recolor(x, y, z, c)) for x, y, z, c in f if c != INSIDE])
    return head_b, kids, pal, out


MONKS = {  # robe, hood (None: no hood), cord
    "monk-brown-idle": ("#4a3122", "#4a3122", "#d8c7a0"),   # brown, rope cord (Franciscan)
    "monk-black-idle": ("#1c1c22", "#1c1c22", "#111111"),   # black (Benedictine)
    "monk-white-idle": ("#efefea", "#1c1c22", "#111111"),   # white robe, black hood (Dominican)
    "monk-orthodox-idle": ("#1c1c22", None, "#111111", True),  # black, his beard, no hood: his klobuk comes with the hats
}


def monk(ROBE, HOOD, CORD, BEARD=False, pose="idle"):
    """His man's head on his woman's dress body (a robe: no gap between the legs). With hood: the hood lies folded down
    behind the neck, shaped like the tip of the woman's hair at the back, in robe color. Robe and cord are fixed colors.
    pose: idle or walk (his woman-walk body under his man-walk head, matched the same way by the head drop)."""
    head_b, kids, pal, woman = read(f"woman-{pose}")
    _, _, _, man = read(f"man-beard-{pose}" if BEARD else f"man-{pose}")  # his bearded man: the beard hangs below the chin
    out = []
    drop = lambda f: 7 - max(z for _, _, z, _ in f)  # frame 2: everything above the waist is one lower
    for w in woman:
        dz = drop(w)
        m = next(f for f in man if drop(f) == dz)  # his files don't keep their frames in the same order
        top = 4 - dz
        body = [(x, y, z, ROBE if c in (DRESS, SHOES) else CORD if c == BELT else c)
                for x, y, z, c in w if z < top and c not in (HAIR, INSIDE)]
        head = [v for v in m if (v[2] >= top or (BEARD and v[3] == HAIR and v[1] == 2)) and v[3] != INSIDE]
        extra = []
        if HOOD:
            tip = [(x, y, z, HOOD) for x, y, z, c in w if c == HAIR and z < top and y >= 5]  # the woman's back tip
            rim = [(x, 5, top, HOOD) for x in range(2, 5)]  # joins it to the back of the head
            have = {(x, y, z) for x, y, z, _ in head + body}
            extra = [v for v in tip + rim if v[:3] not in have]
        out.append(body + head + extra)
    return head_b, kids, pal, out


# ---- Hats: drawn once on his man's head (frame 1: crown on z7 at x2–5, head x1–5, face on y2) and put on any of his
# characters by put_hat, which follows the head (kids are 1 lower, the head drops on idle frame 2, priests sit 1 to
# the side). A hat voxel replaces whatever is in its place. A "cap" hat replaces the crown of hair (his Eastern priest's
# cap does that), so no hair pokes out beside it. Each hat is also written alone to hub/public/studio/variations/hats/ for his checklist.
BLACK, GOLD, WHITE, RED, PURPLE = "#151518", "#e0b84a", "#f2efe4", "#c0262d", "#6b2a7a"


def box(x0, x1, y0, y1, z0, z1, c):
    return [(x, y, z, c) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1) for z in range(z0, z1 + 1)]


def skullcap(c):  # his Eastern priest's cap: 3 × 3 where the crown of hair was
    return box(2, 4, 2, 4, 7, 7, c)


def biretta(c):  # 2 high: a square cap where the crown of hair was, and a cross on top (his simpler shape)
    return box(1, 5, 2, 5, 7, 7, c) + box(1, 5, 3, 4, 8, 8, c) + box(3, 3, 2, 5, 8, 8, c)


def klobuk():  # the kamilavka (a black cylinder, flat top a little wider) and its veil down the back
    cyl, veil = "#24242a", "#0e0e10"
    return box(1, 5, 2, 5, 7, 7, cyl) + box(1, 5, 1, 6, 8, 8, veil) + box(1, 5, 6, 6, 4, 7, veil)  # 2 high


def mitre_west():  # white, two peaks seen from the side as one; gold band and stripe; two lappets at the back
    v = box(1, 5, 2, 5, 7, 7, GOLD) + box(1, 5, 3, 4, 8, 9, WHITE) + box(2, 4, 3, 4, 10, 10, WHITE) + box(3, 3, 3, 4, 11, 11, WHITE)
    v = [(x, y, z, GOLD if x == 3 else c) for x, y, z, c in v]
    return v + box(2, 2, 6, 6, 4, 6, WHITE) + box(4, 4, 6, 6, 4, 6, WHITE) + [(2, 6, 4, GOLD), (4, 6, 4, GOLD)]


def mitre_east():  # a gold crown, rounded, with icons (one on the front) and a cross on top
    v = box(1, 5, 2, 5, 7, 9, GOLD) + box(2, 4, 3, 4, 10, 10, GOLD)
    icons = {(3, 2, 8): RED, (1, 3, 8): "#2f5fae", (5, 3, 8): "#2f5fae", (3, 5, 8): RED}
    v = [(x, y, z, icons.get((x, y, z), c)) for x, y, z, c in v]
    return v + [(3, 3, 11, WHITE), (3, 3, 12, WHITE), (3, 3, 13, WHITE), (2, 3, 12, WHITE), (4, 3, 12, WHITE)]


def halo():  # a gold disc behind the head
    return [(x, 6, z, "#ffd75e") for x in range(0, 7) for z in range(2, 11) if (x - 3) ** 2 + (z - 6) ** 2 <= 10.5]


def crown(gem):  # a Magi crown across the whole head like the biretta: one layer of gold, a point on each corner, a jewel
    return [(x, y, 7, gem if (x, y) == (3, 2) else GOLD) for x in range(1, 6) for y in range(2, 6)] + \
        [(x, y, 8, GOLD) for x in (1, 5) for y in (2, 5)]


def triregnum():  # the old papal tiara: white, three gold crowns (with a jewel in front), narrowing; a cross on top
    v = box(1, 5, 2, 5, 7, 7, GOLD) + box(1, 5, 2, 5, 8, 8, WHITE) + box(1, 5, 2, 5, 9, 9, GOLD) + \
        box(2, 4, 3, 4, 10, 10, WHITE) + box(2, 4, 3, 4, 11, 11, GOLD)
    v = [(x, y, z, RED if (x, y, z) in ((3, 2, 7), (3, 2, 9), (3, 3, 11)) else c) for x, y, z, c in v]
    cross = [(3, 3, 12, GOLD), (3, 3, 13, GOLD), (3, 3, 14, GOLD), (2, 3, 13, GOLD), (4, 3, 13, GOLD)]
    return v + cross + box(2, 2, 6, 6, 4, 6, WHITE) + box(4, 4, 6, 6, 4, 6, WHITE) + [(2, 6, 4, GOLD), (4, 6, 4, GOLD)]


def halo_ring():  # the other kind: a flat gold ring floating just above the head
    return [(x, y, 9, "#ffd75e") for x in range(1, 6) for y in range(2, 6) if x in (1, 5) or y in (2, 5)]


def turban():  # a priest of the Temple: a white linen turban, 2 high, with a blue cord
    return box(1, 5, 2, 5, 7, 8, "#f4f1e8") + [(x, 2, 7, "#2f5fae") for x in range(1, 6)]


def top_hat():  # the mayor's: a black top hat with a wide brim and a red band, 3 high
    return box(0, 6, 1, 6, 7, 7, BLACK) + box(1, 5, 2, 5, 8, 9, BLACK) + [(x, 2, 8, "#8a1c24") for x in range(1, 6)] + \
        [(x, 5, 8, "#8a1c24") for x in range(1, 6)] + [(x, y, 8, "#8a1c24") for x in (1, 5) for y in (3, 4)]


def straw_hat():  # wide straw sun hat with dark band (Brother Bug-Shooer in Garden Givers)
    straw, band = "#e2c26b", "#4a3122"
    return box(0, 6, 1, 6, 7, 7, straw) + box(1, 5, 2, 5, 8, 8, straw) + \
        [(x, y, 8, band) for x in range(1, 6) for y in range(2, 6) if x in (1, 5) or y in (2, 5)]


def work_cap(col, badge="#f4f1e8"):  # baseball / delivery / repair cap with front visor
    v = box(1, 5, 2, 5, 7, 7, col) + box(1, 5, 1, 1, 7, 7, col) + box(2, 4, 2, 4, 8, 8, col)
    return [(x, y, z, badge if (x, y, z) == (3, 2, 7) else c) for x, y, z, c in v]


def clown_hat():  # striped cone party hat with a bright yellow pom-pom
    return box(1, 5, 2, 5, 7, 7, "#2e5fa8") + box(2, 4, 2, 5, 8, 8, "#f2c94c") + \
        box(2, 4, 3, 4, 9, 9, "#c8262f") + [(3, 3, 10, "#ffe169")]


def candle_wreath():  # St. Lucy's evergreen wreath crown with 4 lit candles at the corners
    ring = [(x, y, 7, "#d92b3a" if (x, y) == (3, 2) else "#2d7a3a")
            for x in range(1, 6) for y in range(2, 6) if x in (1, 5) or y in (2, 5)]
    candles = [(x, y, 8, "#fffdf2") for x in (1, 5) for y in (2, 5)] + \
              [(x, y, 9, "#ffd23a") for x in (1, 5) for y in (2, 5)]
    return ring + candles


def church_hat():  # Sunday church hat for women: wide cream brim, soft crown, rose ribbon band
    brim, crown_c, band = "#efe5cc", "#e6d8b5", "#c85a72"
    return box(0, 6, 1, 6, 7, 7, brim) + box(1, 5, 2, 5, 8, 8, crown_c) + \
        [(x, y, 8, band) for x in range(1, 6) for y in range(2, 6) if x in (1, 5) or y in (2, 5)]


def pilgrim_hat():  # St. James's wide brown pilgrim hat with a white scallop shell pinned on the front
    brim = box(0, 6, 1, 6, 7, 7, "#5a3b26") + box(1, 5, 2, 5, 8, 8, "#4a2f1d")
    return [(x, y, z, "#f4f1e8" if (x, y, z) in ((3, 2, 8), (3, 1, 7)) else c) for x, y, z, c in brim]


def princely_cap():  # St. Vladimir's Eastern fur-trimmed royal cap
    fur, dome = "#5a3820", "#b8222a"
    return box(1, 5, 2, 5, 7, 7, fur) + box(1, 5, 2, 5, 8, 8, dome) + \
        [(x, y, 8, GOLD) for x in (2, 3, 4) for y in (2, 5)] + [(3, 3, 9, GOLD), (3, 4, 9, GOLD)]


HATS = {  # name: (voxels, replaces the crown of hair)
    "skufia": (skullcap("#000011"), True),  # his own cap color
    "klobuk": (klobuk(), True),
    "mitre-west": (mitre_west(), True),
    "mitre-east": (mitre_east(), True),
    "zucchetto-white": (skullcap("#f7f5ee"), True),   # the Pope
    "zucchetto-red": (skullcap(RED), True),           # a cardinal
    "zucchetto-purple": (skullcap(PURPLE), True),     # a bishop
    "biretta-black": (biretta(BLACK), True),          # a priest
    "biretta-purple": (biretta(PURPLE), True),
    "biretta-red": (biretta(RED), True),
    "halo": (halo(), False),
    "halo-ring": (halo_ring(), False),
    "triregnum": (triregnum(), True),
    "turban": (turban(), True),
    "crown-red": (crown("#a3121c"), True),
    "crown-blue": (crown("#1f4a9a"), True),
    "crown-green": (crown("#1d7a3e"), True),
    "top-hat": (top_hat(), True),
    "straw-hat": (straw_hat(), True),
    "cap-red": (work_cap("#c8262f", "#f4f1e8"), True),
    "cap-blue": (work_cap("#2e5fa8", "#ffd75e"), True),
    "cap-green": (work_cap("#3b6e3f", "#f2c94c"), True),
    "clown-hat": (clown_hat(), True),
    # Mass Porter's visitors (seen from high above: the hat is most of what shows)
    "hard-hat": (box(1, 5, 1, 5, 7, 7, "#f2c21a") + box(2, 4, 2, 5, 8, 8, "#f2c21a") + box(3, 3, 2, 5, 8, 8, "#fff3b0"), True),
    "sun-hat": (box(0, 6, 1, 6, 7, 7, "#f6e27a") + box(2, 4, 2, 5, 8, 8, "#e8504a") + box(2, 4, 3, 4, 9, 9, "#f6e27a"), True),
    "fedora": (box(1, 5, 1, 6, 7, 7, "#6b6b72") + box(2, 4, 2, 5, 8, 8, "#2b2b30") + box(2, 4, 2, 5, 9, 9, "#6b6b72"), True),
    "beret": (box(1, 5, 2, 5, 7, 7, "#c0262d") + box(1, 4, 2, 4, 8, 8, "#c0262d") + [(2, 3, 9, "#7a1218")], True),
    "wool-hat": (box(1, 5, 2, 5, 7, 7, "#4aa3df") + box(1, 5, 2, 2, 7, 7, "#f4f1e8") + box(2, 4, 2, 5, 8, 8, "#4aa3df")
                 + [(3, 3, 9, "#f4f1e8"), (3, 4, 9, "#f4f1e8")], True),
    "cap-orange": (work_cap("#e8731a", "#2b2b30"), True),
    "hiker-hat": (box(0, 6, 1, 6, 7, 7, "#6f7a3a") + box(2, 4, 2, 5, 8, 8, "#56602c") + [(5, 3, 8, "#d92b3a"), (5, 3, 9, "#d92b3a")], True),
    "candle-wreath": (candle_wreath(), False),
    "church-hat": (church_hat(), True),
    "pilgrim-hat": (pilgrim_hat(), True),
    "princely-cap": (princely_cap(), True),
}


def head_at(f):
    """Where the head is, found from the eyes (wings or a tall hat can't fool it): his eyes sit 2 below the crown of hair,
    the left eye at x2 on his man (x3 on his priests). Returns (crown layer, sideways shift)."""
    eyes = [(x, z) for x, _, z, c in f if c == "#0066ff"]
    return max(z for _, z in eyes) + 2, min(x for x, _ in eyes) - 2


def hat_on(f, hat, lift=0):
    """The hat's voxels placed on this frame's head (lift: that many voxels higher, sitting on the hair)."""
    top, dx = head_at(f)
    return {(x + dx, y, z + top - 7 + lift): c for x, y, z, c in HATS[hat][0]}


def put_hat(frames, hat, lift=0):
    """A cap hat replaces the whole top layer (his crown of hair, gray or not); a lifted hat sits on top of it."""
    cap, out = HATS[hat][1] and not lift, []
    for f in frames:
        (top, dx), hv = head_at(f), hat_on(f, hat, lift)
        keep = [v for v in f if v[:3] not in hv and not (cap and v[2] == top and dx + 1 <= v[0] <= dx + 5)]
        out.append(keep + [(*k, c) for k, c in hv.items()])
    return out


def with_hat(maker, hat):
    head_b, kids, pal, frames = maker()
    return head_b, kids, pal, put_hat(frames, hat)


def hat_alone(hat):
    """The hat by itself, moving like his man's head on idle, for his Drawings checklist."""
    head_b, kids, pal, man = read("man-idle")
    return head_b, kids, pal, [[(*k, c) for k, c in hat_on(f, hat).items()] for f in man]


def monk_free(name):
    """His man (or bearded man) as he is, without the inside color."""
    head_b, kids, pal, frames = read(name)
    return head_b, kids, pal, [[v for v in f if v[3] != INSIDE] for f in frames]


def mary_idle(pose="idle"):
    """His woman as the Theotokos: the hair becomes a deep red veil with gold stars on the forehead and both shoulders,
    the dress blue. pose: idle, walk or kneel (his woman's own frames)."""
    head_b, kids, pal, woman = read(f"woman-{pose}")
    VEIL, STAR, DRESS_B, BELT_B = "#7b2333", "#ffd75e", "#2a4f8f", "#203d70"
    out = []
    for f in woman:
        top = max(z for _, _, z, _ in f)
        stars = {(3, 2, top), (1, 2, top - 4), (5, 2, top - 4)}
        out.append([(x, y, z, (STAR if (x, y, z) in stars else VEIL) if c == HAIR else DRESS_B if c in (DRESS, SHOES) else BELT_B if c == BELT else c)
                    for x, y, z, c in f if c != INSIDE])
    return head_b, kids, pal, out


def shepherd_idle(pose="idle"):
    """His man with a head cloth: the hair becomes cloth, with a brown cord around the head, falling over the shoulders
    and down the back. pose: idle, walk or kneel (his man's own frames)."""
    head_b, kids, pal, man = read(f"man-{pose}")
    CLOTH, BAND = "#e6d8b5", "#6b4a2b"
    out = []
    for f in man:
        top = max(z for _, _, z, _ in f)
        v = {(x, y, z): (BAND if z == top - 1 else CLOTH) if c == HAIR else c for x, y, z, c in f if c != INSIDE}
        if pose == "kneel": v = {k: c for k, c in v.items() if k[1] >= 2 or c == "#cccc99" or k[2] < top - 4}
        for x in (1, 5):
            for y in (2, 3, 4): v[(x, y, top - 4)] = CLOTH  # over the shoulders
        for x in range(1, 6):
            for z in (top - 4, top - 3): v[(x, 5, z)] = CLOTH  # down the back
        for x in (1, 5): v.setdefault((x, 4, top - 3), CLOTH)  # no hole behind his ear
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


# ---- Clergy clothes: the monk's robe body (his woman's dress, his man's head), colored row by row from the hem up
# (z0 hem, z1 the belt row with the hands, z2, z3 the shoulders). The body stays still on idle; the head drops onto z3
# on frame 2, as in his priest (whose collar on z3 shows on frame 1 only). Chest pieces: {(x, y, z): color}.
CASSOCK, SURPLICE, CARDINAL, POPE, POPE_CAPE = "#151518", "#f4f1e8", "#b3141f", "#f7f5ee", "#e9e3d2"


def clergy(rows, belt, trim=None, chest={}, beard=False, pose="idle"):
    head_b, kids, pal, frames = monk(DRESS, None, BELT, beard, pose)
    out = []
    for f in frames:
        top = 4 - (7 - max(z for _, _, z, _ in f))  # the head's lowest layer
        v, chest_now = {}, {k: c for k, c in chest.items() if k[2] < top}
        for x, y, z, c in f:
            # walking and kneeling bodies are shorter: color them from the shoulders down (the hem stays the hem)
            if c == DRESS: c = trim if trim and (x, y) == (3, 3) else rows[z if pose == "idle" or z == 0 else min(3, z + 4 - top)]
            elif c == BELT: c = belt
            v[(x, y, z)] = c
        v.update(chest_now)
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def recolor_top(name, fn):
    """One of his vestment priests, with fn(x, y, z, c, top) changing colors (top: the head's lowest layer)."""
    head_b, kids, pal, frames = read(name)
    out = []
    for f in frames:
        top = 4 - (7 - max(z for _, _, z, _ in f))
        out.append([(x, y, z, fn(x, y, z, c, top)) for x, y, z, c in f if c != INSIDE])
    return head_b, kids, pal, out


STOLE = ("#ffff00", "#ffff33")  # his stole is one or the other on different frames


# Shoulder pieces follow the shoulders: on idle frame 2 the head covers z3, so the shoulders showing are one lower.
def pallium(x, y, z, c, top):  # the Pope's: a white band on the shoulders (over his stole) and down the front, black cross
    if c in STOLE and (z == top - 1 or (x, y, z) == (4, 3, top - 2)): return SURPLICE
    if (x, y, z) == (4, 3, top - 3) and z >= 1: return CASSOCK
    return c


def omophorion(x, y, z, c, top):  # the Eastern bishop's: white over the shoulders and across the chest under the beard,
    vest = ("#ffcc66", "#ffff33", "#000011")  # with red crosses on the shoulders and the front
    if c in vest and z == top - 1: return "#a3121c" if (x, y) in ((2, 3), (6, 3)) else SURPLICE
    if c in vest and y == 2 and z == top - 2: return "#a3121c" if x == 4 else SURPLICE
    return c


def clothes(kind, color):
    """Everyday: black cassock with colored buttons and sash, gold cross. Choir: colored cassock, white rochet, colored cape."""
    if kind == "everyday": return clergy([CASSOCK] * 4, color, trim=color, chest=CROSS)
    return clergy([color, SURPLICE, color, color], SURPLICE, chest=CROSS)


CROSS = {(3, 3, 2): GOLD}  # pectoral cross, mid-chest (shows on both frames)
COLLAR = {(3, 3, 3): "#ffffff"}  # his priest's collar spot


# ---- Nativity
def jesus_idle():
    """Jesus as the icons show him: his bearded man in a long robe, a red tunic under a blue mantle, a gold belt, and the
    halo behind his head. Skin and hair stay his markers (each lesson picks them)."""
    h, k, p, f = clergy(["#9a2a2a", "#9a2a2a", "#2f5fae", "#2f5fae"], "#c9a640", beard=True)
    return h, k, p, put_hat(f, "halo")


def jesus_walk():
    """Jesus walking: the same robe, mantle and halo on his walking bearded man."""
    h, k, p, f = clergy(["#9a2a2a", "#9a2a2a", "#2f5fae", "#2f5fae"], "#c9a640", beard=True, pose="walk")
    return h, k, p, put_hat(f, "halo")


def joseph_idle(pose="idle"):
    """His bearded man in a long robe (the monk's body): green tunic, ochre mantle over the shoulders, brown belt."""
    return clergy(["#3f6b4a", "#3f6b4a", "#b8863b", "#b8863b"], "#5a3b26", beard=True, pose=pose)


SWADDLE, BAND = "#f4f1e8", "#c9b37e"


def baby_idle():
    """His boy's head (frame 1, as it is) on a small swaddled bundle: the head is 1 lower than a child's, the bundle 2 high.
    Both frames the same (a baby holds still)."""
    head_b, kids, pal, boy = read("child-idle")
    f = max(boy, key=lambda f: max(z for _, _, z, _ in f))
    head = [(x, y, z - 1, c) for x, y, z, c in f if z >= 3 and c != INSIDE]
    bundle = box(2, 4, 3, 4, 0, 0, SWADDLE) + box(2, 4, 3, 4, 1, 1, BAND)
    return head_b, kids, pal, [head + bundle for _ in boy]


def baby_lying_idle():
    """The baby lying on his back (for the manger): turned so his face looks up, nothing else changed."""
    head_b, kids, pal, frames = baby_idle()
    f = frames[0]
    ymax = max(y for _, y, _, _ in f)
    lying = [(x, z + 1, ymax - y, c) for x, y, z, c in f]  # front (low y) becomes the top; head toward the back
    return head_b, kids, pal, [lying for _ in frames]


def double(frames):
    """Twice the size (16 × 16 × 16): every voxel becomes 2 × 2 × 2, so his style stays exactly the same."""
    return [[(2 * x + i, 2 * y + j, 2 * z + k, c) for x, y, z, c in f for i in (0, 1) for j in (0, 1) for k in (0, 1)] for f in frames]


def holding_baby(maker, sleeve):
    """A grown-up at double size holding the baby (normal size) in front, across both arms: the arms (sleeves, then
    hands) reach forward from where his hands are; the baby lies sideways in them, face to the front."""
    head_b, kids, pal, frames = maker()
    _, _, _, baby = baby_idle()
    b = baby[0]
    cradle = [(4 + z, y - 2, 2 + (5 - x), c) for x, y, z, c in b]  # turned on his side: head to one side, face front
    out = []
    for f in double(frames):
        v = {(x, y, z): (sleeve if c == "#cccc99" and z <= 3 else c) for x, y, z, c in f}  # his hands become sleeves
        for x in (2, 3, 10, 11):
            for z in (2, 3):
                for y in (4, 5): v[(x, y, z)] = sleeve
                for y in (2, 3): v[(x, y, z)] = "#cccc99"  # hands (his skin marker)
        v.update({(x, y, z): c for x, y, z, c in cradle})
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


# ---- Advent
GRAY = ("#aaaaaa", "#777777")  # his grandparents' painted gray hair


def robe_with(heads, rows, belt, beard=None, chest={}):
    """The robe body (his woman's dress) under any of his heads (frames of a character, matched by the head drop).
    beard: a color for his bearded man's 3 beard voxels under the chin."""
    head_b, kids, pal, woman = read("woman-idle")
    drop = lambda f: 7 - max(z for _, _, z, _ in f)
    out = []
    for w in woman:
        dz = drop(w)
        top = 4 - dz
        h = next(f for f in heads if drop(f) == dz)
        v = {(x, y, z): (rows[z] if c in (DRESS, SHOES) else belt if c == BELT else c)
             for x, y, z, c in w if z < top and c not in (HAIR, INSIDE)}
        v.update({(x, y, z): c for x, y, z, c in h if z >= top and c != INSIDE})
        if beard: v.update({(x, 2, top - 1): beard for x in (2, 3, 4)})
        v.update({k: c for k, c in chest.items() if k[2] < top})
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def holding(frames, things):
    """Add a held thing (voxels that stay put: the body doesn't move on idle)."""
    return [f + [t for t in things if t[:3] not in {v[:3] for v in f}] for f in frames]


PARCHMENT, ROD = "#efe3c2", "#7a5230"
SCROLL = [(x, 2, 1, PARCHMENT) for x in (2, 3, 4)] + [(1, 2, 1, ROD), (5, 2, 1, ROD)]  # held in both hands (Zechariah's old one)


def isaiah_idle():
    """The prophet: his old man with a gray beard, a long robe (deep blue tunic, red mantle), holding an open scroll out
    in front of him: his hands, at his sides, come forward one voxel to hold it (his old scroll, rods at the ends)."""
    h, k, p, f = robe_with(old_man_idle()[3], ["#2a3f7a", "#2a3f7a", "#9a2a2a", "#9a2a2a"], "#5a3b26", beard="#aaaaaa")
    out = []
    for fr in f:
        v = {(x, y, z): c for x, y, z, c in fr}
        hands = [(x, y, z) for (x, y, z), c in v.items() if c == "#cccc99" and z == 1 and x in (1, 5)]
        for x, y, z in hands: v[(x, y - 1, z)] = "#cccc99"  # each hand reaches one forward, still joined to the arm
        y0 = min(y for x, y, z in hands) - 2
        v.update({(x, y0, 1): c for x, _, _, c in SCROLL})  # the scroll just in front of the hands
        out.append([(x, y - y0, z, c) for (x, y, z), c in v.items()] if y0 < 0 else [(*k2, c) for k2, c in v.items()])
    return h, k, p, out


def zechariah_idle():
    """The priest of the Temple: his old man with a gray beard, white linen robe, a blue, purple and red sash, turban."""
    h, k, p, f = robe_with(old_man_idle()[3], ["#f4f1e8"] * 4, "#6b2a7a", beard="#aaaaaa")
    f = [[(x, y, z, "#2f5fae" if (c == "#6b2a7a" and x == 2) else RED if (c == "#6b2a7a" and x == 4) else c) for x, y, z, c in fr] for fr in f]
    return h, k, p, put_hat(f, "turban")


def elizabeth_idle():
    """His old woman (the grandmother's head on his plain standing woman): her gray hair under a cream veil, a plum dress."""
    head_b, kids, pal, gm = old_woman_idle()
    recolor = lambda c: "#e6d8b5" if c in GRAY or c == HAIR else "#6e3f63" if c in (DRESS, SHOES) else "#4a2a42" if c == BELT else c
    return head_b, kids, pal, [[(x, y, z, recolor(c)) for x, y, z, c in f if c != INSIDE] for f in gm]


def john_baptist_idle():
    """His bearded man in camel hair (his shirt), a leather belt, sandals, and a reed cross by his right hand."""
    head_b, kids, pal, man = read("man-beard-idle")
    out = []
    for f in man:
        v = []
        for x, y, z, c in f:
            if c == INSIDE: continue
            if c == "#ffcc99": c = "#5a3b26" if z == 1 and y == 3 and 2 <= x <= 4 else "#a07a48"
            if c == "#ffcccc": c = "#6b4a2b"
            v.append((x, y, z, c))
        out.append(v)
    # one voxel of air between the reed and his head, so it turns without touching (his note, Dec 21); the hand reaches out to it
    reed = [(7, 3, z, "#8a6a3a") for z in range(0, 8)] + [(7, 2, 6, "#8a6a3a"), (7, 4, 6, "#8a6a3a"), (6, 3, 1, SKIN)]
    return head_b, kids, pal, holding(out, reed)


LILY = [(7, 3, z, "#3f7a3a") for z in range(1, 5)] + [(7, 3, 5, "#fbf8ee"), (7, 2, 5, "#fbf8ee"), (8, 3, 5, "#fbf8ee"), (7, 3, 6, "#fbf8ee"), (7, 2, 6, GOLD)]


def angel_with(thing, **robe):
    """A named angel with the halo holding something in his hand: his own one-hand hold (his ask, Dec 20, 2026: the
    thing is in the hand, not beside it). thing(hx, hy, hz, top) gives the voxels for a hand at (hx, hy, hz)."""
    h, k, p, woman = read("woman-idle")
    posed, hands = hold_one(woman)
    _, _, _, f = angel_idle(frames=posed, **robe)
    f = put_hat(f, "halo")
    out = []
    for fr, (hx, hy, hz) in zip(f, hands):
        have = {v[:3] for v in fr}
        out.append(fr + [t for t in thing(hx + 1, hy, hz, max(z for _, _, z, _ in fr)) if t[:3] not in have])
    return h, k, p, out


def michael_idle():
    """Saint Michael (made Dec 20, 2026, for him to look at): the angel with the halo, a red tunic under gold armor on the
    chest, a sword held up in his hand."""
    sword = lambda x, y, z, top: [(x, y - 1, z - 1, "#6b4226"), (x, y - 1, z, "#6b4226"), (x - 1, y - 1, z + 1, GOLD), (x, y - 1, z + 1, GOLD), (x + 1, y - 1, z + 1, GOLD)] + \
        [(x, y - 1, zz, "#dfe4ec") for zz in range(z + 2, z + 7)]
    return angel_with(sword, dress="#a32a2a", sash="#6b4226", top="#d4a83a")


def raphael_idle():
    """Saint Raphael (made Dec 20, 2026, for him to look at): the angel with the halo in a traveler's green robe with a
    gold sash, a tall walking staff with a crook in his hand (the Book of Tobit). The staff stands on the ground and stays put."""
    crook = lambda x, y, z, top: [(x, y - 1, zz, ROD) for zz in range(0, 9)] + [(x - 1, y - 1, 8, ROD), (x - 2, y - 1, 8, ROD), (x - 2, y - 1, 7, ROD)]  # a crook bent outward at the top (his ask; forward would leave his grid)
    return angel_with(crook, dress="#3f7a5a")


def gabriel_idle():
    """The archangel: the angel with the halo behind, holding a white lily."""
    h, k, p, f = angel_idle()
    return h, k, p, holding(put_hat(f, "halo"), LILY)


def lying(maker):
    """Any of his characters lying on his back, face up (asleep): turned 90 degrees (his idea). Frame 1 only, on both
    frames (someone asleep holds still).
    His rule (picked Dec 20, 2026, after three tries): ONLY THE FRONT. Everything behind the chest plane is deleted (the
    back of the head, back hair, a veil's tail, the few back voxels of the shirt), so the body lies flat on the bed and
    the front is exactly his standing front. Nothing is ever moved toward the front and nothing is added: resting each
    column on the ground pushed bumps up through the shirt, and filling in underneath looked like two people stacked."""
    head_b, kids, pal, frames = maker()
    f = [v for v in max(frames, key=lambda f: max(z for _, _, z, _ in f)) if v[3] != INSIDE]
    top = max(z for _, _, z, _ in f)
    front = {}
    for x, y, z, _ in f:
        if z < top - 3: front[(x, z)] = min(y, front.get((x, z), 99))  # below the head: where each column's front is
    chest = max(set(front.values()), key=list(front.values()).count)
    down = [(x, z, chest - y, c) for x, y, z, c in f if y <= chest]
    return head_b, kids, pal, [down for _ in frames]


WING, WING_EDGE = "#fbf8ee", "#e6d39a"


def hold_one(frames, body="woman"):
    """His own one-hand hold (frame 12 of <body>-poses) put on idle frames: what his pose changed from his standing
    frame is done to each frame at its own height, so the figure still bobs. Returns the frames and, for each, where
    the holding hand is (his #00ff00 voxel, painted skin)."""
    _, _, _, ps = read(body + "-poses")
    base, posed = {v[:3]: v[3] for v in ps[0] if v[3] != INSIDE}, {v[:3]: v[3] for v in ps[11] if v[3] != INSIDE}
    t0 = max(z for _, _, z in base)
    add = {k: c for k, c in posed.items() if base.get(k) != c}
    gone = [k for k in base if k not in posed]
    out, hands = [], []
    for f in frames:
        dz = max(z for _, _, z, _ in f) - t0
        v = {(x, y, z): c for x, y, z, c in f}
        for x, y, z in gone: v.pop((x, y, z + dz), None)
        for (x, y, z), c in add.items():
            if c.lower() == "#00ff00": hands.append((x, y, z + dz)); c = "#cccc99"
            v[(x, y, z + dz)] = c
        out.append([(*k, c) for k, c in v.items()])
    return out, hands


def angel_idle(pose=None, dress=None, sash=None, top=None, frames=None):
    """His woman in a white robe with a gold sash, and two wings behind the shoulders (shifted 1 to the right to make
    room for the left wing). pose: one of his own prayer poses, or "together" (hands joined on the chest) from
    PRAYER_POSES (his note, Dec 20, 2026: angels keep their hands in prayer)."""
    head_b, kids, pal, woman = read("woman-idle")
    if frames: woman = frames
    if pose: woman = pray(woman, pose) if pose in PRAYER_POSES else his_pray(woman, pose, bob=True)
    out = []
    for f in woman:
        v = {(x + 1, y, z): ((top if top and c == DRESS and z >= 2 else dress or SURPLICE) if c in (DRESS, SHOES) else (sash or GOLD) if c == BELT else c)
             for x, y, z, c in f if c != INSIDE}   # dress / sash / top: another robe, sash and chest (armor) color for a named angel
        ex = [x for (x, _, _), c in v.items() if c == "#0066ff"]
        off = (min(ex) + max(ex)) // 2 - 4                      # a pose with the arms out moves the body over: the wings follow it
        shape = {6: (0, 1), 5: (0, 1, 2), 4: (0, 1, 2), 3: (1, 2), 2: (1,)}
        for z, xs in shape.items():
            for x in xs:
                for wx in (x + off, 8 - x + off):
                    v[(wx, 6, z)] = WING_EDGE if x == 0 or z == 2 else WING
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def augustine_idle():
    """A bishop of the first centuries, as the icons show the early Fathers (Augustine, Nicholas, Basil): his Eastern
    priest's phelonion (the old bell-shaped vestment both East and West wore), the bishop's white omophorion with red
    crosses, no mitre (it came centuries later), bare head with the halo of a saint."""
    def omo(x, y, z, c, top):  # the omophorion all white on the shoulders (his idle frames show them at different
        if c == "#000011" and z >= top + 3: return HAIR  # early bishop: bare head (halo sits over hair) instead of black hat
        if c in ("#ffcc66", "#ffff33", "#000011") and z == top - 1: return SURPLICE  # depths), a red cross on the chest
        c = omophorion(x, y, z, c, top)
        return "#ffcc66" if c == "#ffff33" else c  # stole the same color as the vestment, so his idle doesn't flash yellow
    def made():
        h, k, p, f = recolor_top("east-priest-phelonion-idle", omo)
        return h, k, p, [f[0], f[1], f[0]]  # his third idle frame puts a black cap on: the bishop keeps his bare head
    return with_hat(made, "halo")


BRUSH, TUFT = "#7a5230", "#d9c68a"


def east_priest_sprinkle():
    """His Eastern priest (phelonion) blessing with holy water: his right hand raised with the sprinkler (a wooden handle
    and a straw tuft) up when his head is up, flicked forward and down when it drops (his own idle frames)."""
    head_b, kids, pal, frames = read("east-priest-phelonion-idle")
    out = []
    for f in frames:
        top = 4 - (7 - max(z for _, _, z, _ in f))  # the head's lowest layer
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE and not (x == 2 and c == "#cccc99" and z < top)}  # his right hand leaves his side
        up = max(z for _, _, z, _ in f) == 7  # his idle frame where the head is up: the hand is up too
        if up:
            v.update({(1, 3, top - 1): "#ffcc66", (1, 3, top): "#cccc99", (1, 3, top + 1): BRUSH, (1, 3, top + 2): BRUSH, (1, 3, top + 3): TUFT, (1, 2, top + 3): TUFT})
        else:
            v.update({(1, 3, top - 1): "#ffcc66", (1, 2, top - 1): "#ffcc66", (1, 1, top - 1): "#cccc99", (1, 0, top - 1): BRUSH, (1, 0, top - 2): TUFT})
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def priest_mass_arm(act="sprinkle"):
    """His priest in the chasuble with his right arm at work (his note, Dec 26: "on baptism and holy water sprinkling the priest hands
    don't move at all"). sprinkle: the sprinkler up, then flicked down, as his Eastern priest does. pour: the hand out in front, a little
    silver shell in it, tipped as his head comes down."""
    head_b, kids, pal, frames = read("priest-mass-idle")
    out, SHELL = [], "#c8d0da"
    for f in frames:
        top, up = 4 - (7 - max(z for _, _, z, _ in f)), max(z for _, _, z, _ in f) == 7
        cells = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        sleeve = cells.get((2, 3, 2), "#eeeeee")
        v = {k: c for k, c in cells.items() if not (k[0] == 2 and k[1] == 3 and k[2] < top)}  # his right arm leaves his side
        if act == "pour":
            v.update({(2, 3, top - 1): sleeve, (2, 2, top - 1): sleeve, (2, 1, top - 1): "#cccc99", (2, 0, top - 1): SHELL})
            if up: v[(2, 0, top)] = SHELL
        elif up:
            v.update({(1, 3, top - 1): sleeve, (1, 3, top): "#cccc99", (1, 3, top + 1): BRUSH, (1, 3, top + 2): BRUSH, (1, 3, top + 3): TUFT, (1, 2, top + 3): TUFT})
        else:
            v.update({(1, 3, top - 1): sleeve, (1, 2, top - 1): sleeve, (1, 1, top - 1): "#cccc99", (1, 0, top - 1): BRUSH, (1, 0, top - 2): TUFT})
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def priest_mass_orans():
    """His priest in the chasuble praying at the altar, in his own "arms out" prayer pose (man-pray.vox)."""
    head_b, kids, pal, frames = read("priest-mass-idle")
    _, _, _, man = read("man-idle")
    eye = lambda f: min(x for x, _, _, c in f if c == "#0066ff")
    sx = eye(frames[0]) - eye(man[0])  # his priest stands a voxel over from his man: lined up for the pose
    frames = [[(x - sx, y, z, c) for x, y, z, c in f if c != INSIDE] for f in frames]
    out = []
    for f in his_pray(frames, "out"):  # his note (Dec 19): the arms one voxel lower on the priest, at the shoulders under his head
        lo, hi = min(x for x, _, _, c in f if c == "#255359"), max(x for x, _, _, c in f if c == "#255359")
        neck = min(z for _, _, z, c in f if c == "#0066ff") - 1
        v = {(x, y, neck - 1 if x < lo or x > hi else z): c for x, y, z, c in f}
        sleeve = v[(lo - 1, 3, neck - 1)]
        for x in range(lo, hi + 1): v.setdefault((x, 3, neck - 1), sleeve)  # the sleeves join his shoulders
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def gardener_double(pose="idle"):
    """Sister Double Harvest: Marian blue nun carrying a woven harvest basket in front."""
    head_b, kids, pal, frames = nun("#eeeeee", "#111111", "#2e5fa8", "#d8c7a0", pose=pose)
    out = []
    for f in frames:
        v = {}
        for x, y, z, c in f:
            if z == 1 and x in (1, 5) and c == "#cccc99":
                if y == 3: v[(x, y, z)] = "#2e5fa8"
                continue
            v[(x, y, z)] = c
        for x in (1, 5):
            v[(x, 3, 2)] = "#2e5fa8"
            v[(x, 2, 1)] = "#cccc99"
        for x in (2, 3, 4):
            for y in (0, 1):
                v[(x, y, 1)] = "#c99449"
        v[(2, 1, 2)] = "#df2935"
        v[(3, 0, 2)] = "#f59e0b"
        v[(4, 1, 2)] = "#50b058"
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def with_beard(frames):
    """His bearded man's beard (hair color on the 3 voxels under the face, from eye to eye: what man-beard-idle adds to
    man-idle) on any of his man's frames, found by the eyes. A frame with the eyes hidden (peek) uses the last one seen,
    moved with the top of the head."""
    out, last = [], None
    for f in frames:
        eyes = [(x, y, z) for x, y, z, c in f if c == "#0066ff"]
        top = max(z for _, _, z, _ in f)
        if eyes:
            xs, ys, ez = [e[0] for e in eyes], [e[1] for e in eyes], max(e[2] for e in eyes)
            spot = (range(min(xs), max(xs) + 1), min(ys), ez - 2); last = (spot, top)
        elif last:
            (rx, y, z), t = last; spot = (rx, y, z + top - t)
        else:
            out.append(f); continue
        rx, y, z = spot
        v = {(a, b, c): col for a, b, c, col in f}
        for x in rx: v[(x, y, z)] = HAIR
        out.append([(*k, c) for k, c in v.items()])
    return out


def old_man_poses():
    """His man's 12 poses (man-poses) with the grandfather head, the same swap as old-man-idle: the old man of the
    lessons can reach, hold and kneel. Only the head's columns (x 1-5) are swapped, so a raised arm stays."""
    h, k, p, man = read("man-poses")
    _, _, _, gp = read("grandfather-idle")
    head = [(x, y, z, c) for x, y, z, c in gp[0] if z >= 4 and y >= 2 and c != INSIDE]
    out = []
    for f in man:
        dz = 7 - max(z for _, _, z, _ in f)
        body = [v for v in f if (v[2] < 4 - dz or v[1] < 2 or not 1 <= v[0] <= 5) and v[3] != INSIDE]
        out.append(body + [(x, y, z - dz, c) for x, y, z, c in head])
    return h, k, p, out


def man_beard_poses():
    """His man's 12 poses (man-poses) with his bearded man's beard: the dad of the lessons and the diorama."""
    h, k, p, f = read("man-poses")
    return h, k, p, with_beard(f)


def gardener_patient(pose="idle"):
    """Brother Patient: older monk with grandfather's balding gray head on a warm brown monk habit."""
    head_b, kids, pal, frames = monk("#6b4a2a", "#6b4a2a", "#d8c7a0", pose=pose)
    _, _, _, gp = read("grandfather-idle")
    head = [(x, y, z, c) for x, y, z, c in gp[0] if z >= 4 and y >= 2 and c != INSIDE]
    out = []
    for f in frames:
        dz = 7 - max(z for _, _, z, _ in f)
        body = [v for v in f if (v[2] < 4 - dz or v[1] < 2)]
        out.append(body + [(x, y, z - dz, c) for x, y, z, c in head])
    return head_b, kids, pal, out


def gardener_green(pose="idle"):
    """Sister Green Thumb: plum habit, white coif, black veil, green apron, and a sprout on her coif."""
    head_b, kids, pal, frames = nun("#eeeeee", "#111111", "#6b3fa0", "#d8c7a0", pose=pose)
    out = []
    for f in frames:
        top_z = max(z for _, _, z, _ in f)
        v = {(x, y, z): ("#3d8c4a" if (y == 3 and 2 <= x <= 4 and z in (0, 1, 2)) else c) for x, y, z, c in f}
        v[(5, 1, top_z)] = "#50b058"
        v[(6, 2, top_z)] = "#73cf58"
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


SKIN, SHIRT, SHOES, EYE = "#cccc99", "#ffcc99", "#ffcccc", "#0066ff"


def visitor(base, pose, colors, hat=None, add=None):
    """One of Mass Porter's visitors: his base character with marker colors swapped (`colors`: marker → color, or a
    function of x, y, z) and things added by `add(v, T, i)` (v: the frame's voxels, T: the crown's layer, i: the frame).
    The game looks down from high behind the porter, so what tells a visitor apart sits on the head, over it, or at
    x 0 and 6–7 beside it (never in front of the belly: the head hides that). Hair, skin and eyes stay markers."""
    head_b, kids, pal, frames = read(f"{base}-{pose}")
    out = []
    for i, f in enumerate(frames):
        v = {}
        for x, y, z, c in f:
            if c == INSIDE: continue
            k = colors.get(c)
            v[(x, y, z)] = (k(x, y, z) if callable(k) else k) if k else c
        if add: add(v, head_at(f)[0], i)
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, put_hat(out, hat) if hat else out


def _no_hand(v, right):
    for k in [k for k, c in v.items() if c == SKIN and k[2] == 1 and (k[0] >= 4 if right else k[0] <= 2)]: del v[k]


def _arm_up(v, x, y, z0, z1, sleeve, n=2):
    """A raised arm: n voxels of sleeve, then skin up to the hand."""
    for z in range(z0, z1 + 1): v[(x, y, z)] = sleeve if z - z0 < n else SKIN


def _step_back(frames):
    """The whole character 1 voxel back, so something held out in front (y -1) fits and clears the chin."""
    return [[(x, y + 1, z, c) for x, y, z, c in f] for f in frames]


def porter_pizza(pose="idle"):
    """Pizza delivery: red uniform and cap, holding a wide pizza box out in front (his note, Dec 18: "I liked the pizza
    box in the front"). It sits at chest height, clear of his chin, so it still shows from the game's high camera: for
    that the whole man stands 1 voxel back. (An open box over his head was tried and dropped.)"""
    red, tan = "#c8262f", "#e5c998"
    def add(v, T, i):
        _no_hand(v, True); _no_hand(v, False)
        z = T - 4
        for x in range(1, 6):
            for y in range(-1, 2): v[(x, y, z)] = tan; v[(x, y, z - 1)] = "#cfae78"
        for x, y in ((3, -1), (2, 0), (4, 0), (3, 1)): v[(x, y, z)] = red  # the shop's mark on the lid
        v[(3, 0, z)] = "#f2c94c"
        for x in (1, 5): v[(x, 2, z)] = red; v[(x, 2, z - 1)] = SKIN
    head_b, kids, pal, frames = visitor("man", pose, {SHIRT: lambda x, y, z: "#f4f1e8" if (2 <= x <= 4 and y == 3 and z <= 2) else red, SHOES: "#1b1410"}, "cap-red", add)
    return head_b, kids, pal, _step_back(frames)


def porter_repair(pose="idle"):
    """Handyman: yellow hard hat, blue overalls, a wrench held up high and a red toolbox at his side."""
    def add(v, T, i):
        _no_hand(v, True)
        _arm_up(v, 6, 3, T - 4, T - 1, "#d6a360")
        for z in (T, T + 1): v[(6, 3, z)] = "#9ea6b2"
        for y in (2, 4): v[(6, y, T + 2)] = "#9ea6b2"; v[(6, y, T + 3)] = "#c9cfd8"
        v[(6, 3, T + 2)] = "#9ea6b2"
        for y in (2, 3, 4):
            for z in (1, 2): v[(0, y, z)] = "#c8262f"
        v[(0, 3, 3)] = "#9ea6b2"; v[(0, 2, 2)] = "#f2c21a"
    return visitor("man", pose, {SHIRT: lambda x, y, z: "#2e5fa8" if (2 <= x <= 4 and z <= 2) else "#d6a360", SHOES: "#4a3122"}, "hard-hat", add)


RAINBOW = ["#d92626", "#f08a1c", "#f2c94c", "#3aa655", "#2e7fd0", "#8a4fc0", "#e0559a"]


def porter_clown(pose="idle"):
    """Birthday clown: a big rainbow wig, a red nose that sticks out, a ruffled collar (no balloon: his note, Dec 18)."""
    def add(v, T, i):
        for (x, y, z), c in list(v.items()):
            if c == HAIR: v[(x, y, z)] = RAINBOW[x]
        for x in (0, 6):  # the wig puffs out at the sides and on top
            for y in (3, 4, 5):
                for z in (T - 3, T - 2, T - 1): v[(x, y, z)] = RAINBOW[x]
        for x in range(1, 6):
            for y in range(3, 6): v[(x, y, T + 1)] = RAINBOW[x]
            for z in (T - 2, T - 1): v[(x, 6, z)] = RAINBOW[x]
        v[(3, 1, T - 3)] = "#e01e26"
        for x in (2, 3, 4): v[(x, 2, T - 4)] = "#f7f5ee"
    return visitor("man", pose, {SHIRT: lambda x, y, z: "#2e5fa8" if x in (1, 5) else "#f2c94c", SHOES: "#d92626"}, None, add)


def porter_visitor(who, pose="idle"):
    """The Mass Porter visitors who had no character of their own (Dec 18, 2026)."""
    if who == "peddler":  # straw hat, a pack frame with pots swinging over his head and one at each side
        def add(v, T, i):
            for x in range(1, 6):
                for z in range(1, T - 3): v[(x, 5, z)] = "#7a5230"
            for z in range(1, T + 4): v[(3, 6, z)] = "#5a3a20"
            for x in range(0, 7): v[(x, 6, T + 3)] = "#5a3a20"
            sw = i % 2
            for x, c in ((0, "#c8793a"), (6, "#4a78b8")):
                v[(x, 6 - (sw if x == 0 else 1 - sw), T + 2)] = c; v[(x, 6, T + 2)] = c; v[(x, 6, T + 1)] = c
            v[(0, 3, 2)] = "#c8793a"; v[(0, 4, 2)] = "#c8793a"; v[(6, 3, 2)] = "#d8dce2"; v[(6, 4, 2)] = "#d8dce2"
        return visitor("man", pose, {SHIRT: lambda x, y, z: "#8a5a34" if x in (1, 5) or z == 1 else "#d8c7a0", SHOES: "#4a3122"}, "straw-hat", add)
    if who == "tourist":  # sun hat, bright shirt, a map held up
        def add(v, T, i):
            _no_hand(v, True)
            _arm_up(v, 6, 2, T - 4, T - 3, "#2aa5a0", 1)
            for x in (5, 6, 7):
                for z in (T - 2, T - 1, T): v[(x, 1, z)] = "#f4f1e8"
            v[(6, 1, T - 1)] = "#3aa655"; v[(5, 1, T)] = "#7ec0ee"; v[(7, 1, T - 2)] = "#e8504a"
        return visitor("woman", pose, {DRESS: "#2aa5a0", BELT: "#f6e27a"}, "sun-hat", add)
    if who == "juggler":  # three balls in the air, both hands up, a two-colored suit
        def add(v, T, i):
            _no_hand(v, True); _no_hand(v, False)
            v[(0, 2, T - 3)] = SKIN; v[(6, 2, T - 3)] = SKIN
            balls = (((0, T + 1), (3, T + 4), (6, T + 2)), ((0, T + 3), (3, T + 2), (6, T)))[i % 2]
            for (x, z), c in zip(balls, ("#e01e26", "#f2c21a", "#2e7fd0")):
                for dx in (0, 1) if x < 6 else (0, -1):
                    for dy in (0, 1):
                        for dz in (0, 1): v[(x + dx, 2 + dy, z + dz)] = c
        return visitor("woman", pose, {DRESS: lambda x, y, z: "#8a4fc0" if x <= 3 else "#f2c21a", BELT: lambda x, y, z: "#f2c21a" if x <= 3 else "#8a4fc0"}, None, add)
    if who == "jogger":  # sweatband, bright vest, bare arms, shorts
        def add(v, T, i):
            for (x, y, z), c in list(v.items()):
                if c == HAIR and z == T - 1 and (x in (1, 5) or y in (2, 5)): v[(x, y, z)] = "#f4f1e8"
            for x in range(1, 6): v[(x, 2, T - 1)] = "#f4f1e8"
            v[(3, 3, T - 5)] = "#f4f1e8"
        return visitor("man", pose, {SHIRT: lambda x, y, z: SKIN if x in (1, 5) else ("#2e5fa8" if z == 1 else "#c8f03c"), SHOES: "#f4f1e8"}, None, add)
    if who == "vacuum":  # gray hat, brown suit, the vacuum cleaner standing beside him
        def add(v, T, i):
            for x in (6, 7):
                for y in (2, 3, 4):
                    for z in (0, 1): v[(x, y, z)] = "#d92b3a"
            v[(6, 2, 0)] = "#2b2b30"; v[(7, 2, 0)] = "#2b2b30"; v[(7, 3, 1)] = "#f2c21a"
            for z in range(2, T - 1): v[(6, 3, z)] = "#9ea6b2"
            v[(6, 3, T - 1)] = "#2b2b30"; v[(6, 2, T - 1)] = "#2b2b30"
        return visitor("man", pose, {SHIRT: lambda x, y, z: "#f4f1e8" if (x == 3 and y == 3 and z >= 2) else "#7a5a3a", SHOES: "#2b2b30"}, "fedora", add)
    if who == "ball":  # the ball held over his head
        def add(v, T, i):
            _no_hand(v, True); _no_hand(v, False)
            for x in (0, 6): _arm_up(v, x, 3, T - 4, T, "#3aa655", 1)
            for x in (2, 3, 4):
                for y in (2, 3, 4):
                    for z in (T + 1, T + 2, T + 3): v[(x, y, z)] = "#f7f5ee"
            for k in ((3, 3, T + 3), (2, 2, T + 2), (4, 4, T + 2), (2, 4, T + 3), (4, 2, T + 3), (3, 2, T + 1)): v[k] = "#1b1b20"
        return visitor("child", pose, {SHIRT: lambda x, y, z: "#3aa655" if x % 2 else "#f4f1e8", SHOES: "#1b1b20"}, None, add)
    if who == "bell":  # the rascal who rings and runs: orange cap, striped shirt
        return visitor("child", pose, {SHIRT: lambda x, y, z: "#e8731a" if x % 2 else "#2b2b30", SHOES: "#d92b3a"}, "cap-orange")
    if who == "photo":  # red beret, the camera up at her face, its flash on
        def add(v, T, i):
            _no_hand(v, True); _no_hand(v, False)
            for x in (2, 3, 4):
                for z in (T - 3, T - 2): v[(x, 1, z)] = "#2b2b30"
            v[(3, 0, T - 3)] = "#9ea6b2"; v[(3, 0, T - 2)] = "#9ea6b2"; v[(4, 1, T - 1)] = "#fff3b0" if i % 2 else "#f2c21a"
            v[(1, 1, T - 3)] = SKIN; v[(5, 1, T - 3)] = SKIN
        return visitor("woman", pose, {DRESS: "#3b3f55", BELT: "#c0262d"}, "beret", add)
    if who == "hurt":  # a bandage round his head, his arm in a sling
        def add(v, T, i):
            for (x, y, z), c in list(v.items()):
                if c == HAIR and z == T - 1: v[(x, y, z)] = "#f7f5ee"
                if c == HAIR and z == T and (x == 3 or y == 3): v[(x, y, z)] = "#f7f5ee"
            v[(3, 3, T)] = "#e01e26"
            _no_hand(v, True)
            for x in (3, 4, 5): v[(x, 2, T - 5)] = "#f7f5ee"
            v[(5, 2, T - 4)] = "#f7f5ee"; v[(2, 2, T - 5)] = SKIN
        return visitor("man", pose, {SHIRT: "#6f8f6a", SHOES: "#4a3122"}, None, add)
    if who == "cold":  # wool hat with a bobble, a long red scarf
        def add(v, T, i):
            for x in range(1, 6): v[(x, 2, T - 4)] = "#d92b3a"
            v[(1, 3, T - 4)] = "#d92b3a"; v[(5, 3, T - 4)] = "#d92b3a"; v[(4, 2, T - 5)] = "#d92b3a"
        return visitor("child", pose, {SHIRT: "#7a8fb0", SHOES: "#4a3122"}, "wool-hat", add)
    if who == "choir":  # red choir robe, white collar, her songbook open
        def add(v, T, i):
            for x in (2, 3, 4):
                for y in (0, 1): v[(x, y, T - 4)] = "#f7f5ee" if x != 3 else "#8a1a22"
            v[(2, 4, T + 1)] = "#f7f5ee"; v[(4, 4, T + 1)] = "#f7f5ee"; v[(3, 4, T + 1)] = "#d92b3a"  # a bow
        return visitor("child-girl", pose, {DRESS: "#b3262d", BELT: "#f7f5ee"}, None, add)
    if who == "room":  # the traveler: a hiker's hat, a pack with a bedroll, a walking stick
        def add(v, T, i):
            for x in range(1, 6):
                for z in range(1, T - 3): v[(x, 5, z)] = "#3f6b4a"
                for z in range(1, T): v[(x, 6, z)] = "#3f6b4a"
                v[(x, 6, T)] = "#2e5fa8"; v[(x, 7, T)] = "#2e5fa8"; v[(x, 7, T - 1)] = "#2e5fa8"
            v[(0, 6, T)] = "#f4f1e8"; v[(6, 6, T)] = "#f4f1e8"
            for z in range(0, T): v[(0, 2, z)] = "#7a5230"
        return visitor("man", pose, {SHIRT: "#c9a05a", SHOES: "#4a3122"}, "hiker-hat", add)
    if who == "slip":  # his permission slip held up high
        def add(v, T, i):
            _no_hand(v, True)
            _arm_up(v, 6, 3, T - 4, T - 1, "#7ea6d8")
            for x in (5, 6, 7):
                for z in (T, T + 1, T + 2, T + 3): v[(x, 2, z)] = "#f7f5ee"
            for z in (T + 1, T + 2): v[(6, 2, z)] = "#9ea6b2"
            v[(7, 2, T)] = "#d92b3a"
        return visitor("man", pose, {SHIRT: lambda x, y, z: "#3b3f55" if z == 1 else "#7ea6d8", SHOES: "#2b2b30"}, None, add)
    if who == "family":  # the mother: her baby in her arms, in a blue blanket, held out where the camera sees it
        def add(v, T, i):
            _no_hand(v, True); _no_hand(v, False)
            z = T - 4
            for x in range(1, 6):
                for y in (-1, 0, 1): v[(x, y, z)] = "#9cc7ee"
                for y in (-1, 0): v[(x, y, z + 1)] = "#bfe0fa" if x < 4 else SKIN
            for x in (4, 5):
                v[(x, -1, z + 2)] = SKIN; v[(x, 0, z + 2)] = "#6a4a2a"
            for x in (1, 5): v[(x, 2, z)] = SKIN
        h, k, p, fs = visitor("woman", pose, {DRESS: "#b05a7a", BELT: "#f4f1e8"}, None, add)
        return h, k, p, _step_back(fs)
    if who in ("bread", "delivery"):  # the baker's tray of loaves / the candle man's crate: out in front, chest high
        def add(v, T, i):
            _no_hand(v, True); _no_hand(v, False)
            for k in [k for k, c in v.items() if c == "#663300"]: del v[k]  # (her walking stick: her hands are full)
            z = T - 4
            for x in range(1, 6):
                for y in range(-1, 2):
                    edge = x in (1, 5) or y in (-1, 1)
                    if who == "bread":
                        v[(x, y, z)] = "#8a5a34"
                        if not edge or y == 0: v[(x, y, z + 1)] = "#d9a55a" if x % 2 else "#c98a3c"
                    else:
                        v[(x, y, z)] = "#8a5a34"; v[(x, y, z - 1)] = "#6b4226"
                        if edge: v[(x, y, z + 1)] = "#8a5a34"
            if who == "delivery":  # three tall candles standing in the crate
                for x in (1, 3, 5): v[(x, -1, z + 1)] = "#fffdf2"; v[(x, -1, z + 2)] = "#fffdf2"; v[(x, -1, z + 3)] = "#ffb838"
            for x in (1, 5): v[(x, 2, z)] = SKIN
        if who == "bread":
            h, k, p, fs = visitor("grandmother", pose, {DRESS: "#7a8fb0", BELT: "#f4f1e8"}, None, add)
            fs = [[(x, y, z, "#f4f1e8" if c in ("#aaaaaa", "#777777") and z >= head_at(f)[0] - 1 else c) for x, y, z, c in f] for f in fs]  # a white kerchief
            return h, k, p, _step_back(fs)
        h, k, p, fs = visitor("man", pose, {SHIRT: lambda x, y, z: "#3b3f55" if z == 1 else "#8f7a55", SHOES: "#2b2b30"}, "cap-green", add)
        return h, k, p, _step_back(fs)
    raise KeyError(who)


PORTER_VISITORS = ("peddler", "tourist", "juggler", "jogger", "vacuum", "ball", "bell", "photo", "hurt", "cold", "choir", "room", "slip", "family", "bread", "delivery")


def _hand_xy(f, side="right"):
    """Find skin hand position at waist level so handheld props swing with walk cycles."""
    hands = [(x, y, z) for x, y, z, c in f if c == "#cccc99" and z == 1]
    return (min if side == "right" else max)(hands, key=lambda t: t[0]) if hands else (1, 3, 1)


def _with_old_head(frames, beard_col=None):
    """Swap adult head for grandfather's balding gray head (praying hands omitted), matching idle head drop."""
    _, _, _, gp = read("grandfather-idle")
    head = [(x, y, z, c) for x, y, z, c in gp[0] if z >= 4 and y >= 2 and c != INSIDE]
    out = []
    for f in frames:
        dz = 7 - head_at(f)[0]
        top = 4 - dz
        v = {(x, y, z): c for x, y, z, c in f if z < top or y < 2}
        v.update({(x, y, z - dz): c for x, y, z, c in head})
        if beard_col:
            v.update({(x, 2, top - 1): beard_col for x in (2, 3, 4)})
        out.append([(*k, c) for k, c in v.items()])
    return out


def _add_prop(frames, prop_fn):
    """Attach relative handheld/chest props per frame without overwriting skin, eyes, or higher chin layers."""
    out = []
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        for (px, py, pz), pc in prop_fn(f).items():
            if px >= 0 and py >= 0 and pz >= 0:
                v[(px, py, pz)] = pc
        out.append([(*k, c) for k, c in v.items()])
    return out


def _apron(frames, color="#f4f1e8", max_z=3):
    """Add a crisp front apron on robe/dress torsos (x 2..4, front layer y 3, hem up to max_z)."""
    def extras(f):
        top = head_at(f)[0] - 3
        return {(x, 3, z): color for x in (2, 3, 4) for z in range(0, min(max_z, top))}
    return _add_prop(frames, extras)


def usher_variant(base_name, coat, badge="#f2c94c", tie=None, old_head=False, child=False, trim=None):
    """Mass Usher characters in uniform blazer/vest, crisp collar, and gold badge. Everything sits on the SHOULDER ROW of
    its own frame (the body bobs: the head drops a voxel on every other frame), so the pin and the tie stay on the same spot of
    the body in every frame instead of sliding (his note, Dec 19: the Sacristan's button slid off). A voxel is only placed
    where the body is (never floating)."""
    head_b, kids, pal, frames = read(base_name)
    if old_head:
        frames = _with_old_head(frames)
    out = []
    for f in frames:
        t = head_at(f)[0] - 4  # the top row of the body (its shoulders)
        v = {}
        for x, y, z, c in f:
            if c == INSIDE:
                continue
            if c == "#ffcc99":
                c = "#f4f1e8" if (child and x in (1, 5)) else coat
            elif c == "#ffcccc":
                c = "#1a1e28"
            v[(x, y, z)] = c
        usher_trim(v, t, coat, badge, tie, trim or ("kid" if child else "man"))
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def usher_trim(v, t, coat, badge, tie, kind):
    """The usher's collar, tie and pin on a frame's front (y 3) whose body ends at row `t`. kind man: collar on the shoulder row, pin
    and tie one row below it; kid / woman (a shorter body): all on the shoulder row (the pin left, the tie in the middle)."""
    def put(x, z, c):
        if (x, 3, z) in v and v[(x, 3, z)] in (coat, "#f4f1e8", "#ff9966", "#ffcc99", BELT):
            v[(x, 3, z)] = c
    if kind == "man":
        put(3, t, "#f4f1e8")
        put(2, t - 1, badge)
        put(3, t - 1, tie or "#f4f1e8")
        if tie:
            put(3, t - 2, tie)
    else:
        put(2, t, badge)
        put(3, t, tie or "#f4f1e8")


WOMAN_PIN = "#f2c94c"


def _old_woman_head(frames):
    """Swap the woman's head and hair for his grandmother's gray ones (as old_woman_idle does), on every frame of a pose."""
    _, _, _, gm = read("grandmother-idle")
    g1 = max(gm, key=lambda f: max(z for _, _, z, _ in f))
    head = [(x, y, z, c) for x, y, z, c in g1 if y >= 2 and (z >= 4 or c in ("#aaaaaa", "#777777")) and c != INSIDE]
    out = []
    for f in frames:
        dz = 7 - max(z for _, _, z, _ in f)
        body = [v for v in f if v[2] < 4 - dz and v[3] not in (HAIR, INSIDE)]
        out.append(body + [(x, y, z - dz, c) for x, y, z, c in head])
    return out


def usher_woman(pose="idle", role="usher"):
    """His woman (or girl) as an usher: a blazer in the role's coat (fixed color, which the outfits repaint), a white blouse collar, a
    brass pin on her shoulder row, and a touch per role. role: usher, girl (child size: a red ribbon), old (his grandmother's gray head,
    a mauve cardigan), respected (a Sunday hat, a burgundy scarf), choir (a burgundy robe, a white yoke, a hymnal that moves with her hand)."""
    base = "child-girl" if role == "girl" else "woman"
    head_b, kids, pal, frames = read(f"{base}-{pose}")
    if role == "old":
        frames = _old_woman_head(frames)
    COAT = {"usher": "#233759", "girl": "#2e5fa8", "old": "#6a5a78", "respected": "#1f293d", "choir": "#7a2a3a"}[role]
    out = []
    for f in frames:
        t = head_at(f)[0] - 4
        v = {}
        for x, y, z, c in f:
            if c == INSIDE:
                continue
            if c in (DRESS, "#ffcc99"):
                c = COAT
            elif c == SHOES:
                c = "#1a1e28"
            elif role == "girl" and c == BELT:
                c = "#f4f1e8"
            v[(x, y, z)] = c
        scarf = {"respected": "#9e222b", "girl": "#c8262f", "old": None, "usher": None, "choir": "#f4f1e8"}[role]
        usher_trim(v, t, COAT, WOMAN_PIN, scarf, "woman")
        if role in ("usher", "old", "respected") and v.get((3, 3, t - 1)) == COAT:
            v[(3, 3, t - 1)] = "#f4f1e8"  # the white blouse under the blazer, one row below the collar when the body has the room
        if role == "choir" and (4, 3, t) in v:  # a white surplice yoke across the shoulders (beside her pin)
            v[(4, 3, t)] = "#f4f1e8"
        out.append([(*k, c) for k, c in v.items()])
    if role == "respected":
        out = put_hat(out, "church-hat")
    if role == "choir":  # the hymnal: a blue book with a gold edge in her hand, in front of her, on each frame
        def book(f):
            hx, hy, hz = _hand_xy(f, "right")
            return {(hx, hy - 1, hz): "#2b4a8a", (hx, hy - 1, hz + 1): "#e0b84a"}
        out = _add_prop(out, book)
    return head_b, kids, pal, out


def usher_man(kind, pose="idle"):
    """The Greeter (his bearded man, a forest-green blazer with a gold tie, a red boutonniere) and the Sacristan (his man, a violet cassock-colored blazer
    with a white cincture and a gold knot on the hip row, which does not bob)."""
    if kind == "greeter":
        head_b, kids, pal, frames = usher_variant(f"man-beard-{pose}", "#2f6b4b", tie="#e0b84a")
        out = []
        for f in frames:
            t = head_at(f)[0] - 4
            v = {(x, y, z): c for x, y, z, c in f}
            if (4, 3, t) in v: v[(4, 3, t)] = "#c8262f"  # a boutonniere on the lapel, on the shoulder row
            out.append([(*k, c) for k, c in v.items()])
        return head_b, kids, pal, out
    head_b, kids, pal, frames = usher_variant(f"man-{pose}", "#4b3a6e", trim="kid")  # (the pin on the collar row: the cincture takes the hip row)
    out = []
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        for x in (2, 3, 4):  # the cincture: the hip row (z 1) is the same row in every frame
            if (x, 3, 1) in v: v[(x, 3, 1)] = "#f4f1e8"
        if (3, 3, 1) in v: v[(3, 3, 1)] = "#e0b84a"
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


def porter_variant(kind, pose="idle"):
    """Monastery Porter's porters (Brother Porter, Andre, Old, Dog, Sister, Bell, Respected) in idle and walk. The game
    looks down on the porter from behind, where a hood is only a blob of color: each holds one thing up beside the
    head (a brother at x 6, a sister past her veil at x 7) so you can tell who is at the gate."""
    GOLDK = "#f2c94c"
    def held(fs, make): return _add_prop(fs, lambda f: make(head_at(f)[0]))
    if kind == "brother":  # the gatekeeper's big key
        h, k, p, fs = monk("#2b2830", "#2b2830", "#d8c7a0", pose=pose)
        return h, k, p, held(fs, lambda T: {**{(6, 2, z): GOLDK for z in range(T - 4, T + 1)}, (6, 1, T - 4): GOLDK, (6, 1, T - 2): GOLDK,
                                            (6, 1, T + 1): GOLDK, (6, 3, T + 1): GOLDK, (6, 2, T + 2): GOLDK})
    if kind == "novice":  # a short gray tunic, and the broom he sweeps the gate with
        h, k, p, fs = monk("#b9b3a6", "#b9b3a6", "#5a4030", pose=pose)
        return h, k, p, held(fs, lambda T: {**{(6, 2, z): "#7a5230" for z in range(1, T + 1)}, **{(6, y, z): "#e2c26b" for y in (1, 2, 3) for z in (T + 1, T + 2)},
                                            (6, 2, T + 3): "#e2c26b", (6, 1, T + 1): "#c9a548", (6, 3, T + 1): "#c9a548"})
    if kind == "cat":  # the convent's orange cat rides on her veil
        h, k, p, fs = nun("#eeeeee", "#4f7a5a", "#4f7a5a", "#f4f1e8", pose=pose)
        O, W = "#e8862a", "#f7f5ee"
        return h, k, p, held(fs, lambda T: {**{(x, y, z): O for x in (2, 3, 4) for y in (4, 5) for z in (T + 1, T + 2)},
                                            **{(x, 3, z): O for x in (2, 3, 4) for z in (T + 1, T + 2, T + 3)}, (2, 3, T + 4): O, (4, 3, T + 4): O,
                                            (2, 3, T + 3): "#2f8a3a", (4, 3, T + 3): "#2f8a3a", (3, 3, T + 2): "#f2a0a8", (3, 3, T + 1): W, (2, 3, T + 1): W, (4, 3, T + 1): W,
                                            (5, 5, T + 1): O, (5, 5, T + 2): O, (5, 5, T + 3): O, (5, 5, T + 4): W})
    if kind == "andre":  # the lamp he kept burning
        h, k, p, fs = monk("#7a5a3a", "#7a5a3a", "#d8c7a0", pose=pose)
        fs = _add_prop(fs, lambda f: {(3, 2, 1): GOLDK, **({(3, 3, 2): GOLDK} if head_at(f)[0] - 3 > 2 else {})})
        return h, k, p, held(fs, lambda T: {**{(6, 2, z): "#5a3a20" for z in range(1, T)}, (6, 2, T): "#2a2a2a", (6, 1, T): "#2a2a2a",
                                            (6, 2, T + 1): "#ffd27a", (6, 1, T + 1): "#ffd27a", (6, 2, T + 2): "#ffe9a8", (6, 1, T + 2): "#ffe9a8"})  # the glow on top: the game looks down on it
    if kind == "old":  # his walking stick
        h, k, p, fs = monk("#4a4a50", "#4a4a50", "#cfc8b8", pose=pose)
        fs = _with_old_head(fs, beard_col="#aaaaaa")
        return h, k, p, held(fs, lambda T: {**{(0, 2, z): "#7a5230" for z in range(0, T - 1)}, (0, 1, T - 2): "#7a5230", (0, 1, T - 3): "#7a5230"})
    if kind == "dog":
        h, k, p, fs = monk("#24242b", "#24242b", "#151518", pose=pose)
        def leash(f):
            hx, hy, hz = _hand_xy(f, "right")
            return {(hx - 1, hy, hz): "#c98b49", (hx - 1, hy - 1, hz): "#8a5624", (hx - 1, hy - 1, 0): "#c98b49"}
        return h, k, p, _add_prop(fs, leash)
    if kind == "sister":  # a lit candle
        h, k, p, fs = nun("#ffffff", "#e2ddd0", "#f4f1e8", "#d8c7a0", pose=pose)
        fs = _add_prop(fs, lambda f: {(2, 2, 1): GOLDK, (2, 3, 2): GOLDK})
        return h, k, p, held(fs, lambda T: {**{(7, 2, z): "#fffdf2" for z in range(T - 4, T)}, (7, 2, T): "#ffb838", (7, 2, T + 1): "#ffe169", (7, 2, T - 5): "#e0b84a"})
    if kind == "bell":  # her handbell, held high
        h, k, p, fs = nun("#eeeeee", "#2e5fa8", "#2e5fa8", "#f4f1e8", pose=pose)  # (a blue veil: from above the veil is all you see of her)
        return h, k, p, held(fs, lambda T: {**{(7, 2, z): "#6b4226" for z in range(T - 4, T - 1)}, **{(7, y, T - 1): "#e8b838" for y in (1, 2, 3)},
                                            (6, 2, T - 1): "#e8b838", (7, 2, T): "#e8b838", (7, 2, T + 1): "#f6d76a"})
    h, k, p, fs = nun("#eeeeee", "#5e338c", "#2b2438", "#e0b84a", pose=pose)  # the Respected Sister: an abbess's staff
    fs = _add_prop(fs, lambda f: {(3, 2, 1): GOLDK, (3, 3, 2): GOLDK})
    return h, k, p, held(fs, lambda T: {**{(7, 2, z): "#e0b84a" for z in range(0, T + 2)}, (7, 2, T + 2): "#e0b84a", (7, 1, T + 2): "#e0b84a", (7, 1, T + 1): "#e0b84a"})


def crew_variant(kind, pose="idle"):
    """Unlockable Procession! advance crew in idle and walk."""
    if kind == "sacristan":
        h, k, p, fs = read(f"server-{pose}")
        fs = [[(x, y, z, ("#1a1618" if z == 0 else "#b8222a") if c == "#111111" else "#f4f1e8" if c == "#dddddd" else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        def candle_prop(f):
            hx, hy, hz = _hand_xy(f, "right")
            return {(hx - 1, hy - 1, hz): "#e0b84a", (hx - 1, hy - 1, hz + 1): "#f5e8c2", (hx - 1, hy - 1, hz + 2): "#ffb838"}
        return h, k, p, _add_prop(fs, candle_prop)
    if kind == "hospitality":
        h, k, p, fs = read(f"woman-{pose}")
        fs = [[(x, y, z, "#2b7a78" if c == DRESS else "#f4f1e8" if c == BELT else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        fs = _apron(fs, "#f4f1e8", max_z=2)
        def mug(f):
            hx, hy, hz = _hand_xy(f, "right")
            return {(hx - 1, hy - 1, hz): "#f4f1e8", (hx - 1, hy - 1, hz + 1): "#5a321d"}
        return h, k, p, _add_prop(fs, mug)
    if kind == "groundskeeper":
        h, k, p, fs = read(f"man-beard-{pose}")
        out = []
        for f in fs:
            top = head_at(f)[0] - 3
            v = {}
            for x, y, z, c in f:
                if c == INSIDE:
                    continue
                if c == "#ffcc99":
                    c = "#6b4829" if (z < top and z in (1, 2) and 2 <= x <= 4) else "#3b6e3f"
                elif c == "#ffcccc":
                    c = "#3b2818"
                v[(x, y, z)] = c
            out.append([(*k2, c2) for k2, c2 in v.items()])
        def wrench(f):
            hx, hy, hz = _hand_xy(f, "right")
            return {(hx - 1, hy, hz): "#8a5a30", (hx - 1, hy, hz + 1): "#8a5a30",
                    (hx - 1, hy, hz + 2): "#aeb6c2", (hx - 1, hy - 1, hz + 2): "#aeb6c2"}
        return h, k, p, put_hat(_add_prop(out, wrench), "cap-green")
    if kind == "choir":
        h, k, p, fs = read(f"child-girl-{pose}")
        out = []
        for f in fs:
            top = head_at(f)[0] - 3
            v = {}
            for x, y, z, c in f:
                if c == INSIDE:
                    continue
                if c in (DRESS, "#ffcc99"):
                    c = "#2e5fa8"
                elif c == BELT:
                    c = "#f4f1e8"
                v[(x, y, z)] = c
            if top > 2:
                for x in (2, 3, 4):
                    v[(x, 3, 2)] = "#f4f1e8"
            for x, y, z in ((2, 1, 1), (4, 1, 1), (3, 1, 1)):
                v[(x, y, z)] = "#e0b84a" if x == 3 else "#f4f1e8"
            out.append([(*k2, c2) for k2, c2 in v.items()])
        return h, k, p, out
    src = "priest-idle" if pose == "idle" else "priest-walk-fast"
    h, k, p, fs = read(src)
    def monsignor_extras(f):
        top = head_at(f)[0] - 3
        hx, hy, hz = _hand_xy(f, "right")
        ex = {(x, 3, 1): "#9e2a6b" for x in (3, 4, 5)}
        if 2 < top:
            ex[(4, 3, 2)] = "#9e2a6b"
        ex[(hx - 1, hy - 1, hz)] = "#e8b838"
        ex[(hx - 1, hy - 1, hz + 1)] = "#6b4226"
        return ex
    fs = [[(x, y, z, "#151518" if c == "#000011" else c) for x, y, z, c in f if c != INSIDE] for f in fs]
    return h, k, p, put_hat(_add_prop(fs, monsignor_extras), "biretta-purple")


CAP = "#000011"  # the black cap (kamilavka) some of his Eastern priest frames wear


def bare_head(frames):
    """No black cap: an early bishop's bare head (St. John Chrysostom, St. Nicholas; his note, Dec 2026)."""
    return [[v for v in f if v[3] != CAP] for f in frames]


def saint_variant(kind):
    """Bell Tower, Convent Kitchen & Saints Match unlockable characters (no halos: games float their own)."""
    if kind == "bell-ringer-brother":
        h, k, p, fs = monk("#6b4226", "#6b4226", "#d8c7a0")
        rope = lambda f: {(0, 2, z): ("#c8262f" if z in (2, 3) else "#d8b878") for z in range(6)}
        return h, k, p, _add_prop(fs, rope)
    if kind == "bell-ringer-sister":
        h, k, p, fs = nun("#eeeeee", "#111111", "#2b2d42", "#f4efe2")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#e8b838", (0, 2, 2): "#6b4226"})
    if kind == "dunstan":
        h, k, p, fs = read("priest-mass-idle")
        fs = [[(x, y, z, "#8a8478" if c == HAIR else "#e3b341" if c in STOLE else "#3c3a48" if c == "#ff77a8" else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, put_hat(_add_prop(fs, lambda f: {(1, 2, 1): "#e8b838", (1, 2, 2): "#6b4226"}), "mitre-west")
    if kind == "hildegard":
        h, k, p, fs = nun("#eeeeee", "#111111", "#1c1c22", "#d8c7a0")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#f5ebd0", (0, 2, 2): "#2b2d42", (0, 3, 1): "#f5ebd0", (0, 3, 2): "#f5ebd0"})
    if kind == "chrysostom":  # an early Father: bare head, no black cap (his note, Dec 2026)
        # all white on the shoulders: his idle frames show them at different depths, so red crosses there blinked (his note, Dec 24)
        h, k, p, fs = recolor_top("east-priest-phelonion-idle", lambda x, y, z, c, top: SURPLICE if c in ("#ffcc66", "#ffff33", "#000011") and z == top - 1 else omophorion(x, y, z, c, top))
        return h, k, p, bare_head([[(x, y, z, "#e3b341" if c in ("#ffcc66", "#ffff33") else c) for x, y, z, c in f] for f in fs])
    if kind == "benedict":
        h, k, p, fs = monk("#1c1c22", "#1c1c22", "#111111")
        return h, k, p, _add_prop(_with_old_head(fs, beard_col="#e8e5de"), lambda f: {(0, 2, 1): "#6b3a24", (0, 2, 2): "#6b3a24", (0, 1, 1): "#f5ebd0"})
    if kind == "clare":
        h, k, p, fs = nun("#eeeeee", "#111111", "#5a3b26", "#d8c7a0")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#e8b838", (0, 2, 2): "#e8b838", (0, 2, 3): "#f2c94c", (0, 1, 3): "#ffffff"})
    if kind == "carlo":
        h, k, p, fs = read("man-idle")
        def carlo_fn(f):
            top = head_at(f)[0] - 3
            pack = {(x, y, z): "#333a4a" for x in (2, 3, 4) for y in (5,) for z in range(1, min(4, top))}
            pack.update({(x, 4, 1): "#2e5fa8" for x in (2, 3, 4)})
            if 3 < top:
                pack[(3, 3, 3)] = "#f4f1e8"
            return pack
        fs = [[(x, y, z, "#2b1d14" if c == HAIR else ("#2e5fa8" if z == 1 and 2 <= x <= 4 else "#c8262f") if c == "#ffcc99"
                else "#2f3542" if c == "#ffcccc" else c) for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, _add_prop(fs, carlo_fn)
    if kind == "lawrence":
        h, k, p, fs = clergy(["#f4f1e8", "#c8262f", "#c8262f", "#c8262f"], "#e8b838")
        def lawrence_extras(f):
            top = head_at(f)[0] - 3
            ex = {(x, 3, z): "#e8b838" for x in (2, 4) for z in range(1, top)}
            ex.update({(0, 2, 1): "#4a4e58", (0, 1, 1): "#5c6370", (0, 2, 2): "#5c6370", (0, 1, 2): "#3a3f48"})
            return ex
        return h, k, p, _add_prop(fs, lawrence_extras)
    if kind == "anthony":
        h, k, p, fs = monk("#5a3b26", "#5a3b26", "#d8c7a0")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#3f8a3a", (0, 2, 2): "#3f8a3a", (0, 2, 3): "#fbf8ee", (0, 1, 3): "#fbf8ee", (0, 2, 4): "#ffd23a"})
    if kind == "cecilia":
        h, k, p, fs = read("woman-idle")
        fs = [[(x, y, z, "#8a4b24" if c == HAIR else "#d66b96" if c in (DRESS, SHOES) else "#e3b341" if c == BELT else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#f0c040", (0, 2, 2): "#f0c040", (0, 2, 3): "#f0c040", (0, 1, 3): "#f0c040", (0, 1, 2): "#fff5c8"})
    if kind == "lucy":
        h, k, p, fs = read("woman-idle")
        fs = [[(x, y, z, "#f4f1e8" if c in (DRESS, SHOES) else "#c8262f" if c == BELT else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, put_hat(fs, "candle-wreath")
    if kind == "euphrosynos":
        h, k, p, fs = monk("#3f6b3f", "#3f6b3f", "#d8c7a0")
        return h, k, p, _add_prop(_apron(fs), lambda f: {(0, 2, 1): "#df2935", (0, 2, 2): "#50b058"})
    if kind == "paschal":
        h, k, p, fs = monk("#5a3b26", "#5a3b26", "#d8c7a0", BEARD=True)
        return h, k, p, _add_prop(_apron(fs), lambda f: {(0, 2, 1): "#8a5a30", (0, 2, 2): "#b88246", (0, 1, 2): "#d6a360"})
    if kind == "zita":
        h, k, p, fs = old_woman_idle()
        fs = [[(x, y, z, "#e6d2a2" if c == "#777777" else "#c98a32" if c in (DRESS, SHOES) else "#4a2c1a" if c == BELT else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, _add_prop(_apron(fs, max_z=2), lambda f: {(0, 2, 1): "#e8b838", (0, 1, 1): "#c99420"})
    # martha
    h, k, p, fs = read("woman-idle")
    fs = [[(x, y, z, "#b8566e" if c in (DRESS, SHOES) else "#f4f1e8" if c == BELT else c)
           for x, y, z, c in f if c != INSIDE] for f in fs]
    return h, k, p, _add_prop(_apron(fs, max_z=2), lambda f: {(0, 2, 1): "#d8dce2", (0, 1, 1): "#d8dce2"})


def grandmother_poses():
    """His woman's 12 poses with grandmother's gray hair, preserving #00ff00 hand marker and dress markers."""
    h, k, p, fs = read("woman-poses")
    out = []
    for f in fs:
        top = head_at(f)[0]
        out.append([(x, y, z, ("#777777" if (z <= top - 3 or y >= 5) else "#aaaaaa") if c == HAIR else c)
                    for x, y, z, c in f if c != INSIDE])
    return h, k, p, out


def priest_poses():
    """His man's 12 poses in black Roman cassock and white collar, preserving #00ff00 hand marker."""
    h, k, p, fs = read("man-poses")
    out = []
    for f in fs:
        top = head_at(f)[0] - 3
        v = {}
        for x, y, z, c in f:
            if c == INSIDE:
                continue
            if c in ("#ffcc99", "#ffcccc"):
                c = "#151518"
            v[(x, y, z)] = c
        if top - 1 >= 2 and (3, 3, top - 1) in v:
            v[(3, 3, top - 1)] = "#ffffff"
        out.append([(*k2, c2) for k2, c2 in v.items()])
    return h, k, p, out


def server_poses(east=False):
    """His child-poses (already server cassock/surplice) as Latin or Eastern altar server across all 12 poses."""
    h, k, p, fs = read("child-poses")
    if not east:
        return h, k, p, [[v for v in f if v[3] != INSIDE] for f in fs]
    out = []
    for f in fs:
        out.append([(x, y, z, ("#4a2c1a" if z == 0 else "#b8222a") if c == "#111111"
                     else "#e0b84a" if c == "#dddddd" else c) for x, y, z, c in f if c != INSIDE])
    return h, k, p, out


def monk_poses():
    """Woman-poses robe body (all 12 poses, marker colors + #00ff00 kept) under man-poses head + folded hood."""
    h, k, p, wf = read("woman-poses")
    _, _, _, mf = read("man-poses")
    out = []
    for w, m in zip(wf, mf):
        top = head_at(w)[0] - 3
        body = [(x, y, z, c) for x, y, z, c in w
                if c != INSIDE and not (c == HAIR and (z >= top or y < 5))
                and not (1 <= x <= 5 and z >= top and y >= 2)]
        body = [(x, y, z, DRESS if c == HAIR else c) for x, y, z, c in body]
        head = [(x, y, z, c) for x, y, z, c in m if c != INSIDE and 1 <= x <= 5 and z >= top and y >= 2]
        have = {(x, y, z) for x, y, z, _ in body + head}
        rim = [(x, 5, top, DRESS) for x in range(2, 5) if (x, 5, top) not in have]
        out.append(body + head + rim)
    return h, k, p, out


def nun_poses():
    """Woman-poses (all 12 poses) as a marker-colored nun: white coif around face, HAIR=veil, DRESS=habit, BELT=cord."""
    h, k, p, fs = read("woman-poses")
    out = []
    for f in fs:
        face_y = min(y for x, y, z, c in f if c == "#0066ff")
        face = {(x, z) for x, y, z, c in f if y == face_y and c in ("#cccc99", "#0066ff")}
        coif = lambda x, y, z: y == face_y and any((x + dx, z + dz) in face for dx, dz in ((1, 0), (-1, 0), (0, -1), (1, -1), (-1, -1)))
        out.append([(x, y, z, ("#eeeeee" if coif(x, y, z) else HAIR) if c == HAIR else c)
                    for x, y, z, c in f if c != INSIDE])
    return h, k, p, out


def woman_veil(pose="idle", gray=False):
    """Regular woman (or grandmother) with a delicate cream chapel veil/mantilla over crown & back hair."""
    h, k, p, fs = read(f"woman-{pose}")
    VEIL = "#f4efe6"
    out = []
    for f in fs:
        top = head_at(f)[0]
        v = []
        for x, y, z, c in f:
            if c == INSIDE:
                continue
            if c == HAIR:
                if z >= top - 1 or (y >= 5 and z >= top - 4):
                    c = VEIL
                elif gray:
                    c = "#777777" if z <= top - 3 else "#aaaaaa"
            v.append((x, y, z, c))
        out.append(v)
    return h, k, p, out


def woman_hat(pose="idle"):
    """Regular woman wearing a tasteful Sunday church hat (markers kept for hair, skin, eyes, dress, belt)."""
    h, k, p, fs = read(f"woman-{pose}")
    fs = [[v for v in f if v[3] != INSIDE] for f in fs]
    return h, k, p, put_hat(fs, "church-hat")


def saints_match_extra(kind):
    """The 28 remaining Saints Match card saints (idle only, no baked halos — Saints Match floats its own)."""
    if kind == "peter":
        h, k, p, fs = clergy(["#2a4f8f", "#2a4f8f", "#e3b341", "#e3b341"], "#6b4226")
        return h, k, p, _add_prop(_with_old_head(fs, beard_col="#e8e5de"),
                                  lambda f: {(0, 2, 1): "#f2c94c", (0, 2, 2): "#f2c94c", (0, 1, 2): "#e0b84a"})
    if kind == "paul":
        h, k, p, fs = clergy(["#2a3a5a", "#2a3a5a", "#b8222a", "#b8222a"], "#4a2c1a", beard=True)
        fs = [[(x, y, z, "#2b1d14" if c == HAIR else c) for x, y, z, c in f] for f in fs]
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#e0b84a", (0, 2, 2): "#d8dce2", (0, 2, 3): "#d8dce2", (6, 2, 1): "#6b3a24"})
    if kind == "andrew":
        h, k, p, fs = monk("#2e5fa8", None, "#6b4226")
        return h, k, p, _add_prop(_with_old_head(fs, beard_col="#d8d5ce"),
                                  lambda f: {(0, 2, 1): "#8a5a30", (0, 2, 3): "#8a5a30", (0, 1, 2): "#8a5a30", (0, 2, 2): "#6b4226"})
    if kind == "john":
        h, k, p, fs = clergy(["#2f8a4c", "#2f8a4c", "#c8262f", "#c8262f"], "#6b4226")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#f5ebd0", (0, 2, 2): "#f5ebd0", (0, 1, 1): "#e0c9a0"})
    if kind == "james":
        h, k, p, fs = monk("#6b4423", None, "#4a2c1a", BEARD=True)
        return h, k, p, put_hat(_add_prop(fs, lambda f: {(0, 2, z): "#8a5a30" for z in range(5)}), "pilgrim-hat")
    if kind == "thomas":
        h, k, p, fs = monk("#6b3fa0", None, "#3a245a", BEARD=True)
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#aeb6c2", (0, 2, 2): "#aeb6c2", (0, 2, 3): "#aeb6c2", (0, 1, 3): "#aeb6c2"})
    if kind == "augustine":
        h, k, p, fs = read("priest-mass-idle")
        fs = [[(x, y, z, "#6b3fa0" if c == "#ff77a8" else "#e3b341" if c in STOLE else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, put_hat(_add_prop(fs, lambda f: {(1, 2, 1): "#d92b3a", (1, 1, 1): "#d92b3a", (1, 1, 2): "#ff9e2c"}), "mitre-west")
    if kind == "clement":
        h, k, p, fs = recolor_top("priest-mass-idle", pallium)
        fs = [[(x, y, z, "#f4f1e8" if c == "#ff77a8" else "#e3b341" if c in STOLE else c) for x, y, z, c in f] for f in fs]
        return h, k, p, put_hat(_add_prop(fs, lambda f: {(1, 2, 0): "#5c6370", (1, 2, 1): "#5c6370", (1, 2, 2): "#707885", (1, 1, 0): "#5c6370"}), "mitre-west")
    if kind == "ignatius":
        h, k, p, fs = recolor_top("east-priest-phelonion-idle", omophorion)
        return h, k, p, [[(x, y, z, "#b8222a" if c in ("#ffcc66", "#ffff33") else c) for x, y, z, c in f] for f in fs]
    if kind == "perpetua":
        h, k, p, fs = read("woman-idle")
        out = []
        for f in fs:
            top = head_at(f)[0]
            out.append([(x, y, z, ("#e3b341" if z == top - 1 and y == 2 else "#e6d2a2" if (z >= top - 1 or y >= 5) else "#2b1d14")
                         if c == HAIR else "#6b3fa0" if c in (DRESS, SHOES) else "#e3b341" if c == BELT else c)
                        for x, y, z, c in f if c != INSIDE])
        return h, k, p, out
    if kind == "agnes":
        h, k, p, fs = read("child-girl-idle")
        fs = [[(x, y, z, "#f4f1e8" if c in (DRESS, SHOES, "#ffcc99") else "#e3b341" if c == BELT else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#ffffff", (0, 1, 1): "#f0ede4", (0, 1, 2): "#ffffff"})
    if kind == "helena":
        h, k, p, fs = read("woman-idle")
        fs = [[(x, y, z, "#6b2a7a" if c in (DRESS, SHOES) else "#e3b341" if c == BELT else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        cross_prop = lambda f: {(0, 2, z): "#8a5a30" for z in range(6)} | {(0, 1, 4): "#8a5a30", (0, 3, 4): "#8a5a30"}
        return h, k, p, put_hat(_add_prop(fs, cross_prop), "crown-red")
    if kind == "nicholas":
        h, k, p, fs = recolor_top("east-priest-phelonion-idle", omophorion)
        out = []
        for f in fs:
            top = head_at(f)[0] - 3
            v = []
            for x, y, z, c in f:
                if c == HAIR:
                    c = "#e8e5de"
                elif c in ("#ffcc66", "#ffff33") or (c == SURPLICE and x in (2, 6) and z < top):
                    c = "#c8262f"
                v.append((x, y, z, c))
            out.append(v)
        return h, k, p, _add_prop(bare_head(out), lambda f: {(1, 2, 1): "#f2c94c", (1, 1, 1): "#e0b84a", (6, 2, 1): "#f2c94c"})
    if kind == "vladimir":
        h, k, p, fs = clergy(["#2a4f8f", "#2a4f8f", "#2a4f8f", "#1e3a6e"], "#e3b341", beard=True)
        return h, k, p, put_hat(fs, "princely-cap")
    if kind == "olga":
        h, k, p, fs = read("woman-idle")
        out = []
        for f in fs:
            top = head_at(f)[0]
            out.append([(x, y, z, ("#e3b341" if z == top else "#f4efe2") if c == HAIR else "#2a4f8f" if c in (DRESS, SHOES) else "#e3b341" if c == BELT else c)
                        for x, y, z, c in f if c != INSIDE])
        return h, k, p, out
    if kind == "theodosius":  # St. Theodosius of the Kyiv Caves: an old brown robe with patches, a rope belt, a monk's little cap
        h, k, p, fs = with_hat(lambda: monk("#4a3a2e", None, "#c8b48a", True), "skufia")
        patch = {(2, 0): "#8a7050", (4, 0): "#6a5a72", (2, 1): "#8a7050"}
        return h, k, p, [[(x, y, z, patch.get((x, z), c) if c == "#4a3a2e" and y <= 3 else c) for x, y, z, c in f] for f in fs]
    if kind == "nerses":  # St. Nerses the Gracious: the tall pointed black hood of Armenian monks and bishops, a wine-red robe, a gold cross
        h, k, p, fs = with_hat(lambda: clergy(["#7a2438"] * 4, "#e3b341", chest={(3, 3, 1): GOLD}, beard=True), "klobuk")
        out = []
        for f in fs:
            top = max(z for _, _, z, _ in f)
            ys = sorted({y for x, y, z, _ in f if z == top}); mid = ys[len(ys) // 2]
            xs = sorted({x for x, y, z, _ in f if z == top}); cx = xs[len(xs) // 2]
            out.append(f + [(cx + dx, mid + dy, top + 1, "#0e0e10") for dx in (-1, 0, 1) for dy in (-1, 0, 1)] + [(cx, mid, top + 2, "#0e0e10")])
        return h, k, p, out
    if kind == "sergius":  # St. Sergius of Radonezh: a plain brown robe with patches, a dark green stole of the great habit, bareheaded in the woods
        h, k, p, fs = monk("#6a5236", "#4a3a28", "#3a2c1e", True)
        stole = {(3, 0), (3, 1), (3, 2), (3, 3)}
        return h, k, p, [[(x, y, z, ("#2f4a3a" if (x, z) in stole else "#8a7050" if (x, z) == (5, 0) else c) if c == "#6a5236" and y <= 3 else c) for x, y, z, c in f] for f in fs]
    if kind == "josaphat":  # St. Josaphat of Polotsk: a bishop of the East: red vestments, the white stole with crosses, a brown beard, the black hat with its veil
        h, k, p, fs = with_hat(MAKERS["saint-chrysostom-idle"], "klobuk")
        return h, k, p, [[(x, y, z, "#a02c34" if c == "#e3b341" else c) for x, y, z, c in f] for f in fs]
    if kind == "macrina":
        h, k, p, fs = nun("#1c1c22", "#1c1c22", "#1c1c22", "#111111")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#e3b341", (0, 2, 2): "#e3b341", (0, 1, 1): "#c8262f"})
    if kind == "paraskevi":
        h, k, p, fs = read("woman-idle")
        out = []
        for f in fs:
            top = head_at(f)[0]
            out.append([(x, y, z, ("#c8262f" if (z >= top - 1 or y >= 5 or z <= 3) else "#2b1d14")
                         if c == HAIR else "#f4f1e8" if c in (DRESS, SHOES) else "#c8262f" if c == BELT else c)
                        for x, y, z, c in f if c != INSIDE])
        return h, k, p, _add_prop(out, lambda f: {(0, 2, 1): "#b87a3d", (0, 1, 1): "#ffb838"})
    if kind == "francis":
        h, k, p, fs = monk("#5a3b26", "#5a3b26", "#f4f1e8")
        return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#3b82f6", (0, 1, 1): "#60a5fa"})
    if kind == "patrick":
        h, k, p, fs = read("priest-mass-idle")
        fs = [[(x, y, z, "#237a3b" if c == "#ff77a8" else "#e3b341" if c in STOLE else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, put_hat(_add_prop(fs, lambda f: {(1, 2, 1): "#2f9e44", (1, 1, 2): "#40c057", (1, 2, 2): "#40c057"}), "mitre-west")
    if kind == "joan":
        h, k, p, fs = read("woman-idle")
        out = []
        for f in fs:
            top = head_at(f)[0]
            v = []
            for x, y, z, c in f:
                if c == INSIDE:
                    continue
                if c == HAIR:
                    if z < top - 3 or y >= 6:
                        continue  # trim to short brown bob
                    c = "#5a3b26"
                elif c in (DRESS, SHOES):
                    c = "#b8c0cc" if z >= 2 else "#8f98a6"
                elif c == BELT:
                    c = "#2e5fa8" if x != 3 else "#e3b341"
                v.append((x, y, z, c))
            out.append(v)
        return h, k, p, _add_prop(out, lambda f: {(0, 2, 1): "#e0b84a", (0, 2, 2): "#d8dce2", (0, 2, 3): "#d8dce2"})
    if kind == "catherine":
        h, k, p, fs = nun("#eeeeee", "#111111", "#f4f1e8", "#111111")
        def cloak(f):
            top = head_at(f)[0] - 3
            ex = {(x, 3, z): "#1c1c22" for x in (1, 5) for z in range(2, min(4, top))}
            ex[(0, 2, 1)] = "#3f8a3a"; ex[(0, 2, 2)] = "#fbf8ee"
            return ex
        return h, k, p, _add_prop(fs, cloak)
    if kind == "john-paul-ii":
        h, k, p, fs = clergy([POPE, POPE, POPE_CAPE, POPE_CAPE], POPE_CAPE, chest=CROSS)
        return h, k, p, put_hat(_with_old_head(fs), "zucchetto-white")
    if kind == "kolbe":
        h, k, p, fs = monk("#1c1c22", "#1c1c22", "#f4f1e8")
        return h, k, p, _add_prop(fs, lambda f: {(3, 3, 1): "#74b9ff", (3, 3, 2): "#74b9ff"})
    if kind == "therese":
        h, k, p, fs = nun("#eeeeee", "#111111", "#5a3b26", "#4a2c1a")
        def carmel(f):
            top = head_at(f)[0] - 3
            ex = {(x, 3, z): "#f4f1e8" for x in (1, 5) for z in range(2, min(4, top))}
            ex.update({(0, 2, 1): "#3f8a3a", (0, 2, 2): "#f06a8a", (0, 1, 2): "#ff9eb5"})
            return ex
        return h, k, p, _add_prop(fs, carmel)
    if kind == "teresa-calcutta":
        h, k, p, fs = old_woman_idle()
        out = []
        for f in fs:
            top = head_at(f)[0]
            out.append([(x, y, z, ("#2563eb" if (y == 2 and z >= top - 1) else "#f7f5ee") if c in GRAY or c == HAIR
                         else ("#2563eb" if z == 0 else "#f7f5ee") if c in (DRESS, SHOES)
                         else "#2563eb" if c == BELT else c)
                        for x, y, z, c in f if c != INSIDE])
        return h, k, p, out
    if kind == "bakhita":
        h, k, p, fs = nun("#eeeeee", "#1c1c22", "#26232a", "#111111")
        fs = [[(x, y, z, "#6f4329" if c == "#cccc99" else c) for x, y, z, c in f] for f in fs]
        return h, k, p, _add_prop(fs, lambda f: {(3, 2, 1): "#f2c94c"})
    if kind == "george":
        h, k, p, fs = read("man-idle")
        out = []
        for f in fs:
            top = head_at(f)[0] - 3
            v = {}
            for x, y, z, c in f:
                if c == INSIDE:
                    continue
                if c == "#ffcc99":
                    c = "#f4f1e8"
                elif c == "#ffcccc":
                    c = "#9ea6b2"
                v[(x, y, z)] = c
            for z in range(1, top):
                v[(3, 3, z)] = "#c8262f"
            if 2 < top:
                v[(2, 3, 2)] = "#c8262f"; v[(4, 3, 2)] = "#c8262f"
            v[(0, 2, 1)] = "#c8262f"; v[(0, 2, 2)] = "#f4f1e8"; v[(0, 1, 2)] = "#c8262f"
            out.append([(*k2, c2) for k2, c2 in v.items()])
        return h, k, p, out
    # kateri
    h, k, p, fs = read("woman-idle")
    fs = [[(x, y, z, "#1a171c" if c == HAIR else "#c99a60" if c in (DRESS, SHOES) else "#2f8a4c" if c == BELT else c)
           for x, y, z, c in f if c != INSIDE] for f in fs]
    return h, k, p, _add_prop(fs, lambda f: {(0, 2, 1): "#6b4423", (0, 2, 2): "#6b4423", (0, 2, 3): "#6b4423", (0, 1, 2): "#6b4423"})



# ---- Jesse Tree, weeks 1–2 (Dec 18, 2026): the story people before the prophets, all from his man, woman, boy and old man
SKINS, SKINS_D, LINEN, LEATHER, CORD_B = "#a0764a", "#7a5532", "#d9c7a0", "#6b4a2b", "#5a3b26"


def dressed_as(name, shirt, shoes=None, belt=None):
    """One of his characters with the clothes recolored (shirt/dress, and shoes; None keeps his markers)."""
    head_b, kids, pal, frames = read(name)
    def rc(c):
        if c in ("#ffcc99", DRESS): return shirt
        if c == SHOES and shoes: return shoes
        if c == BELT and belt: return belt
        return c
    return head_b, kids, pal, [[(x, y, z, rc(c)) for x, y, z, c in f if c != INSIDE] for f in frames]


def adam_idle():
    """Adam: his man in a garment of skins (Genesis 3:21), barefoot."""
    return dressed_as("man-idle", SKINS, shoes="#cccc99")


def eve_idle():
    """Eve: his woman in a garment of skins, a darker cord, barefoot."""
    return dressed_as("woman-idle", "#b98b5a", shoes="#cccc99", belt=SKINS_D)


def noah_idle():
    """Noah: his old man with a long gray beard and a long brown robe."""
    return robe_with(old_man_idle()[3], ["#6b4a2b", "#6b4a2b", "#8a6a3a", "#8a6a3a"], CORD_B, beard="#aaaaaa")


def headcloth(frames, hair=("#aaaaaa",), cloth="#e6d8b5", band="#6b4a2b"):
    """A desert head cloth over the hair (like his shepherd's): the hair becomes cloth, a cord around the head, falling to
    the shoulders at the back. A beard (hair on the chin row in front) stays hair."""
    out = []
    for f in frames:
        top, _ = head_at(f)
        chin = top - 3
        v = {(x, y, z): ((band if z == top - 1 else cloth) if (c in hair and not (z <= chin and y <= 2)) else c) for x, y, z, c in f}
        for x in range(1, 6): v.setdefault((x, 5, chin), cloth)
        out.append([(*k, c) for k, c in v.items()])
    return out


def abraham_idle():
    """Abraham: his old man, gray beard, a brown robe with a cream mantle, and a head cloth."""
    h, k, p, f = robe_with(old_man_idle()[3], ["#7a4a2a", "#7a4a2a", "#e0cfa6", "#e0cfa6"], CORD_B, beard="#aaaaaa")
    return h, k, p, headcloth(f)


def isaac_idle():
    """Isaac: his boy in a linen tunic, carrying the bundle of wood up the mountain (Genesis 22:6), held across both
    hands in front of him, tied with a cord."""
    head_b, kids, pal, frames = dressed_as("child-idle", LINEN)
    out = []
    for f in frames:
        hands = [(x, y, z) for x, y, z, c in f if c == "#cccc99" and z <= 2 and x in (min(v[0] for v in f), max(v[0] for v in f))]
        hz = min(z for _, _, z in hands)
        front = min(y for _, y, _ in hands) - 1
        wood = [(x, front, hz, "#c8a070" if x in (0, 6) else ("#8a5a2e", "#6b4020")[x % 2]) for x in range(0, 7)]  # pale cut ends
        wood += [(x, front - 1, hz, ("#6b4020", "#8a5a2e")[x % 2]) for x in range(1, 6)] + [(3, front - 2, hz, CORD_B)]
        out.append([v for v in f] + wood)
    return head_b, kids, pal, out


def jacob_idle():
    """Jacob: his bearded man in a long robe, a blue-gray tunic under a brown mantle."""
    return clergy(["#4f6178", "#4f6178", "#8a6a3a", "#8a6a3a"], CORD_B, beard=True)


COAT = ["#c0262d", "#e0b84a", "#3f8f3f", "#2f5fae"]


def joseph_coat_idle():
    """Joseph, son of Jacob, in his coat of many colors (Genesis 37:3): his man in a long coat striped row by row."""
    h, k, p, f = clergy(COAT, "#6b2a7a")
    return h, k, p, [[(x, y, z, COAT[(x + z) % 4] if c in COAT else c) for x, y, z, c in fr] for fr in f]


# ---- Jesse Tree, week 2 (Dec 18, 2026): Moses to young David. Held things stay put while the head bobs on idle.
SKIN = "#cccc99"


def hand_spots(f):
    """His hands: the skin below the head (the arms hang at the sides), as (x, y, z)."""
    top, _ = head_at(f)
    return [(x, y, z) for x, y, z, c in f if c == SKIN and z < top - 3]


def one_hand(f, side=1):
    """The lowest skin voxel on one side (side 1: larger x, -1: smaller x), the hand that holds a staff or a sheaf."""
    hs = hand_spots(f)
    edge = max(x for x, _, _ in hs) if side > 0 else min(x for x, _, _ in hs)
    return min((h for h in hs if h[0] == edge), key=lambda h: (h[2], h[1]))


def in_front(frames, things):
    """holding(), then everything moved back if a held thing came out in front of y = 0 (the same for every frame)."""
    out = holding(frames, things)
    lo = min(y for f in out for _, y, _, _ in f)
    return [[(x, y - lo, z, c) for x, y, z, c in f] for f in out] if lo < 0 else out


def staff_for(frames, side=1, crook=True, color=ROD, clear=0):
    """A tall staff in one hand, just in front of it, reaching above the head; a shepherd's crook bends forward at the top.
    It stands one voxel out from the hand, so it doesn't run into the ear from the front (his note, Dec 18)."""
    hx, hy, hz = one_hand(frames[0], side)
    grip = [(hx + side * i, hy - 1, hz, SKIN) for i in range(1, clear + 1)]  # `clear`: voxels of air beside the head; the hand reaches out to the staff
    hx += side * (1 + clear)
    top = max(head_at(f)[0] for f in frames)
    pole = [(hx, hy - 1, z, color) for z in range(0, top + 1)]
    if crook: pole += [(hx, hy - 2, top + 1, color), (hx, hy - 3, top + 1, color), (hx, hy - 3, top, color)]
    return pole + grip


def cap_on(frames, cap):
    """A cap that replaces his crown of hair (like put_hat), from voxels drawn on his man's head (crown at z 7)."""
    out = []
    for f in frames:
        top, dx = head_at(f)
        hv = {(x + dx, y, z + top - 7): c for x, y, z, c in cap}
        keep = [v for v in f if v[:3] not in hv and not (v[2] == top and dx + 1 <= v[0] <= dx + 5)]
        out.append(keep + [(*k, c) for k, c in hv.items()])
    return out


def bare(frames):
    """Barefoot: his shoes become skin."""
    return [[(x, y, z, SKIN if c == SHOES else c) for x, y, z, c in f] for f in frames]


def veiled(frames, veil):
    """His woman's own veil (woman_veil's rule): the hair on top and down the back becomes cloth; the hair beside her
    face still shows."""
    out = []
    for f in frames:
        top = head_at(f)[0]
        out.append([(x, y, z, veil if c == HAIR and (z >= top - 1 or (y >= 5 and z >= top - 4)) else c) for x, y, z, c in f])
    return out


def moses_idle():
    """Moses at the burning bush (Exodus 3:5): his old man, gray beard, a dark red robe under a brown mantle, a white head
    cloth with a red cord, barefoot, holding his shepherd's staff."""
    h, k, p, f = robe_with(old_man_idle()[3], ["#8a2a2a", "#8a2a2a", "#8a2a2a", "#6b4a2b"], "#5a3b26", beard="#aaaaaa")
    f = headcloth(f, cloth="#efe9dc", band="#8a2a2a")
    y0 = min(y for x, y, z, c in f[0] if z == 0)
    toes = [(x, y0 - 1, 0, SKIN) for x in (2, 4)]  # bare toes peeking out under the robe
    return h, k, p, in_front(f, staff_for(f, crook=False, clear=1) + toes)


def manna_idle():
    """God's people gathering manna (Exodus 16): his woman in an olive dress, a cream head cloth, a basket of manna held
    in front in both hands (his woman's veil, in cream)."""
    h, k, p, f = dressed_as("woman-idle", "#6f8a4a", shoes=LEATHER, belt=CORD_B)
    f = veiled(f, "#d8c7a0")
    return h, k, p, each_frame(f, manna_basket)


def each_frame(frames, make):
    """Something held, made for every frame from that frame's own hands, so it goes up and down with them (his notes,
    Dec 21, 2026: a basket and a bowl stayed put while the child bobbed through them). Moved back like in_front()."""
    out = []
    for f in frames:
        things = make(f)
        spots = {t[:3] for t in things}
        cover = {(x, y - 1, z) for x, y, z in hand_spots(f)} - spots   # hair that sinks over a hand on the low frame looked like it went into the basket: tuck it
        f = [v for v in f if not (v[:3] in cover and v[3] != SKIN)]
        have = {v[:3] for v in f}
        out.append(f + [t for t in things if t[:3] not in have])
    lo = min(y for f in out for _, y, _, _ in f)
    return [[(x, y - lo, z, c) for x, y, z, c in f] for f in out] if lo < 0 else out


def manna_basket(f):
    """A basket of manna held in front in both hands: woven brown, white manna inside the rim. f: one frame."""
    hs = hand_spots(f)
    x0, x1 = min(x for x, _, _ in hs), max(x for x, _, _ in hs)
    hz = min(z for _, _, z in hs)
    y0 = min(y for _, y, _ in hs) - 1
    basket = [(x, y, hz - 1 if hz else hz, "#a0703a") for x in range(x0 + 1, x1) for y in (y0, y0 - 1, y0 - 2)] if hz else []
    rim = [(x, y, hz, "#8a5a2e" if x in (x0 + 1, x1 - 1) or y in (y0, y0 - 2) else "#f8f4e8") for x in range(x0 + 1, x1) for y in (y0, y0 - 1, y0 - 2)]
    return basket + rim


def manna_father_idle():
    """The father of the manna family: his bearded man in a brown desert tunic and a head cloth, a basket of manna."""
    h, k, p, f = dressed_as("man-beard-idle", "#8a6a3a", shoes=LEATHER, belt=CORD_B)
    f = headcloth(f, hair=(HAIR,), cloth="#e6d8b5", band="#5a3b26")
    return h, k, p, each_frame(f, manna_basket)


def manna_boy_idle():
    """The boy of the manna family: his boy in a rust tunic, a clay bowl of manna in one hand."""
    h, k, p, f = dressed_as("child-idle", "#a8542e", shoes=LEATHER, belt=CORD_B)
    def bowl(fr):
        hx, hy, hz = one_hand(fr, 1)
        return [(hx, hy - 1, hz, "#b0683a"), (hx, hy - 2, hz, "#b0683a"), (hx, hy - 1, hz + 1, "#f8f4e8"), (hx, hy - 2, hz + 1, "#f8f4e8")]
    return h, k, p, each_frame(f, bowl)


def manna_girl_idle():
    """The girl of the manna family: his girl in a sky-blue dress, a little basket of manna in both hands."""
    h, k, p, f = dressed_as("child-girl-idle", "#5a8ac0", shoes=LEATHER, belt="#e6d8b5")
    return h, k, p, each_frame(f, manna_basket)


def eli_idle():
    """Eli, the old priest at Shiloh (1 Samuel 3): his old man, gray beard, white linen under the blue robe of the ephod
    (Exodus 28:31), a gold sash and a white turban. (Zechariah is all white; Eli's blue robe tells them apart.)"""
    return with_hat(lambda: robe_with(old_man_idle()[3], ["#f4f1e8", "#2f4f9a", "#2f4f9a", "#2f4f9a"], "#c8a040", beard="#aaaaaa"), "turban")


# ---- Jesse Tree, week 3 (Dec 18, 2026): King David to Esther. Kings wear his Magi crown over a long royal robe.
def king_david_idle():
    """King David (2 Samuel 7; the psalms): his bearded man in a long purple royal robe with a gold belt, his Magi crown
    with a red jewel, a wooden harp with a gold top standing at his side in his hand."""
    h, k, p, f = with_hat(lambda: clergy(["#5a2a7a", "#5a2a7a", "#6b3a8a", "#6b3a8a"], GOLD, beard=True), "crown-red")
    hx, hy, hz = one_hand(f[0], 1)
    x = hx + 2  # the harp stands at his side, held by the hand: the pillar in front, the sound box behind, strings between
    # his arm keeps its 3 voxels: two of sleeve, then one hand, a voxel higher and out at the harp (his notes, Dec 21 and 22)
    f = [[v for v in fr if v[:3] not in ((hx, hy, hz), (hx, hy, hz + 1))] for fr in f]
    grip = [(hx, hy, hz + 1, "#6b3a8a"), (hx + 1, hy, hz + 1, SKIN)]
    wood, string = "#8a5a2e", "#f2efe4"
    harp = [(x, hy - 1, z, wood) for z in range(hz, hz + 5)] + [(x, y, hz + 4, GOLD) for y in (hy, hy + 1)]
    harp += [(x, hy + 2, z, wood) for z in range(hz, hz + 4)] + [(x, hy, hz, wood), (x, hy + 1, hz, wood)]
    harp += [(x, y, z, string) for y in (hy, hy + 1) for z in range(hz + 1, hz + 4)]
    return h, k, p, in_front(f, harp + grip)


PRAYER_POSES = {  # each arm stays his 3 voxels (2 of sleeve, 1 hand), moved as (dx, dy, dz) from the shoulder; the left arm mirrors it
    "orans": [(-1, 0, 0), (-2, 0, 0), (-2, 0, 1)],     # the Our Father: arms out to the side, forearms up, open hands
    "up": [(-1, 0, 0), (-1, 0, 1), (-1, 0, 2)],        # both arms straight up beside the head, hands high
    "together": [(0, 0, 0), (1, -1, -1), None],        # upper arm down, forearm forward and in: the hands meet at x 3 on the chest
    "open": [(0, -1, 0), (0, -2, 0), (0, -2, 1)],      # sleeves forward, hands open and turned up in front (offering)
}


def pray(frames, how):
    """A prayer pose that keeps his arms: each arm is 2 sleeve voxels and a 1-voxel hand (his note, Dec 18). The arm
    (the outside column from the shoulder down to the hand) is lifted off and put back in the new pose."""
    out = []
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        top = head_at(f)[0]
        hands = sorted((x, y, z) for (x, y, z), c in v.items() if c == SKIN and z < top - 3)
        xs = [x for x, _, _ in hands]
        for side, hx in ((1, max(xs)), (-1, min(xs))):
            hx, hy, hz = min((h for h in hands if h[0] == hx), key=lambda h: h[2])
            arm = [(hx, hy, hz + 2), (hx, hy, hz + 1), (hx, hy, hz)]  # shoulder sleeve, lower sleeve, hand
            cols = [v.pop(a) for a in arm]
            sx, sy, sz = arm[0]
            for i, d in enumerate(PRAYER_POSES[how]):
                if d is None: v[(3, sy - 1, sz - 1)] = SKIN; continue
                v[(sx - side * d[0], sy + d[1], sz + d[2])] = cols[i] if i < 2 else SKIN
        out.append([(*k, c) for k, c in v.items()])
    lo = min(min(x for x, _, _, _ in f) for f in out)
    ly = min(min(y for _, y, _, _ in f) for f in out)
    return [[(x - min(lo, 0), y - min(ly, 0), z, c) for x, y, z, c in f] for f in out]


ONE_ARM = {  # one arm at a time, as (dx out from the shoulder, dy, dz) for the shoulder sleeve, the lower sleeve and the hand
    "bless": [(0, 0, 0), (1, 0, 0), (1, 0, 1)],          # elbow out, the hand raised beside the head: in front of the face it merged with the cheek (his note)
    "teach": [(0, 0, 0), (1, 0, 0), (1, 0, 1)],          # elbow out, the hand up beside the head (speaking to a crowd)
    "lay": [(0, 0, 0), (1, -1, 1), (1, -2, 2)],          # the arm up and forward, the hand coming down on somebody's head (an ordination)
    "offer": [(0, 0, 0), (0, -1, 0), (0, -2, 0)],        # the arm held out forward, the hand open
}


def arms(frames, right=None, left=None):
    """One arm (or both) put in a ONE_ARM pose, the other left as it is. Like pray(): each arm stays his 3 voxels (2 of
    sleeve and a hand) and is moved on every frame from that frame's own shoulder, so it goes up and down with the idle.
    right is his right arm (the low-x side, where his one-hand hold is)."""
    out = []
    tall = max(frames, key=lambda f: head_at(f)[0])          # the raised hand keeps its place under the head on the low frame too
    ttop = head_at(tall)[0]
    drop = ttop - (min(z for x, y, z, c in tall if c == SKIN and z < ttop - 3) + 2)
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        top = head_at(f)[0]
        hands = sorted((x, y, z) for (x, y, z), c in v.items() if c == SKIN and z < top - 3)
        xs = [x for x, _, _ in hands]
        for side, hx, how in ((1, max(xs), left), (-1, min(xs), right)):
            if not how: continue
            hx, hy, hz = min((h for h in hands if h[0] == hx), key=lambda h: h[2])
            arm = [a for a in ((hx, hy, hz + 2), (hx, hy, hz + 1), (hx, hy, hz)) if v[a] not in (HAIR, *GRAY)]  # on the low frame the hair covers the shoulder: it stays hair (it became a brown sleeve and left a hole)
            cols = [v.pop(a) for a in arm]
            cols = [cols[0]] * (3 - len(cols)) + cols
            sx, sy, sz = hx, hy, top - drop
            for i, d in enumerate(ONE_ARM[how]): v[(sx + side * d[0], sy + d[1], sz + d[2])] = cols[i] if i < 2 else SKIN
        out.append([(*k, c) for k, c in v.items()])
    lo = min(min(x for x, _, _, _ in f) for f in out)
    ly = min(min(y for _, y, _, _ in f) for f in out)
    return [[(x - min(lo, 0), y - min(ly, 0), z, c) for x, y, z, c in f] for f in out]


def jesus_posed(right, left=None):
    """Jesus (his jesus-idle) with an arm pose: blessing (right hand raised in front) or teaching (right hand up beside
    him, left hand held out), his asks on Why Did God Become Man?, Dec 21, 2026."""
    h, k, p, f = clergy(["#9a2a2a", "#9a2a2a", "#2f5fae", "#2f5fae"], "#c9a640", beard=True)
    return h, k, p, put_hat(arms(f, right, left), "halo")


HIS_PRAYER = {"raised": 1, "out": 2, "up-front": 3, "forward": 0}  # his man-pray.vox (Dec 18): one pose per model


def his_pray(frames, pose, bob=False):
    """One of his own prayer poses (art/vox/man-pray.vox) put on any of his people: what his pose changed from his
    man-idle (the arms lifted off, the new arms added) is done to each frame, the sleeves in that frame's own color."""
    _, _, _, man = read("man-idle")
    _, _, _, mine = read("man-pray")
    m = mine[HIS_PRAYER[pose]]
    sx = min(x for x, _, _, c in m if c == "#0066ff") - min(x for x, _, _, c in man[0] if c == "#0066ff")
    base = {v[:3]: v[3] for v in man[0]}
    posed = {(x - sx, y, z): c for x, y, z, c in m}
    add = {k: c for k, c in posed.items() if base.get(k) != c}
    gone = [k for k in base if k not in posed]
    out = []
    t0 = max(z for _, _, z, _ in man[0])                     # his pose was drawn on his standing man: heights are counted from his head top
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        sleeve = v.get((1, 3, 2), v.get((5, 3, 2)))
        dz = max(z for _, _, z, _ in f) - t0 if bob else 0   # bob: the arms go down with the body on the idle's low frame (his note, Dec 20)
        for x, y, z in gone: v.pop((x, y, z + dz), None)
        if dz: [v.pop(k, None) for k in gone]                # and nothing of the old arms is left behind
        v.update({(x, y, z + dz): (SKIN if c == SKIN else sleeve) for (x, y, z), c in add.items()})
        if dz:                                               # on the low frame the shoulder was taken off with the old arm: the arm floated one block from the body (his note, Dec 21)
            for y, z in {(y, z + dz) for (x, y, z), c in add.items() if c != SKIN}:
                xs = [x for (x, yy, zz) in v if yy == y and zz == z]
                for x in range(min(xs), max(xs) + 1): v.setdefault((x, y, z), sleeve)
        out.append([(*k, c) for k, c in v.items()])
    lo = min(min(x for x, _, _, _ in f) for f in out)
    ly = min(min(y for _, y, _, _ in f) for f in out)
    return [[(x - min(lo, 0), y - min(ly, 0), z, c) for x, y, z, c in f] for f in out]


def stand_pray(made):
    """Standing with the joined hands of his own prayer frame (frame 5 of <body>-poses, which kneels): his standing
    frame, its arms taken off, and the sleeves and joined hands of his prayer frame put on at the same height under the
    head (his ask, Dec 20, 2026). made: a maker's result over all 12 pose frames."""
    h, k, p, f = made
    kn = f[4]
    t4 = max(z for _, _, z, _ in kn)
    two = []
    for stand in f[:2]:                                    # his two idle frames, so she still bobs while she prays (his note)
        t0 = max(z for _, _, z, _ in stand)
        v = {(x, y, z): c for x, y, z, c in stand if not (x in (1, 5) and y == 3 and z <= t0 - 4)}
        v.update({(x, y, z + t0 - t4): c for x, y, z, c in kn if y <= 2 and z == t4 - 4})
        two.append([(*key, c) for key, c in v.items()])
    return h, k, p, [two[i % 2] for i in range(len(f))]


def kneel_pray(body, pose):
    """Kneeling with the arms of one of his standing prayer poses (his picks, Dec 20, 2026): his own kneel frame (frame
    5 of <body>-poses), its joined hands and forearms taken off the chest, and what his man-pray pose changed from his
    man-idle put on at the shoulders. A child's arm is one voxel shorter (a sleeve and a hand, like his standing child).
    Nothing new is drawn. Holds still."""
    head_b, kids, pal, frames = man_beard_poses() if body == "man-beard" else read(body + "-poses")
    k = [v for v in frames[4] if v[3] != INSIDE]
    _, _, _, man = read("man-idle")
    _, _, _, mine = read("man-pray")
    m = mine[HIS_PRAYER[pose]]
    EYE = "#0066ff"
    sx = min(x for x, _, _, c in m if c == EYE) - min(x for x, _, _, c in man[0] if c == EYE)
    base = {v[:3]: v[3] for v in man[0]}
    posed = {(x - sx, y, z): c for x, y, z, c in m}
    add = {q: c for q, c in posed.items() if base.get(q) != c}
    gone = [q for q in base if q not in posed]
    dz = max(z for _, _, z, c in man[0] if c == EYE) - max(z for _, _, z, c in k if c == EYE)   # kneeling is shorter: line the heads up
    v = {(x, y, z + dz): c for x, y, z, c in k}
    sh = max(z for _, _, z, c in man[0] if c == EYE) - 2                                         # the shoulder row
    sleeve = v.get((1, 3, sh)) or v.get((5, 3, sh))
    chest = min(y for _, y, _, c in man[0] if c == EYE) + 1
    for q in [q for q, c in v.items() if q[2] <= sh and q[1] < chest and c != HAIR]: v.pop(q)    # his joined hands and forearms
    if v.get((3, chest, sh)) != v.get((2, chest, sh)) == v.get((4, chest, sh)): v[(3, chest, sh)] = v[(2, chest, sh)]   # what the hands hid
    for q in gone:
        if q[2] >= sh - 1: v.pop(q, None)
    for q in [q for q in v if q[0] in (1, 5) and q[2] == sh and q not in posed]: v.pop(q)
    arm = {q: (SKIN if c == SKIN else sleeve) for q, c in add.items()}
    if body.startswith("child"):
        d = lambda a, b: sum(abs(a[i] - b[i]) for i in range(3))
        for side in (lambda q: q[0] < 3, lambda q: q[0] > 3):
            sl = [q for q, c in arm.items() if c != SKIN and side(q)]
            for h in [q for q, c in arm.items() if c == SKIN and side(q)]:
                if len(sl) + ((1 if h[0] < 3 else 5, 3, sh) in v) < 2: continue                  # already a 2-voxel arm
                arm.pop(h); arm[min(sl, key=lambda q: d(q, h))] = SKIN
    v.update(arm)
    out = [(x, y, z - dz, c) for (x, y, z), c in v.items()]
    lo, ly = min(x for x, _, _, _ in out), min(y for _, y, _, _ in out)
    out = [(x - min(lo, 0), y - min(ly, 0), z, c) for x, y, z, c in out]
    return head_b, kids, pal, [out for _ in frames]


def solomon_idle(how="out"):
    """King Solomon praying at the Temple (1 Kings 8:22, "he spread out his hands toward heaven"): his man (no beard) in
    a long crimson royal robe with a gold belt and his Magi crown with a blue jewel, in one of his own prayer poses
    (man-pray.vox; "together" is the hands-at-the-chest pose from PRAYER_POSES)."""
    h, k, p, f = with_hat(lambda: clergy(["#9a1f2a", "#9a1f2a", "#b02a34", "#b02a34"], GOLD), "crown-blue")
    return h, k, p, pray(f, how) if how in PRAYER_POSES else his_pray(f, how)


def elijah_idle():
    """Elijah, "a hairy man with a leather belt" (2 Kings 1:8): his old man, gray beard, a rough cloak of brown hair
    (two browns, shaggy), a leather belt, barefoot."""
    SHAG = "#020304"
    h, k, p, f = robe_with(old_man_idle()[3], [SHAG] * 4, LEATHER, beard="#aaaaaa")
    f = [[(x, y, z, ("#6b4a2b", "#4f3520", "#7a5632")[(x + 2 * y + z) % 3] if c == SHAG else c) for x, y, z, c in fr] for fr in f]
    return h, k, p, bare(f)


def widow_idle():
    """The widow of Zarephath (1 Kings 17:12-16): his woman in a plain gray-brown dress with a dark veil, holding her jar
    of flour that never ran out."""
    h, k, p, f = dressed_as("woman-idle", "#6a5f52", shoes=LEATHER, belt="#3a3430")
    f = veiled(f, "#3a3a44")
    hs = hand_spots(f[0])
    hz, y0 = min(z for _, _, z in hs), min(y for _, y, _ in hs) - 1
    jar = [(x, y, z, "#b0683a") for x in (2, 3, 4) for y in (y0, y0 - 1) for z in (hz, hz + 1)] + [(3, y0, hz + 2, "#f8f4e8"), (3, y0 - 1, hz + 2, "#f8f4e8")]
    return h, k, p, in_front(f, jar)


def esther_idle():
    """Queen Esther (Esther 5:1-2): his woman in a long royal gown of deep rose with a gold belt, his Magi crown with a
    green jewel on her hair."""
    h, k, p, f = dressed_as("woman-idle", "#a8244a", shoes=GOLD, belt=GOLD)
    return h, k, p, put_hat(f, "crown-green")


def persian_king_idle():
    """King Xerxes holding out his gold scepter to Esther (Esther 5:2): his bearded man in a long blue royal robe with
    gold trim and his Magi crown, the scepter held out forward in one hand."""
    h, k, p, f = with_hat(lambda: clergy(["#1f3a7a", "#1f3a7a", "#2a4a9a", "#2a4a9a"], GOLD, beard=True), "crown-red")
    hx, hy, hz = one_hand(f[0], 1)
    rod = [(hx, hy - 1, hz, GOLD), (hx, hy - 2, hz + 1, GOLD), (hx, hy - 3, hz + 2, GOLD), (hx, hy - 4, hz + 3, GOLD)]
    return h, k, p, in_front(f, rod)


def joshua_idle():
    """Joshua: his bearded man in a red tunic with a leather breastplate, leather sandals and belt, and a bronze helmet."""
    h, k, p, f = dressed_as("man-beard-idle", "#9a2a2a", shoes=LEATHER, belt=LEATHER)
    out = []
    for fr in f:
        front = {}
        for x, y, z, c in fr:
            if c == "#9a2a2a" and 2 <= x <= 4: front[(x, z)] = min(front.get((x, z), 99), y)
        out.append([(x, y, z, "#7a5532" if c == "#9a2a2a" and front.get((x, z)) == y else c) for x, y, z, c in fr])
    helmet = box(1, 5, 2, 5, 7, 7, "#b8863a") + [(3, y, 8, "#b8863a") for y in (3, 4)] + [(x, 2, 6, "#8a6428") for x in (1, 5)]
    return h, k, p, cap_on(out, helmet)


def priest_trumpet_idle():
    """A priest at Jericho (Joshua 6:4): his bearded man in a white linen robe with a blue sash and a white turban,
    holding a ram's horn trumpet that curls up and forward."""
    h, k, p, f = with_hat(lambda: clergy(["#f4f1e8"] * 4, "#2f5fae", beard=True), "turban")
    hx, hy, hz = one_hand(f[0], -1)
    horn = [(hx, hy - 1, hz, "#d8c08a"), (hx, hy - 2, hz + 1, "#d8c08a"), (hx, hy - 2, hz + 2, "#cdb27a"),
            (hx, hy - 3, hz + 3, "#b8945a"), (hx, hy - 3, hz + 2, "#b8945a")]
    return h, k, p, in_front(f, horn)


def ruth_idle():
    """Ruth gleaning in the barley field (Ruth 2): his woman in a teal dress and his woman's veil in cream, holding
    a sheaf of barley upright in one hand."""
    h, k, p, f = dressed_as("woman-idle", "#3f7a8a", shoes=LEATHER, belt="#c8a060")
    f = veiled(f, "#e6d8b5")
    hx, hy, hz = one_hand(f[0], 1)
    sheaf = [(hx, hy - 1, z, "#d9b44a") for z in range(max(0, hz - 1), hz + 3)] + [(hx, hy - 1, hz, "#8a5a2e")]
    sheaf += [(hx, hy - 2, z, "#e8c860") for z in (hz + 2, hz + 3)] + [(hx, hy - 1, hz + 3, "#e8c860")]
    return h, k, p, in_front(f, sheaf)


def naomi_idle():
    """Naomi: his old woman, her gray hair under a dark blue veil, a brown dress (Elizabeth's way, other colors)."""
    head_b, kids, pal, gm = old_woman_idle()
    recolor = lambda c: "#2f3f5a" if c in GRAY or c == HAIR else "#6a5440" if c in (DRESS, SHOES) else "#3a2c20" if c == BELT else c
    return head_b, kids, pal, [[(x, y, z, recolor(c)) for x, y, z, c in f if c != INSIDE] for f in gm]


def samuel_idle():
    """The boy Samuel serving in the house of the Lord (1 Samuel 2:18-19): his boy in the little blue robe his mother
    made him, with a white linen ephod over the front."""
    h, k, p, f = dressed_as("child-idle", "#3a5fa0", shoes=LEATHER, belt=LINEN)
    out = []
    for fr in f:
        front = {}
        for x, y, z, c in fr:
            if c == "#3a5fa0" and 2 <= x <= 4: front[(x, z)] = min(front.get((x, z), 99), y)
        out.append([(x, y, z, LINEN if c == "#3a5fa0" and front.get((x, z)) == y else c) for x, y, z, c in fr])
    return h, k, p, out


def jesus_boy_idle():
    """Jesus as a boy at Nazareth: his boy in a plain robe of the same red as grown-up Jesus's tunic, a gold belt, and
    the halo. Skin and hair stay his markers (use the same look as jesus-idle)."""
    h, k, p, f = dressed_as("child-idle", "#9a2a2a", shoes=LEATHER, belt="#c9a640")
    return h, k, p, put_hat(f, "halo")


def fisherman(kind):
    """Peter, Andrew, James and John the day Jesus called them by the lake: the same men and colors as their saint
    cards (saints_match_extra), but plain fishermen, with no keys, cross, staff, pilgrim hat or scroll yet."""
    if kind == "peter":
        h, k, p, fs = clergy(["#2a4f8f", "#2a4f8f", "#e3b341", "#e3b341"], "#6b4226")
        return h, k, p, _with_old_head(fs, beard_col="#e8e5de")
    if kind == "andrew":
        return monk("#2e5fa8", None, "#6b4226", BEARD=True)                  # not gray yet, so the brothers don't look alike
    if kind == "james": return monk("#6b4423", None, "#4a2c1a", BEARD=True)
    return clergy(["#2f8a4c", "#2f8a4c", "#c8262f", "#c8262f"], "#6b4226")   # John, the youngest: no beard


def jesse_idle():
    """Jesse of Bethlehem, the shepherd: his old man, gray beard, a striped brown and cream shepherd's cloak, a head
    cloth, and a shepherd's crook."""
    STRIPE = "#010203"  # a stand-in, striped below
    h, k, p, f = robe_with(old_man_idle()[3], ["#6b4a2b", STRIPE, STRIPE, STRIPE], CORD_B, beard="#aaaaaa")
    f = [[(x, y, z, ("#6b4a2b", "#d8c7a0")[x % 2] if c == STRIPE else c) for x, y, z, c in fr] for fr in f]
    f = headcloth(f, cloth="#d8c7a0", band="#3a2c20")
    return h, k, p, in_front(f, staff_for(f))


def david_young_idle():
    """Young David the shepherd boy (1 Samuel 17:40): his boy in a tan tunic and leather belt, his sling in one hand
    (cord, pouch and a smooth stone)."""
    h, k, p, f = dressed_as("child-idle", "#c8a070", shoes=LEATHER, belt=LEATHER)
    hx, hy, hz = one_hand(f[0], 1)
    sling = [(hx, hy - 1, hz, "#5a3b26"), (hx, hy - 2, hz, "#8a5a2e"), (hx, hy - 2, hz + 1, "#9a9a9a")]
    return h, k, p, in_front(f, sling)


BLOOD, LOIN = "#a3121c", "#e8e0d0"


def mary_magdalene(pose="idle"):
    """Mary Magdalene, the first witness: his woman in a moss green dress, a rose red veil and an open cloak of the same
    cloth over her back and sleeves with a gold edge, her red-brown hair showing beside her face (Dec 21, 2026)."""
    CLOAK, EDGE, GREEN = "#b5443c", "#d9a441", "#557a4c"
    h, k, p, fs = read(f"woman-{pose}")
    out = []
    for f in veiled(fs, CLOAK) if pose == "idle" else [veiled([g], CLOAK)[0] if g else g for g in fs]:
        dress = [(x, y, z) for x, y, z, c in f if c == DRESS]
        if not dress:
            out.append(f); continue
        back, lo, hi, low = max(y for x, y, z in dress), min(x for x, y, z in dress), max(x for x, y, z in dress), min(z for x, y, z in dress)
        def dye(x, y, z, c):
            if c == DRESS: return EDGE if z == low and y == back else CLOAK if y == back or x in (lo, hi) else GREEN
            return LEATHER if c == SHOES else EDGE if c == BELT else c
        out.append([(x, y, z, dye(x, y, z, c)) for x, y, z, c in f if c != INSIDE])
    return h, k, p, out


def jesus_risen_idle():
    """The risen Jesus: his Jesus, all in white (his note, Dec 20, 2026)."""
    h, k, p, f = clergy([WHITE] * 4, "#e6dfcc", beard=True)
    return h, k, p, put_hat(f, "halo")


def jesus_risen_orans():
    """The risen Jesus with his arms straight out (his "orans": his own arms-out prayer pose), the arms going up and
    down with the idle (his ask, Dec 21, 2026)."""
    h, k, p, f = clergy([WHITE] * 4, "#e6dfcc", beard=True)
    return h, k, p, put_hat(his_pray(f, "out", bob=True), "halo")


def jesus_risen_bless():
    """The risen Jesus blessing with his right hand, as he went up to heaven (his note, Dec 27, 2026)."""
    h, k, p, f = clergy([WHITE] * 4, "#e6dfcc", beard=True)
    return h, k, p, put_hat(arms(f, "bless"), "halo")


def king_david_staff():
    """King David holding a staff in his hand (his ask, Dec 21, 2026): his own one-hand hold on each idle frame, the
    sleeve in the robe's purple, and a wooden staff with a gold top that goes up and down with the hand."""
    h, k, p, f = clergy(["#5a2a7a", "#5a2a7a", "#6b3a8a", "#6b3a8a"], GOLD, beard=True)
    posed, hands = hold_one(f, "man")
    out, low = [], min(h[2] for h in hands)
    for before, fr, (hx, hy, hz) in zip(f, posed, hands):
        old = {v[:3]: v[3] for v in before}
        robe = old.get((1, 3, 2), old.get((5, 3, 2), "#5a2a7a"))
        fr = [(x, y, z, c if (x, y, z) in old and old[(x, y, z)] == c or c == SKIN else robe) for x, y, z, c in fr]
        have = {v[:3] for v in fr}
        x = hx - 1 if hx < 3 else hx + 1                     # outside the holding hand, never across the face
        b = hz - low                                         # the whole staff moves with the hand: same length on every frame (it stretched: his note)
        staff = [(x, hy - 1, zz, ROD) for zz in range(b, b + low + 5)] + [(x, hy - 1, b + low + 5, GOLD)]
        out.append(fr + [t for t in staff if t[:3] not in have])
    return h, k, p, put_hat(out, "crown-red")


def crucified(base, blood=False, halo=False):
    """On the cross (his note, Dec 20, 2026): his man in his own "arms straight out" prayer pose, the body in skin
    color with one strip of cloth; with blood, red hands and feet. Holds still (both frames the same)."""
    head_b, kids, pal, frames = read(base)
    f = max(frames, key=lambda f: max(z for _, _, z, _ in f))
    posed = [v for v in his_pray([f], "out")[0] if v[3] != INSIDE]
    arm = max(z for _, _, z, c in posed if c in (SHIRT, SHOES))
    xs = [x for x, _, z, _ in posed if z == arm]
    out = []
    for x, y, z, c in posed:
        if c in (SHIRT, SHOES): c = LOIN if z == 1 else SKIN
        if blood and c == SKIN and (z == 0 or (z == arm and x in (min(xs), max(xs)))): c = BLOOD
        out.append((x, y, z, c))
    fs = [out for _ in frames]
    return head_b, kids, pal, put_hat(fs, "halo") if halo else fs


def monk_writing(ROBE, HOOD, CORD, BEARD=False):
    """A monk sitting with his hands forward (at a desk): his sit pose with the arms of his hold-close pose (his note,
    Dec 20, 2026: two of his poses combined). Holds still."""
    head_b, kids, pal, frames = monk(ROBE, HOOD, CORD, BEARD)
    P = monk_poses()[3]
    stand, sit, hold = ({v[:3]: v[3] for v in P[i]} for i in (0, 5, 10))
    dz = max(k[2] for k in sit) - max(k[2] for k in stand)
    v = dict(sit)
    for k in stand:
        if k not in hold: v.pop((k[0], k[1], k[2] + dz), None)
    for k, c in hold.items():
        if stand.get(k) != c: v[(k[0], k[1], k[2] + dz)] = c
    top = 4 + dz
    if BEARD:
        _, _, _, mb = read("man-beard-idle")
        b = max(mb, key=lambda f: max(z for _, _, z, _ in f))
        for x, y, z, c in b:
            if c == HAIR and y == 2 and z < 4: v[(x, y, z + dz)] = c
    color = {DRESS: ROBE, SHOES: ROBE, BELT: CORD, "#00ff00": SKIN}
    out = {k: color.get(c, c) for k, c in v.items() if c != INSIDE}
    if HOOD:
        for x in range(2, 5): out.setdefault((x, 5, top), HOOD)
    return head_b, kids, pal, [[(*k, c) for k, c in out.items()] for _ in frames]


MAKERS = {"old-man-idle": old_man_idle, "man-beard-poses": man_beard_poses, "old-man-poses": old_man_poses,
          "grandmother-poses": grandmother_poses, "priest-poses": priest_poses,
          "server-poses": lambda: server_poses(False), "east-server-poses": lambda: server_poses(True),
          "monk-poses": monk_poses, "nun-poses": nun_poses,
          **{f"woman-veil-{pose}": (lambda pose=pose: woman_veil(pose, False)) for pose in ("idle", "walk", "poses")},
          **{f"woman-hat-{pose}": (lambda pose=pose: woman_hat(pose)) for pose in ("idle", "walk", "poses")},
          **{f"grandmother-veil-{pose}": (lambda pose=pose: woman_veil(pose, True)) for pose in ("idle", "walk", "poses")},
          **{k: (lambda v=v: nun(*v)) for k, v in NUNS.items()},
          **{k: (lambda v=v: monk(*v)) for k, v in MONKS.items()},
          "monk-orthodox-skufia-idle": lambda: with_hat(lambda: monk(*MONKS["monk-orthodox-idle"]), "skufia"),
          "monk-orthodox-klobuk-idle": lambda: with_hat(lambda: monk(*MONKS["monk-orthodox-idle"]), "klobuk"),
          **{f"gardener-bugs-{pose}": (lambda pose=pose: with_hat(lambda: monk("#2f6b3f", "#2f6b3f", "#d8c7a0", pose=pose), "straw-hat")) for pose in ("idle", "walk")},
          **{f"gardener-double-{pose}": (lambda pose=pose: gardener_double(pose)) for pose in ("idle", "walk")},
          **{f"gardener-patient-{pose}": (lambda pose=pose: gardener_patient(pose)) for pose in ("idle", "walk")},
          **{f"gardener-green-{pose}": (lambda pose=pose: gardener_green(pose)) for pose in ("idle", "walk")},
          **{f"pizza-{pose}": (lambda pose=pose: porter_pizza(pose)) for pose in ("idle", "walk")},
          **{f"repair-{pose}": (lambda pose=pose: porter_repair(pose)) for pose in ("idle", "walk")},
          **{f"clown-{pose}": (lambda pose=pose: porter_clown(pose)) for pose in ("idle", "walk")},
          **{f"visitor-{k}-{pose}": (lambda k=k, pose=pose: porter_visitor(k, pose)) for k in PORTER_VISITORS for pose in ("idle", "walk")},
          **{f"usher-{pose}": (lambda pose=pose: usher_variant(f"man-{pose}", "#233759")) for pose in ("idle", "walk")},
          **{f"usher-young-{pose}": (lambda pose=pose: usher_variant(f"child-{pose}", "#2e5fa8", child=True)) for pose in ("idle", "walk")},
          **{f"usher-old-{pose}": (lambda pose=pose: usher_variant(f"man-{pose}", "#50545c", tie="#8a3a3a", old_head=True)) for pose in ("idle", "walk")},
          **{f"usher-respected-{pose}": (lambda pose=pose: usher_variant(f"man-beard-{pose}", "#1f293d", tie="#9e222b")) for pose in ("idle", "walk")},
          **{f"usher-{slug}-{pose}": (lambda role=role, pose=pose: usher_woman(pose, role)) for slug, role in (("woman", "usher"), ("young-girl", "girl"), ("old-woman", "old"), ("respected-woman", "respected"), ("choir", "choir")) for pose in ("idle", "walk")},
          **{f"usher-{kind}-{pose}": (lambda kind=kind, pose=pose: usher_man(kind, pose)) for kind in ("greeter", "sacristan") for pose in ("idle", "walk")},
          **{f"porter-{k}-{pose}": (lambda k=k, pose=pose: porter_variant(k, pose))
             for k in ("brother", "andre", "old", "dog", "sister", "bell", "respected", "novice", "cat") for pose in ("idle", "walk")},
          "bishop-walk": lambda: with_hat(lambda: clergy([CASSOCK] * 4, PURPLE, trim=PURPLE, chest=CROSS, pose="walk"), "zucchetto-purple"),
          **{f"crew-{k}-{pose}": (lambda k=k, pose=pose: crew_variant(k, pose))
             for k in ("sacristan", "hospitality", "groundskeeper", "choir", "monsignor") for pose in ("idle", "walk")},
          **{f"{k}-idle": (lambda k=k: saint_variant(k)) for k in ("bell-ringer-brother", "bell-ringer-sister")},
          **{f"saint-{k}-idle": (lambda k=k: saint_variant(k)) for k in (
              "dunstan", "hildegard", "chrysostom", "benedict", "clare", "carlo", "lawrence",
              "anthony", "cecilia", "lucy", "euphrosynos", "paschal", "zita", "martha")},
          **{f"saint-{k}-idle": (lambda k=k: saints_match_extra(k)) for k in (
              "peter", "paul", "andrew", "john", "james", "thomas",
              "augustine", "clement", "ignatius", "perpetua", "agnes", "helena",
              "nicholas", "vladimir", "olga", "macrina", "paraskevi", "theodosius", "nerses", "sergius", "josaphat",
              "francis", "patrick", "joan", "catherine",
              "john-paul-ii", "kolbe", "therese", "teresa-calcutta", "bakhita",
              "george", "kateri")},
          "mary-idle": mary_idle, "shepherd-idle": shepherd_idle,
          "magi-old-idle": lambda: with_hat(old_man_idle, "crown-red"),
          # for games that recolor habits themselves (Monastery Porter): his marker colors kept, only the coif fixed white
          "nun-marker-idle": lambda: nun("#eeeeee", HAIR, DRESS, BELT),
          "monk-marker-idle": lambda: monk(DRESS, DRESS, BELT),
          "nun-marker-walk": lambda: nun("#eeeeee", HAIR, DRESS, BELT, pose="walk"),
          "monk-marker-walk": lambda: monk(DRESS, DRESS, BELT, pose="walk"),
          # the mayor visiting Monastery Porter: his man (markers kept, the game dresses him) in a top hat
          "jesus-idle": jesus_idle, "jesus-walk": jesus_walk, "jesus-bless": lambda: jesus_posed("bless"), "jesus-teach": lambda: jesus_posed("teach", "offer"),
          "mayor-idle": lambda: with_hat(lambda: read("man-idle"), "top-hat"),
          "mayor-walk": lambda: with_hat(lambda: read("man-walk"), "top-hat"),
          "joseph-idle": joseph_idle,
          # walking and praying (his own walk and kneel frames, dressed the same way)
          **{f"{n}-{pose}": (lambda m=m, pose=pose: m(pose)) for n, m in (("mary", mary_idle), ("joseph", joseph_idle), ("shepherd", shepherd_idle)) for pose in ("walk", "kneel")},
          **{f"magi-old-{pose}": (lambda pose=pose: with_hat(lambda: old_man_idle(pose), "crown-red")) for pose in ("walk", "kneel")},
          **{f"magi-bearded-{pose}": (lambda pose=pose: with_hat(lambda: monk_free(f"man-beard-{pose}"), "crown-blue")) for pose in ("walk", "kneel")},
          **{f"magi-young-{pose}": (lambda pose=pose: with_hat(lambda: monk_free(f"man-{pose}"), "crown-green")) for pose in ("walk", "kneel")},
          "augustine-idle": augustine_idle, "east-priest-sprinkle": east_priest_sprinkle, "priest-mass-orans": priest_mass_orans, "priest-mass-sprinkle": priest_mass_arm, "priest-mass-pour": lambda: priest_mass_arm("pour"), "isaiah-idle": isaiah_idle, "zechariah-idle": zechariah_idle,
          "elizabeth-idle": elizabeth_idle, "john-baptist-idle": john_baptist_idle, "gabriel-idle": gabriel_idle,
          "angel-halo-idle": lambda: with_hat(angel_idle, "halo"), "mary-pray": lambda: stand_pray(mary_idle("poses")),
          "st-michael-idle": michael_idle, "st-raphael-idle": raphael_idle, "gabriel-orans": lambda: with_hat(lambda: angel_idle("out"), "halo"),  # "orans" to him is his own arms-straight-out pose (Dec 20)
          "angel-halo-pray": lambda: with_hat(lambda: angel_idle("together"), "halo"), "baby-idle": baby_idle, "baby-lying-idle": baby_lying_idle, "angel-idle": angel_idle,
          "pope-triregnum-idle": lambda: with_hat(lambda: recolor_top("priest-mass-idle", pallium), "triregnum"),
          "magi-bearded-idle": lambda: with_hat(lambda: monk_free("man-beard-idle"), "crown-blue"),
          "magi-young-idle": lambda: with_hat(lambda: monk_free("man-idle"), "crown-green"),
          "mary-holding-baby-idle": lambda: holding_baby(mary_idle, "#2a4f8f"),
          "elizabeth-holding-baby-idle": lambda: holding_baby(elizabeth_idle, "#6e3f63"),
          "bishop-mass-bless": lambda: with_hat(lambda: (lambda m: (*m[:3], arms(m[3], "offer")))(recolor_top("priest-mass-idle", lambda *a: a[3])), "mitre-west"),   # the bishop at Mass, his right hand held out to anoint (Confirmation)
          "child-asleep": lambda: lying(lambda: read("child-idle")), "child-girl-asleep": lambda: lying(lambda: read("child-girl-idle")),   # his sleeper rule, for a bedroom
          "joseph-asleep": lambda: lying(joseph_idle), "mary-asleep": lambda: lying(mary_idle),
          "jesus-risen-idle": jesus_risen_idle, "jesus-risen-orans": jesus_risen_orans, "jesus-risen-bless": jesus_risen_bless, "king-david-staff-idle": king_david_staff, "jesus-crucified": lambda: crucified("man-beard-idle", blood=True, halo=True),
          **{f"{b}-kneel-{p}": (lambda b=b, p=p: kneel_pray(b, p)) for b in ("man", "man-beard", "woman", "child") for p in HIS_PRAYER},
          # the girl: no arms raised, her side hair covers it (his note, Dec 20)
          "child-girl-kneel-forward": lambda: kneel_pray("child-girl", "forward"), "child-girl-kneel-up-front": lambda: kneel_pray("child-girl", "up-front"), "child-girl-kneel-out": lambda: kneel_pray("child-girl", "out"),
          "thief-crucified": lambda: crucified("man-idle"), "thief-beard-crucified": lambda: crucified("man-beard-idle"),
          **{k.replace("-idle", "-writing"): (lambda v=v: monk_writing(*v)) for k, v in MONKS.items()},
          "old-woman-idle": old_woman_idle, "old-woman-walk": lambda: old_woman_idle("woman-walk"),
          "joseph-holding-baby-idle": lambda: holding_baby(joseph_idle, "#3f6b4a"),
          "priest-cassock-idle": lambda: with_hat(lambda: clergy([CASSOCK] * 4, CASSOCK, chest=COLLAR), "biretta-black"),
          "priest-choir-idle": lambda: with_hat(lambda: clergy([CASSOCK, SURPLICE, SURPLICE, SURPLICE], SURPLICE), "biretta-black"),
          "bishop-idle": lambda: with_hat(lambda: clothes("everyday", PURPLE), "zucchetto-purple"),
          "bishop-choir-idle": lambda: with_hat(lambda: clothes("choir", PURPLE), "biretta-purple"),
          "bishop-mass-idle": lambda: with_hat(lambda: recolor_top("priest-mass-idle", lambda *a: a[3]), "mitre-west"),
          "cardinal-idle": lambda: with_hat(lambda: clothes("everyday", CARDINAL), "zucchetto-red"),
          "cardinal-choir-idle": lambda: with_hat(lambda: clothes("choir", CARDINAL), "biretta-red"),
          "pope-idle": lambda: with_hat(lambda: clergy([POPE, POPE, POPE_CAPE, POPE_CAPE], POPE_CAPE, chest=CROSS), "zucchetto-white"),
          "pope-mass-idle": lambda: with_hat(lambda: recolor_top("priest-mass-idle", pallium), "mitre-west"),
          "east-bishop-idle": lambda: with_hat(lambda: clergy([CASSOCK] * 4, CASSOCK, chest={(3, 3, 1): GOLD}, beard=True), "klobuk"),
          "adam-idle": adam_idle, "eve-idle": eve_idle, "noah-idle": noah_idle, "abraham-idle": abraham_idle,
          "isaac-idle": isaac_idle,
          "jacob-asleep": lambda: lying(jacob_idle), "joseph-coat-idle": joseph_coat_idle,
          "moses-idle": moses_idle, "manna-idle": manna_idle, "joshua-idle": joshua_idle, "priest-trumpet-idle": priest_trumpet_idle,
          "mary-magdalene-idle": mary_magdalene, "mary-magdalene-poses": lambda: mary_magdalene("poses"), "ruth-idle": ruth_idle, "naomi-idle": naomi_idle, "samuel-idle": samuel_idle, "jesus-boy-idle": jesus_boy_idle, "jesus-asleep": lambda: lying(jesus_idle), "old-man-lying": lambda: lying(old_man_idle),
          **{f"{n}-fisherman-idle": (lambda n=n: fisherman(n)) for n in ("peter", "andrew", "james", "john")}, "jesse-idle": jesse_idle,
          "peter-fisherman-teach": lambda: (lambda m: (*m[:3], arms(m[3], "teach", "offer")))(fisherman("peter")),   # Peter telling the crowd about Jesus at Pentecost
          "david-young-idle": david_young_idle,
          "manna-father-idle": manna_father_idle, "manna-boy-idle": manna_boy_idle, "manna-girl-idle": manna_girl_idle, "eli-idle": eli_idle,
          "king-david-idle": king_david_idle, "solomon-idle": solomon_idle, **{f"pray-{k}": (lambda k=k: solomon_idle(k)) for k in [*PRAYER_POSES, *HIS_PRAYER]}, "elijah-idle": elijah_idle, "widow-idle": widow_idle,
          "esther-idle": esther_idle, "persian-king-idle": persian_king_idle,
          "east-bishop-liturgy-idle": lambda: with_hat(lambda: recolor_top("east-priest-phelonion-idle", omophorion), "mitre-east")}


# ---- Candle Rack (Dec 18, 2026): "Your helper" and the people who come to pray -----------------------------------
# The game looks from the front and a little above, chest-up, so what tells a helper apart is on the head, the shoulders
# or held up high (x 0 or 6-7, beside the head). Heads, faces and hair are his; clothes and held things change.
def _server_dressed(pose, cassock, girl=False, props=None, alb=None, after=None):
    """His altar server (server-idle/-walk/-light) in another cassock; girl: his girl's head and hair on the same body.
    props(T, f) gives what the helper holds (T: the crown's layer), added to every frame."""
    head_b, kids, pal, fs = read(f"server-{pose}")
    out = []
    girls = read(f"child-girl-{'walk' if pose == 'walk' else 'idle'}")[3] if girl else None
    for f in fs:
        T = head_at(f)[0]
        v = {(x, y, z): ((cassock if z > 0 else c) if c == "#111111" else alb if (alb and c == "#dddddd") else c) for x, y, z, c in f if c != INSIDE}
        if girl:
            g = min(girls, key=lambda q: abs(head_at(q)[0] - T))
            gt = head_at(g)[0]
            for k in [k for k in v if k[2] >= T - 3]: del v[k]  # his boy's head goes, his girl's comes (same layers)
            for x, y, z, c in g:
                if c == INSIDE: continue
                dz = z - gt + T
                if dz >= T - 3 or (dz == T - 4 and c == HAIR and (x, y, dz) not in v): v[(x, y, dz)] = c
        for (x, y, z), c in (props(T, f) if props else {}).items(): v[(x, y, z)] = c
        if after: after(v, T)  # (repaint what is there: a hairband)
        out.append([(*k, c) for k, c in v.items()])
    return head_b, kids, pal, out


BRASS, WAX = "#c9a548", "#fff6dc"
FLAME = [("#ffb838", 0), ("#ffe169", 1)]


def _taper_up(x, T, lo, col=WAX):
    """A tall taper held high at x (y 2): wax, a brass foot and a two-voxel flame above the head."""
    return {**{(x, 2, z): col for z in range(lo, T + 1)}, (x, 2, lo - 1): BRASS, (x, 2, T + 1): "#ffb838", (x, 2, T + 2): "#ffe169"}


def candle_helper(kind, pose="idle"):
    if kind == "girl":  # his girl's hair beside her face tells her from the boy at once; a flat red hairband over the crown and down both sides
        # (Dec 19, 2026: the two upright red blocks read as horns. Nothing stands up now: the band only repaints hair already there)
        def band(v, T):
            for k in [(x, 3, T) for x in range(2, 6)] + [(x, 3, z) for x in (1, 6) for z in (T - 1, T - 2)]:
                if v.get(k) == HAIR: v[k] = "#d92b3a"
        return _server_dressed(pose, "#111111", girl=True, after=band)
    if kind == "bell":  # a blue alb and a brass handbell held up beside the head
        return _server_dressed(pose, "#111111", alb="#5b8fd9", props=lambda T, f: {**{(7, 2, z): "#6b4226" for z in (T - 3, T - 2)}, **{(x, y, z): "#e8b838" for x in (6, 7) for y in (1, 2, 3) for z in (T - 1, T)},
                                                                                 **{(x, y, T - 1): "#c9a548" for x in (6, 7) for y in (1, 3)}, (7, 2, T + 1): "#f6d76a"})
    if kind == "sacristan":  # a red cassock (no cap: a red skullcap is a cardinal's), the church's keys on his belt, a tall taper held high
        return _server_dressed(pose, "#111111", alb="#b8222a", props=lambda T, f: {**_taper_up(0, T, T - 3), (4, 3, 1): BRASS, (5, 3, 1): BRASS, (5, 3, 0): BRASS})
    if kind == "sister":  # the sanctuary lamp: a red glass lamp on a rod, a flame in it
        h, k, p, fs = nun("#eeeeee", "#233759", "#233759", "#e0b84a", pose=pose)
        return h, k, p, _add_prop(fs, lambda f: (lambda T: {**{(7, 2, z): "#7a5230" for z in range(1, T - 1)},
                                                                    **{(x, y, z): "#d92626" for x in (6, 7) for y in (1, 2) for z in (T - 1, T)}, (6, 1, T + 1): BRASS, (7, 2, T + 1): BRASS,
                                                                    (6, 2, T - 1): "#ffe169", (7, 1, T): "#ffb838"})(head_at(f)[0]))
    if kind == "grandmother":  # a gray bun under a cream veil, a box of matches held up, one match lit
        h, k, p, fs = woman_veil(pose, True)
        fs = [[(x, y, z, "#7a5a8a" if c == DRESS else c) for x, y, z, c in f] for f in fs]
        return h, k, p, _add_prop(fs, lambda f: (lambda T: {**{(x, y, z): "#c8262f" for x in (6, 7) for y in (1, 2) for z in (T - 3, T - 2)}, (6, 1, T - 3): "#f4f1e8", (7, 1, T - 3): "#f4f1e8",
                                                                    (6, 1, T - 1): "#f4f1e8", (6, 1, T): "#d92b3a", (7, 2, T - 1): "#f4f1e8", (7, 2, T): "#d92b3a",
                                                                    (6, 2, T - 1): "#f4f1e8", (6, 2, T): "#d92b3a", (7, 2, T + 1): "#ffb838", (7, 2, T + 2): "#ffe169"})(head_at(f)[0]))
    if kind == "deacon":  # a white alb, a gold stole across the shoulder, a long brass lighter held high
        h, k, p, fs = clergy([SURPLICE] * 4, "#e0b84a", pose=pose)
        def stole(f):
            T = head_at(f)[0]; top = T - 3
            return {**{(6, 2, z): BRASS for z in range(0, T + 1)}, (6, 2, T + 1): "#ffb838", (6, 2, T + 2): "#ffe169", (6, 1, T - 1): BRASS,
                    (2, 3, top - 1): GOLD, (3, 3, top - 2): GOLD, (4, 3, max(1, top - 3)): GOLD}
        return h, k, p, _add_prop(fs, stole)
    # the old brother: a gray beard, a brown habit, a thick beeswax candle held high that burns long
    h, k, p, fs = monk("#6b4a30", "#6b4a30", "#d8c7a0", pose=pose)
    fs = _with_old_head(fs, beard_col="#aaaaaa")
    return h, k, p, _add_prop(fs, lambda f: (lambda T: {**{(x, y, z): WAX for x in (6, 7) for y in (1, 2) for z in range(T - 4, T + 1)}, **{(x, y, T - 5): BRASS for x in (6, 7) for y in (1, 2)},
                                                           (6, 2, T + 1): "#ffb838", (6, 2, T + 2): "#ffe169"})(head_at(f)[0]))


HELPERS = ("girl", "bell", "sacristan", "sister", "grandmother", "deacon", "old")


# People who come to pray (seen from behind and above: a kerchief, a veil, a vest, a pack on the back). Women's kerchiefs and veils
# stay; no man wears a hat in church (his answer, Dec 19, 2026). Their kneel is frame 5 of his "<body>-poses" (the game bows the head).
def pray_variant(kind, pose="idle"):
    global KNEEL_FROM_POSES
    KNEEL_FROM_POSES = pose == "kneel"
    try: return _pray_variant(kind, pose)
    finally: KNEEL_FROM_POSES = False


def _pray_variant(kind, pose="idle"):
    if kind == "mother":  # his woman in a blue kerchief with white dots
        h, k, p, fs = read(f"woman-{pose}")
        return h, k, p, [[(x, y, z, ("#fbf8ee" if (x + y + z) % 5 == 0 else "#2e5fa8") if c == HAIR and not (y == min(q[1] for q in f if q[3] == "#0066ff") and z < head_at(f)[0] - 1) else c)
                          for x, y, z, c in f if c != INSIDE] for f in fs]
    if kind == "granny":  # gray hair under a cream veil, a mauve dress
        h, k, p, fs = woman_veil(pose, True)
        return h, k, p, [[(x, y, z, "#8a6a9a" if c == DRESS else c) for x, y, z, c in f] for f in fs]
    if kind == "nun":  # a white habit, a black veil
        return nun("#eeeeee", "#111111", "#efefea", "#111111", pose=pose)
    if kind == "monk":  # a brown habit, the hood folded down his back, his own bare head (no skufia: no hat in church)
        return monk("#4a3122", "#4a3122", "#d8c7a0", pose=pose)
    if kind == "worker":  # a man in a yellow safety vest, his orange work cap tucked in his belt at the back
        h, k, p, fs = read(f"man-{pose}")
        fs = [[(x, y, z, "#f2c21a" if c == "#ffcc99" else c) for x, y, z, c in f if c != INSIDE] for f in fs]
        def cap(f):  # (his man has no belt marker: the cap hangs from the vest's back, at its lowest back row)
            vest = [(y, z) for x, y, z, c in f if c == "#f2c21a"]
            if not vest: return {}
            by = max(y for y, _ in vest) + 1
            zt = max(z for y, z in vest if y == by - 1)
            return {**{(x, by, z): "#e8741a" for x in (3, 4) for z in (zt, zt - 1)}, (3, by + 1, zt - 1): "#c2570f", (4, by + 1, zt - 1): "#c2570f"}
        return h, k, p, _add_prop(fs, cap)
    # traveler: a pack with a bedroll on his back, his pilgrim's hat hung on it (not worn)
    h, k, p, fs = read(f"man-beard-{pose}")
    fs = [[v for v in f if v[3] != INSIDE] for f in fs]
    def pack(f):
        T = head_at(f)[0]; top = T - 3
        by = max(y for x, y, z, c in f if z < top) + 1
        return {**{(x, y, z): "#7a5230" for x in (2, 3, 4) for y in (by, by + 1) for z in range(0, max(1, top - 1))},
                **{(x, by + 1, top - 1): "#d8c7a0" for x in (2, 3, 4)}, (3, by + 2, 1): "#c9a548",
                **{(x, by + 2, z): "#3a2a1a" for x in (2, 3, 4) for z in (1, 2) if (x, z) != (3, 1)}}  # the hat on its cord
    return h, k, p, _add_prop(fs, pack)


PRAYERS = ("mother", "granny", "nun", "monk", "worker", "traveler")
MAKERS.update({f"candle-helper-{k}-{pose}": (lambda k=k, pose=pose: candle_helper(k, pose)) for k in HELPERS for pose in ("idle", "walk")})
def deacon(pose="idle"):
    """A deacon in church, his hands free: the candle rack's deacon without the lighter (Bishops, Priests and Deacons, Dec 23, 2026)."""
    h, k, p, fs = clergy([SURPLICE] * 4, "#e0b84a", pose=pose)
    return h, k, p, _add_prop(fs, lambda f: (lambda top: {(2, 3, top - 1): GOLD, (3, 3, top - 2): GOLD, (4, 3, max(1, top - 3)): GOLD})(head_at(f)[0] - 3))


MAKERS["deacon-idle"] = deacon
MAKERS["east-priest-cassock-idle"] = lambda: clergy([CASSOCK] * 4, CASSOCK, chest=CROSS, beard=True)   # a Byzantine priest at home, out of his vestments (his note, Dec 23, 2026)
MAKERS["bishop-mass-ordain"] = lambda: with_hat(lambda: (lambda m: (*m[:3], arms(m[3], "lay", "lay")))(recolor_top("priest-mass-idle", lambda *a: a[3])), "mitre-west")   # both hands on the man he ordains
MAKERS["east-bishop-liturgy-ordain"] = lambda: with_hat(lambda: (lambda m: (*m[:3], arms(m[3], "lay", "lay")))(recolor_top("east-priest-phelonion-idle", omophorion)), "mitre-east")
MAKERS.update({f"candle-helper-{k}-light": (lambda k=k: candle_helper(k, "light")) for k in ("girl", "bell", "sacristan")})
MAKERS.update({f"pray-{k}-{pose}": (lambda k=k, pose=pose: pray_variant(k, pose)) for k in PRAYERS for pose in ("idle", "walk", "kneel")})


# ---- Convent Kitchen's chefs (Dec 19, 2026): "<kitchen-chef-ID>-idle" -------------------------------------------
# In play the cook stands BEHIND the counter: only the head and one row of shoulder show, so a chef is told apart by what is on the
# head (veil, scarf, mitre, crown) and by the color of the one shoulder row. They hold NOTHING (his review, Dec 19, 2026: "put all
# their items in the backdrop and not as idling with them"): each saint's sign is a prop in the kitchen's back wall instead
# (apps/kitchen/public/js/chef-signs.js). Only St. Brigid keeps her cross of rushes (he marked her GOOD). His heads, faces and hair are kept (markers,
# the game repaints them); habits and held things use fixed colors, so no game look can turn them pink. Built from his models
# (his nun, monk, woman, man-beard, grandmother), and from the saint variations the kitchen already used.
KW = dict(W="#d9a65a", w="#8a5a2a", I="#3c4048", i="#8a909c", S="#f6f6f2", R="#d92b3a", r="#f06a7a", G="#3f9a45", g="#7fd070", Y="#e8b838", B="#c9a548",
          L="#c98a32", l="#e8b04f", P="#8e5fd0", p="#c9a0f0", K="#1c1c22", C="#f5ebd0", F="#ff9a2a", O="#ffd23a", D="#7a5230", N="#b8222a", U="#2e5fa8", Q="#b8662e", q="#e0894a")


def _art(rows, x0, ztop, y=2, legend=KW):
    """Pixel art for a held thing: rows from the top (z = ztop) down, columns from x0; '.' is empty."""
    return {(x0 + i, y, ztop - j): legend[ch] for j, row in enumerate(rows) for i, ch in enumerate(row) if ch != "."}


def _kitchen_props(frames, make):
    """Add what the chef holds: make(T) gives {(x, y, z): color}, T the layer of the crown of this frame's head."""
    return _add_prop(frames, lambda f: make(head_at(f)[0]))


def _scarf(frames, color, rows=1):
    """A headscarf: the crown's top `rows` layers of hair become cloth (the face and the hair beside it stay his)."""
    out = []
    for f in frames:
        T = head_at(f)[0]
        out.append([(x, y, z, color if c == HAIR and z > T - rows else c) for x, y, z, c in f])
    return out


def kitchen_chef(kind, pose="idle"):
    if kind == "sister":  # Sister Teresa: black habit, white coif, a white apron bib (her wooden spoon is on the wall: chef-signs.js)
        h, k, p, fs = nun("#eeeeee", "#111111", "#1c1c22", "#d8c7a0")
        return h, k, p, _apron(fs, max_z=3)
    if kind == "novice":  # Brother Lawrence: a brown habit with a dark rope (never the pale cord that read as pink), (his pot is on the wall)
        h, k, p, fs = monk("#8b5a2b", "#8b5a2b", "#2b1d12")
        return h, k, p, fs
    if kind == "autochop":  # St. Euphrosynos the cook (Orthodox, Sept 11): (his apple branch is on the wall)
        h, k, p, fs = saint_variant("euphrosynos")
        fs = [[v for v in f if not (v[0] == 0 and v[2] <= 2)] for f in fs]
        return h, k, p, fs
    if kind == "fastcook":  # St. Paschal Baylon: a shepherd as a boy, then an Alcantarine Franciscan brother (gray-brown habit, white cord); his crook is on the wall
        h, k, p, fs = monk("#8b7e6a", "#8b7e6a", "#f4efe2", BEARD=True)
        return h, k, p, _apron(fs)
    if kind == "autoskillet":  # St. Lawrence, deacon and martyr: red dalmatic with gold, his gridiron is on the wall
        h, k, p, fs = saint_variant("lawrence")
        fs = [[v for v in f if not (v[0] == 0 and v[2] <= 2)] for f in fs]
        return h, k, p, fs
    if kind == "automeasure":  # St. Hildegard of Bingen: a deep purple veil (her visions), her herbs are on the wall
        h, k, p, fs = nun("#eeeeee", "#4a3a78", "#2a2440", "#d8c7a0")
        return h, k, p, fs
    if kind == "autobake":  # St. Zita, patron of kitchens and servants: a cream headscarf, her loaf is on the wall
        h, k, p, fs = saint_variant("zita")
        fs = [[v for v in f if not (v[0] == 0 and v[2] <= 2)] for f in fs]
        return h, k, p, _scarf(fs, "#f4efe2")
    if kind == "autoplate":  # St. Martha, patron of cooks: her ladle is on the wall
        h, k, p, fs = saint_variant("martha")
        fs = [[v for v in f if not (v[0] == 0 and v[2] <= 2)] for f in fs]
        return h, k, p, fs
    if kind == "patient":  # St. Benedict: black habit, gray beard, his Rule is on the wall
        h, k, p, fs = saint_variant("benedict")
        fs = [[v for v in f if not (v[0] == 0 and v[2] <= 2)] for f in fs]
        return h, k, p, fs
    if kind == "brigid":  # St. Brigid of Kildare: a white veil over a green Irish mantle, her cross of rushes
        h, k, p, fs = woman_veil("idle", False)
        fs = [[(x, y, z, "#2f8a4c" if c == DRESS else "#f4efe2" if c == BELT else c) for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, _kitchen_props(_apron(fs, color="#f4efe2", max_z=3), lambda T: _art([".Y.", "YYY", "YWY", ".Y."], 6, T + 2))
    if kind == "elizabeth":  # St. Elizabeth of Hungary: a princess who fed the poor; a small gold circlet; her roses are on the wall
        h, k, p, fs = read("woman-idle")
        fs = [[(x, y, z, "#8a3f6a" if c == DRESS else "#e8b838" if c == BELT else c) for x, y, z, c in f if c != INSIDE] for f in fs]
        return h, k, p, put_hat(fs, "crown-red")
    if kind == "honoratus":  # St. Honoratus of Arles, patron of bakers: a bishop's mitre; the baker's peel is on the wall
        h, k, p, fs = monk("#efefea", "#efefea", "#c9a548")
        return h, k, p, put_hat(fs, "mitre-west")
    # anthony: St. Anthony of Padua, Franciscan: the lily and "St. Anthony's Bread" are on the wall
    h, k, p, fs = monk("#5a3b26", "#5a3b26", "#d8c7a0")
    return h, k, p, fs


KITCHEN_CHEFS = ("sister", "novice", "autochop", "fastcook", "autoskillet", "automeasure", "autobake", "autoplate", "patient",
                 "brigid", "elizabeth", "honoratus", "anthony")
MAKERS.update({f"kitchen-chef-{k}-idle": (lambda k=k: kitchen_chef(k)) for k in KITCHEN_CHEFS})

def bell_saint(kind):
    """Bell Tower's four newest ringers (Dec 19, 2026): St. Gregory (chant), St. Romanos (Eastern hymns), St. Agatha (bell
    founders). King David is king_david_idle. Each keeps his heads and hair; clothes and one small held thing change."""
    if kind == "gregory":  # Pope Gregory the Great: white chasuble with the pallium, white cap, and a chant scroll
        h, k, p, fs = recolor_top("priest-mass-idle", pallium)
        # (his note, Dec 19, 2026: "a black voxel inside his robes is distracting": the pallium's lone black cross voxel is now robe
        # white, and a small gold pectoral cross sits mid-chest on both frames)
        fs = [[(x, y, z, "#f4f1e8" if c in ("#ff77a8", CASSOCK) else "#e3b341" if c in STOLE or (x, y, z) == (4, 3, 2) else c)
               for x, y, z, c in f if c != INSIDE] for f in fs]
        scroll = lambda f: {(0, 2, 1): PARCHMENT, (0, 2, 2): PARCHMENT, (0, 2, 3): PARCHMENT, (0, 1, 2): "#2b2416", (0, 1, 3): ROD, (0, 1, 1): ROD}
        return h, k, p, put_hat(_add_prop(fs, scroll), "zucchetto-white")
    if kind == "romanos":  # the Melodist, a deacon: his Eastern vestment in blue, a bare head, the kontakion scroll
        h, k, p, fs = read("east-priest-phelonion-idle")
        fs = [[(x, y, z, "#2e5f8a" if c in ("#ffcc66", "#ffff33") else c) for x, y, z, c in f if c != INSIDE] for f in fs]
        scroll = lambda f: {(0, 2, 1): PARCHMENT, (0, 2, 2): PARCHMENT, (0, 2, 3): PARCHMENT, (0, 1, 2): "#2b2416", (0, 1, 3): ROD, (0, 1, 1): ROD}
        return h, k, p, _add_prop(bare_head(fs), scroll)
    if kind == "agatha":  # patroness of bell founders: a red gown, a white veil, a little golden bell in her hand
        h, k, p, fs = read("woman-idle")
        out = []
        for f in fs:
            top = head_at(f)[0]
            out.append([(x, y, z, ("#f4efe2" if (z >= top - 1 or (y >= 5 and z >= top - 4)) else "#4a2c1a") if c == HAIR
                         else "#b8222a" if c in (DRESS, SHOES) else "#e3b341" if c == BELT else c)
                        for x, y, z, c in f if c != INSIDE])
        bell = lambda f: {(0, 2, 3): "#6b4226", (0, 2, 2): "#e8b838", (0, 2, 1): "#f2c94c", (0, 1, 1): "#e8b838", (0, 3, 1): "#e8b838", (0, 2, 0): "#3a2a1a"}
        return h, k, p, _add_prop(out, bell)
    raise KeyError(kind)


MAKERS.update({f"saint-{k}-idle": (lambda k=k: bell_saint(k)) for k in ("gregory", "romanos", "agatha")})


def saint_john_old(pose="idle"):
    """Saint John the Apostle as a very old man in Ephesus (Dec 2026, the Saints lessons): the clothes of
    john-fisherman-idle (green, red cloak) with the grandfather's gray head. `writing`: he sits, hands forward, at a desk."""
    if pose == "writing": h, k, p, fs = monk_writing("#2f8a4c", None, "#c8262f")
    else: h, k, p, fs = clergy(["#2f8a4c", "#2f8a4c", "#c8262f", "#c8262f"], "#6b4226")
    return h, k, p, _with_old_head(fs, beard_col="#d8d5ce")


MAKERS.update({f"saint-john-old-{k}": (lambda k=k: saint_john_old(k)) for k in ("idle", "writing")})


def east_nun(pose="idle"):
    """The Eastern nun (host of How We Pray, his pick, Dec 22, 2026): his all-black nun, her ears showing, with his klobuk (the
    tall flat-topped monastic hat) added and nothing else changed. Skin and eyes stay his markers. pose: idle, walk, or poses (all
    12 of his woman's poses)."""
    VEIL, HABIT = "#111111", "#1c1c22"
    h, k, p, fs = read(f"woman-{pose}")
    color = {HAIR: VEIL, DRESS: HABIT, SHOES: HABIT, BELT: VEIL}
    return h, k, p, put_hat([[(x, y, z, color.get(c, c)) for x, y, z, c in f if c != INSIDE] for f in fs], "klobuk")


for _p in ("idle", "walk", "poses"):
    MAKERS[f"east-nun-{_p}"] = lambda _p=_p: east_nun(_p)

def cross_hold(name):
    """The sign of the cross one touch at a time (How We Pray, "The Sign of the Cross"): his poses sheet with four frames he does
    not need there replaced by the engine's own sign of the cross (`cross` in core.js: only the right arm moves, the same sleeves
    and one hand, but a grown-up's hand reaches the forehead, over the eyes), so a cue can hold each touch while Sister explains it: kneel = forehead, peek = chest, bless = left shoulder,
    sit = right shoulder (their own left and right). name: man, child, child-girl, east-nun."""
    h, k, p, fs = read("child-poses" if name == "child" else f"{name}-poses") if name != "east-nun" else east_nun("poses")
    fs = [list(f) for f in fs]
    if name == "child":                                                # his boy's poses: a white shirt and black shoes, read as the markers (three.mjs does the same)
        fs = [[(x, y, z, {"#dddddd": "#ffcc99", "#111111": "#ffcccc"}.get(c, c)) for x, y, z, c in f] for f in fs]
    base = {(x, y, z): c for x, y, z, c in fs[0]}
    eyes = [q for q, c in base.items() if c == "#0066ff"]
    cx, fy, sh = (min(e[0] for e in eyes) + max(e[0] for e in eyes)) // 2, min(e[1] for e in eyes), max(e[2] for e in eyes) - 2
    arm = []
    while len(arm) < 3 and (cx - 2, fy + 1, sh - len(arm)) in base:
        arm.append((cx - 2, fy + 1, sh - len(arm)))
    sleeve, hand = base[arm[0]], base[arm[-1]]
    F, B, O = fy, fy + 1, fy - 1                                       # the face's plane, the body's, and one out in front
    pts = ([[(-1, 1, O), (0, 2, O), (0, 3, O)], [(-2, 0, B), (-1, -1, F), (0, -1, F)], [(-1, 0, F), (0, 0, F), (1, 0, F)], [(-2, 0, B), (-2, -1, B), (-2, 0, F)]]
           if len(arm) == 3 else [[(-1, 1, O), (0, 2, O)], [(-1, 0, F), (0, 0, F)], [(0, 0, F), (1, 0, F)], [(-2, 0, B), (-2, 0, F)]])
    for slot, way in zip((4, 8, 7, 5), pts):
        f = {q: c for q, c in base.items() if q not in arm}
        for i, (dx, dz, y) in enumerate(way):
            f[(cx + dx, y, sh + dz)] = hand if i == len(way) - 1 else sleeve
        fs[slot] = [(*q, c) for q, c in f.items()]
    return h, k, p, fs


for _n in ("man", "child", "child-girl", "east-nun"):
    MAKERS[f"{_n}-cross-poses"] = lambda _n=_n: cross_hold(_n)


def cross_still(name, slot):
    """One touch of the sign of the cross as a standing figure of its own (for a thumbnail), on both idle frames."""
    h, k, p, fs = cross_hold(name)
    idle = east_nun("idle") if name == "east-nun" else read(f"{name}-idle")
    return idle[0], idle[1], idle[2], [fs[slot]] * len(idle[3])


MAKERS["east-nun-cross-shoulder"] = lambda: cross_still("east-nun", 5)   # her right shoulder: the Eastern way
MAKERS["man-cross-shoulder"] = lambda: cross_still("man", 7)            # his left shoulder: the Roman way

def child_orans(body):
    """A child standing with his arms straight out (his "orans"; How We Pray, "The Glory Be"): his own standing child, both idle
    frames, only the arms moved: the sleeve at the shoulder and ONE hand beside it, as on his `child-kneel-out`."""
    h, k, p, fs = read(f"{body}-idle")
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        eyes = [q for q, c in v.items() if c == "#0066ff"]
        cx, by, sh = (min(e[0] for e in eyes) + max(e[0] for e in eyes)) // 2, min(e[1] for e in eyes) + 1, max(e[2] for e in eyes) - 2
        # the cloth his sleeve has on the frame where his arm is whole
        cloth = next(c for g in fs for x, y, z, c in g if c not in (SKIN, INSIDE) and y == by and x == cx - 2 and z == max(q[2] for q in g if q[3] == "#0066ff") - 2)
        for s in (-1, 1):
            for z in range(sh - 2, sh):
                if v.get((cx + 2 * s, by, z)) == SKIN: v.pop((cx + 2 * s, by, z))
            v[(cx + 2 * s, by, sh)] = cloth
            v[(cx + 3 * s, by, sh)] = SKIN
        out.append([(*q, c) for q, c in v.items()])
    lo = min(0, min(q[0] for f in out for q in f))
    return h, k, p, [[(x - lo, y, z, c) for x, y, z, c in f] for f in out]


for _n in ("child", "child-girl"):
    MAKERS[f"{_n}-orans"] = lambda _n=_n: child_orans(_n)


def seated_robe(name, up, legs, hem, feet=SKIN):
    """A robed figure sitting: his feet row becomes a lap, and the robe hangs from it. `up`: how many voxels the lap is off the ground;
    `legs(x columns)`: [(x, y)] where the robe hangs down; `hem`: the lap's (x, y) cells."""
    h, k, p, f = MAKERS[name]()
    out = []
    for g in f:
        low = min(z for x, y, z, c in g); robe = next(c for x, y, z, c in g if z == low and c not in (SKIN, INSIDE))
        v = {(x, y, z + up): c for x, y, z, c in g if z > low}
        for x, y in hem: v[(x, y, up)] = robe
        for x, y in legs:
            for z in range(1, up): v[(x, y, z)] = robe
            v[(x, y, 0)] = feet
        lo = min(0, min(q[0] for q in v)); out.append([(x - lo, y, z, c) for (x, y, z), c in v.items()])
    return h, k, p, out


def kneeling_robe(name):
    """A robed figure kneeling up: one voxel lower, the robe pooled on the floor behind him."""
    h, k, p, f = MAKERS[name]()
    out = []
    for g in f:
        low = min(z for x, y, z, c in g); robe = next(c for x, y, z, c in g if z == low and c not in (SKIN, INSIDE))
        v = {(x, y, z - 1): c for x, y, z, c in g if z > low}
        cols = sorted({x for x, y, z, c in g if z == low})
        for x in cols:
            for y in (4, 5): v[(x, y, 0)] = robe
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


# Jesus on the donkey (Palm Sunday): his robe hangs down on both sides of its back. The donkey is `riding-donkey` in how-we-live.js.
MAKERS["jesus-riding-idle"] = lambda: seated_robe("jesus-idle", 2, [(0, 2), (0, 3), (6, 2), (6, 3)], [(x, y) for x in range(0, 7) for y in (2, 3, 4)])
MAKERS["jesus-riding-walk"] = MAKERS["jesus-riding-idle"]   # the donkey walks, he sits: no swinging arms (Dec 23)
# Holy Thursday: Peter sits on a stool, Jesus kneels before him to wash his feet
def low_seat(name):
    """A robed figure on a low stool, as his own sit pose has it: the row with the hands is the lap, the knees one voxel forward,
    and two foot blocks under them (his note, Dec 23: a separate lap row made the body too long)."""
    h, k, p, f = MAKERS[name]()
    out = []
    for g in f:
        low = min(z for x, y, z, c in g); robe = next(c for x, y, z, c in g if z == low and c not in (SKIN, INSIDE))
        lap = sorted((x, y) for x, y, z, c in g if z == low); front = min(y for x, y in lap); v = {(x, y, z): c for x, y, z, c in g if z > low}
        for x, y in lap: v[(x, y, low + 1)] = robe; v[(x, y - 1, low + 1)] = robe
        for x in (lap[0][0], lap[-1][0]): v[(x, front - 1, low)] = SKIN
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


MAKERS["peter-fisherman-sit"] = lambda: low_seat("peter-fisherman-idle")
MAKERS["jesus-kneeling-idle"] = lambda: kneeling_robe("jesus-idle")


# ---- The Stations of the Cross (How We Pray, lesson 10, Dec 23, 2026) ---------------------------------------------
def way_tall_first(frames):
    """His idle frames, the standing one first (his files don't keep one order)."""
    return sorted(frames, key=lambda f: -max(z for _, _, z, c in f if c == "#0066ff"))


def carry_side(frames):
    """Carrying the cross: his left hand is lifted beside his own sleeve (no longer arm: the sleeve and ONE hand), and the beam lies
    on it, at the shoulder beside his head. The arm stays at one height on every frame (it bears a weight that rests on the ground). The hand is
    painted #00ff00, so a lesson's `holds:` lays the cross there."""
    out = []
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        for k in [k for k, c in v.items() if c == SKIN and k[0] >= 5 and k[2] <= 1]: v.pop(k)          # the hand that hung there
        assert (5, 3, 2) in v                                             # his own sleeve at the shoulder; the arm never grows
        v[(6, 3, 2)] = "#00ff00"
        out.append([(*k, c) for k, c in v.items()])
    return out


def skin_hand(frames):
    """The same with the hand in his skin color: for a picture without anything held (the poses file keeps the #00ff00 one)."""
    return [[(x, y, z, SKIN if c == "#00ff00" else c) for x, y, z, c in f] for f in frames]


def as_sheet(idle, walk):
    """A <name>-poses file from idle and walk frames: 0 and 1 stand, 2 and 3 walk; the other places just stand."""
    h, k, p, twelve = read("woman-poses")
    a = way_tall_first(idle)
    return h, k, p, [a[0], a[1], walk[0], walk[1]] + [a[0]] * (len(twelve) - 4)


def jesus_robed(pose="idle"):
    return (jesus_idle() if pose == "idle" else jesus_walk())


def simon_cyrene(pose="idle"):
    """Simon of Cyrene (Mark 15:21), on his way in from the country: his bearded man in a sand and rust work robe with a
    green sash, dusty feet."""
    return clergy(["#a8582c", "#d9a552", "#d9a552", "#a8582c"], "#4a7a4a", beard=True, pose=pose)


def veronica(pose="idle"):
    """Saint Veronica of the very old story: his woman in a plum dress with a gold belt, a soft blue-green veil over her hair.
    The white cloth she holds is a prop (veronica-veil)."""
    h, k, p, fs = read(f"woman-{pose}")
    color = {DRESS: "#7a3a6a", SHOES: "#5a3b26", BELT: "#d9a441"}
    return h, k, p, [[(x, y, z, color.get(c, c)) for x, y, z, c in f if c != INSIDE] for f in veiled(fs, "#5fa39a")]


def cloth_out(frames):
    """Both hands lifted in front of her own sleeves, a cloth between the two hands (a lesson's `holds:` hangs it there)."""
    out = []
    for f in frames:
        v = {(x, y, z): c for x, y, z, c in f}
        for k in [k for k, c in v.items() if c == SKIN and k[2] <= 1 and k[0] in (1, 5)]: v.pop(k)     # the hands that hung there
        for x in (1, 5):
            assert (x, 3, 2) in v
            v[(x, 2, 2)] = "#00ff00"
        out.append([(*k, c) for k, c in v.items()])
    return out


def roman_soldier(pose="idle"):
    """A Roman soldier of Jerusalem: his man, a red tunic, plates of iron on the chest and shoulders, a red cloak down the back,
    a plain iron helmet with cheek pieces (a crest in blocks this big reads as a stray cube or a hat; his note, Dec 23). No weapon in his hands."""
    h, k, p, fs = read(f"man-{pose}")
    IRON, IRON2, TUNIC, CLOAK = "#aeb4bc", "#8d949e", "#b0262c", "#8e1c24"
    out = []
    for f in fs:
        top, dx = head_at(f)
        v = {}
        for x, y, z, c in f:
            if c == INSIDE: continue
            if c == HAIR: c = IRON2 if z == top - 1 and y <= 2 else IRON                     # the helmet is where his hair was
            elif c == SHOES: c = "#6b4226"
            elif c == SHIRT: c = TUNIC if z <= 1 else IRON2 if z == 2 and x % 2 == 0 else IRON
            v[(x, y, z)] = c
        for x in range(2, 5):                                                                # the cloak, from the shoulders down the back
            for z in range(1, top - 3): v.setdefault((x, 5, z), CLOAK)
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


MAKERS.update({
    "jesus-cross-idle": lambda: (lambda m: (*m[:3], skin_hand(carry_side(m[3]))))(jesus_robed()),
    "jesus-cross-walk": lambda: (lambda m: (*m[:3], skin_hand(carry_side(m[3]))))(jesus_robed("walk")),
    "jesus-cross-poses": lambda: as_sheet(carry_side(jesus_robed()[3]), carry_side(jesus_robed("walk")[3])),
    "simon-cyrene-idle": simon_cyrene, "simon-cyrene-walk": lambda: simon_cyrene("walk"),
    "simon-cyrene-carry-poses": lambda: as_sheet(carry_side(simon_cyrene()[3]), carry_side(simon_cyrene("walk")[3])),
    "simon-cyrene-carry-idle": lambda: (lambda m: (*m[:3], skin_hand(carry_side(m[3]))))(simon_cyrene()),
    "simon-cyrene-carry-walk": lambda: (lambda m: (*m[:3], skin_hand(carry_side(m[3]))))(simon_cyrene("walk")),
    "st-veronica-idle": veronica, "st-veronica-walk": lambda: veronica("walk"),
    "st-veronica-poses": lambda: as_sheet(cloth_out(veronica()[3]), cloth_out(veronica("walk")[3])),
    "roman-soldier-idle": roman_soldier, "roman-soldier-walk": lambda: roman_soldier("walk"),
})


# ---- The Church Through the Ages: Saints Peter and Paul (Dec 23, 2026) ---------------------------------------------
PAUL = (["#2a3a5a", "#2a3a5a", "#b8222a", "#b8222a"], "#4a2c1a")  # the robe and mantle of his saint card (saints_match_extra)


def paul(pose="idle"):
    """Paul on his journeys: the same man and colors as saint-paul-idle, with empty hands (no book, no sword) and no halo.
    Skin and hair stay his markers. pose: idle, walk or kneel."""
    return clergy(*PAUL, beard=True, pose=pose)


def paul_teach():
    """Paul telling people about Jesus: one hand up beside him, the other held out, like peter-fisherman-teach."""
    h, k, p, f = paul()
    return h, k, p, arms(f, "teach", "offer")


def paul_writing():
    """Paul sitting with his hands forward, writing a letter: monk_writing() in Paul's colors, the mantle over the shoulders.
    (The engine makes the second frame, so he bobs a little over the page.)"""
    h, k, p, fs = monk_writing("#2a3a5a", None, "#4a2c1a", BEARD=True)
    out = []
    for f in fs:
        eye = max(z for _, _, z, c in f if c == "#0066ff")
        out.append([(x, y, z, PAUL[0][3] if c == PAUL[0][0] and eye - 3 <= z <= eye - 2 else c) for x, y, z, c in f])
    return h, k, p, out


def peter_walk():
    """Peter the fisherman walking: the same robe on his walking body, under the old man's head and beard."""
    h, k, p, fs = clergy(["#2a4f8f", "#2a4f8f", "#e3b341", "#e3b341"], "#6b4226", pose="walk")
    return h, k, p, _with_old_head(fs, beard_col="#e8e5de")


MAKERS.update({"paul-idle": paul, "paul-walk": lambda: paul("walk"), "paul-kneel": lambda: paul("kneel"), "paul-teach": paul_teach,
               "paul-writing": paul_writing, "peter-fisherman-walk": peter_walk})

# ---- Saints: Brave Martyrs (Dec 23, 2026): the people as they looked in their own time -------------------------------
def lawrence_deacon(pose="idle"):
    """Lawrence, deacon of Rome about the year 258: a long white tunic with two dark red stripes from the shoulders to the hem.
    No gridiron, no halo; saint-lawrence-idle is the one with his later signs."""
    h, k, p, fs = clergy(["#f4f1e8"] * 4, "#e6dfcc", pose=pose)
    return h, k, p, [[(x, y, z, "#7a1f33" if x in (2, 4) and c in ("#f4f1e8", "#e6dfcc") else c) for x, y, z, c in f] for f in fs]


def george_soldier(pose="idle"):
    """George the Roman soldier: the armor and cloak of roman-soldier-idle, his own hair instead of the helmet. No cross on him, no shield."""
    h, k, p, fs = roman_soldier(pose)
    _, _, _, bare_head = read(f"man-{pose}")
    out = []
    for f, g in zip(fs, bare_head):
        hair = {(x, y, z) for x, y, z, c in g if c == HAIR}
        out.append([(x, y, z, HAIR if (x, y, z) in hair else c) for x, y, z, c in f])
    return h, k, p, out


MAKERS.update({"lawrence-deacon-idle": lawrence_deacon, "lawrence-deacon-walk": lambda: lawrence_deacon("walk"),
               "george-soldier-idle": george_soldier, "george-soldier-walk": lambda: george_soldier("walk")})

def saint_george_cross():
    """Saint George of the legend as a poses sheet, so he can make the sign of the cross (`cross`; before, he only stood there):
    his small shield is on his left arm, and his right hand is free."""
    idle = MAKERS["saint-george-idle"]()[3]
    shield = lambda x, y, z: x == 0 and y <= 2 and z <= 3
    free = [[(6 - x if shield(x, y, z) else x, y, z, c) for x, y, z, c in f] for f in idle]
    a = way_tall_first(free)[0]
    dx = min(x for x, _, _, c in a if c == HAIR) - min(x for x, _, _, c in read("man-poses")[3][0] if c == HAIR)
    at = {(x, y, z): c for x, y, z, c in a}
    walk = [[(x + dx, y, z, "#9ea6b0" if c == SHOES else at.get((x + dx, y, z), "#f4f1e8") if c in (SHIRT, BELT) else c)
             for x, y, z, c in read("man-poses")[3][i] if c != INSIDE] + [(x, y, z, c) for x, y, z, c in a if y <= 2 and x >= 6 and z <= 3] for i in (2, 3)]
    shoe = next(c for x, y, z, c in a if z == 0)
    return as_sheet(free, [[(x, y, z, shoe if c == "#9ea6b0" else c) for x, y, z, c in f] for f in walk])


MAKERS["saint-george-cross-poses"] = saint_george_cross

# ---- Soldiers of many times, for saints and Church history (his ask, Dec 23, 2026) ----------------------------------
# These colors are METAL in the lessons (METALS in workshop/three/core.js): they shine. Use them for nothing else.
STEEL, STEEL2, STEEL3, MAIL = "#c3cbd6", "#a8b2bf", "#8a94a2", "#6f7885"
BRONZE, BRONZE2, GILT, GILT2 = "#cf9752", "#ad7b3b", "#e9ba42", "#c8992d"
LEATHER2, WOOD2 = "#6b4226", "#8a5f38"


def soldier(helmet, armor, legs=LEATHER2, sleeve=None, cloak=None, extra=None, body="man", pose="idle", armed=False):
    """One soldier: his own man (or woman), standing or walking, dressed for his time.
    helmet(x, y, dz) and armor(x, y, z): the color of a block of his hair (dz: rows under the crown) or of his shirt; None keeps
    his own. sleeve: the arms. cloak: down the back. extra(top): more blocks {(x, y, z): color} for a head whose crown is at top.
    armed: his right hand is held out to the side for a weapon (`gear` in a lesson), with a block of air beside the head."""
    h, k, p, fs = read(f"{body}-{pose}")
    out = []
    for f in fs:
        top, dx = head_at(f)
        v = {}
        for x, y, z, c in f:
            if c == INSIDE: continue
            if c == HAIR and body == "woman" and (z < top - 3 or y >= 6 or x < 1 or x > 5): continue       # her hair put up under the armor
            if c == HAIR: c = helmet(x, y, top - z) or HAIR
            elif c == SHOES: c = legs
            elif c == BELT: c = armor(x, y, z) or c
            elif c in (SHIRT, DRESS): c = (sleeve if sleeve and x in (1, 5) else None) or armor(x, y, z) or c
            v[(x, y, z)] = c
        if cloak:
            for x in range(2, 5):
                for z in range(1, top - 3): v.setdefault((x, 5, z), cloak)
        for q, c in (extra(top) if extra else {}).items():
            if c is None: v.pop(q, None)
            else: v[q] = c
        if armed:
            arm = v.get((1, 3, 2), STEEL2)
            for q in [q for q, c in v.items() if c == SKIN and q[0] <= 1 and q[2] <= 1]: v.pop(q)     # the hand that hung there
            v[(0, 3, 2)] = arm; v[(-1, 3, 2)] = "#00ff00"
        out.append([(x, y, z, c) for (x, y, z), c in v.items()])
    sx, sy = -min(0, min(x for f in out for x, *_ in f)), -min(0, min(y for f in out for _, y, *_ in f))   # the same shift on every frame
    return h, k, p, [[(x + sx, y + sy, z, c) for x, y, z, c in f] for f in out]


def mail_of(a, b):  # rings, as big as his blocks allow: two tones, one step apart
    return lambda x, y, z: a if (x + y + z) % 2 else b


def hood(col, brow=1):  # a helmet over a hood of mail: helmet on the crown rows, mail around the face
    return lambda x, y, d: col if d <= brow else (MAIL if (x + y + d) % 2 else STEEL3)


def nose(col): return lambda top: {(3, 1, top - 1): col, (3, 1, top - 2): col}
def point(col, tip=None): return lambda top: {**{(x, y, top + 1): col for x in (2, 3, 4) for y in (3, 4)}, (3, 3, top + 2): tip or col}


def surcoat(col, sign=None, under=MAIL):
    """A cloth coat over mail, with a sign on the chest (block coordinates x, z on the front)."""
    def a(x, y, z):
        if z == 0: return under
        front = y <= 3 and sign and sign.get((x, z))
        return front or col
    return a


def stripes(a, b):  # a checked cloth coat over mail
    return lambda x, y, z: a if ((x + z) if y <= 3 or y >= 5 else (y + z)) % 2 else b


CROSS_ON = lambda c: {(3, 1): c, (3, 2): c, (3, 3): c, (2, 2): c, (4, 2): c}

SOLDIERS = {
    # Rome: plates of iron over a red tunic; the plain helmet with cheek pieces (his note, Dec 23: no crest)
    "roman-legionary": dict(helmet=lambda x, y, d: STEEL3 if d == 0 and y == 2 else STEEL2 if d >= 2 else STEEL,
                            armor=lambda x, y, z: "#b0262c" if z <= 1 else STEEL3 if z == 2 and x % 2 == 0 else STEEL, sleeve=STEEL2),
    # the centurion: mail with silver medals on straps, a gilt brow on the helmet, a red cloak
    "roman-centurion": dict(helmet=lambda x, y, d: GILT if d == 0 and y == 2 else STEEL2 if d >= 2 else STEEL,
                            armor=lambda x, y, z: "#b0262c" if z <= 1 else LEATHER2 if y <= 3 and z == 3 and x == 3 else GILT if y <= 3 and x in (2, 4) and z == 2 else mail_of(STEEL3, STEEL2)(x, y, z),
                            sleeve="#b0262c", cloak="#8e1c24"),
    # an officer of the guard: a shaped bronze breastplate, white tunic, dark purple-blue cloak
    "roman-officer": dict(helmet=lambda x, y, d: GILT if x == 3 and d <= 1 else STEEL3 if d >= 2 else STEEL2,
                          armor=lambda x, y, z: "#efe9dc" if z <= 1 else GILT if y <= 3 and z == 3 and x == 3 else BRONZE if z == 3 else BRONZE2, sleeve="#efe9dc", cloak="#3a3566"),
    # Constantine's time: long sleeves, mail, the helmet of two halves joined by a gilt ridge
    "constantine-soldier": dict(helmet=lambda x, y, d: GILT if d == 0 and (x == 3 or y == 2) else STEEL2 if d >= 2 else STEEL,
                                armor=lambda x, y, z: "#e9e0cc" if z == 0 else "#7a2f6a" if z == 1 else mail_of(STEEL3, STEEL2)(x, y, z), sleeve="#e9e0cc", cloak="#7a2f6a"),
    # Martin of Tours as a young horse guard: his white cloak, no helmet
    "martin-soldier": dict(helmet=lambda x, y, d: None, armor=lambda x, y, z: "#b0503a" if z <= 1 else mail_of(STEEL3, STEEL2)(x, y, z), sleeve="#b0503a", cloak="#f4f1e8",
                           extra=lambda top: {(1, 4, top - 5): "#f4f1e8", (5, 4, top - 5): "#f4f1e8", (2, 2, top - 4): None}),
    # the peoples who came into the empire (Goths, Vandals, Franks): mail over wool, long hair and beard, a banded helmet
    "gothic-warrior": dict(body="man-beard", helmet=lambda x, y, d: (BRONZE2 if x == 3 else STEEL2 if d == 0 and y == 2 else STEEL3) if d <= 1 else None,
                           armor=lambda x, y, z: "#5a6a3a" if z <= 1 else MAIL if (x + z) % 2 else STEEL3, sleeve="#8a6a3a", cloak="#6b5030", legs="#4a3320"),
    # Byzantium: gilt scales, a hood of mail, a red cloak
    "byzantine-soldier": dict(helmet=hood(STEEL), armor=lambda x, y, z: "#a8242e" if z <= 1 else GILT if (x + z) % 2 else GILT2, sleeve="#a8242e", cloak="#a8242e", extra=point(STEEL2, GILT)),
    # Kyiv in the days of Vladimir: the pointed helmet, mail, a blue tunic
    "rus-warrior": dict(body="man-beard", helmet=lambda x, y, d: GILT if d == 0 and y == 2 else STEEL if d <= 1 else (MAIL if y >= 3 else None),
                        armor=lambda x, y, z: "#2f5590" if z <= 1 else mail_of(STEEL3, STEEL2)(x, y, z), sleeve="#2f5590", cloak="#a8242e", extra=point(STEEL2, GILT), legs="#8e2a24"),
    # a Norman or crusading knight, about 1100-1200: all mail, a helmet with a nose piece, a white coat with a red cross
    "crusader-knight": dict(helmet=hood(STEEL), armor=surcoat("#f1ede2", CROSS_ON("#c0242e")), sleeve=STEEL3, extra=nose(STEEL2), legs=STEEL3),
    # Thomas Aquinas's brothers, knights of the emperor Frederick about 1244 (his note, Dec 26, 2026): a hood and coat of mail, the face
    # open, and a gold and red checked coat; the other brother wears blue and gold
    "aquino-knight": dict(helmet=hood(STEEL), armor=stripes("#e2b444", "#b3202a"), sleeve=STEEL3, legs=STEEL3),
    "aquino-knight-blue": dict(helmet=hood(STEEL2), armor=stripes("#2f5590", "#e2b444"), sleeve=STEEL3, legs=STEEL3),
    # the Sultan's guard, whom Francis met in 1219: a pointed helmet in a white turban, gilt scales over green
    "sultan-guard": dict(body="man-beard", helmet=lambda x, y, d: STEEL if d == 0 else "#f4f1e8" if d == 1 or d == 0 and y == 2 else (MAIL if y >= 3 else None), extra=point(STEEL2, GILT),
                         armor=lambda x, y, z: "#2f7a55" if z <= 1 else GILT2 if (x + z) % 2 else STEEL2, sleeve="#2f7a55", legs="#7a4a24"),
    # full plate, about 1450
    "plate-knight": dict(helmet=lambda x, y, d: STEEL2 if d == 0 and y == 2 or d >= 3 else STEEL, armor=lambda x, y, z: STEEL3 if z == 1 else STEEL2 if z == 2 and x == 3 else STEEL, sleeve=STEEL2, legs=STEEL3),
    # Joan of Arc in her white (plain steel) armor, her short dark hair bare
    "joan-armor": dict(body="woman", helmet=lambda x, y, d: None, armor=lambda x, y, z: STEEL3 if z == 0 else "#2f5590" if z == 1 else STEEL2 if z == 2 and x == 3 else STEEL, sleeve=STEEL2, legs=STEEL3),
    # a Spanish soldier in Mexico, about 1530: a steel breastplate over red, the brimmed iron hat (the crested morion came later)
    "spanish-soldier": dict(body="man-beard", helmet=lambda x, y, d: STEEL if d <= 1 and not (d == 1 and y <= 2 and 2 <= x <= 4) else STEEL2 if d <= 1 else None,
                            armor=lambda x, y, z: "#8e2a34" if z == 0 else "#d8a83a" if z == 1 and x % 2 else "#8e2a34" if z == 1 else STEEL, sleeve="#8e2a34", legs="#3a2a20",
                            extra=lambda top: {**{(x, 1, top - 1): STEEL2 for x in range(1, 6)}, **{(x, y, top - 1): STEEL2 for x in (0, 6) for y in range(2, 6)}, **{(x, 6, top - 1): STEEL2 for x in range(1, 6)}}),
    # Japan in the days of Francis Xavier: laced plates, a helmet with gilt horns
    "samurai": dict(helmet=lambda x, y, d: "#2b2f3a" if d == 0 else GILT if d == 1 and y <= 2 and x == 3 else "#2b2f3a" if d == 1 else "#8e2a34" if y >= 3 else None,
                    armor=lambda x, y, z: "#2b2f3a" if z == 0 else "#8e2a34" if z % 2 else STEEL3, sleeve="#8e2a34",
                    extra=lambda top: {(1, 1, top): GILT, (1, 1, top + 1): GILT, (2, 1, top - 1): GILT, (4, 1, top - 1): GILT, (5, 1, top): GILT, (5, 1, top + 1): GILT, (3, 1, top - 1): GILT2,
                                       **{(x, y, top - 2): "#8e2a34" for x in (0, 6) for y in (4, 5)}, **{(x, 6, top - 2): "#8e2a34" for x in range(1, 6)}}),
    # a Polish winged hussar, about 1600: steel edged with brass, two feathered wings
    "winged-hussar": dict(helmet=lambda x, y, d: GILT if d == 0 and y == 2 else STEEL if d <= 1 else STEEL2, armor=lambda x, y, z: "#a8242e" if z == 0 else GILT2 if z == 1 else GILT if y <= 3 and x == 3 and z == 3 else STEEL,
                          sleeve="#a8242e", cloak="#c89a4a", legs="#d8a83a",
                          extra=lambda top: {**nose(GILT)(top), **{(x, 6, z): "#7a4a24" for x in (1, 5) for z in range(1, top + 2)}, **{(x, 7, z): "#f4f1e8" if z % 2 else "#d8d2c4" for x in (1, 5) for z in range(2, top + 3)},
                                       **{(x, y, top + 2): "#f4f1e8" if y % 2 else "#d8d2c4" for x in (1, 5) for y in (4, 5, 6)}, **{(x, 3, top + 2): "#f4f1e8" for x in (1, 5)}}),
    # the Pope's Swiss Guard: blue, yellow and red stripes, white collar, the steel helmet with its red plume
    # Martyrs under communism (Dec 2026): a guard of the state, about 1950: a gray-green coat with a belt, a peaked cap with a blue band
    "state-guard": dict(helmet=lambda x, y, d: "#2f4f8f" if d == 0 else None, armor=lambda x, y, z: "#2c2620" if z == 1 else "#d8b04a" if (x, z) == (3, 2) and y <= 3 else "#6f7862" if x % 2 else "#68715c", sleeve="#6f7862", legs="#26221e",
                        extra=lambda top: {**{(x, y, top): "#2f4f8f" for x in range(1, 6) for y in range(2, 6)}, **{(x, y, top + 1): "#6f7862" if (x + y) % 2 else "#68715c" for x in range(1, 6) for y in range(2, 6)}, **{(x, 1, top): "#1a1a1e" for x in range(2, 5)}}),
    # The Union of Uzhhorod (Jan 2, 2027; "We'll need some Soviet military"): a Soviet soldier about 1945: a khaki tunic with a leather belt and a
    # brass buckle, small dark red collar tabs, black boots, and the folded side cap. No star (his rule).
    "soviet-soldier": dict(helmet=lambda x, y, d: "#77744a" if d == 0 else "#6a6740" if d == 1 and y <= 1 and 2 <= x <= 4 else None,
                           armor=lambda x, y, z: ("#d8b04a" if x == 3 and y <= 3 else "#4e3420") if z == 1 else "#8a3038" if z == 3 and x in (2, 4) and y <= 3 else "#858253" if (x + z) % 2 else "#7d7a4c", sleeve="#7d7a4c", legs="#1e1c1e",
                           extra=lambda top: {(3, y, top + 1): "#858253" if y % 2 else "#77744a" for y in range(1, 7)}),
    # prisoners in the cold north: a padded coat with stitched lines and a cap of gray fur; with a beard for the priests
    "north-prisoner": dict(helmet=lambda x, y, d: ("#8a8076" if (x + y) % 2 else "#7c7268") if d <= 1 else None, armor=lambda x, y, z: "#4a4e58" if x % 2 else "#565b66", sleeve="#50545f", legs="#3a322a"),
    "north-prisoner-beard": dict(body="man-beard", helmet=lambda x, y, d: ("#8a8076" if (x + y) % 2 else "#7c7268") if d <= 1 else None, armor=lambda x, y, z: "#4a4e58" if x % 2 else "#565b66", sleeve="#50545f", legs="#3a322a"),
    "swiss-guard": dict(helmet=lambda x, y, d: STEEL if d <= 1 else None, armor=lambda x, y, z: "#c0242e" if z == 1 and x == 3 else "#e8b030" if x % 2 else "#2a4a9a",
                        legs="#2a4a9a", sleeve="#e8b030", extra=lambda top: {**{(x, 1, top - 1): STEEL2 for x in range(2, 5)}, **{(x, 6, top - 1): STEEL2 for x in range(2, 5)}, **{(3, y, top + 1): "#c8262f" for y in range(2, 6)}, **{(3, y, top + 2): "#c8262f" for y in (3, 4)}}),
}
for _n, _d in SOLDIERS.items():
    for _pose in ("idle", "walk"):
        MAKERS[f"{_n}-{_pose}"] = lambda d=_d, q=_pose: soldier(**d, pose=q)
        MAKERS[f"{_n}-armed-{_pose}"] = lambda d=_d, q=_pose: soldier(**d, pose=q, armed=True)

def roman_ruler(body="man", pose="idle", tunic="#f1ede2", toga="#6a2478", edge="#d9a441", wreath=True):
    """A ruler or emperor of Rome (his note, Dec 23, 2026: "more regal, like Roman times"): a wreath of gold laurel leaves, a white
    tunic, and a purple toga edged in gold that goes from his left shoulder across the chest and hangs down his back."""
    h, k, p, fs = soldier(lambda x, y, d: None, lambda x, y, z: tunic, legs="#7a2430", sleeve=tunic, cloak=toga, body=body, pose=pose)
    out = []
    for f in fs:
        top = head_at(f)[0]
        def paint(x, y, z, c):
            d = top - 4 - z                                               # rows under the shoulders
            if wreath and z == top - 1 and (c == HAIR and (x in (1, 5) or y == 5) or c == SKIN and y == 2 and x in (2, 4)):   # open over the brow
                return GILT if (x + y) % 2 else GILT2
            if c == tunic:
                if y >= 4: return toga
                if body == "man-beard": return tunic if x == 1 else toga         # under a beard only one gold block showed, and it jumped (his note, Dec 23)
                return tunic if x == 1 or x + d < 3 else edge if x + d == 3 else toga
            return edge if c == toga and z == 1 else c
        out.append([(x, y, z, paint(x, y, z, c)) for x, y, z, c in f])
    return h, k, p, out


for _n, _b in (("roman-ruler", "man"), ("roman-emperor", "man-beard")):
    for _p in ("idle", "walk"): MAKERS[f"{_n}-{_p}"] = lambda _b=_b, _p=_p: roman_ruler(_b, _p)

# ---- What Is the Easter Vigil? (Dec 23, 2026) ----------------------------------------------------------------------
def deacon_candle_poses():
    """The deacon carrying the tall Easter candle beside him: his one-hand hold arm (both sleeve blocks at the shoulder, one more
    sleeve and the hand) turned out to the side, so what he holds stands clear of his face, with a block of air beside the head.
    The hand is painted #00ff00 (a lesson's `holds:` sets the candle there) and keeps its height through the bob and the steps."""
    def out(frames):
        made = []
        for f in frames:
            v = {(x, y, z): c for x, y, z, c in f}
            for k in [k for k, c in v.items() if c == SKIN and k[0] >= 5 and k[2] <= 1]: v.pop(k)      # the hand that hung there
            assert (5, 3, 2) in v                                         # joined to his own sleeve on every frame
            v[(6, 3, 2)] = v[(5, 3, 2)]; v[(7, 3, 2)] = "#00ff00"
            made.append([(*k, c) for k, c in v.items()])
        return made
    idle = way_tall_first(deacon()[3])
    h, k, p, fs = as_sheet(idle, out(deacon("walk")[3]))
    fs[11] = out([idle[0]])[0]
    return h, k, p, fs


MAKERS["deacon-candle-poses"] = deacon_candle_poses


# ---- Clean Monday and Great Lent: the prostration (Dec 23, 2026) ---------------------------------------------------
def prostration(name):
    """A deep bow to the ground (How We Celebrate, "Clean Monday and Great Lent"): his poses sheet with frames he does not
    need there replaced, so a cue can take him down and up again step by step: `kneel` is his own kneel frame, `bless` =
    on his knees with his hands on the floor, `peek` = his forehead on the floor, `sit` = a low bow
    from the waist, standing. Nothing is redrawn: his standing head, face and hair and his
    body's back are turned over as they are, his lower legs are those of his kneel frame, each arm is his sleeves and ONE hand voxel.
    In the two frames where he looks at the floor his eyes are dark brown, not the marker: nobody sees them, and the engine leaves him
    still (its bob would push him through the floor)."""
    if name == "man-beard": h, k, p, fs = man_beard_poses()
    else: h, k, p, fs = read(f"{name}-poses")
    if name == "child":                                                # a white shirt and black shoes, read as the markers (as in cross_hold)
        fs = [[(x, y, z, {"#dddddd": "#ffcc99", "#111111": "#ffcccc"}.get(c, c)) for x, y, z, c in f] for f in fs]
    fs = [[v for v in f if v[3] != INSIDE] for f in fs]
    EYE, OFF, st, kn = "#0066ff", "#2b1a10", {v[:3]: v[3] for v in fs[0]}, {v[:3]: v[3] for v in fs[4]}
    eyes = [q for q, c in st.items() if c == EYE]
    cx, fy, chin = (min(e[0] for e in eyes) + max(e[0] for e in eyes)) // 2, min(e[1] for e in eyes), max(e[2] for e in eyes) - 1
    kchin = max(q[2] for q, c in kn.items() if c == EYE) - 1
    small = chin < 4                                                   # a child: a sleeve and a hand, one row less in the body
    long_hair = (cx - 3, fy, chin) in st
    hem = {"woman": DRESS, "child-girl": DRESS}.get(name)
    sleeve = st[(cx - 2, fy + 1, chin - 1)]
    robe = name == "east-priest"
    legs = {q: c for q, c in kn.items() if q[2] == 0 and q[1] >= fy + 2 and c != HAIR}   # knees and feet stay where they are
    back = max(q[1] for q in legs)
    YC = back - (3 if small else 5)                                    # the chin's row; the crown is three farther

    # 1. forehead on the floor: the whole man turned over, face down
    f = {}
    for (x, y, z), c in st.items():
        r = z - chin
        if r >= 0: f[(x, YC - r, y - fy)] = c                          # the head
        elif c == HAIR: continue                                       # locks and tail: below
        elif abs(x - cx) == 2 and r < -1: continue                     # his arms
        elif r >= -(2 if small else 3): f[(x, YC - r, y - fy)] = hem if hem and c != SKIN else c      # the back (a belt seen from the side was one lone dark block)
    for q, c in legs.items(): f[q] = c
    hips = YC + (2 if small else 3)
    body = hem or st.get((cx, fy + 1, chin - 2)) or sleeve
    if robe: body = "#ffcc66"
    for x in range(cx - 1, cx + 2):
        for z in range(0, 3): f.setdefault((x, hips, z), body)
        if not small:
            f.setdefault((x, hips + 1, 1), body); f.setdefault((x, hips + 1, 2), body); f.setdefault((x, hips - 1, 2), body)
        else: f.setdefault((x, hips + 1, 1), body)
        f.setdefault((x, YC + 1, 2), body if not robe else "#ffcc66")
    if long_hair:                                                      # her tail lies down on her back
        for x in range(cx - 1, cx + 2):
            for y in ((YC + 1, YC + 2) if not small else (YC + 1,)): f[(x, y, 2)] = HAIR      # level with her back, no bump (his note, Dec 23)
    for s in (-1, 1):
        # sleeve against the body, hand right under the sleeve: nothing meets only at a corner (a loose cube on the floor, Dec 23)
        if small: f.pop((cx + 2 * s, YC + 1, 2), None)
        else: f[(cx + 3 * s, YC + 1, 1)] = sleeve
        f[(cx + 2 * s, YC + 1, 1)] = sleeve
        f[(cx + (2 if small else 3) * s, YC + 1, 0)] = SKIN
    down = [(*q, OFF if c == EYE else c) for q, c in f.items()]

    # 0. a low bow, standing: the same head and back, up on his own feet, his arms hanging down before him
    up, feet, bow = (1 if small else 2), {q[:2]: c for q, c in st.items() if q[2] == 0}, {}
    for (x, y, z), c in f.items():
        if (x, y, z) in legs or (z == 0 and y > YC) or (z <= 1 and y > YC and abs(x - cx) > 1) or (abs(x - cx) > 2 and y >= YC): continue
        bow[(x, y, z + up)] = c
    fz = min(y for _, y in feet)
    for (x, y), c in feet.items():
        bow[(x, y - fz + hips - 1, 0)] = c
        for z in range(1, up + 1): bow.setdefault((x, y - fz + hips - 1, z), body)
    for x in range(cx - 1, cx + 2):
        for z in range(up, up + 2): bow.setdefault((x, hips, z), body); bow.setdefault((x, hips - 1, z), body)
    for s in (-1, 1):
        for z in range(up, up + 2): bow[(cx + 2 * s, YC + 1, z)] = sleeve
        bow[(cx + 2 * s, YC + 1, up - 1)] = SKIN
    shift = min(y for _, y in feet) - min(q[1] for q in bow if q[2] == 0)              # his feet do not move
    bow = [(x, y + shift, z, OFF if c == EYE else c) for (x, y, z), c in bow.items()]

    # 2. on the way: still on his knees, leaning over, both hands on the floor, his face to us
    g = dict(legs)
    kfy = min(q[1] for q, c in kn.items() if c == EYE)
    fwd = 1 if small else 2
    beard = name in ("man-beard", "east-priest")
    for (x, y, z), c in kn.items():
        if z >= kchin or (c == HAIR and z == kchin - 1 and (y > kfy or (beard and abs(x - cx) < 2))): g[(x, y - fwd, z)] = c
    top = kchin                                                        # the chin's height
    for x in range(cx - 1, cx + 2):
        for y in range(kfy + 1 - fwd, kfy + 3):
            for z in range(0 if y > kfy else 1, top): g.setdefault((x, y, z), body)
    # The eyes keep the marker here, so they shine and blink, and the engine bobs him: it takes out one row (z 1) and lowers what is
    # above it. So each arm stands straight down from the shoulder: sleeves, then the hand on the floor, and one sleeve goes in with the bob.
    for s in (-1, 1):
        y = kfy + 1 - fwd                                             # the shoulder's row
        for z in range(1, top): g[(cx + 2 * s, y, z)] = sleeve
        if small: g[(cx + 2 * s, y + 1, 1)] = sleeve                  # a child has one row of sleeve: this one stays beside the hand when he bobs
        g[(cx + 2 * s, y, 0)] = SKIN                                  # the hand right under the sleeve, never a loose cube on the floor
    lean = [(*q, c) for q, c in g.items()]

    ly = min(0, min(v[1] for v in down + lean + bow)); lx = min(0, min(v[0] for v in down + lean + bow))
    out = [list(q) for q in fs]
    out[5], out[7], out[8] = bow, lean, down
    return h, k, p, [[(x - lx, y - ly, z, c) for x, y, z, c in q] for q in out]


def prostrate_still(name):
    """His forehead on the floor as a figure of its own (a thumbnail, the checklist)."""
    h, k, p, fs = prostration(name)
    return h, k, p, [fs[8]] * len(fs)


for _n in ("man", "man-beard", "woman", "child", "child-girl", "east-priest"):
    MAKERS[f"{_n}-prostrate-poses"] = lambda _n=_n: prostration(_n)
    MAKERS[f"{_n}-prostrate"] = lambda _n=_n: prostrate_still(_n)


# ---- The Early Church: The Martyrs, Saint Perpetua (Dec 23, 2026) --------------------------------------------------
def felicity():
    """Saint Felicity of Carthage, Perpetua's friend: his veiled woman in a plain oat-colored tunic with a rope belt and a soft
    green veil. Skin and hair stay his markers (each lesson picks them)."""
    h, k, p, fs = woman_veil()
    COLORS = {"#f4efe6": "#7fa590", DRESS: "#d9c296", SHOES: "#7a5232", BELT: "#8a5f38"}
    return h, k, p, [[(x, y, z, COLORS.get(c, c)) for x, y, z, c in f] for f in fs]


def perpetua_father():
    """Perpetua's father, a Roman of Carthage: his bearded man in a white toga with a dark red band across it. Skin and hair stay
    his markers (gray hair comes from the lesson's look)."""
    BAND = "#8c2b3a"
    return clergy(["#efe8d8", "#f6f1e4", "#f6f1e4", "#f6f1e4"], "#e3d9c2", beard=True, chest={(2, 3, 2): BAND, (3, 3, 1): BAND, (4, 3, 0): BAND})


def perpetua_poses():
    """saint-perpetua-idle on his whole pose sheet (the same colors on every frame), so she can point, kneel and sit."""
    h, k, p, fs = read("woman-poses")
    out = []
    for f in fs:
        top = head_at(f)[0]
        out.append([(x, y, z, ("#e3b341" if z == top - 1 and y == 2 else "#e6d2a2" if (z >= top - 1 or y >= 5) else "#2b1d14")
                     if c == HAIR else "#6b3fa0" if c in (DRESS, SHOES) else "#e3b341" if c == BELT else c)
                    for x, y, z, c in f if c != INSIDE])
    return h, k, p, out


def perpetua_point():
    """Saint Perpetua standing, one hand out to her side, pointing at the pitcher in the lesson's picture (sleeve and one hand)."""
    h, k, p, idle = read("woman-idle")
    f = [v for v in perpetua_poses()[3][1] if v[:3] != (5, 3, 1)] + [(5, 3, 1, "#6b3fa0"), (6, 3, 1, "#cccc99")]
    return h, k, p, [f] * len(idle)


MAKERS.update({"saint-perpetua-point": perpetua_point, "saint-felicity-idle": felicity, "perpetua-father-idle": perpetua_father,
               "saint-perpetua-poses": perpetua_poses})


# ---- The Early Church: The Council of Nicaea (Dec 23, 2026) ---------------------------------------------------------
def early_bishop(kind="beard", pose="idle"):
    """A bishop of the first centuries (the year 325): his man in a white tunic and a long bell-shaped vestment (marker #ffcc66, so each
    lesson picks the color: `look: { chasuble }`), the bishop's white omophorion on the shoulders and down the front with red crosses,
    bareheaded (the mitre came centuries later). Skin and hair stay his markers, or the old man's gray head. kind: beard, shaven or old.
    The arms are plain, so every made pose works. The sleeves are never white: on the low idle frame they would blink."""
    VEST, BAND, RED = "#ffcc66", SURPLICE, "#a3121c"
    h, k, p, fs = clergy([SURPLICE, VEST, VEST, VEST], VEST, beard=kind == "beard", pose=pose)
    if kind == "old": fs = _with_old_head(fs, beard_col="#e8e5de")
    out = []
    for f in fs:
        top = head_at(f)[0] - 3                                      # the head's lowest layer
        body = [v for v in f if v[2] < top and v[3] in (VEST, SURPLICE)]
        front = min(v[1] for v in body if v[0] == 3)
        def c_of(x, y, z, c):
            if (x, y, z, c) not in body or not 2 <= x <= 4: return c
            if z == top - 1: return RED if x == 3 and y > front else BAND
            if y == front and z == top - 2: return RED if x == 3 else BAND
            return BAND if x == 3 and y == front else c
        out.append([(x, y, z, c_of(x, y, z, c)) for x, y, z, c in f])
    return h, k, p, out


def arius(pose="idle"):
    """Arius, a priest of Alexandria: his bearded man in a plain gray-brown robe. A man like the others. (One color to the neck: a cream collar showed only when he breathed in.)"""
    return clergy(["#6f6252", "#6f6252", "#6f6252", "#6f6252"], "#4a3a2a", beard=True, pose=pose)


def athanasius(pose="idle"):
    """Saint Athanasius as a young deacon of Alexandria: his man, no beard yet, a cream tunic, the deacon's long blue and gold stole over
    one shoulder and down the front. Skin and hair stay his markers."""
    h, k, p, fs = clergy(["#f0e6cc", "#f0e6cc", "#f0e6cc", "#f0e6cc"], "#c89a4a", pose=pose)
    out = []
    for f in fs:
        top = head_at(f)[0] - 3; v = {(x, y, z): c for x, y, z, c in f}
        front = min(y for (x, y, z) in v if x == 4 and z < top)
        for (x, y, z), c in list(v.items()):
            if x == 4 and z < top and c != SKIN and (y == front or z == top - 1): v[(x, y, z)] = "#e2b444" if z == 0 else "#2f5fae"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


for _k, _n in (("beard", "early-bishop"), ("shaven", "early-bishop-shaven"), ("old", "early-bishop-old")):
    for _p in ("idle", "walk"): MAKERS[f"{_n}-{_p}"] = lambda k=_k, p=_p: early_bishop(k, p)
def nicholas_free():
    """His Saint Nicholas with empty hands (the gold left out), so that he can hold a candle."""
    h, k, p, fs = MAKERS["saint-nicholas-idle"]()
    return h, k, p, [[v for v in f if v[3] not in ("#f2c94c", "#e0b84a")] for f in fs]


MAKERS["saint-nicholas-free-idle"] = nicholas_free


ONE_ARM["candle"] = [(0, 0, 0), (0, 0, -1), (1, 0, -1)]     # the sleeve down, the fist out beside him with nothing over it: a candle in it burns under the chin line, away from the face


def candle_fist(made, side):
    """One arm holding a candle beside him, the other hanging (his arm's own 3 voxels, never longer). The lesson's set puts the candle in the fist. side: -1 his right hand, 1 his left."""
    h, k, p, fs = made
    return h, k, p, arms(fs, "candle" if side < 0 else None, "candle" if side > 0 else None)


MAKERS["saint-nicholas-candle-idle"] = lambda: candle_fist(nicholas_free(), 1)
MAKERS["athanasius-candle-idle"] = lambda: candle_fist(athanasius(), -1)
MAKERS["early-bishop-riding-idle"] = lambda: seated_robe("early-bishop-old-idle", 2, [(0, 2), (0, 3), (6, 2), (6, 3)], [(x, y) for x in range(0, 7) for y in (2, 3, 4)])
MAKERS.update({"arius-idle": arius, "arius-teach": lambda: (lambda m: (*m[:3], arms(m[3], "teach", "offer")))(arius()),
               "athanasius-idle": athanasius, "athanasius-walk": lambda: athanasius("walk"),
               "athanasius-teach": lambda: (lambda m: (*m[:3], arms(m[3], "teach", "offer")))(athanasius())})


# ---- Constantine: the Church Set Free (Dec 23, 2026) ---------------------------------------------------------------
def constantine(pose="idle"):
    """The Emperor Constantine, after his pixel art `constantine`: his man, shaved and with short hair, in a robe that is purple from the
    shoulders to the hem, with a small gold clasp for a belt, and a gold band with a red jewel low round his head (his hair shows above it)."""
    h, k, p, fs = clergy(["#5f2d92", "#6b35a0", "#6b35a0", "#7a42b0"], "#6b35a0", pose=pose)
    out = []
    for f in fs:
        v = {q[:3]: q[3] for q in f}
        top, dx = head_at(f)
        for (x, y, z) in list(v):
            a = x - dx
            if z == top - 1 and (a in (1, 5) or y in (2, 5)): v[(x, y, z)] = "#c0262d" if (a, y) == (3, 2) else GOLD
        waist = max(z for (x, y, z), c in v.items() if c == "#6b35a0" and z <= 1)
        for (x, y, z) in list(v):
            if x == 3 and z == waist and v[(x, y, z)].startswith("#6b35a0"): v[(x, y, z)] = GOLD
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def constantine_white(pose="idle"):
    """Constantine at his baptism: the same man without his crown, in the plain white robe of the newly baptized."""
    return clergy(["#f8f6ee", "#fdfcf8", "#fdfcf8", "#ffffff"], "#efe8d6", pose=pose)


def helena_free():
    """Saint Helena with empty hands (his `saint-helena-idle` without her cross), to stand beside a big Cross."""
    h, k, p, fs = MAKERS["saint-helena-idle"]()
    return h, k, p, [[v for v in f if v[3].lower() != "#8a5a30"] for f in fs]


MAKERS["saint-helena-free-idle"] = helena_free
MAKERS.update({"constantine-voxel-idle": constantine, "constantine-voxel-walk": lambda: constantine("walk"),
               "constantine-white-idle": constantine_white, "constantine-white-walk": lambda: constantine_white("walk")})

# ───────── Brigid, Macrina and Martin of Tours (saints-teachers-3d, Dec 24, 2026) ─────────
CLOAK_RED, CLOAK_EDGE = "#b8322e", "#8e2422"


def cloaked(maker, half=None, base=None):
    """A soldier's red cloak over anybody: down the back, over both shoulders, and down outside the arms, so it is seen from the
    front too. half: "left" or "right" (the side of the picture) keeps only that side: what is left when Martin cut his cloak in two."""
    h, k, p, fs = maker()
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        for q in [q for q, c in v.items() if c == "#f4f1e8" and base]: v.pop(q)                      # the white cloak makes room
        top, dx = head_at(f)
        sh = max(z for (x, y, z), c in v.items() if c in ("#b0503a", SHIRT, DRESS, "#2f5fae"))         # the row of his shoulders
        put = {}
        for x in range(0, 7):
            for z in range(0, sh + 1):
                col = CLOAK_EDGE if z == 0 else CLOAK_RED
                if 1 <= x <= 5: put[(x + dx, 5, z)] = col
                else:                                     # behind his arms, so it falls in one piece with the back; over the shoulder at the top
                    for y in ((3, 4, 5) if z == sh else (4, 5) if z == sh - 1 else (5,)): put[(x + dx, y, z)] = col
        for (x, y, z), c in put.items():
            if half == "left" and x - dx > 3 or half == "right" and x - dx < 3: continue
            if half and z == 0 and (x - dx) in (2, 3, 4): c = CLOAK_EDGE
            v.setdefault((x, y, z), c)
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def saint_brigid():
    """Saint Brigid of Kildare as a nun: her figure from the Convent Kitchen (white veil, green mantle) with empty hands."""
    h, k, p, fs = MAKERS["kitchen-chef-brigid-idle"]()
    return h, k, p, [[v for v in f if v[3].lower() not in ("#d9a65a", "#e8b838")] for f in fs]


def macrina_plain():
    h, k, p, fs = MAKERS["saint-macrina-idle"]()
    return h, k, p, [[v for v in f if v[3].lower() not in ("#e3b341", "#c8262f")] for f in fs]


MAKERS.update({
    "saint-brigid-idle": saint_brigid,
    "martin-cloak-idle": lambda: cloaked(MAKERS["martin-soldier-idle"], base=True),
    "martin-cloak-half-idle": lambda: cloaked(MAKERS["martin-soldier-idle"], "left", base=True),
    "beggar-cloak-idle": lambda: cloaked(lambda: read("man-beard-idle"), "right"),
    "jesus-cloak-idle": lambda: cloaked(MAKERS["jesus-idle"], "right"),
    "martin-asleep": lambda: lying(MAKERS["martin-soldier-idle"]),
    "macrina-plain-idle": macrina_plain,
    "macrina-lying": lambda: lying(macrina_plain),
})

# ---- The Early Church: Saint Anthony, Saint Augustine, Saint Patrick (Dec 24, 2026) ---------------------------------
def desert_father(pose="idle"):
    """A hermit of the Egyptian desert (Saint Anthony): his bearded man in a brown tunic, a leather belt, a strip of goatskin over one shoulder. Skin and hair stay his markers."""
    h, k, p, fs = clergy(["#8a6a44"] * 4, "#4a3222", beard=True, pose=pose)
    out = []
    for f in fs:
        top = head_at(f)[0] - 3; v = {(x, y, z): c for x, y, z, c in f}
        for (x, y, z), c in list(v.items()):   # only the tunic: his beard hangs in front of it and stays one color
            if x == 4 and z == top - 1 and c == "#8a6a44": v[(x, y, z)] = "#73563a"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def desert_mother(pose="idle"):
    """A desert mother: his woman with a veil, in undyed linen."""
    h, k, p, fs = MAKERS["woman-veil-" + pose]() if "woman-veil-" + pose in MAKERS else read("woman-veil-" + pose)
    return h, k, p, [[(x, y, z, "#c8a878" if c.lower() == "#f4efe6" else c) for x, y, z, c in f] for f in fs]


MAKERS["man-beard-asleep"] = lambda: lying(lambda: read("man-beard-idle"))     # his bearded man in bed (Saint Patrick's dream)
for _p in ("idle", "walk"):
    MAKERS["desert-anthony-" + _p] = lambda p=_p: desert_father(p)
    MAKERS["desert-mother-" + _p] = lambda p=_p: desert_mother(p)

# ---- The Middle Ages: Saint Benedict and Saint Scholastica (Dec 24, 2026) ---------------------------------------
def benedict_plain():
    """Saint Benedict from the saint pictures (black habit, white beard) without the little book."""
    h, k, p, fs = MAKERS["saint-benedict-idle"]()
    return h, k, p, [[v for v in f if v[3].lower() not in ("#6b3a24", "#f5ebd0")] for f in fs]


def scholastica(dove=True):
    """Saint Scholastica: his Benedictine nun (white coif, black veil, black habit). In her picture she has her sign, a white dove, at her side."""
    h, k, p, fs = nun("#eeeeee", "#111111", "#1c1c22", "#111111")
    if dove:
        fs = _add_prop(fs, lambda f: {(0, 2, 1): "#fdfdf8", (0, 2, 2): "#fdfdf8", (0, 3, 1): "#e4e8ee", (0, 1, 2): "#f0a030"})
    return h, k, p, fs


MAKERS.update({
    "saint-benedict-young-idle": lambda: clergy(["#e0d0aa"] * 4, "#6a4428"),            # a student in a plain wool tunic
    "saint-benedict-plain-idle": benedict_plain,
    "saint-scholastica-idle": scholastica,
    "saint-scholastica-plain-idle": lambda: scholastica(False),
})
MAKERS["saint-benedict-sit"] = lambda: low_seat("saint-benedict-plain-idle")            # at the table with his sister
MAKERS["saint-scholastica-sit"] = lambda: low_seat("saint-scholastica-plain-idle")
MAKERS["traveler-sit"] = lambda: low_seat("joseph-idle")                                # a guest on a stool, his feet are washed
MAKERS["monk-black-kneeling-idle"] = lambda: kneeling_robe("monk-black-idle")           # the monk who washes them
def king_riding():
    """A king on his horse (Saint Dunstan's King Edmund): his bearded man in his own sitting pose, a purple robe
    and his Magi crown. No legs down the sides (his note, Dec 24). The second frame is the bob: the head a block lower."""
    fs = man_beard_poses()[3]
    h, k, p, _ = read("man-beard-idle")                                     # (the two-frame file)
    f = [(x, y, z, {SHIRT: "#6b3a8a", SHOES: "#5a2a7a"}.get(c, c)) for x, y, z, c in fs[5] if c != INSIDE]
    f = put_hat([f], "crown-red")[0]
    chin = head_at(f)[0] - 3
    low = {(x, y, z): c for x, y, z, c in f if z < chin}
    low.update({(x, y, z - 1): c for x, y, z, c in f if z >= chin})
    return h, k, p, [f, [(*q, c) for q, c in low.items()]]


MAKERS["king-riding-idle"] = king_riding


def _sitting(poses, file, paint=lambda f: f):
    """One of his sitting poses as a figure of its own, with the bob (the head a block lower), for someone riding in a cart."""
    f = paint([v for v in poses[5] if v[3] != INSIDE])
    chin = head_at(f)[0] - 3
    low = {(x, y, z): c for x, y, z, c in f if z < chin}
    low.update({(x, y, z - 1): c for x, y, z, c in f if z >= chin})
    h, k, p, _ = read(file)
    return h, k, p, [f, [(*q, c) for q, c in low.items()]]


# The two in the cart of Saint Theodosius (Dec 24, 2026): the saint in his patched robe, and a man in any colors
def _stripes(frames):
    """Gray and blue stripes from the neck down, as the men in the camp had to wear (Saint Maximilian Kolbe, Dec 2026)."""
    out = []
    for f in frames:
        out.append([(x, y, z, ("#5f7396" if x % 2 else "#c9cdd2") if c == "#ffcc99" else c) for x, y, z, c in f])
    return out
def _monk_pose(i):
    """The black monk of the East in one of his poses (his bearded man's poses file): i = 4 kneeling (Saint Josaphat's prostrations, Dec 2026)."""
    h, k, p, fs = man_beard_poses()
    robe = {"#ffcc99": "#1c1c22", "#ffcccc": "#1c1c22", "#3399cc": "#111111"}
    return h, k, p, [[(x, y, z, robe.get(c.lower(), c)) for x, y, z, c in fs[i]]] * len(fs)
MAKERS["monk-orthodox-skufia-kneel"] = lambda: with_hat(lambda: _monk_pose(4), "skufia")
MAKERS["sister-black-idle"] = lambda: (lambda m: (*m[:3], [[(x, y, z, "#cccc99" if c == "#6f4329" else c) for x, y, z, c in f] for f in m[3]]))(MAKERS["saint-bakhita-idle"]())  # her Canossian sisters: the same habit, any skin (`look: { skin }`)
MAKERS["camp-man-idle"] = lambda: (lambda m: (*m[:3], _stripes(m[3])))(read("man-idle"))
MAKERS["camp-man-beard-idle"] = lambda: (lambda m: (*m[:3], _stripes(m[3])))(read("man-beard-idle"))
MAKERS["saint-theodosius-riding-idle"] = lambda: _sitting(man_beard_poses()[3], "man-beard-idle", lambda f: put_hat([[
    (x, y, z, {(2, 0): "#8a7050", (4, 0): "#6a5a72"}.get((x, z), "#4a3a2e") if c in (SHIRT, SHOES) else c) for x, y, z, c in f]], "skufia")[0])
MAKERS["man-riding-idle"] = lambda: _sitting(read("man-poses")[3], "man-idle")

# Every crown is metal (his ask, Dec 24, 2026: "all crowns in all videos should have the armor shine"): the gold on these
# heads becomes the gold of METALS in core.js, which shines. Belts and trim keep their cloth gold.
CROWNED = ("constantine-voxel", "esther", "king-david", "king-david-staff", "king-riding", "kitchen-chef-elizabeth", "magi-bearded", "magi-old",
           "magi-young", "persian-king", "saint-helena", "saint-helena-free", "saint-olga", "saint-vladimir", "solomon", "king-ethelbert", "queen-bertha", "rastislav", "princess-anna")


def metal_crown(frames):
    """The gold in the three rows from the top of the head (his eyes sit 2 under the crown of hair) becomes shining gold."""
    out = []
    for f in frames:
        top = head_at(f)[0]
        out.append([(x, y, z, "#e9ba42" if z >= top - 1 and str(c).lower() in ("#e0b84a", "#e3b341") else c) for x, y, z, c in f])
    return out
# ---- Hagia Sophia (Dec 24, 2026) -------------------------------------------------------------------------------------
def justinian(pose="idle"):
    """The Emperor Justinian: a long wine-purple robe, a darker cloak down his back with a gold clasp at the shoulder, and a crown of
    shining gold (GILT, metal in the lessons) with pearls and a red jewel, low round his head; his dark hair shows above it."""
    h, k, p, fs = constantine(pose)
    robe = {"#5f2d92": "#6a2450", "#6b35a0": "#7c2c5c", "#7a42b0": "#8a3868"}
    out = []
    for f in fs:
        top, dx = head_at(f)
        v = {}
        for x, y, z, c in f:
            c = robe.get(c.lower(), c); a = x - dx
            if z == top - 1 and (a in (1, 5) or y in (2, 5)) and c in (GOLD, "#c0262d"):
                c = "#c0262d" if (a, y) == (3, 2) else GILT if (a + y) % 2 else GILT2
            v[(x, y, z)] = c
        for (x, y, z) in list(v):
            a = x - dx
            if (a, y) in ((1, 4), (5, 4)) and z == top - 1: v[(x, y, z)] = "#f4f0e6"          # a pearl over each ear
        for a in (1, 3, 5): v[(a + dx, 2, top)] = GILT                                        # and three points of gold in front
        body = [q for q in v if q[2] < top - 3]
        back = max(y for x, y, z in body)
        for (x, y, z) in body:
            if y == back and v[(x, y, z)] in robe.values(): v[(x, y, z)] = "#46163a"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def kyiv_envoy(pose="idle"):
    """A man sent from Kyiv: his bearded man in a long-sleeved coat with a band down the front, a cloak, and a round hat rimmed with fur."""
    fur, coat, trim = "#8a5f3c", "#a8432f", "#e8c878"
    return soldier(helmet=lambda x, y, d: "#3f6a8a" if d == 0 else fur if d == 1 else None,
                   armor=lambda x, y, z: fur if z == 0 else trim if x == 3 and y <= 2 else coat, sleeve=coat,
                   cloak="#3f6a4a", legs="#5a3b26", body="man-beard", pose=pose)


for _p in ("idle", "walk"):
    MAKERS["justinian-" + _p] = lambda p=_p: justinian(p)
    MAKERS["kyiv-envoy-" + _p] = lambda p=_p: kyiv_envoy(p)


def server_candle_beside(side=1):
    """The altar server with his tall candle held out beside him: his fist at the end of the sleeve, a voxel of air between the
    candle and his face. side: 1 his left hand (right in the picture), -1 the other."""
    h, k, p, fs = read("server-idle")
    out = []
    for f in fs:
        v = {(x + 2, y, z): c for x, y, z, c in f}
        arm, hand, at = (7, 8, 9) if side > 0 else (3, 2, 1)
        for q in [q for q, c in v.items() if q[0] == arm and q[2] <= 1 and c == SKIN]: v[q] = "#dddddd"     # the hand that hung there is a sleeve now
        v[(hand, 3, 1)] = "#dddddd"; v[(hand, 2, 1)] = SKIN
        for z in range(0, 6): v[(at, 2, z)] = "#ffff33"
        v[(at, 2, 6)] = "#ff6666"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


MAKERS["server-candle-left-idle"] = lambda: server_candle_beside(-1)
MAKERS["server-candle-right-idle"] = lambda: server_candle_beside(1)

# ---- The Middle Ages: Pope Saint Gregory the Great (Dec 24, 2026) ---------------------------------------------------
def monk_cross_poses():
    """A black monk carrying a tall cross beside him, as the deacon carries the Easter candle: the arm out to the side on every frame, so the pole
    stands clear of his face; the hand is painted #00ff00 (a lesson's `holds:` sets the cross there)."""
    R = ("#1c1c22", "#1c1c22", "#111111")
    def out(frames):
        made = []
        for f in frames:
            v = {(x, y, z): c for x, y, z, c in f}
            for k in [k for k, c in v.items() if c == SKIN and k[0] >= 5 and k[2] <= 1]: v.pop(k)      # the hand that hung there
            assert (5, 3, 2) in v
            v[(6, 3, 2)] = v[(5, 3, 2)]; v[(7, 3, 2)] = "#00ff00"
            made.append([(*k, c) for k, c in v.items()])
        return made
    idle = way_tall_first(monk(*R)[3])
    h, k, p, fs = as_sheet(idle, out(monk(*R, pose="walk")[3]))
    fs[11] = out([idle[0]])[0]
    return h, k, p, fs


def kent_king():
    """Ethelbert, king of Kent: his bearded man in a green robe with a red mantle edge, a gold belt and crown."""
    return with_hat(lambda: clergy(["#2f6a4a", "#2f6a4a", "#3a7c58", "#8a2f34"], GOLD, beard=True), "crown-red")


def kent_queen():
    """Bertha, queen of Kent, a Christian from the land of the Franks: his veiled woman in a rose robe, with a crown."""
    h, k, p, fs = woman_veil("idle")
    return h, k, p, put_hat([[(x, y, z, "#a8486a" if c == DRESS else GOLD if c == BELT else "#7a2f4c" if c == SHOES else c) for x, y, z, c in f] for f in fs], "crown-blue")


def gregory_prefect(pose):
    """Gregory before he was a monk: a silk tunic, a wine-red toga, and a wide collar of shining gold with a red and a blue stone, right under
    his chin on every frame (the lesson says "silk and shiny jewels", and no jewel could be seen: a note, Dec 24). Both sleeves are the silk of
    his robe and the collar stops at his chest: a cream sleeve turned gold at every breath (his note, Dec 24)."""
    h, k, p, fs = roman_ruler("man", pose, tunic="#8a2a5a", toga="#8a2a5a", edge="#8a2a5a", wreath=False)
    def collar(f):
        row = head_at(f)[0] - 4; front = min(y for x, y, z, c in f if z == row and c not in (SKIN, INSIDE))
        return [(x, y, z, {2: "#c8202c", 4: "#1f5fc0"}.get(x, "#e0b84a") if z == row and y == front and 2 <= x <= 4 else c) for x, y, z, c in f]
    return h, k, p, [collar(f) for f in fs]


for _p in ("idle", "walk"): MAKERS["gregory-prefect-" + _p] = lambda p=_p: gregory_prefect(p)
MAKERS.update({"monk-cross-poses": monk_cross_poses, "king-ethelbert-idle": kent_king, "queen-bertha-idle": kent_queen})
def pope_plain():
    """His Saint Gregory without the chant scroll beside his hand, and with a light gray for the white, which glares in bright light."""
    h, k, p, fs = read(os.path.join("..", "..", "hub", "public", "studio", "variations", "saint-gregory-idle"))
    white = {"#f4f1e8": "#ccced2", "#f7f5ee": "#d2d4d8"}
    return h, k, p, [[(x, y, z, white.get(c, c)) for x, y, z, c in f if c not in ("#efe3c2", "#2b2416", "#7a5230")] for f in fs]


MAKERS["saint-gregory-plain-idle"] = pope_plain
MAKERS["king-ethelbert-sit"] = lambda: low_seat("king-ethelbert-idle")
MAKERS["queen-bertha-sit"] = lambda: low_seat("queen-bertha-idle")


def rastislav():
    """Rastislav, prince of Moravia, who asked for a teacher his people could understand: his bearded man in a blue robe edged with gold, and a crown."""
    return with_hat(lambda: clergy(["#2f4f86", "#2f4f86", "#3a5e98", "#7a5230"], GOLD, trim=GOLD, beard=True), "crown-red")


def princess_anna():
    """Anna, the emperor's sister, Saint Vladimir's wife: his veiled woman in purple with a gold belt, a white veil and a crown."""
    h, k, p, fs = woman_veil("idle")
    return h, k, p, put_hat([[(x, y, z, "#6b35a0" if c == DRESS else GOLD if c == BELT else "#4a2478" if c == SHOES else c) for x, y, z, c in f] for f in fs], "crown-blue")


MAKERS.update({"rastislav-idle": rastislav, "princess-anna-idle": princess_anna, "monk-orthodox-lying": lambda: lying(lambda: monk(*MONKS["monk-orthodox-idle"])),
               "monk-white-lying": lambda: lying(lambda: monk(*MONKS["monk-white-idle"]))})   # Saint Dominic, sick in his bed

# ---- Missions and Reform (Dec 26, 2026) ------------------------------------------------------------------------------
def juan_diego(pose="idle"):
    """Saint Juan Diego, and the other men of Mexico (recolor the tilma): a cream shirt and trousers, and the tilma, a cloak woven
    of cactus fiber, knotted on his shoulder; it crosses his chest and hangs down his back."""
    TILMA, EDGE, CREAM = "#c08a4e", "#8e2a34", "#e6dcc4"
    def shirt(x, y, z): return EDGE if x + z == 4 else TILMA if x + z > 4 else CREAM
    return soldier(lambda x, y, d: None, shirt, legs=CREAM, sleeve=None, cloak=TILMA, pose=pose)


def our_lady_of_guadalupe(pose="idle"):
    """The Virgin Mary as she is on the tilma of Saint Juan Diego: a blue-green mantle full of gold stars with a gold edge, a rose
    dress, and the dark sash of a mother who is waiting for her baby."""
    h, k, p, fs = mary_idle("idle") if pose == "idle" else stand_pray(mary_idle("poses"))
    out = []
    for f in fs:
        top = max(z for _, _, z, _ in f)
        def paint(x, y, z, c):
            if c == "#7b2333": return "#ffd75e" if (x * 3 + y * 5 + (top - z) * 2) % 7 == 0 and (y >= 3 or x in (0, 6)) else "#1f8a86"
            if c == "#2a4f8f": return "#d98a92"
            if c == "#203d70": return "#3a2430"
            return c
        out.append([(x, y, z, paint(x, y, z, c)) for x, y, z, c in f])
    return h, k, p, out


def of_japan(kind="man"):
    """People of Japan in the days of Saint Francis Xavier, about 1550: a kimono that crosses at the neck, with a wide sash; the man's
    hair in a topknot, the woman's pinned up in a bun."""
    man = kind == "man"
    rows, sash = (["#4a4e5e", "#4a4e5e", "#2f4a7a", "#2f4a7a"], "#d8ccb0") if man else (["#c85a72", "#c85a72", "#c85a72", "#c85a72"], "#e2b444")
    h, k, p, fs = clergy(rows, sash)
    out = []
    for f in fs:
        top = head_at(f)[0]
        v = {(x, y, z): c for x, y, z, c in f}
        front = min(y for x, y, z in v if x == 3 and z == top - 4)
        v[(3, front, top - 4)] = "#f4f1e8"                                            # the white collar at the neck
        for q in ([(3, 4, top + 1), (3, 5, top + 1)] if man else [(2, 5, top + 1), (3, 5, top + 1), (4, 5, top + 1), (2, 4, top + 1), (3, 4, top + 1), (4, 4, top + 1), (3, 5, top + 2)]): v[q] = HAIR
        if not man: v[(3, 3, top + 1)] = "#e2b444"                                      # her comb
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


MAKERS.update({
    "saint-juan-diego-idle": juan_diego, "saint-juan-diego-walk": lambda: juan_diego("walk"),
    "our-lady-of-guadalupe-idle": our_lady_of_guadalupe, "our-lady-of-guadalupe-pray": lambda: our_lady_of_guadalupe("pray"),
    "saint-francis-xavier-idle": lambda: clergy([CASSOCK] * 4, "#2c2c34", chest=COLLAR, beard=True),
    "japan-man-idle": of_japan, "japan-woman-idle": lambda: of_japan("woman"),
    "pope-clement-idle": lambda: with_hat(lambda: clergy([POPE, POPE, CARDINAL, CARDINAL], CARDINAL, chest=CROSS, beard=True), "zucchetto-white"),
})

def charbel():
    """St. Charbel of Lebanon: a Maronite monk in black, his hood up over his head with a soft point behind; the beard stays a marker (brown when young, white when old)."""
    h, k, p, fs = monk("#1c1c22", None, "#3a3a44", True)
    out = []
    for f in fs:
        top = max(z for _, _, z, _ in f); eye = max(z for _, _, z, c in f if c == "#0066ff"); fy = min(y for _, y, _, c in f if c == "#0066ff")
        xs = [x for x, _, z, _ in f if z == eye]; lo, hi = min(xs), max(xs)
        g = [(x, y, z, "#26262e" if (c == HAIR and (z > eye or y > fy)) or (z >= eye and x in (lo, hi)) else c) for x, y, z, c in f]
        have = {v[:3] for v in g}; ys = [y for _, y, z, _ in g if z == top]; cx = (lo + hi) // 2
        g += [(x, y, z, "#26262e") for x, y, z in [(lo, fy, eye + 1), (hi, fy, eye + 1), (lo, fy + 1, eye + 1), (hi, fy + 1, eye + 1), (cx, max(ys) + 1, top), (cx - 1, max(ys) + 1, top - 1), (cx, max(ys) + 1, top - 1), (cx + 1, max(ys) + 1, top - 1)] if (x, y, z) not in have]
        out.append(g)
    return h, k, p, out


MAKERS.update({"saint-charbel-idle": charbel, "saint-mariam-idle": lambda: nun("#efe9dc", "#e2d9c6", "#6a4630", "#4a2c1a"),   # St. Mariam of Bethlehem: a Carmelite lay sister, brown habit, white veil
               "saint-carlo-lying": lambda: lying(MAKERS["saint-carlo-idle"])})   # St. Carlo in his hospital bed


def lwanga():
    """St. Charles Lwanga of Uganda: a long white kanzu, and a bark cloth the color of red earth knotted over one shoulder."""
    h, k, p, fs = monk("#f3ecdc", None, "#f3ecdc")
    out = []
    for f in fs:
        fy = min(y for _, y, _, c in f if c == "#0066ff"); top = max(z for _, _, z, c in f if c == "#f3ecdc")
        out.append([(x, y, z, ("#a4602f" if (x + z) % 2 else "#b06a38") if c == "#f3ecdc" and (top - z) <= x - 1 <= (top - z) + 1 else c) for x, y, z, c in f])
    return h, k, p, out


def mwanga():
    """King Mwanga of Buganda: a dark red robe with gold at the hem, a leopard skin over his shoulders and a cap of the same."""
    h, k, p, fs = monk("#7a2230", None, "#7a2230")
    out = []
    for f in fs:
        top = max(z for _, _, z, c in f if c == "#7a2230"); low = min(z for _, _, z, c in f if c == "#7a2230"); hi = max(z for _, _, z, _ in f)
        out.append([(x, y, z, ("#4a3018" if (x * 3 + y * 5) % 4 == 0 else "#dca850") if c == "#7a2230" and z == top else "#e0b84a" if c == "#7a2230" and z == low else ("#4a3018" if (x + y) % 3 == 0 else "#dca850") if c == HAIR and z == hi else c) for x, y, z, c in f])
    return h, k, p, out


def seton():
    """St. Elizabeth Ann Seton: a black dress and a black cap tied under her chin, with a white collar."""
    h, k, p, fs = nun("#17171c", "#1f1f26", "#26262e", "#17171c")
    out = []
    for f in fs:
        top = max(z for _, _, z, c in f if c == "#26262e"); fy = min(y for _, y, z, c in f if c == "#26262e" and z == top)
        out.append([(x, y, z, "#f4f1e8" if c == "#26262e" and z == top and y == fy else c) for x, y, z, c in f])
    return h, k, p, out


MAKERS.update({"saint-lwanga-idle": lwanga, "king-mwanga-idle": mwanga, "saint-seton-idle": seton,
               "saint-alphonsa-idle": lambda: nun("#f6f3ea", "#2e241e", "#6e4a34", "#efe6d0")})   # St. Alphonsa of India: a Franciscan Clarist, brown habit, white band, dark veil
MAKERS["saint-alphonsa-lying"] = lambda: lying(MAKERS["saint-alphonsa-idle"])   # sick in her bed
MAKERS["saint-seton-lying"] = lambda: lying(seton)


def gianna(kind="coat"):
    """St. Gianna Beretta Molla, a doctor for children: her brown hair to her chin, a white doctor's coat over a blue dress with a stethoscope.
    kind "dress": at home in a green dress with white dots; "ski": a red sweater with a white stripe, dark trousers, on long skis."""
    h, k, p, fs = read("woman-idle")
    out = []
    for f in fs:
        top, _ = head_at(f); v = {}
        for x, y, z, c in f:
            if c == INSIDE: continue
            if c == HAIR and z < top - 4: continue       # to her chin
            v[(x, y, z)] = c
        body = [q for q, c in v.items() if c in (DRESS, BELT)]; hi, lo = max(z for _, _, z in body), min(z for _, _, z in body)
        fy = {}
        for x, y, z in body: fy[(x, z)] = min(y, fy.get((x, z), 99))
        for x, y, z in body:
            front = y == fy[(x, z)]
            if kind == "coat": c = "#5a8ac0" if front and x == 3 and z == hi else "#3a3f4a" if front and x in (2, 4) and z == hi else "#fbfaf6"
            elif kind == "dress": c = "#e8e0c8" if v[(x, y, z)] == BELT else "#f4f1e8" if front and z == hi and x == 3 else "#4a8a6a"
            else: c = "#2a3450" if z == lo else "#f4f1e8" if z == hi - 1 else "#c8323a"
            v[(x, y, z)] = c
        for q in [q for q, c in v.items() if c == SHOES]: v[q] = "#5a4030" if kind != "ski" else "#1e2230"
        if kind == "ski":
            feet = sorted({x for x, y, z in v if z == 0}); xs = [min(feet), max(feet)]
            v = {(x, y + 4, z + 1): c for (x, y, z), c in v.items()}
            for x in xs:
                for y in range(1, 11): v[(x, y, 0)] = "#e8b83a" if y % 5 else "#c8323a"
                v[(x, 0, 1)] = "#e8b83a"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def maloyan():
    """St. Ignatius Maloyan: the tall pointed black hood of the Armenian bishops, a black robe with a wine-red sash, a gold cross."""
    h, k, p, fs = MAKERS["saint-nerses-idle"]()
    out = []
    for f in fs:
        red = [z for _, _, z, c in f if c == "#7a2438"]; hi = max(red); g = {(x, y, z): "#22222a" if c == "#7a2438" else "#8a2440" if c == "#e3b341" else c for x, y, z, c in f}
        fr = min(y for x, y, z in g if x == 3 and z == hi); g[(3, fr, hi)] = GOLD
        out.append([(*q, c) for q, c in g.items()])
    return h, k, p, out


def man_short():
    """A man with short hair: the everyday man with no hair beside his cheeks. Hair, skin and shirt take any color."""
    h, k, p, fs = read("man-idle")
    out = []
    for f in fs:
        top = max(z for _, _, z, c in f if c == HAIR); out.append([(x, y, z, SKIN if c == HAIR and z <= top - 3 and y <= 3 else c) for x, y, z, c in f])
    return h, k, p, out


def martyr21(base="man-idle"):
    """The 21 Martyrs of Libya, as in their icon: an orange robe and a red deacon's stole crossed on the chest. Hair and skin take any color."""
    h, k, p, fs = man_short() if base == "short" else read(base)
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f}
        body = [q for q, c in v.items() if c in (SHIRT, BELT, DRESS)]; zs = sorted({z for _, _, z in body}); fy = {}
        for x, y, z in body: fy[(x, z)] = min(y, fy.get((x, z), 99))
        for x, y, z in body:
            up = zs.index(z)
            on = (x in (2, 4)) if up != 1 else x == 3
            v[(x, y, z)] = "#b8242c" if y == fy[(x, z)] and on else "#f0812a"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


_ott = dict(helmet=lambda x, y, d: ("#9a8a5e" if d == 0 else "#8a7a50") if d <= 1 else None,
            armor=lambda x, y, z: "#c8a040" if (x, z) == (3, 3) and y <= 2 else "#6a4426" if z == 2 else "#94845a", legs="#4a3a28", sleeve="#8a7a50")
_leb = dict(helmet=lambda x, y, d: "#b83a34" if d == 0 else "#f4ecd8" if d == 1 else None,
            armor=lambda x, y, z: "#f4ecd8" if x == 3 and y <= 2 and z >= 3 else "#b83a34" if z == 2 else "#2f4a6a", legs="#d8ccb0", sleeve="#f4ecd8")
MAKERS.update({"saint-rafqa-idle": lambda: nun("#f4f1e8", "#1c1c22", "#2a2a32", "#8a5a32"),   # St. Rafqa of Lebanon: a Maronite nun in black with a leather belt
               "saint-gianna-idle": gianna, "saint-gianna-dress-idle": lambda: gianna("dress"), "saint-gianna-ski-idle": lambda: gianna("ski"), "saint-maloyan-idle": maloyan})
MAKERS.update({"martyr-libya-idle": martyr21, "martyr-libya-beard-idle": lambda: martyr21("man-beard-idle"), "martyr-libya-short-idle": lambda: martyr21("short"), "man-short-idle": man_short})   # the 21 Martyrs of Libya
MAKERS["saint-therese-lying"] = lambda: lying(MAKERS["saint-therese-idle"])   # sick in her bed (Modern, lesson 1)
MAKERS["saint-rafqa-lying"] = lambda: lying(MAKERS["saint-rafqa-idle"])
MAKERS["saint-rafqa-sit"] = lambda: low_seat("saint-rafqa-idle")   # she knits
MAKERS["saint-gianna-lying"] = lambda: lying(lambda: gianna("dress"))
for _p in ("idle", "walk"):
    MAKERS[f"ottoman-soldier-{_p}"] = lambda _p=_p: soldier(**_ott, pose=_p)    # a soldier of the Ottoman army, 1915: khaki and a cloth helmet
    MAKERS[f"lebanon-fighter-{_p}"] = lambda _p=_p: soldier(**_leb, pose=_p)    # a fighter in the mountains of Lebanon, 1860: a red cap in a white cloth, a dark vest

# ---- Missions and Reform, lessons 4 and 5 (Dec 26, 2026): Saint Martin de Porres and Saint Rose of Lima, Saint Kateri Tekakwitha
def martin_de_porres(pose="idle"):
    """St. Martin de Porres: a Dominican lay brother, so his white habit has a black scapular down the front (a priest's is white), a wooden rosary at his side."""
    h, k, p, fs = monk(*MONKS["monk-white-idle"], pose=pose)
    out = []
    for f in fs:
        top = max(z for _, _, z, _ in f); v = {(x, y, z): c for x, y, z, c in f}
        for z in range(0, top - 3):
            ys = [y for x, y, q in v if x == 3 and q == z and v[(x, y, q)] in ("#efefea", "#111111")]
            if ys: v[(3, min(ys), z)] = "#26262e"
        ys = [y for x, y, q in v if x == 4 and q == 1]
        if ys: v[(4, min(ys), 1)] = "#8a5a34"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def rose_of_lima(pose="idle"):
    """St. Rose of Lima: the white habit and black veil of Saint Dominic, with a crown of roses on the veil."""
    h, k, p, fs = nun(*NUNS["nun-white-idle"], pose=pose)
    out = []
    for f in fs:
        top = max(z for _, _, z, _ in f); row = sorted({(x, y) for x, y, z, _ in f if z == top - 1}); xs = [x for x, _ in row]; ys = [y for _, y in row]
        edge = {q for q in row if q[0] in (min(xs), max(xs)) or q[1] in (min(ys), max(ys))}
        ROSES = ["#e0607c", "#f4a6b8", "#4f8a44", "#d8405c"]
        out.append([(x, y, z, ROSES[(x + y * 2) % 4] if z == top - 1 and (x, y) in edge else c) for x, y, z, c in f])
    return h, k, p, out


def of_mohawk(kind="man", pose="idle"):
    """The Mohawk people of Saint Kateri's time, about 1670: deerskin with a colored sash and a beaded edge; the man wears a band with a feather at the back.
    The woman is Saint Kateri without her cross (Kateri before her baptism, her aunts, her friends): recolor the sash."""
    if kind == "woman":
        h, k, p, fs = read(f"woman-{pose}")
        return h, k, p, [[(x, y, z, "#1a171c" if c == HAIR else "#c99a60" if c in (DRESS, SHOES) else "#2f8a4c" if c == BELT else c) for x, y, z, c in f if c != INSIDE] for f in fs]
    h, k, p, fs = read(f"man-{pose}")
    out = []
    for f in fs:
        top = head_at(f)[0]
        g = [(x, y, z, "#b8343a" if c == HAIR and z == top - 1 else "#c08c52" if c == SHIRT else "#a87644" if c == SHOES else "#3a6ab0" if c == BELT else c) for x, y, z, c in f if c != INSIDE]
        back = max(y for x, y, z, c in g if z == top)
        g += [(4, back + 1, top - 1, "#f4f0e4"), (4, back + 1, top, "#f4f0e4"), (4, back + 1, top + 1, "#f4f0e4"), (4, back + 1, top + 2, "#4a3a30")]
        out.append(g)
    return h, k, p, out


def kateri_young(pose="idle", cross=False):
    """Saint Kateri in her life: two small scars of smallpox on her cheek and brow (recolor #96613a to her skin to take them away). cross: after her baptism."""
    h, k, p, fs = of_mohawk("woman", pose)
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f}; eyes = [q for q in v if v[q] == "#0066ff"]
        top = max(z for _, _, z in eyes); xs = sorted({x for x, _, z in eyes if z == top}); y = min(y for _, y, _ in eyes); low = min(z for _, _, z in eyes)
        for q in ((xs[-1], y, low - 1), (xs[0] - 1, y, low)):
            if v.get(q) == SKIN: v[q] = "#96613a"
        if cross:
            zs = [z for x, _, z in v if x == 3 and v[(x, _, z)] == "#c99a60"]; z = max(zs); y0 = min(yy for x, yy, zz in v if x == 3 and zz == z); v[(3, y0 - 0, z)] = "#6b4423"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def mohawk_girl(pose="idle"):
    """A Mohawk girl in deerskin, with her braids tied in red; Saint Kateri as a child has the same scars."""
    h, k, p, fs = read(f"child-girl-{pose}")
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        for q, c in v.items(): v[q] = "#1a171c" if c == HAIR else "#c99a60" if c in (DRESS, SHOES) else "#b8343a" if c == BELT else c
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


MAKERS.update({"saint-kateri-lying": lambda: lying(lambda: of_mohawk("woman"))})   # St. Kateri, sick in her bed
for _p in ("idle", "walk"):
    MAKERS[f"saint-martin-de-porres-{_p}"] = lambda _p=_p: martin_de_porres(_p)
    MAKERS[f"mohawk-man-{_p}"] = lambda _p=_p: of_mohawk("man", _p)
    MAKERS[f"mohawk-woman-{_p}"] = lambda _p=_p: of_mohawk("woman", _p)
    MAKERS[f"mohawk-girl-{_p}"] = lambda _p=_p: mohawk_girl(_p)
    MAKERS[f"kateri-young-{_p}"] = lambda _p=_p: kateri_young(_p)
    MAKERS[f"kateri-scars-{_p}"] = lambda _p=_p: kateri_young(_p, True)
MAKERS["saint-rose-of-lima-idle"] = rose_of_lima
MAKERS["saint-rose-of-lima-walk"] = lambda: rose_of_lima("walk")


# ───────── Modern, lesson 2 (Dec 2026): Lourdes and Fátima ─────────
def lady_in_white(place="lourdes"):
    """The Virgin Mary as she was seen: his own Mary in white. Lourdes (Bernadette's words): a white dress and veil, a blue belt, a yellow rose on
    each foot. Fatima: all in white, with a golden edge on her veil and a small golden star."""
    h, k, p, fs = mary_idle()
    G, W, W2, D = "#e9c04a", "#fbf9f3", "#efece2", "#f3f0e6"
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        front = min(y for (x, y, z), c in v.items() if c in ("#7b2333", "#2a4f8f"))
        for q, c in list(v.items()):
            x, y, z = q
            if c == "#7b2333": v[q] = "#ecd078" if place == "fatima" and y == front and x in (1, 5) else W if (x + z) % 2 else W2
            elif c == "#2a4f8f": v[q] = D
            elif c == "#203d70": v[q] = "#4a8ad8" if place == "lourdes" else D
            elif c == "#ffd75e": v[q] = "#ecd078" if place == "fatima" else W
        low = min(z for _, _, z in v)
        if place == "lourdes":
            v[(2, 2, low)] = v[(4, 2, low)] = "#f2c838"                        # the roses on her feet
        else: v[(3, 3, low)] = G
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


CLOTH = "#e8e4dc"
def kerchief_girl(pose="idle"):
    """A country girl of long ago with a kerchief over her hair and a shawl (recolor "#e8e4dc" and "#d8d0c0"): Saint Bernadette of Lourdes, and
    Lucia and Saint Jacinta of Fatima."""
    h, k, p, fs = kneel_pray("child-girl", pose[6:]) if pose.startswith("kneel-") else read(f"child-girl-{pose}")
    out = []
    for f in fs:
        top = head_at(f)[0]; v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        up = max((z for (x, y, z), c in v.items() if c == DRESS), default=2)
        for q, c in v.items():
            if c == HAIR and (q[2] >= top - 1 or q[1] >= 4 or q[2] <= top - 4): v[q] = CLOTH
            elif c == DRESS and q[2] == up: v[q] = "#d8d0c0"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def stocking_boy(pose="idle"):
    """A shepherd boy of Portugal in a long knitted cap that hangs to one side (recolor "#2f7a52"): Saint Francisco of Fatima."""
    h, k, p, fs = kneel_pray("child", pose[6:]) if pose.startswith("kneel-") else read(f"child-{pose}")
    out = []
    for f in fs:
        top, dx = head_at(f); v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}
        for q, c in v.items():
            if c == HAIR and q[2] >= top - 1: v[q] = "#2f7a52" if q[2] == top or q[1] > 2 else "#c8443a"
        for q, c in {(6 + dx, 4, top - 1): "#2f7a52", (6 + dx, 4, top - 2): "#2f7a52", (6 + dx, 4, top - 3): "#f2c838"}.items(): v[q] = c
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


for _p in ("idle", "walk", "kneel-forward", "kneel-out", "kneel-up-front"):
    MAKERS[f"kerchief-girl-{_p}"] = lambda _p=_p: kerchief_girl(_p)
    MAKERS[f"stocking-boy-{_p}"] = lambda _p=_p: stocking_boy(_p)
MAKERS.update({"lady-of-lourdes-idle": lambda: lady_in_white("lourdes"), "lady-of-fatima-idle": lambda: lady_in_white("fatima")})


def host_dad(pose="idle"):
    """The dad host in black (his picks, Dec 26, 2026): the plain man with a beard, a few gray spots in the beard, a black hoodie with the hood
    down and black strings, black trousers (all black: his note, Dec 27, 2026). Hair and skin are the usual markers; the clothes are black, a touch cooler than the hair, so the arms and the hood still show."""
    h, k, p, fs = man_beard_poses() if pose == "poses" else read(f"man-beard-{pose}")
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}; e = max(z for (_, _, z), c in v.items() if c == "#0066ff")
        for q, c in v.items():
            if c not in (HAIR, SKIN, "#0066ff", "#00ff00"): v[q] = "#08080a" if q[2] == 0 else "#0d0d10" if q[2] == 1 else "#121215"
        for q in ((1, 2, e - 1), (1, 3, e - 1), (5, 2, e - 1), (5, 3, e - 1), (2, 2, e - 2), (3, 2, e - 2), (4, 2, e - 2)):
            if v.get(q) == HAIR: v[q] = "#2c292b"                    # the beard, a little lighter than the hoodie (his note, Dec 27)
        for x, y, z, c in ((2, 2, e - 2, "#75716f"), (5, 2, e - 1, "#4e4b4a"), (5, 3, e - 1, "#75716f"), (1, 3, e, "#4e4b4a")):
            if v.get((x, y, z)) in (HAIR, "#2c292b"): v[(x, y, z)] = c
        if e > 4:                                                    # the hood, lying right against his back in every frame (his note, Dec 28: from the side it stood a block away from him)
            for x, z in ((2, e - 2), (3, e - 2), (4, e - 2), (3, e - 3)):
                ys = [y for a, y, b in v if a == x and b == z]
                if ys: v.setdefault((x, max(ys) + 1, z), "#1a1a1e")
        if e > 4:                                                    # (his crouched frame hides the chest)
            for x in (2, 4): v[(x, min(y for a, y, z in v if a == x and z == e - 3), e - 3)] = "#08080a"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def host_mom(pose="idle"):
    """The mom host (his pick, Dec 26, 2026): the plain woman in a green dress, with a gray streak at the front of her black hair."""
    h, k, p, fs = read(f"woman-{pose}")
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}; e = max(z for (_, _, z), c in v.items() if c == "#0066ff")
        for q, c in v.items():
            if c not in (HAIR, SKIN, "#0066ff", "#00ff00"): v[q] = "#1f5a3c" if q[2] == 0 else "#2f8a58"
        for z in range(e + 2, e - 3, -1):
            for y in (2, 3):
                if v.get((5, y, z)) == HAIR: v[(5, y, z)] = "#8f8b8c" if (z - e) % 2 else "#5f5b5d"
        for q, c in (((4, 2, e + 2), "#8f8b8c"), ((4, 3, e + 2), "#5f5b5d"), ((6, 3, e), "#5f5b5d")):
            if v.get(q) == HAIR: v[q] = c
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def mother_teresa(pose="idle"):
    """Saint Teresa of Calcutta as she really dressed: a white cotton sari with blue stripes along its edge (over her head and across her front). (The older saint-teresa-calcutta-idle, all blue, stays for the games that use it.)"""
    WHITE, FOLD, STRIPE, THIN = "#f4f2ea", "#e6e4da", "#2f62b4", "#5f8cd0"
    h, k, p, fs = read(f"woman-{pose}")
    out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f if c != INSIDE}; top = max(z for _, _, z in v)
        hair = [q for q, c in v.items() if c == HAIR]; front = min(y for _, y, _ in hair)
        dress = [q for q, c in v.items() if c in (DRESS, BELT, SHOES)]; low, up = min(z for _, _, z in dress), max(z for _, _, z in dress)
        for q in hair: v[q] = STRIPE if q[1] == front + 1 or q == (q[0], front, top) else THIN if q[1] == front + 3 else WHITE
        for q in dress: v[q] = WHITE if q[2] == up or (q[0] + q[1]) % 3 else FOLD
        face = min(y for _, y, _ in dress)
        for x, z in ((2, up), (3, up - 1), (4, up - 2)):   # the edge of the sari goes across her front
            if (x, face, z) in v and v[(x, face, z)] in (WHITE, FOLD): v[(x, face, z)] = STRIPE
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


for _p in ("idle", "walk"):
    MAKERS[f"host-dad-{_p}"] = lambda _p=_p: host_dad(_p)
    MAKERS[f"host-mom-{_p}"] = lambda _p=_p: host_mom(_p)
MAKERS["host-dad-poses"] = lambda: host_dad("poses")                # he dances at the party
MAKERS["host-mom-poses"] = lambda: host_mom("poses")                # and she dances with him (Dec 28, 2026)


def john_xxiii(pose="idle"):
    """Pope Saint John XXIII: the white cassock with the red shoulder cape (the mozzetta), red shoes, white hair and the white cap."""
    RED, CAPE = "#b8242c", "#c42e34"
    h, k, p, fs = with_hat(lambda: clergy([POPE, POPE, CAPE, CAPE], POPE, chest=CROSS, pose=pose), "zucchetto-white")
    return h, k, p, [[(x, y, z, "#d8d4cc" if c == HAIR else RED if c == SHOES else c) for x, y, z, c in f] for f in fs]


MAKERS.update({f"mother-teresa-{_p}": (lambda _p=_p: mother_teresa(_p)) for _p in ("idle", "walk", "kneel")})
MAKERS["saint-john-xxiii-idle"] = john_xxiii


# ---- Icons and Sacred Art (Jan 1, 2027) --------------------------------------------------------------------------------
def john_damascus(pose="idle"):
    """Saint John of Damascus, as his icons show him: a monk in brown with a dark cloak behind, a gray beard, and the striped cloth of
    the East wound round his head. `writing`: he sits at his desk."""
    ROBE, HOOD, CORD = "#7a5236", "#3a2c24", "#2a1c14"
    h, k, p, fs = monk_writing(ROBE, HOOD, CORD, BEARD=True) if pose == "writing" else monk(ROBE, HOOD, CORD, True, pose)
    fs = put_hat(fs, "turban"); out = []
    for f in fs:
        top = head_at(f)[0]; back = max(y for _, y, z, c in f if c == ROBE)
        out.append([(x, y, z, ("#6f84a8" if (x + z) % 3 == 0 else "#e6dcc6") if c in ("#f4f1e8", "#2f5fae") and z >= top - 1 else HOOD if c == ROBE and y == back and pose != "writing" else c) for x, y, z, c in f])
    return h, k, p, out


def boy_emperor(pose="idle"):
    """Little Emperor Michael (843), whose mother Theodora ruled for him: his boy in a purple robe with a gold hem, and a small crown."""
    h, k, p, fs = dressed_as(f"child-{pose}", "#7c2c5c", shoes="#6a2450", belt=GOLD)
    return h, k, p, put_hat(fs, "crown-red")


def painter(pose="idle", robe="#8a3a2e", cap="#7a2a24"):
    """A painter of Italy about the year 1300: a red tunic, a linen apron with spots of paint, and a soft cap."""
    h, k, p, fs = dressed_as(f"man-{pose}", robe, shoes=LEATHER, belt="#e8dcc0"); fs = put_hat(fs, "beret"); out = []
    for f in fs:
        top = head_at(f)[0]; v = {(x, y, z): c for x, y, z, c in f}; body = [q for q, c in v.items() if c in (robe, "#e8dcc0")]; front = min(y for _, y, _ in body)
        for q in body:
            if q[1] == front and 2 <= q[0] <= 4 and q[2] < top - 4: v[q] = {0: "#2f56a8", 1: "#e0b040"}.get((q[0] * 5 + q[2] * 3) % 7, "#e8dcc0")
        for q, c in list(v.items()):
            if q[2] >= top - 1 and c in ("#c0262d", "#7a1218"): v[q] = cap
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def sculptor(pose="idle"):
    """Michelangelo about 1499: a young man with a short dark beard, a blue shirt white with marble dust, and a leather apron."""
    h, k, p, fs = dressed_as(f"man-beard-{pose}", "#5a7488", shoes=LEATHER, belt="#6a4226"); out = []
    for f in fs:
        v = {(x, y, z): c for x, y, z, c in f}; top = head_at(f)[0]; body = [q for q, c in v.items() if c in ("#5a7488", "#6a4226")]; front = min(y for _, y, _ in body)
        for q in body:
            if q[1] == front and 2 <= q[0] <= 4 and q[2] < top - 4: v[q] = "#8a5a34"
            elif (q[0] * 3 + q[1] * 5 + q[2] * 7) % 6 == 0: v[q] = "#a8b4bc"
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def emperor_leo(pose="idle"):
    """Emperor Leo the Third (about 730), who had the icons taken down: the long robe of an emperor in deep blue with a red cloak, the crown,
    and a brown beard."""
    h, k, p, fs = justinian(pose); _, _, _, mb = read(f"man-beard-{pose}"); out = []
    new = {"#6a2450": "#22406e", "#7c2c5c": "#2a4f86", "#8a3868": "#3560a0", "#46163a": "#8e2422"}
    beard = [(x, y, z - head_at(f)[0]) for f in mb[:1] for x, y, z, c in f if c == HAIR and z < head_at(f)[0] - 1 and y <= 2]
    for f in fs:
        (top, dx), v = head_at(f), {(x, y, z): new.get(c.lower(), c) for x, y, z, c in f}
        for x, y, z in beard: v[(x + dx, y, z + top)] = HAIR
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, out


def empress(robe, fold, panel, crown):
    """An empress of Constantinople, as in the mosaics: his veiled woman in a stiff silk robe with a wide gold band down the front set with
    jewels, a white veil and a crown. Irene (787) in green, Theodora (843) in red."""
    h, k, p, fs = woman_veil("idle"); out = []
    for f in fs:
        body = [q[:3] for q in f if q[3] in (DRESS, BELT, SHOES)]; front = min(y for _, y, _ in body); v = {}
        for x, y, z, c in f:
            if c in (DRESS, BELT, SHOES): c = (panel if z % 2 else GOLD) if y == front and x == 3 else GOLD if c == SHOES or z == 0 or c == BELT else fold if (x + y) % 3 == 0 else robe
            v[(x, y, z)] = c
        out.append([(*q, c) for q, c in v.items()])
    return h, k, p, put_hat(out, crown)


CROWNED += ("boy-emperor", "emperor-leo", "empress-irene", "empress-theodora")
MAKERS.update({"empress-irene-idle": lambda: empress("#2f7a5c", "#28694f", "#c0262d", "crown-red"), "empress-theodora-idle": lambda: empress("#a82c3c", "#922434", "#2f6ab0", "crown-blue")})
MAKERS.update({"emperor-leo-idle": emperor_leo})
MAKERS.update({"john-damascus-idle": john_damascus, "john-damascus-writing": lambda: john_damascus("writing"), "john-damascus-walk": lambda: john_damascus("walk"),
               "boy-emperor-idle": boy_emperor, "boy-emperor-walk": lambda: boy_emperor("walk"), "painter-giotto-idle": painter, "painter-florence-idle": lambda: painter(robe="#3f5f8a", cap="#2c3a5a"),
               "sculptor-michelangelo-idle": sculptor})


# The Union of Uzhhorod (Jan 2, 2027). Blessed Theodore Romzha, as his photographs show him: a young bishop (35), dark hair, a short beard, a black
# cassock with a purple sash, a gold cross on its chain. Bishop Basil Takach of Pittsburgh (1924): no beard, gray hair under the bishop's small
# cap; his round glasses are drawn by the lesson (`glasses: true` on his cast line).
CHAIN = {**CROSS, (2, 3, 3): GOLD, (4, 3, 3): GOLD}
MAKERS.update({f"{_n}-{_q}": _f for _q in ("idle", "walk") for _n, _f in {
    "bishop-romzha": lambda q=_q: clergy([CASSOCK] * 4, PURPLE, chest=CHAIN, beard=True, pose=q),
    "bishop-takach": lambda q=_q: with_hat(lambda: clergy([CASSOCK] * 4, PURPLE, trim=PURPLE, chest=CHAIN, pose=q), "zucchetto-purple")}.items()})


if __name__ == "__main__":
    for name in (sys.argv[1:] or MAKERS):  # no names: make them all
        path = os.path.join(ROOT, "hub", "public", "studio", "variations", name + ".vox")
        made = list(MAKERS[name]())
        if name.rsplit("-", 1)[0] in CROWNED: made[3] = metal_crown(made[3])
        write(path, *made)
        print(path)
    if not sys.argv[1:]:
        for hat in HATS:
            path = os.path.join(ROOT, "hub", "public", "studio", "variations", "hats", hat + ".vox")
            write(path, *hat_alone(hat))
            print(path)
