# Cretum for BlackBerry 10, made by nxtno. MIT license.
"""Draws the white action and menu icons (81 px)."""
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
def pockets(d): d.ellipse((50, 50, 274, 274), outline=W, width=40); d.rectangle((150, 130, 174, 194), fill=W)
def sunday(d): d.rectangle((56, 70, 268, 268), outline=W, width=24); d.rectangle((56, 70, 268, 124), fill=W); d.line([(112, 192), (148, 228), (216, 156)], fill=W, width=24)
def date(d): d.rectangle((56, 70, 268, 268), outline=W, width=20); d.line([(56, 122), (268, 122)], fill=W, width=16); d.rectangle((186, 186, 222, 222), fill=W)
def settings(d):
    for y, x in ((90, 200), (162, 110), (234, 180)): d.rectangle((50, y - 9, 274, y + 9), fill=W); d.ellipse((x - 27, y - 27, x + 27, y + 27), fill=W)
def menu(d):
    for y in (92, 162, 232): d.rectangle((62, y - 9, 262, y + 9), fill=W)
def abos(d): d.arc((62, 62, 262, 262), 200, 340, fill=W, width=26); d.arc((62, 62, 262, 262), 20, 160, fill=W, width=26); d.polygon([(214, 136), (284, 136), (270, 70)], fill=W); d.polygon([(110, 188), (40, 188), (54, 254)], fill=W)
def search(d): d.ellipse((62, 62, 206, 206), outline=W, width=22); d.line([(188, 188), (262, 262)], fill=W, width=28)
def year(d): d.rectangle((56, 72, 268, 268), outline=W, width=22); d.line([(56, 124), (268, 124)], fill=W, width=22); d.line([(110, 44), (110, 80)], fill=W, width=22); d.line([(214, 44), (214, 80)], fill=W, width=22); d.line([(108, 230), (150, 186), (180, 210), (222, 160)], fill=W, width=16)
def wealth(d): d.rectangle((56, 190, 104, 272), fill=W); d.rectangle((138, 130, 186, 272), fill=W); d.rectangle((220, 60, 268, 272), fill=W)
def goals(d): d.line([(92, 48), (92, 280)], fill=W, width=24); d.polygon([(92, 60), (256, 108), (92, 168)], fill=W)
def wait(d): d.ellipse((50, 50, 274, 274), outline=W, width=24); d.line([(162, 96), (162, 166), (212, 196)], fill=W, width=22)
def edit(d): d.polygon([(70, 254), (84, 196), (212, 68), (256, 112), (128, 240)], fill=W)
def delete(d):   # trash can
    d.rectangle((126, 44, 198, 62), fill=W); d.rectangle((60, 70, 264, 92), fill=W); d.polygon([(80, 108), (244, 108), (230, 280), (94, 280)], fill=W)
    for x in (124, 162, 200): d.line((x, 134, x, 254), fill=(255, 255, 255, 0), width=14)
def dark(name, draw):   # for BottomBar.qml, the system tints only its own icons
    icon(name, draw); p = os.path.join(out, name); a = Image.open(p).getchannel('A')
    im = Image.new('RGBA', a.size, (38, 38, 38, 0)); im.putalpha(a); im.save(p)
im = Image.new('RGBA', (576, 576), (119, 153, 51, 0)); d = ImageDraw.Draw(im); d.ellipse((2, 2, 573, 573), fill=(119, 153, 51, 255))
d.rectangle((188, 276, 388, 300), fill=W); d.rectangle((276, 188, 300, 388), fill=W); im.resize((144, 144), Image.LANCZOS).save(os.path.join(out, 'bar_add.png'))
def globe(d):   # sign for the language
    d.ellipse((50, 50, 274, 274), outline=W, width=20); d.ellipse((112, 50, 212, 274), outline=W, width=16)
    d.line((162, 56, 162, 268), fill=W, width=16); d.line((56, 162, 268, 162), fill=W, width=16)
dark('bar_language.png', globe); icon('bar_language_dark.png', globe)
def tour(d):   # sign for the introduction: a book
    d.polygon([(44, 78), (150, 98), (150, 262), (44, 242)], outline=W, width=18); d.polygon([(280, 78), (174, 98), (174, 262), (280, 242)], outline=W, width=18)
    for y in (134, 176): d.line((76, y, 122, y + 9), fill=W, width=14); d.line((202, y + 9, 248, y), fill=W, width=14)
dark('bar_tour.png', tour); icon('bar_tour_dark.png', tour)
dark('bar_menu.png', menu); dark('bar_date.png', date); dark('bar_search.png', search)
icon('bar_menu_dark.png', menu); icon('bar_date_dark.png', date); icon('bar_search_dark.png', search)   # for the dark design
dark('bar_month.png', sunday); icon('bar_month_dark.png', sunday)   # month closed
icon('ic_date.png', date); icon('ic_settings.png', settings)
icon('ic_pockets.png', pockets); icon('ic_sunday.png', sunday); icon('ic_add.png', add); icon('ic_home.png', home); icon('ic_list.png', lst)

icon('ic_abos.png', abos); icon('ic_edit.png', edit); icon('ic_wait.png', wait); icon('ic_goals.png', goals); icon('ic_wealth.png', wealth); icon('ic_year.png', year); icon('ic_delete.png', delete)

def logo():   # app icon: a coin drops into the V of CRETVM, the bowl keeps it
    import math
    n = 8; mid = 96; im = Image.new('RGBA', (192 * n, 192 * n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 192 * n - 1, 192 * n - 1), 36 * n, fill=(95, 150, 70, 255))
    bowl = (246, 246, 240, 255); radius = 62; middle = 93; tip = 105; half = math.radians(45); coin = 21; gap = 6.5; soft = 4.5   # soft: radius of the corners
    r = radius - soft; low = tip + soft / math.sin(half)   # the form without its soft edge, which the round brush adds again
    k = low - middle; side = k * math.cos(half) + math.sqrt((k * math.cos(half)) ** 2 - k * k + r * r)
    a = math.atan2(low - side * math.cos(half) - middle, side * math.sin(half))
    line = [(mid + r * math.cos(a + (math.pi - 2 * a) * i / 400), middle + r * math.sin(a + (math.pi - 2 * a) * i / 400)) for i in range(401)] + [(mid, low)]
    d.polygon([(x * n, y * n) for x, y in line], fill=bowl); line.append(line[0])
    def spot(x, y, size, colour): d.ellipse(((x - size) * n, (y - size) * n, (x + size) * n, (y + size) * n), fill=colour)
    for (x, y), (u, v) in zip(line, line[1:]):
        m = max(1, int(math.hypot(u - x, v - y) * 2))
        for j in range(m): spot(x + (u - x) * j / m, y + (v - y) * j / m, soft, bowl)
    spot(mid, tip - (coin + gap) / math.sin(half), coin, (28, 28, 28, 255))
    im.resize((192, 192), Image.LANCZOS).save(os.path.join(out, '..', 'icon.png')); im.resize((512, 512), Image.LANCZOS).save(os.path.join(out, '..', '..', 'docs', 'logo.png'))
logo()
