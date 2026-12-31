#!/bin/sh
# Retakes the pictures of the title screen, 1200×630, without the buttons at the top:
#   images/preview.png       in Italian, the link preview (og:image in index.html)
#   images/title-screen.png  in English, for the README
# Needs Google Chrome. Run it again when the title screen changes.
set -e
cd "$(dirname "$0")/.."
npm run build --silent # the page loads the compiled scripts
root=$(pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
sed "s#<head>#<head><base href=\"file://$root/\" /><style>\#top{visibility:hidden}</style>#" index.html > "$work/page.html"
mkdir -p images
shoot() { # language, file
  google-chrome --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$work/$1" --lang="$1" --accept-lang="$1" \
    --window-size=1200,630 --virtual-time-budget=6000 --screenshot="$root/$2" "file://$work/page.html" 2>/dev/null
}
shoot it images/preview.png
shoot en-US images/title-screen.png
