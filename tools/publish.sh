#!/bin/sh
# Brings main to the site (published branch). Run only when Claudio says "publish".
# The published branch is always main plus a single commit, the one with the stamp: no merges.
set -e
cd "$(dirname "$0")/.."
git fetch origin main published
git checkout --no-track -B published origin/main
node tools/stamp.js # removes a stamp left on main by mistake
node --test tests/*.test.js
version=$(git rev-parse --short HEAD)
node tools/stamp.js "$version"
git commit -am "Published version $version"
git push --force-with-lease=published origin published
git checkout main
