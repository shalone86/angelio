# python3 lesson-sheets.py <frames folder> <fps> <times.json> <out prefix> <from s> <to s> <step s> [cols=4] [rows=4] [tile width=480]
# Contact sheets of a lesson's video frames (lesson-video.cjs draws them; lesson-times.cjs writes times.json): every
# tile carries its second and its section, so a whole lesson is looked at in a few pictures before he sees it.
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
frames, fps, times, out, a, b, step = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4], float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7])
cols, rows, tw = [int(x) for x in (sys.argv[8:11] + ["4", "4", "480"][len(sys.argv[8:11]):])]
SECS = json.load(open(times))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17)
th = round(tw * 9 / 16); tiles = []; t = a
while t < b - 1e-6:
    n = int(round(t * fps)) + 1; f = f"{frames}/f-{n:05d}.jpg"
    if os.path.exists(f):
        im = Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS)
        sec = [s for s, t0 in SECS if t0 <= t + 1e-6][-1]
        ImageDraw.Draw(im).text((6, th - 24), f"{t:.1f}s {sec}", font=font, fill="#ffffff", stroke_width=3, stroke_fill="#000000")
        tiles.append(im)
    t += step
per = cols * rows
for k in range(0, len(tiles), per):
    sheet = Image.new("RGB", (cols * tw, rows * th), "#000")
    for i, im in enumerate(tiles[k:k + per]): sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
    name = f"{out}-{k // per + 1:02d}.jpg"; sheet.save(name, quality=80); print(name)
