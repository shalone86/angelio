# Builds the labelled comparison pictures from the screenshots (flat ones in tall2/, dramatic ones in drama/).
import sys
from PIL import Image, ImageDraw, ImageFont
S, W, which = sys.argv[1], sys.argv[2], sys.argv[3:]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
BG, INK, DIM = '#17120f', '#f5ead8', '#b9a98f'
op = lambda d, n: Image.open(f'{S}/{d}/{n}.png').convert('RGB')
def fit(im, w): return im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
def text_c(d, cx, y, t, f, fill=INK):
    w = d.textlength(t, font=f); d.text((cx - w / 2, y), t, font=f, fill=fill)

if 'six' in which:
    names = ['Today', '1  Tall blocks', '2  Double detail', '3  Fine', '4  Peg figure', '5  Stained glass', '6  Low-poly']
    notes = ['big head, 8 high', 'your head, 20 high', 'your head doubled', 'small blocks, real shape', 'turned wood, painted', 'flat, glows', 'smooth, not voxel']
    xs = [0.07, 0.258, 0.393, 0.523, 0.65, 0.785, 0.915]
    ch = op('tall2', 'church'); cw = 1884; ch = fit(ch, cw); ch = ch.crop((0, 0, cw, round(ch.size[1] * 0.72)))
    faces = [op('tall2', f'face-{i}') for i in range(1, 7)]
    fw = cw // 6; fc = []
    for im in faces:
        w, h = im.size; im = im.crop((round(w * 0.26), round(h * 0.02), round(w * 0.74), round(h * 0.80))); fc.append(fit(im, fw))
    fh = fc[0].size[1]
    out = Image.new('RGB', (cw, 70 + ch.size[1] + 78 + 54 + fh + 12), BG); d = ImageDraw.Draw(out)
    d.text((18, 16), 'Six tall styles, all the same height as your people today', font=F(34), fill=INK)
    out.paste(ch, (0, 70)); y = 70 + ch.size[1]
    for x, n, t in zip(xs, names, notes): text_c(d, x * cw, y + 10, n, F(24)); text_c(d, x * cw, y + 44, t, F(17), DIM)
    y += 78; d.text((18, y + 10), 'Close up, in the gallery', font=F(26), fill=INK); y += 54
    for i, im in enumerate(fc):
        out.paste(im, (i * fw, y)); d.rectangle((i * fw + 8, y + 8, i * fw + 52, y + 50), fill=BG); text_c(d, i * fw + 30, y + 12, str(i + 1), F(28))
    out.save(f'{W}/tall-six.jpg', quality=86); print('six', out.size)

if 'cast' in which:
    cols = ['Today', '1  Tall blocks', '2  Double detail']; cw = 628
    rows = [[fit(op('tall2', f'{cam}-{g}'), cw) for g in '012'] for cam in ('trio', 'far')]
    h = rows[0][0].size[1]
    out = Image.new('RGB', (cw * 3 + 16, 70 + 44 + h * 2 + 8 + 8), BG); d = ImageDraw.Draw(out)
    d.text((18, 16), 'Styles 1 and 2 as a small cast: host, priest, woman', font=F(32), fill=INK)
    for i, c in enumerate(cols): text_c(d, i * (cw + 8) + cw / 2, 74, c, F(26))
    for r, row in enumerate(rows):
        for i, im in enumerate(row): out.paste(im, (i * (cw + 8), 114 + r * (h + 8)))
    out.save(f'{W}/tall-1-2-cast.jpg', quality=86); print('cast', out.size)

if 'light' in which:
    cw = 628; rows = [('Flat light, as now (style 2)', [op('tall2', 'fsolo-2'), op('tall2', 'fface-2'), op('tall2', 'trio-2')]),
                      ('Caravaggio light, style 2  (double detail)', [op('drama', 'dsolo-2'), op('drama', 'dface-2'), op('drama', 'dtrio-2')]),
                      ('Caravaggio light, style 1  (tall blocks)', [op('drama', 'dsolo-1'), op('drama', 'dface-1'), op('drama', 'dtrio-1')])]
    h = fit(rows[0][1][0], cw).size[1]
    far = fit(op('drama', 'dfar-2'), cw * 3 + 16)
    out = Image.new('RGB', (cw * 3 + 16, 70 + (46 + h) * 3 + 56 + far.size[1]), BG); d = ImageDraw.Draw(out)
    d.text((18, 16), 'One strong light from the side, the rest left dark', font=F(32), fill=INK)
    y = 70
    for label, ims in rows:
        d.text((18, y + 8), label, font=F(24), fill=INK); y += 46
        for i, im in enumerate(ims): out.paste(fit(im, cw), (i * (cw + 8), y))
        y += h
    d.text((18, y + 14), 'From the back of the church (style 2)', font=F(24), fill=INK); out.paste(far, (0, y + 56))
    out.save(f'{W}/tall-caravaggio.jpg', quality=86); print('light', out.size)
