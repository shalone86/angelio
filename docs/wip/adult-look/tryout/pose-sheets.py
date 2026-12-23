# python3 pose-sheets.py <S> <W>: the host's pose pictures, from the try-out renders.
#   <S>/pv/sheet-a.png, sheet-b.png (pose-pictures.sh)   ->  <W>/host-poses.jpg (every pose, named)
#   <S>/final/point|sit|walk|kneel|pray.png (LESSON=03-host-poses tall-shots.cjs)  ->  <W>/poses/<name>.jpg and <W>/host-poses-scenes.jpg
#   <S>/film/000.png ... (pose-pictures.sh)  ->  <W>/host-walk.gif
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
S, W = sys.argv[1], sys.argv[2]
font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)

def labelled(src, names, xs, crop):
    im = Image.open(src).convert("RGB").crop(crop); d = ImageDraw.Draw(im); f = font(30)
    for name, x in zip(names, xs):
        w = d.textlength(name, font=f); d.text((x - crop[0] - w / 2, im.height - 62), name, font=f, fill="#f3e3c8")
    return im
# where each figure stands in the 2000-wide render (measured from the pictures)
a = labelled(f"{S}/pv/sheet-a.png", ["stand", "idle", "walk 1", "walk 2", "walk 3", "walk 4"], [372, 628, 880, 1128, 1380, 1628], (150, 120, 1850, 680))
b = labelled(f"{S}/pv/sheet-b.png", ["kneel", "sit", "point", "point up", "pray"], [395, 690, 1000, 1300, 1608], (150, 120, 1850, 680))
sheet = Image.new("RGB", (a.width, a.height + b.height + 6), "#0c0908"); sheet.paste(a, (0, 0)); sheet.paste(b, (0, a.height + 6))
sheet.save(f"{W}/host-poses.jpg", quality=88)

os.makedirs(f"{W}/poses", exist_ok=True)
tiles = []
for name, title in [("point", "point"), ("sit", "sit"), ("walk", "walk"), ("kneel", "kneel"), ("pray", "pray")]:
    im = Image.open(f"{S}/final/{name}.png").convert("RGB")
    im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS).save(f"{W}/poses/{name}.jpg", quality=88)
    t = im.resize((1000, round(1000 * im.height / im.width)), Image.LANCZOS); d = ImageDraw.Draw(t)
    d.text((24, 18), title, font=font(34), fill="#f3e3c8", stroke_width=3, stroke_fill="#000000"); tiles.append(t)
tw, th = tiles[0].size; g = 8
mont = Image.new("RGB", (tw * 2 + g, th * 3 + g * 2), "#0c0908")
for i, t in enumerate(tiles[:4]): mont.paste(t, ((i % 2) * (tw + g), (i // 2) * (th + g)))
mont.paste(tiles[4], ((tw + g) // 2, 2 * (th + g)))
mont.save(f"{W}/host-poses-scenes.jpg", quality=86)

frames = [Image.open(p).convert("RGB").crop((0, 30, 900, 480)).resize((720, 360), Image.LANCZOS) for p in sorted(glob.glob(f"{S}/film/*.png"))]
if frames:
    pal = frames[len(frames) // 2].quantize(colors=96, method=Image.MEDIANCUT)
    q = [f.quantize(palette=pal, dither=Image.NONE) for f in frames]
    q[0].save(f"{W}/host-walk.gif", save_all=True, append_images=q[1:], duration=125, loop=0, optimize=True)
print("made", sorted(os.listdir(f"{W}/poses")), len(frames), "walk frames")
