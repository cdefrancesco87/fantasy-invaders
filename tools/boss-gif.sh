#!/bin/sh
# Retakes the bosses' GIFs and the gothic names of the README (images/bosses/), from the real game. Needs Google Chrome, ffmpeg and ImageMagick.
#   tools/boss-gif.sh            all eight
#   tools/boss-gif.sh gorm       just one
# Each GIF: the boss's entrance and first moves, at 8 frames per second, two pixels per unit, in the frame of the
# title-screen panels. No transparency or dithering: with transparency they weigh five times as much.
set -e
cd "$(dirname "$0")/.."
out=images/bosses
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out"

node tools/capture.mjs parts "$work/parts"
magick "$work/parts/panel.png" -sample 200% -background '#0d1117' -flatten "$work/panel.png"
magick "$work/parts/corners.png" -sample 200% "$work/corners.png"
for name in grizzak vessara kaelen dravok morvane gorm mimeth nyxaroth the-eight-masters; do
  magick "$work/parts/name-$name.png" -trim +repage -sample 200% "$out/name-$name.png" 2>/dev/null ||
    magick "$work/parts/$name.png" -trim +repage -sample 200% "$out/$name.png"
done

# name:wave:seconds
for spec in grizzak:3:8.5 vessara:6:8 kaelen:9:7.5 dravok:12:10 morvane:15:9.5 gorm:18:9 mimeth:21:9 nyxaroth:24:8.6; do
  name=${spec%%:*}; rest=${spec#*:}; wave=${rest%%:*}; seconds=${rest#*:}
  [ -n "$1" ] && [ "$1" != "$name" ] && continue
  if [ "$name" = nyxaroth ]; then node tools/capture.mjs nyxaroth "$seconds" 10 "$work/$name"
  else node tools/capture.mjs wave "$wave" "$seconds" 10 "$work/$name"; fi
  ffmpeg -loglevel error -y -framerate 8 -loop 1 -i "$work/panel.png" -framerate 10 -i "$work/$name/f%04d.png" -framerate 8 -loop 1 -i "$work/corners.png" \
    -filter_complex "[0]format=rgba[bg];[1]fps=8,crop=640:520:24:0,format=rgba[c];[2]format=rgba[k];[bg][c]overlay=20:28:shortest=1:format=rgb[b];[b][k]overlay=0:0:shortest=1:format=rgb,format=rgb24,split[a][d];[a]palettegen=max_colors=256:stats_mode=full:reserve_transparent=0[p];[d][p]paletteuse=dither=none:diff_mode=rectangle" \
    -loop 0 "$out/$name.gif"
  echo "$out/$name.gif"
done
