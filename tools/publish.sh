#!/bin/sh
# Brings main to the site. Run only when Claudio says "publish".
# It starts the Publish workflow on GitHub (.github/workflows/publish.yml): CI runs on main and, only if it passes,
# the published branch becomes main plus one commit with the stamp. Nobody pushes to published by hand.
set -e
cd "$(dirname "$0")/.."
git fetch -q origin main
if [ "$(git rev-parse main)" != "$(git rev-parse origin/main)" ]; then
  echo 'main and origin/main differ: push main first, the site is built from GitHub' >&2
  exit 1
fi
before=$(gh run list --workflow=publish.yml --limit 1 --json databaseId --jq '.[0].databaseId // 0')
gh workflow run publish.yml --ref main
run=$before
while [ "$run" = "$before" ]; do
  sleep 3
  run=$(gh run list --workflow=publish.yml --limit 1 --json databaseId --jq '.[0].databaseId // 0')
done
gh run watch "$run" --exit-status
