#!/bin/sh
# Kakeibo for BlackBerry 10, made by nxtno. MIT license.
# Collects the files of a release: the .bar, the source as a zip and their checksums.
#   sh tools/make_release.sh <built .bar> [folder]     default folder: release/
# The zip holds exactly the committed files, so no history, build output or caches.
set -eu
[ $# -ge 1 ] && [ -f "$1" ] || { echo "usage: sh tools/make_release.sh <built .bar> [folder]" >&2; exit 1; }
bar=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
root=$(cd "$(dirname "$0")/.." && pwd)
out=${2:-$root/release}
version=$(sed -n 's/.*<versionNumber>\(.*\)<\/versionNumber>.*/\1/p' "$root/bar-descriptor.xml")
name=kakeibo-$version

inside=$(unzip -p "$bar" META-INF/MANIFEST.MF 2>/dev/null | tr -d '\r' | sed -n 's/^Package-Version: //p') || true
case "$inside" in
    "$version".*) ;;
    *) echo "error: $bar is version '$inside', bar-descriptor.xml says $version" >&2; exit 1 ;;
esac
python3 "$root/tools/finish_bar.py" "$bar"   # second program and invoke targets, no harm if they are there
python3 "$root/tools/make_logic.py"
if [ -n "$(git -C "$root" status --porcelain)" ]; then
    echo "error: there are changes that are not committed (assets/logic.js may be out of date)" >&2; exit 1
fi

mkdir -p "$out"
cp "$bar" "$out/$name.bar"
git -C "$root" archive --format=zip --prefix="$name/" HEAD > "$out/$name-source.zip"
cd "$out"
sha256sum "$name.bar" "$name-source.zip" > SHA256SUMS
cat SHA256SUMS
