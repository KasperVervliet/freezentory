#!/usr/bin/env bash
# Builds the app and publishes dist/ to the gh-pages branch (GitHub Pages).
# Usage: npm run deploy
set -e

REPO_URL="https://github.com/KasperVervliet/freezentory.git"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "▸ Building…"
npm run build

# .nojekyll stops GitHub from running Jekyll (which would drop some files).
touch dist/.nojekyll

echo "▸ Publishing to gh-pages…"
cd dist
rm -rf .git
git init -q
git checkout -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date -u +%FT%TZ)"
git push -f -q "$REPO_URL" gh-pages
rm -rf .git
cd "$ROOT"

echo "✅ Deployed: https://kaspervervliet.github.io/freezentory/"
