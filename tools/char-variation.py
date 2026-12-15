#!/usr/bin/env python3
"""Make a character variation from his originals: copy one of his .vox files (keeping his palette, materials, camera and
animation) and swap only the voxels. Rules: docs/character-rules.md.

  python3 tools/char-variation.py old-man-idle    → docs/wip/characters/old-man-idle.vox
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


def read(name):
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
    fi = 0
    for c in kids:
        if c[0] == "XYZI":
            vs = frames[fi]; fi += 1
            c[1] = struct.pack("<I", len(vs)) + b"".join(bytes([x, y, z, pal.index(col) + 1]) for x, y, z, col in vs)
        if c[0] == "RGBA":
            c[1] = b"".join(bytes([int(p[1:3], 16), int(p[3:5], 16), int(p[5:7], 16), 255]) for p in pal)
    body = b"".join(c[0].encode("latin1") + struct.pack("<II", len(c[1]), len(c[2])) + c[1] + c[2] for c in kids)
    open(path, "wb").write(head + b"MAIN" + struct.pack("<II", 0, len(body)) + body)


def old_man_idle():
    """His man standing idle, with his grandfather's balding gray head (from frame 1 of grandfather-idle, without the
    praying hands in front). Each frame's head drops the way the man's does."""
    head_b, kids, pal, man = read("man-idle")
    _, _, _, gp = read("grandfather-idle")
    head = [(x, y, z, c) for x, y, z, c in gp[0] if z >= 4 and y >= 2 and c != INSIDE]
    out = []
    for f in man:
        dz = 7 - max(z for _, _, z, _ in f)  # frame 2: the head is one lower
        body = [v for v in f if v[2] < 4 - dz]
        out.append(body + [(x, y, z - dz, c) for x, y, z, c in head])
    return head_b, kids, pal, out


HAIR, DRESS, BELT, SHOES = "#255359", "#ff9966", "#ff9999", "#ffcccc"


NUNS = {  # coif (around the face), veil, habit, cord
    "nun-idle": ("#eeeeee", "#111111", "#1c1c22", "#111111"),            # black and white (Benedictine)
    "nun-orthodox-idle": ("#111111", "#111111", "#1c1c22", "#111111"),   # all black
    "nun-brown-idle": ("#eeeeee", "#111111", "#5a3b26", "#d8c7a0"),      # brown habit, rope cord (Franciscan, Poor Clare)
    "nun-white-idle": ("#eeeeee", "#111111", "#efefea", "#111111"),      # white habit, black veil (Dominican)
}


def nun(COIF, VEIL, HABIT, CORD):
    """His woman standing idle, recolored: the hair right around the face (on the face's own layer) becomes the coif,
    the rest of the hair the veil, the dress the habit. Skin and eyes stay his markers, so each
    game still picks her skin. Fixed colors (not markers), so the games don't repaint her habit."""
    head_b, kids, pal, woman = read("woman-idle")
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


def monk(ROBE, HOOD, CORD, BEARD=False):
    """His man's head on his woman's dress body (a robe: no gap between the legs). With hood: the hood lies folded down
    behind the neck, shaped like the tip of the woman's hair at the back, in robe color. Robe and cord are fixed colors."""
    head_b, kids, pal, woman = read("woman-idle")
    _, _, _, man = read("man-beard-idle" if BEARD else "man-idle")  # his bearded man: the beard hangs below the chin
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


MAKERS = {"old-man-idle": old_man_idle,
          **{k: (lambda v=v: nun(*v)) for k, v in NUNS.items()},
          **{k: (lambda v=v: monk(*v)) for k, v in MONKS.items()}}

if __name__ == "__main__":
    for name in (sys.argv[1:] or MAKERS):  # no names: make them all
        path = os.path.join(ROOT, "docs", "wip", "characters", name + ".vox")
        write(path, *MAKERS[name]())
        print(path)
