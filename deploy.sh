#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Node.js and npm are required. Install Node.js 22 or newer, then run this script again."
  exit 1
fi

if ! command -v git >/dev/null 2>&1; then
  echo "Git is required. Install Git, then run this script again."
  exit 1
fi

if ! command -v npx >/dev/null 2>&1; then
  echo "npx was not found. Reinstall Node.js with npm included."
  exit 1
fi

# Install the pinned major of Wrangler locally when needed.
if [ ! -x node_modules/.bin/wrangler ] || [ ! -x node_modules/.bin/tsc ]; then
  npm install
fi

# Compile the typed gallery source into the static asset served by the Worker.
npm run build

# Authentication is handled by Wrangler's own browser-based login.
if ! npx wrangler whoami >/dev/null 2>&1; then
  echo "Cloudflare authentication is required. A browser window will open."
  npx wrangler login
fi

# Preserve the standalone deployment: it has its own Worker and does not
# modify the existing fleed/fleedfolio Worker or folio.fleed.app domain.
npx wrangler deploy

printf '\nDeployment command completed. Checking the custom domain...\n'
if command -v curl >/dev/null 2>&1; then
  curl -fsSI --max-time 20 https://fleed.app || {
    echo "The Worker deployed, but fleed.app did not return a successful HTTP response yet. Check Cloudflare's deployment and custom-domain status."
    exit 2
  }
fi

echo "Fleed portal deployment verified at https://fleed.app"
