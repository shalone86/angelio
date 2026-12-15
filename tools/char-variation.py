#!/usr/bin/env python3
"""Make a character variation from his originals: copy one of his .vox files (keeping his palette, materials, camera and
animation) and swap only the voxels. Rules: docs/character-rules.md.

  python3 tools/char-variation.py old-man-idle    → docs/wip/characters/old-man-idle.vox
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


MAKERS = {"old-man-idle": old_man_idle}

if __name__ == "__main__":
    name = sys.argv[1] if len(sys.argv) > 1 else "old-man-idle"
    path = os.path.join(ROOT, "docs", "wip", "characters", name + ".vox")
    write(path, *MAKERS[name]())
    print(path)
