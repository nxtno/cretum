# Kakeibo for BlackBerry 10, made by nxtno. MIT license.
"""Adds the second program and the invoke targets to the manifest of the .bar.

    python3 tools/finish_bar.py build/de.kakeibo.nativ.bar

The packager in the build image (1.4.2) is older than BB10 and leaves out <entryPoint> and <invoke-target>
of bar-descriptor.xml. Without them BB10 cannot start the Sunday message. Running this twice does no harm.
"""
import sys
import xml.etree.ElementTree as ET
import zipfile

NS = '{http://www.qnx.com/schemas/application/1.0}'
MANIFEST = 'META-INF/MANIFEST.MF'
VERSION = 'Archive-Manifest-Version: 1.5'   # the first lines of a manifest with keys and invoke targets


def text(node, name):
    return node.findtext(NS + name, '').strip()


def entry_points(root, first):
    """One section per <entryPoint>, made from the only section the packager wrote."""
    files = {a.get('entryPointId'): a.text.strip() for a in root.iter(NS + 'asset') if a.get('entryPointId')}
    main = next(a.text.strip() for a in root.iter(NS + 'asset') if a.get('entry') == 'true')
    sections = []
    for point in root.findall(NS + 'entryPoint'):
        key = point.get('id')
        lines = []
        for line in first.split('\n'):
            name = line.split(': ')[0]
            if name == 'Entry-Point-Key':
                continue
            if name == 'Entry-Point-Name':
                line = 'Entry-Point-Name: %s\nEntry-Point-Key: %s' % (text(point, 'name'), key)
            elif name == 'Entry-Point':
                assert line.endswith('/' + main), line
                line = line[:-len(main)] + files[key]
            lines.append(line)
        sections.append('\n'.join(lines))
    return sections


def invoke_targets(root):
    sections = []
    for target in root.findall(NS + 'invoke-target'):
        lines = ['Invoke-Target-Key: ' + target.get('id'),
                 'Invoke-Target-Label: ' + text(target, 'invoke-target-name'),
                 'Invoke-Target-Entry-Point-Ref: ' + text(target, 'entry-point-id'),
                 'Invoke-Target-Type: ' + text(target, 'invoke-target-type')]
        for rule in target.findall(NS + 'filter'):
            lines.append('Invoke-Target-Filter: actions=%s;types=%s;' % (
                ','.join(a.text.strip() for a in rule.findall(NS + 'action')),
                ','.join(m.text.strip() for m in rule.findall(NS + 'mime-type'))))
        sections.append('\n'.join(lines))
    return sections


def finish(path):
    with zipfile.ZipFile(path) as bar:
        files = [(info, bar.read(info)) for info in bar.infolist()]
    contents = {info.filename: data for info, data in files}
    root = ET.fromstring(contents['native/bar-descriptor.xml'])
    manifest = contents[MANIFEST].decode('utf-8')
    newline = '\r\n' if '\r\n' in manifest else '\n'
    old = [s for s in manifest.replace('\r\n', '\n').strip('\n').split('\n\n')]
    first = next(s for s in old if s.startswith('Entry-Point-Name'))
    new = []
    for section in old:
        if section.startswith('Archive-Manifest-Version'):
            new.append(VERSION + section[section.index('\n'):])
        elif section is first:
            new += entry_points(root, first) + invoke_targets(root)
        elif not section.startswith(('Entry-Point-Name', 'Invoke-Target-Key')):
            new.append(section)
    manifest = (newline * 2).join(s.replace('\n', newline) for s in new) + newline * 2
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as bar:
        for info, data in files:
            bar.writestr(info, manifest.encode('utf-8') if info.filename == MANIFEST else data)


if __name__ == '__main__':
    finish(sys.argv[1])
