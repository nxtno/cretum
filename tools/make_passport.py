# Cretum for BlackBerry 10, made by nxtno. MIT license.
"""Draws a BlackBerry Passport Silver Edition and shows the pages of docs/screenshots/ on it, for the README.
   python3 tools/make_passport.py          needs Pillow, the font Inter and Chrome or Chromium
Writes docs/passport/passport-se.svg (the phone, its screen is a real hole), passport-se.json (where everything is)
and one PNG with a transparent background for every page. An own drawing: no photo, no logo."""
from PIL import Image, ImageDraw, ImageFont
import json, os, shutil, subprocess, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SHOTS = os.path.join(ROOT, 'docs', 'screenshots'); OUT = os.path.join(ROOT, 'docs', 'passport')
CHROME = next((c for c in ('google-chrome', 'chromium', 'chromium-browser') if shutil.which(c)), None)

# One unit is one pixel of the screen. 4.5 inches with 1440 x 1440 are 17.84 pixels per millimetre,
# so the 90.5 x 131.4 mm of the phone are 1614 x 2344 units. The places inside are estimated from photos of the phone.
W, H = 1696, 2424
BODY = (41, 12, 1614, 2344); SCREEN = (128, 240, 1440, 1440); GLASS = (61, 118, 1574, 1662)
ROWS_X, ROWS_W, ROWS_Y, ROW, PITCH, END = 63, 1570, 1808, 117, 138, 64      # three black rows in the steel, END = the part without a key
ROWS = [list('qwertyuiop'), list('asdfghjkl') + ['backspace'], list('zxcv') + ['space'] + list('bnm') + ['enter']]

# The actions of the system bar, which the previews of these pages leave out: icon and text, from the QML of the page
POCKETS = [('add', 'Neues Pocket'), ('list', 'Kategorien'), ('edit', 'Netto und Plan')]
BARS = {'pockets': POCKETS, 'pockets-arabic': POCKETS, 'waiting-list': [('add', 'Neuer Wunsch'), ('edit', 'Regeln')],
        'freedom': [('edit', 'Annahmen')], 'subscriptions-dark': [('add', 'Neues Abo')], 'joy': []}


def places():
    """Every key with its place, row by row."""
    keys = {}; column = (ROWS_W - 2 * END) / 10
    for r, names in enumerate(ROWS):
        x = ROWS_X + END
        for name in names:
            w = column * (2 if name == 'space' else 1)
            keys[name] = {'row': r + 1, 'x': round(x + 1), 'y': ROWS_Y + r * PITCH, 'width': round(w - 2), 'height': ROW}; x += w
    return keys


def sign(name, k):
    cx, cy = k['x'] + k['width'] / 2, k['y'] + k['height'] / 2 + 3
    line = '<path d="%s" fill="none" stroke="#eceeed" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    if name == 'backspace':
        return line % f'M{cx-32} {cy}l18-21h42v42h-42zM{cx-3} {cy-9}l18 18m0-18l-18 18'
    if name == 'enter':
        return line % f'M{cx+28} {cy-22}v26h-52m15-15l-15 15l15 15'
    return '' if name == 'space' else f'<text x="{cx}" y="{cy+22}">{name.upper()}</text>'


def rounded(x, y, w, h, r, b=None):   # r = corners above, b = corners below
    b = r if b is None else b
    return f'M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-b}A{b} {b} 0 0 1 {x+w-b} {y+h}H{x+b}A{b} {b} 0 0 1 {x} {y+h-b}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z'


