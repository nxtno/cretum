# Cretum for BlackBerry 10, made by nxtno. MIT license.
"""Draws the pictures for GitHub from the logo and the screenshots: docs/banner.png for the README
and docs/social-preview.png for the settings of the repository. Needs Pillow and the font Inter."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os, subprocess
docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs')
N = 2   # drawn twice as large, then made smaller
INK = (246, 246, 240); SOFT = (176, 178, 172); GREEN = (110, 192, 120); BACK = (20, 21, 20)
def font(style, size):
    path = subprocess.run(['fc-match', '-f', '%{file}', 'Inter:style=' + style], capture_output=True, text=True).stdout
    return ImageFont.truetype(path, size * N)
def spaced(d, x, y, text, f, gap):
    for c in text: d.text((x, y), c, font=f, fill=INK); x += d.textlength(c, font=f) + gap * N
    return x
def screen(name, size):   # a page with round corners and a thin frame
    im = Image.open(os.path.join(docs, 'screenshots', name + '.png')).convert('RGB'); im = im.resize((size * N, size * N * im.height // im.width), Image.LANCZOS)
    mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), 14 * N, fill=255)
    im.putalpha(mask); ImageDraw.Draw(im).rounded_rectangle((0, 0, im.width - 1, im.height - 1), 14 * N, outline=(70, 72, 70), width=N); return im
def put(im, part, x, y):
    shade = Image.new('L', im.size, 0); shade.paste(part.getchannel('A').point(lambda v: v * 6 // 10), (x * N, (y + 8) * N)); shade = shade.filter(ImageFilter.GaussianBlur(12 * N))
    im.paste((0, 0, 0), (0, 0), shade); im.paste(part, (x * N, y * N), part)
def picture(w, h, name, logo, left, top, big, pages):
    im = Image.new('RGB', (w * N, h * N), BACK); d = ImageDraw.Draw(im)
    mark = Image.open(os.path.join(docs, 'logo.png')).resize((logo * N, logo * N), Image.LANCZOS); im.paste(mark, (left * N, top * N), mark)
    y = top + logo + big * 5 // 12; spaced(d, left * N, y * N, 'CRETVM', font('SemiBold', big), big // 4)
    small = big * 5 // 11; y += big * 4 // 3; d.text((left * N, y * N), 'a modern Kakeibo', font=font('Regular', small), fill=SOFT)
    y += small * 3 // 2; d.text((left * N, y * N), 'Sift. Save. Grow.', font=font('Medium', small), fill=GREEN)
    y += small * 9 // 4; d.text((left * N, y * N), 'Native app for the BlackBerry Passport', font=font('Regular', small * 3 // 4), fill=SOFT)
    for n, size, x, top_of in pages: put(im, screen(n, size), x, top_of)
    im.resize((w, h), Image.LANCZOS).save(os.path.join(docs, name), optimize=True)
picture(1280, 420, 'banner.png', 104, 70, 50, 62, [('pockets', 310, 910, 40), ('overview', 330, 650, 58)])
picture(1280, 640, 'social-preview.png', 144, 80, 92, 82, [('pockets', 420, 820, 60), ('overview', 440, 640, 140)])
