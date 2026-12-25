# Cretum for BlackBerry 10, made by nxtno. MIT license.
"""Draws the pictures for GitHub, the name on the left and the C of the logo large on the right: docs/banner.png for the README
and docs/social-preview.png for the settings of the repository. Needs Pillow and the font Inter."""
from PIL import Image, ImageDraw, ImageFont
import math, os, subprocess
docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs')
W, N = 1280, 4                    # drawn at four times the size
INK = (246, 246, 240); SOFT = (176, 178, 172); GREEN = (110, 192, 120); BACK = (20, 21, 20); COIN = (236, 236, 230)
def font(style, size):
    path = subprocess.run(['fc-match', '-f', '%{file}', 'Inter:style=' + style], capture_output=True, text=True).stdout
    return ImageFont.truetype(path, round(size * N))
def ring(d, cx, cy, outer):          # same proportions as logo() in tools/make_icons.py
    k = outer / 65 * N; cx *= N; cy *= N; o, i, gap, soft = 65 * k, 39 * k, 7 * k, 5 * k
    def edge(r, a, b):
        cut = math.degrees(math.asin((gap / 2 + soft) / r)); a += cut; b -= cut
        return [(cx + r * math.cos(math.radians(a + (b - a) * t / 400)), cy + r * math.sin(math.radians(a + (b - a) * t / 400))) for t in range(401)]
    for a, b in ((38, 109), (109, 180), (180, 251), (251, 322)):
        line = edge(o - soft, a, b) + edge(i + soft, a, b)[::-1]; d.polygon(line, fill=GREEN); line.append(line[0])
        for (x, y), (u, v) in zip(line, line[1:]):
            s = soft / (math.hypot(u - x, v - y) or 1); p, q = (y - v) * s, (u - x) * s; d.polygon([(x + p, y + q), (u + p, v + q), (u - p, v - q), (x - p, y - q)], fill=GREEN); d.ellipse((x - soft, y - soft, x + soft, y + soft), fill=GREEN)
    d.ellipse((cx - 16 * k, cy - 16 * k, cx + 16 * k, cy + 16 * k), fill=COIN)
def picture(name, height, scale):
    im = Image.new('RGB', (W * N, height * N), BACK); d = ImageDraw.Draw(im); mid = height // 2
    ring(d, 985, mid, 252)
    f = font('SemiBold', 88); x = 80 * N - f.getbbox('C', anchor='ls')[0]
    for c in 'CRETVM': d.text((x, (mid - 26) * N), c, font=f, fill=INK, anchor='ls'); x += d.textlength(c, font=f) + 20 * N
    for text, style, size, base, color in (('a modern Kakeibo', 'Regular', 36, mid + 34, SOFT), ('Sift. Save. Grow.', 'Medium', 36, mid + 86, GREEN), ('BB10 native app', 'Regular', 20, mid + 252, SOFT)):
        g = font(style, size); d.text((80 * N - g.getbbox(text[0], anchor='ls')[0], base * N), text, font=g, fill=color, anchor='ls')
    im.resize((W * scale, height * scale), Image.LANCZOS).save(os.path.join(docs, name), optimize=True)
picture('banner.png', 600, 2)
picture('social-preview.png', 640, 1)
