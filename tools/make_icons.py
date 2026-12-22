"""Draws the app icon (ring = budget, dot = today) as PNG for the web app (icons/)."""
from PIL import Image, ImageDraw
import os
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'icons')
def icon(size, maskable=False):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if maskable: d.rectangle([0, 0, S, S], fill=(28, 28, 28, 255))
    else: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.18), fill=(28, 28, 28, 255))
    k = 0.62 if not maskable else 0.5
    r = S * k / 2; c = S / 2; w = int(S * 0.075)
    box = [c - r, c - r, c + r, c + r]
    d.arc(box, 0, 360, fill=(58, 58, 58, 255), width=w)
    d.arc(box, -90, 180, fill=(110, 192, 120, 255), width=w)
    dr = S * 0.075; d.ellipse([c - dr, c - dr, c + dr, c + dr], fill=(236, 236, 230, 255))
    return im.resize((size, size), Image.LANCZOS)
os.makedirs(out, exist_ok=True)
for s in (192, 512): icon(s).save(os.path.join(out, 'icon-%d.png' % s))
icon(512, True).save(os.path.join(out, 'icon-maskable-512.png'))
icon(180).save(os.path.join(out, 'apple-touch-icon.png'))
print('ok')
