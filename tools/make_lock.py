"""Draws the background of the PIN page: the overview, dark and so blurred that only its shapes are left.
It is a drawing, not a photo of the real page, so it can never give away an amount."""
from PIL import Image, ImageDraw, ImageFilter
import os
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'images', 'lock_back.png')
im = Image.new('RGB', (1440, 1440), (250, 250, 250)); d = ImageDraw.Draw(im)
GREEN = (119, 153, 51); TEXT = (60, 60, 60); GREY = (130, 130, 130)
def box(x, y, w, h, c): d.rectangle((x, y, x + w, y + h), fill=c)
box(0, 0, 1440, 132, (229, 229, 225)); box(0, 118, 1110, 16, GREEN); box(1110, 118, 330, 16, (201, 201, 195))
box(24, 40, 200, 46, TEXT); box(480, 50, 480, 26, GREY); box(1330, 50, 86, 26, GREY)
box(36, 190, 220, 26, GREY); box(1290, 186, 114, 32, GREEN); box(36, 262, 130, 26, TEXT); box(36, 316, 330, 74, TEXT)
for i in range(3): box(36, 480 + 78 * i, 250, 28, TEXT); box(1290, 480 + 78 * i, 114, 28, TEXT); box(36, 530 + 78 * i, 1368, 3, (201, 201, 195))
box(36, 760, 270, 36, GREEN); box(36, 880, 1368, 130, (225, 225, 219)); box(622, 880, 195, 130, GREEN)
for i in range(7): box(110 + 195 * i, 906, 44, 38, TEXT)
box(36, 1080, 160, 28, GREEN); box(36, 1150, 300, 28, TEXT); box(1290, 1150, 114, 28, TEXT)
box(0, 1296, 1440, 144, (229, 229, 225)); d.ellipse((648, 1240, 792, 1384), fill=GREEN); box(36, 1344, 56, 48, TEXT); box(1348, 1344, 56, 48, TEXT)
mask = Image.new('L', im.size, 0)   # the green parts stay brighter than the rest, like light behind glass
mask.putdata([255 if p == GREEN else 0 for p in im.getdata()])
blur = ImageFilter.GaussianBlur(34)
im = im.filter(blur).point(lambda v: int(v * 0.22))
im = Image.composite(Image.new('RGB', im.size, (84, 110, 34)), im, mask.filter(blur))
im.resize((720, 720), Image.LANCZOS).save(out)
