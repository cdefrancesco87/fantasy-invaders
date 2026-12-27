#!/usr/bin/env bash
# Packs the game for consoles with a 64-bit ARM processor (Anbernic RG35XX H with Knulli, PortMaster): handheld/README.md
#   handheld/build.sh [folder]     leaves fantasyinvaders.zip there (default: handheld/dist)
set -euo pipefail

NODE=v22.24.0
NODE_SUM=2c80687029b236cb3db838be270e061391b6cee0bf32ac9aa303a3f15c405152 # node-$NODE-linux-arm64.tar.xz

here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")
mkdir -p "${1:-$here/dist}"
out=$(cd "${1:-$here/dist}" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

port=$work/zip/fantasyinvaders
mkdir -p "$port/runtime" "$port/game" "$port/licenses"
cp "$here/Fantasy Invaders.sh" "$work/zip/"
cp "$here"/{port.json,gameinfo.xml,README.md,screenshot.png} "$port/"
cp -r "$here/app" "$port/app"
rm -rf "$port/app/node_modules" # those of the computer, if the game was tried there
cp -r "$root"/{index.html,js,fonts} "$port/game/"

curl -fsSL "https://nodejs.org/dist/$NODE/node-$NODE-linux-arm64.tar.xz" -o "$work/node.tar.xz"
echo "$NODE_SUM  $work/node.tar.xz" | sha256sum -c - >/dev/null
tar xJf "$work/node.tar.xz" -C "$work" "node-$NODE-linux-arm64/bin/node" "node-$NODE-linux-arm64/LICENSE"
mv "$work/node-$NODE-linux-arm64/bin/node" "$port/runtime/node"
cp "$work/node-$NODE-linux-arm64/LICENSE" "$port/licenses/node.txt"

cp "$here"/package{,-lock}.json "$work/"
(cd "$work" && npm ci --omit=dev --ignore-scripts --os=linux --cpu=arm64 --libc=glibc --no-audit --no-fund >/dev/null)
rm -rf "$work"/node_modules/koffi/{doc,vendor} "$work"/node_modules/.bin
rm -rf "$work"/node_modules/@koromix/*/musl_* "$work"/node_modules/@napi-rs/*-musl # Knulli uses glibc
cp -r "$work/node_modules" "$port/app/node_modules" # no links: exFAT cards do not have them
cp "$work/node_modules/@napi-rs/canvas/LICENSE" "$port/licenses/napi-rs-canvas.txt"
cp "$work/node_modules/koffi/LICENSE.txt" "$port/licenses/koffi.txt"
cp "$root"/fonts/LICENSE-*.txt "$port/licenses/"
if [ -n "$(find "$work/zip" -type l)" ]; then
  echo "links in the package: exFAT cards do not have them" >&2
  exit 1
fi

rm -f "$out/fantasyinvaders.zip"
(cd "$work/zip" && zip -qr9 "$out/fantasyinvaders.zip" .)
du -h "$out/fantasyinvaders.zip"
