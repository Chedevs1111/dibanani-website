#!/bin/bash
# Print the brand guide, presentation and profile to pdf/. Needs macOS and Google Chrome. Run after build.py. Name one or more to remake only those.
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -r "$T"' EXIT
cp -R css js logo img "$T"; mkdir -p pdf
# JPEG copies keep the PDFs small
for f in "$T"/img/*.webp; do sips -s format jpeg -s formatOptions 78 "$f" --out "${f%.webp}.jpg" >/dev/null & done; wait
one(){ sed -e 's/\.webp/.jpg/g' -e 's#href="logo/dibanani/#href="https://chedevs1111.github.io/dibanani-website/logo/dibanani/#g' "$1.html" > "$T/$1.html"
 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --user-data-dir="$T/c$1" --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="pdf/$1.pdf" "file://$T/$1.html" 2>/dev/null; }
for n in ${@:-brand presentation profile}; do one $n & done; wait; ls -lh pdf
