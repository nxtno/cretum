"""Draws the white action and menu icons and the status dots of the cover (81 px)."""
from PIL import Image, ImageDraw
import os
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'images')
os.makedirs(out, exist_ok=True)
S = 4 * 81; W = (255, 255, 255, 255)
def icon(name, draw):
    im = Image.new('RGBA', (S, S), (255, 255, 255, 0)); draw(ImageDraw.Draw(im))
    im.resize((81, 81), Image.LANCZOS).save(os.path.join(out, name))
def add(d): d.rectangle((60, 146, 264, 178), fill=W); d.rectangle((146, 60, 178, 264), fill=W)
def home(d): d.polygon([(162, 50), (280, 160), (44, 160)], fill=W); d.rectangle((84, 160, 144, 270), fill=W); d.rectangle((180, 160, 240, 270), fill=W); d.rectangle((84, 160, 240, 196), fill=W)
def lst(d):
    for y in (80, 148, 216): d.rectangle((56, y, 84, y + 28), fill=W); d.rectangle((108, y, 268, y + 28), fill=W)
def backup(d): d.rectangle((146, 50, 178, 160), fill=W); d.polygon([(100, 140), (224, 140), (162, 210)], fill=W); d.rectangle((60, 232, 264, 262), fill=W)
def pockets(d): d.ellipse((50, 50, 274, 274), outline=W, width=40); d.rectangle((150, 130, 174, 194), fill=W)
def sunday(d): d.rectangle((56, 70, 268, 268), outline=W, width=24); d.rectangle((56, 70, 268, 124), fill=W); d.line([(112, 192), (148, 228), (216, 156)], fill=W, width=24)
icon('ic_pockets.png', pockets); icon('ic_sunday.png', sunday); icon('ic_add.png', add); icon('ic_home.png', home); icon('ic_list.png', lst); icon('ic_backup.png', backup)
# colours: green, ringWarn and ringBad in native.js
for name, colour in (('ok', (119, 153, 51, 255)), ('warn', (184, 153, 90, 255)), ('bad', (189, 122, 115, 255))):
    icon('dot_%s.png' % name, lambda d: d.ellipse((4, 4, S - 4, S - 4), fill=colour))
