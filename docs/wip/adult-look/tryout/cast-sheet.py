# python3 cast-sheet.py <frames folder> <fps> <out.jpg> "<seconds>:<label>" …   stills from the cast film, three across
import sys, os
from PIL import Image, ImageDraw, ImageFont
frames, fps, out, *picks = sys.argv[1:]
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
tiles = []
for p in picks:
    t, label = p.split(":", 1)
    n = int(round(float(t) * float(fps))) + 1; f = f"{frames}/f-{n:04d}.jpg"
    im = Image.open(f if os.path.exists(f) else f"{frames}/f-{n:05d}.jpg").convert("RGB")   # lesson-film.sh numbers with five digits
    if im.width > 1000: im = im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS)
    ImageDraw.Draw(im).text((22, 16), label, font=font, fill="#f3e3c8", stroke_width=3, stroke_fill="#000000")
    tiles.append(im)
w, h = tiles[0].size; cols = 3; rows = (len(tiles) + cols - 1) // cols; gap = 8
sheet = Image.new("RGB", (cols * w + (cols - 1) * gap, rows * h + (rows - 1) * gap), "#0a0706")
for i, im in enumerate(tiles): sheet.paste(im, ((i % cols) * (w + gap), (i // cols) * (h + gap)))
sheet.save(out, quality=88)