def phone():
    x, y, w, h = BODY; hole = rounded(*SCREEN, 2); gx, gy, gw, gh = GLASS; o = []
    for name, k in places().items():
        kx, ky, kw, kh = k['x'], k['y'], k['width'], k['height']; left = kx + kw / 2 < W / 2
        if name == 'space':
            shine = f'<path d="M{kx+8} {ky+kh-26}H{kx+kw-8}V{ky+kh-6}H{kx+8}Z" fill="#fff" opacity=".07"/>'
        else:       # every key rises towards the middle of the keyboard
            e, i = (kx + kw - 3, kx + kw - 62) if left else (kx + 3, kx + 62)
            shine = f'<path d="M{i} {ky+4}H{e}V{ky+kh-10}Z" fill="url(#pse-shine-{"l" if left else "r"})"/>'
        o.append(f'<g id="key-{name}" class="key" data-key="{name}"><rect class="cap" x="{kx}" y="{ky+2}" width="{kw}" height="{kh-4}" rx="5" fill="url(#pse-key)"/>{shine}'
                 f'<path d="M{kx+4} {ky+kh-5}H{kx+kw-4}" stroke="#5a5d5d" stroke-width="2"/>{sign(name, k)}</g>')
    rows = ''.join(f'<rect x="{ROWS_X}" y="{ROWS_Y + r * PITCH}" width="{ROWS_W}" height="{ROW}" rx="20" fill="#0d0e0f" stroke="#6d7172" stroke-width="3"/>' for r in range(3))
    top = y + 53; at = lambda part: round(x + w * part)
    grille = ''.join(f'<circle cx="{at(.5) + (i - 12) * 13}" cy="{top + (r - 2) * 12}" r="3.4"/>' for r in range(5) for i in range(25))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" id="passport-se" viewBox="0 0 {W} {H}" role="img" aria-label="BlackBerry Passport Silver Edition, drawing">
<!-- Cretum for BlackBerry 10, made by nxtno. MIT license. Drawn by tools/make_passport.py, change it there.
     The screen is a hole of 1440 x 1440 units: put the page behind the drawing. Only the keys take clicks. -->
