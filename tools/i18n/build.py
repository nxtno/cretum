"""Writes tools/i18n/{en,es,fr}.json into Kakeibo-Kompass.html (window.KK_I18N).
Keys are the German texts as they appear in the app; add missing ones here and run: python3 tools/i18n/build.py"""
import json, os, re
here = os.path.dirname(os.path.abspath(__file__)); app = os.path.join(here, '..', '..', 'Kakeibo-Kompass.html')
data = {}
for l in ('en', 'es', 'fr'):
    d = json.load(open(os.path.join(here, l + '.json'), encoding='utf-8'))
    data[l] = {k: v for k, v in d.items() if k != v}
s = open(app, encoding='utf-8').read()
new = 'window.KK_I18N = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';'
s, n = re.subn(r'window\.KK_I18N = .*?;\n', lambda m: new + '\n', s, count=1, flags=re.S)
assert n == 1
open(app, 'w', encoding='utf-8').write(s)
print('ok', {l: len(v) for l, v in data.items()})
