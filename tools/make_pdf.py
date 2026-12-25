# Cretum for BlackBerry 10, made by nxtno. MIT license.
"""Makes a PDF of every document, with square pages like the screen of the BlackBerry Passport.
   python3 tools/make_pdf.py [folder]      default: release/pdf. Needs pandoc and Chrome or Chromium."""
import html, os, re, shutil, subprocess, sys, tempfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'release', 'pdf'))
CHROME = next((c for c in ('google-chrome', 'chromium', 'chromium-browser') if shutil.which(c)), None)
# 480 px across are the 1440 px of the screen at three to one
CSS = '''
@page { size: 480px 480px; margin: 34px 28px 40px;
  @bottom-left { content: "NAME"; font: 11px Inter, sans-serif; color: #6b6b6b; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 11px Inter, sans-serif; color: #6b6b6b; } }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.45 Inter, "DejaVu Sans", sans-serif; color: #262626; overflow-wrap: anywhere; }
h1 { font-size: 27px; font-weight: 400; line-height: 1.2; margin: 0 0 14px; padding-bottom: 8px; border-bottom: 3px solid #779933; }
h1 ~ h1 { break-before: page; }
h2 { font-size: 20px; font-weight: 600; color: #4f6a1c; margin: 24px 0 8px; }
h3 { font-size: 17px; font-weight: 600; margin: 18px 0 6px; }
h1, h2, h3 { break-after: avoid; line-height: 1.25; }
p img { max-width: 100%; max-height: 366px; width: auto; break-inside: avoid; }
p, ul, ol { margin: 0 0 11px; } ul, ol { padding-left: 22px; } li { margin-bottom: 6px; }
p, li { orphans: 2; widows: 2; } li, tr, figure, blockquote { break-inside: avoid; }
a { color: #4f6a1c; }
code { font: 14px "JetBrains Mono", "DejaVu Sans Mono", monospace; background: #eef0ea; padding: 0 3px; }
pre { background: #f1f2ee; border-left: 3px solid #779933; padding: 9px 10px; margin: 0 0 13px; white-space: pre-wrap; break-inside: avoid; line-height: 1.3; }
pre code { font-size: 14px; background: none; padding: 0; font-variant-ligatures: none; }
blockquote { margin: 0 0 13px; padding: 9px 12px; background: #f6f1e4; border-left: 3px solid #b8892b; } blockquote p { margin: 0; }
table { border-collapse: collapse; width: 100%; margin: 0 0 13px; font-size: 15px; }
th, td { text-align: left; vertical-align: top; padding: 6px 8px 6px 0; border-bottom: 1px solid #d5d7d1; } td:first-child { width: 42%; }
figure { margin: 0; break-before: page; } figure img { height: 366px; max-width: 100%; margin: 0 auto; border: 1px solid #d5d7d1; display: block; }
figcaption { font-size: 17px; font-weight: 600; color: #4f6a1c; margin-bottom: 8px; } figure + * { break-before: page; }
'''


def pictures(table):
    """A table of pictures becomes one large picture per page, its caption stands in the cell above."""
    rows = [re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', r, re.S) for r in re.findall(r'<tr[^>]*>(.*?)</tr>', table, re.S)]
    out = []
    for names, images in zip(rows[::2], rows[1::2]):
        for name, image in zip(names, images):
            out.append('<figure><figcaption>%s</figcaption>%s</figure>' % (re.sub('<[^>]+>', '', name), image))
    return ''.join(out)


def make(path):
    folder, name = os.path.split(os.path.join(ROOT, path))
    body = subprocess.check_output(['pandoc', '-f', 'gfm', '-t', 'html', '--no-highlight', os.path.join(folder, name)], text=True)
    body = re.sub(r'<table.*?</table>', lambda m: pictures(m.group(0)) if '<img' in m.group(0) else m.group(0), body, flags=re.S)
    body = re.sub(r'</?details>|<summary>.*?</summary>', '', body, flags=re.S)   # paper has nothing to unfold
    body = re.sub(r'<colgroup>.*?</colgroup>', '', body, flags=re.S)
    body = re.sub(r'<a\s+href="(?!https?:)[^"]*"[^>]*>(.*?)</a>', r'\1', body, flags=re.S)   # other files are not beside a PDF
    title = html.unescape(re.sub('<[^>]+>', '', re.search(r'<h1.*?>(.*?)</h1>', body, re.S).group(1)))
    page = '<!DOCTYPE html><html><head><meta charset="utf-8"><base href="file://%s/"><title>%s</title><style>%s</style></head><body>%s</body></html>' % (
        folder, html.escape(title), CSS.replace('NAME', name[:-3]), body)
    with tempfile.TemporaryDirectory() as tmp:
        source = os.path.join(tmp, 'page.html')
        with open(source, 'w', encoding='utf-8') as f:
            f.write(page)
        subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', '--user-data-dir=' + tmp + '/profile', '--allow-file-access-from-files',
                        '--no-pdf-header-footer', '--generate-pdf-document-outline', '--print-to-pdf=' + os.path.join(OUT, name[:-3] + '.pdf'), 'file://' + source],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
    print(name[:-3] + '.pdf')


os.makedirs(OUT, exist_ok=True)
docs = sorted('docs/' + f for f in os.listdir(os.path.join(ROOT, 'docs')) if f.endswith('.md'))
for doc in ['README.md', 'README.de.md', 'CHANGELOG.md'] + docs:
    make(doc)