<style>#passport-se{{pointer-events:none}}#passport-se .key{{pointer-events:auto;cursor:pointer}}#passport-se .key.down .cap{{fill:#779933}}
#passport-se text{{font:600 61px Inter,"Slate Pro",Arial,sans-serif;fill:#eceeed;text-anchor:middle;user-select:none}}</style>
<defs>
<linearGradient id="pse-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4b7b8"/><stop offset=".045" stop-color="#c9cccc"/><stop offset=".4" stop-color="#b9bcbd"/><stop offset=".75" stop-color="#d3d5d5"/><stop offset=".93" stop-color="#dcdddd"/><stop offset=".975" stop-color="#c6c9c9"/><stop offset="1" stop-color="#8d9192"/></linearGradient>
<linearGradient id="pse-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8182"/><stop offset=".008" stop-color="#f1f2f2" stop-opacity=".9"/><stop offset=".016" stop-color="#c4c7c7" stop-opacity="0"/><stop offset=".984" stop-color="#c4c7c7" stop-opacity="0"/><stop offset=".992" stop-color="#f1f2f2" stop-opacity=".9"/><stop offset="1" stop-color="#7d8182"/></linearGradient>
<linearGradient id="pse-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d5d7d8"/><stop offset="1" stop-color="#7f8384"/></linearGradient>
<linearGradient id="pse-key" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1e1f"/><stop offset=".5" stop-color="#232527"/><stop offset="1" stop-color="#2e3133"/></linearGradient>
<linearGradient id="pse-shine-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>
<linearGradient id="pse-shine-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>
</defs>
<g id="buttons" fill="url(#pse-side)"><rect x="{x+w-6}" y="430" width="13" height="104" rx="6"/><rect x="{x+w-6}" y="552" width="13" height="70" rx="6"/><rect x="{x+w-6}" y="640" width="13" height="104" rx="6"/><rect x="{at(.5)-70}" y="{y-6}" width="140" height="12" rx="6"/></g>
<path id="frame" fill-rule="evenodd" fill="url(#pse-steel)" stroke="#7d8182" stroke-width="2" d="{rounded(x, y, w, h, 16, 88)}{hole}"/>
<path fill-rule="evenodd" fill="url(#pse-rim)" d="{rounded(x, y, w, h, 16, 88)}{hole}"/>
<path id="glass" fill-rule="evenodd" fill="#08090a" stroke="#55595a" stroke-width="3" d="{rounded(*GLASS, 3)}{hole}"/>
<path d="M{x} {gy+gh+8}h{gx-x-2}M{x+w} {gy+gh+8}h{x-gx+2}" stroke="#6d7172" stroke-width="3"/>
<g id="top"><rect x="{at(.33)-46}" y="{top-22}" width="92" height="44" rx="21" fill="#0b0c0d" stroke="#8b8f90" stroke-width="3"/><g id="earpiece" fill="#5b5f60">{grille}</g>
<circle cx="{at(.79)}" cy="{top}" r="19" fill="#0b0c0d" stroke="#8b8f90" stroke-width="3"/>
<g id="camera"><rect x="{at(.885)-33}" y="{top-29}" width="66" height="58" rx="17" fill="#0b0c0d" stroke="#8b8f90" stroke-width="3"/><circle cx="{at(.885)}" cy="{top}" r="19" fill="#17202a" stroke="#33393d" stroke-width="4"/><circle cx="{at(.885)-6}" cy="{top-6}" r="4" fill="#8fa3b5"/></g></g>
<g id="rows">{rows}</g>
<g id="keyboard">
{chr(10).join(o)}
</g>
</svg>
'''


def complete(name):
    """The preview as a full screen of 720 x 720: pages with a system bar get it back below."""
    im = Image.open(os.path.join(SHOTS, name + '.png')).convert('RGB')
    if im.height == 720: return im
    dark = name.endswith('dark'); ink = (242, 242, 238) if dark else (38, 38, 38)
    out = Image.new('RGB', (720, 720), (38, 38, 38) if dark else (229, 229, 225)); out.paste(im, (0, 0))
    images = os.path.join(ROOT, 'assets', 'images')
    def icon(file, size, cx, cy):
        alpha = Image.open(os.path.join(images, file + '.png')).convert('RGBA').getchannel('A').resize((size, size), Image.LANCZOS)
        out.paste(ink, (cx - size // 2, cy - size // 2), alpha)
    icon('bar_menu', 40, 32, 684)
    arabic = name.endswith('arabic')
    with open(os.path.join(ROOT, 'tools', 'i18n', ('ar' if arabic else 'en') + '.json'), encoding='utf-8') as f: texts = json.load(f)
    path = subprocess.run(['fc-match', '-f', '%{file}', 'DejaVu Sans:lang=ar' if arabic else 'Liberation Sans'], capture_output=True, text=True).stdout
    font = ImageFont.truetype(path, 14); d = ImageDraw.Draw(out)
    places = {1: [360], 2: [280, 440], 3: [200, 360, 520]}.get(len(BARS[name]), [])
    for cx, (file, text) in zip(places, BARS[name]):
        icon('ic_' + file, 36, cx, 674); d.text((cx, 702), texts[text], font=font, fill=ink, anchor='mm')
    return out


def main():
    os.makedirs(OUT, exist_ok=True); svg = phone()
    with open(os.path.join(OUT, 'passport-se.svg'), 'w', encoding='utf-8') as f: f.write(svg)
    box = lambda b: dict(zip(('x', 'y', 'width', 'height'), b))
    with open(os.path.join(OUT, 'passport-se.json'), 'w', encoding='utf-8') as f:
        json.dump({'width': W, 'height': H, 'body': box(BODY), 'screen': box(SCREEN), 'keys': places()}, f, indent=1); f.write('\n')
    with tempfile.TemporaryDirectory() as tmp:
        page = os.path.join(tmp, 'page.html'); empty = os.path.join(tmp, 'phone.png')
        with open(page, 'w', encoding='utf-8') as f: f.write(f'<!DOCTYPE html><meta charset="utf-8"><style>body{{margin:0}}svg{{display:block;width:{W//2}px}}</style>' + svg)
        subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--user-data-dir=' + tmp + '/profile', '--default-background-color=00000000',
                        f'--window-size={W//2},{H//2}', '--screenshot=' + empty, 'file://' + page], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
        front = Image.open(empty).convert('RGBA')
    for file in sorted(os.listdir(SHOTS)):
        im = Image.new('RGBA', front.size, (0, 0, 0, 0)); im.paste(complete(file[:-4]), (SCREEN[0] // 2, SCREEN[1] // 2))
        im.alpha_composite(front); im.save(os.path.join(OUT, file), optimize=True); print(file)


if __name__ == '__main__': main()
